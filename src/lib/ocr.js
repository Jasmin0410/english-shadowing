// 圖片文字辨識（Tesseract）。全部在使用者的裝置上執行，圖片不會上傳。
// 引擎和英文資料都跟網站一起打包（不連 CDN），約 7 MB，只有真的用到時才下載。

import coreUrl from 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url';
import dataUrl from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?url';
import workerUrl from 'tesseract.js/dist/worker.min.js?url';
import {
  erase,
  eraseFrames,
  findDropCaps,
  findSkew,
  flatten,
  joinDropCap,
  lineBesideDropCap,
} from './ocrImage.js';
import { blocksToParagraphs, paragraphsToArticle } from './ocrText.js';

const MAX_SIDE = 2400; // 手機照片太大會很慢，也可能用光記憶體
const SMALL_LINE = 28; // 文字行比這個矮（像素）就放大再認一次
const GOOD_LINE = 42;
const absolute = (url) => new URL(url, window.location.href).href;

/** 解碼、縮小、轉正（依照片的方向資訊），並把透明背景補成白色 */
async function toCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const newCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  return [canvas, ctx];
};

function toGray(canvas) {
  const { width, height } = canvas;
  const rgba = canvas.getContext('2d').getImageData(0, 0, width, height).data;
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++)
    data[i] = rgba[i * 4] * 0.299 + rgba[i * 4 + 1] * 0.587 + rgba[i * 4 + 2] * 0.114;
  return { data, width, height };
}

function fromGray({ data, width, height }) {
  const [canvas, ctx] = newCanvas(width, height);
  const image = ctx.createImageData(width, height);
  for (let i = 0; i < data.length; i++) {
    image.data.fill(data[i], i * 4, i * 4 + 3);
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function rotate(source, degrees) {
  const [canvas, ctx] = newCanvas(source.width, source.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}

function resize(source, scale) {
  const [canvas, ctx] = newCanvas(source.width * scale, source.height * scale);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

const linesOf = (blocks) =>
  (blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines)).filter((l) => l.text.trim());

const median = (list) => [...list].sort((a, b) => a - b)[list.length >> 1] ?? 0;

/** 單獨辨識一個放大的首字 */
async function readLetter(run, setMode, gray, cap) {
  const [w, h] = [cap.x1 - cap.x0 + 1, cap.y1 - cap.y0 + 1];
  const pad = Math.round(h / 2);
  const data = new Uint8Array((w + pad * 2) * (h + pad * 2)).fill(255);
  for (const p of cap.pixels) {
    const x = p % gray.width;
    const y = (p - x) / gray.width;
    data[(y - cap.y0 + pad) * (w + pad * 2) + x - cap.x0 + pad] = gray.data[p];
  }
  const canvas = fromGray({ data, width: w + pad * 2, height: h + pad * 2 });
  await setMode('10'); // 整張圖只有一個字
  let letter = '';
  for (const height of [48, 32, 72]) {
    // 單一個字有時會認不出來，換個大小再試
    const text = linesOf(await run(resize(canvas, height / h)))[0]?.text.trim() ?? '';
    if (/^[|[\]l1!]$/.test(text)) letter = 'I';
    else if (text === '0') letter = 'O';
    else if (/^(\p{L})\1*$/iu.test(text)) letter = text[0].toUpperCase(); // 有時會重複：WwW
    if (letter) break;
  }
  await setMode('3');
  return letter;
}

/** 一張圖片 → 辨識結果的 blocks */
async function readPage(source, run, setMode) {
  let gray = flatten(toGray(source));
  const skew = findSkew(gray);
  if (Math.abs(skew) >= 0.4) gray = toGray(rotate(fromGray(gray), -skew));
  eraseFrames(gray);
  let canvas = fromGray(gray);

  let blocks = await run(canvas);
  let lineHeight = median(linesOf(blocks).map((l) => l.bbox.y1 - l.bbox.y0));
  if (!lineHeight) return blocks;

  // 字太小：放大再認一次
  if (lineHeight < SMALL_LINE) {
    const room = MAX_SIDE / Math.max(canvas.width, canvas.height);
    const scale = Math.min(GOOD_LINE / lineHeight, room);
    if (scale > 1.2) {
      canvas = resize(canvas, scale);
      gray = toGray(canvas);
      blocks = await run(canvas);
      lineHeight = median(linesOf(blocks).map((l) => l.bbox.y1 - l.bbox.y0));
    }
  }

  // 放大的首字會讓旁邊好幾行都認錯：擦掉它、重新辨識，再把字母拼回第一行
  const caps = findDropCaps(
    gray,
    linesOf(blocks).map((l) => l.bbox),
    lineHeight,
  );
  if (caps.length === 0) return blocks;
  const erased = { ...gray, data: gray.data.slice() };
  const letters = [];
  for (const cap of caps) {
    const letter = await readLetter(run, setMode, gray, cap);
    if (!letter) continue;
    letters.push([cap, letter]);
    erase(erased, cap);
  }
  if (letters.length === 0) return blocks;
  const again = await run(fromGray(erased));
  for (const [cap, letter] of letters) {
    const line = lineBesideDropCap(cap, linesOf(again), lineHeight);
    if (!line) return blocks; // 不是首字，用原本的結果
    line.text = joinDropCap(letter, line.text.trim());
    line.bbox = { ...line.bbox, x0: cap.x0 };
  }
  return again;
}

/**
 * 依序辨識多張圖片，合成一篇文章。
 * @param {File[]} files
 * @param {{ signal: AbortSignal, onProgress: (p: { index: number, percent: number } | null) => void }} options
 *   onProgress 收到 null 代表還在載入辨識引擎
 * @returns {Promise<{ title: string, body: string }>} 取消或失敗時 reject
 */
export async function readImages(files, { signal, onProgress }) {
  let index = -1;
  // 取消，或辨識引擎出錯時 reject。createWorker 載入失敗時自己不會 reject，所以要從 errorHandler 接
  let fail;
  const stopped = new Promise((_, reject) => (fail = reject));
  stopped.catch(() => {}); // 沒有人在等的時候也不要報錯
  const abort = () => fail(new DOMException('Aborted', 'AbortError'));
  if (signal.aborted) abort();
  else signal.addEventListener('abort', abort, { once: true });
  const orStop = (promise) => Promise.race([promise, stopped]);

  // 一張圖可能要辨識好幾次，進度只往前、不倒退
  let shown = 0;
  const report = (progress) => {
    shown = Math.max(shown, Math.round(progress * 100));
    onProgress({ index, percent: Math.min(99, shown) });
  };

  onProgress(null);
  const { default: Tesseract } = await orStop(import('tesseract.js'));
  const starting = Tesseract.createWorker('eng', 1, {
    workerPath: absolute(workerUrl),
    corePath: absolute(coreUrl),
    langPath: absolute(dataUrl).replace(/\/[^/]*$/, ''), // 套件只收資料夾，檔名固定是 eng.traineddata.gz
    workerBlobURL: false,
    cacheMethod: 'none', // 交給瀏覽器的一般快取，不另外寫進 IndexedDB
    errorHandler: (e) => fail(new Error(String(e))),
    logger: (m) => {
      if (m.status === 'recognizing text' && !signal.aborted) report(m.progress);
    },
  });
  try {
    const worker = await orStop(starting);
    const paragraphs = [];
    for (index = 0; index < files.length; index++) {
      shown = 0;
      report(0);
      const canvas = await orStop(toCanvas(files[index]));
      const run = async (image) =>
        (await orStop(worker.recognize(image, {}, { blocks: true, text: false }))).data.blocks;
      const setMode = (mode) => orStop(worker.setParameters({ tessedit_pageseg_mode: mode }));
      paragraphs.push(...blocksToParagraphs(await readPage(canvas, run, setMode)));
    }
    return paragraphsToArticle(paragraphs);
  } finally {
    starting.then(
      (w) => w.terminate(),
      () => {},
    );
  }
}
