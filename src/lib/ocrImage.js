// 辨識前的圖片處理。灰階圖一律是 { data: Uint8Array, width, height }，0 是黑、255 是白。

const INK = 140; // 光線拉平後，比這個暗就算墨水

/** 每個像素周圍（半徑 r）的平均值；weight 是 0／1 遮罩，只平均遮罩內的像素 */
function localMean({ data, width, height }, r, weight) {
  const stride = width + 1;
  const sum = new Float64Array(stride * (height + 1));
  const count = new Uint32Array(stride * (height + 1));
  for (let y = 0; y < height; y++) {
    let s = 0;
    let c = 0;
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!weight || weight[i]) {
        s += data[i];
        c++;
      }
      const k = (y + 1) * stride + x + 1;
      sum[k] = sum[k - stride] + s;
      count[k] = count[k - stride] + c;
    }
  }
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const top = Math.max(0, y - r) * stride;
    const bottom = Math.min(height, y + r + 1) * stride;
    for (let x = 0; x < width; x++) {
      const a = Math.max(0, x - r);
      const b = Math.min(width, x + r + 1);
      const n = count[bottom + b] - count[bottom + a] - count[top + b] + count[top + a];
      const s = sum[bottom + b] - sum[bottom + a] - sum[top + b] + sum[top + a];
      out[y * width + x] = n ? s / n : 255;
    }
  }
  return out;
}

/** 去掉陰影和紙張底色，並把深色模式的截圖反轉成白底黑字 */
export function flatten(gray) {
  const { width, height } = gray;
  let { data } = gray;
  const r = Math.max(12, Math.round(Math.max(width, height) / 24));
  let mean = localMean(gray, r);

  // 筆畫是少數、又離平均最遠，所以差值的三次方總和會偏向筆畫那一側；偏亮就是深底淺字
  let lean = 0;
  for (let i = 0; i < data.length; i++) lean += (data[i] - mean[i]) ** 3;
  if (lean > 0) {
    data = data.map((v) => 255 - v);
    mean = mean.map((v) => 255 - v);
  }

  const paper = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) paper[i] = data[i] >= mean[i] ? 1 : 0;
  const background = localMean({ data, width, height }, r, paper);
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++)
    out[i] = Math.min(255, Math.round((data[i] / Math.max(1, background[i])) * 255));
  return { data: out, width, height };
}

/** 文字歪了幾度（正數 = 往右下傾斜）。試各種角度，文字行對得最齊的就是答案。 */
export function findSkew({ data, width, height }, max = 8) {
  const step = Math.max(1, Math.round(Math.max(width, height) / 800));
  const xs = [];
  const ys = [];
  for (let y = 0; y < height; y += step)
    for (let x = 0; x < width; x += step)
      if (data[y * width + x] < INK) {
        xs.push(x / step);
        ys.push(y / step);
      }
  if (xs.length < 200) return 0;

  const size = Math.ceil((width + height) / step) * 2;
  const score = (deg) => {
    const tan = Math.tan((deg * Math.PI) / 180);
    const rows = new Uint32Array(size);
    for (let i = 0; i < xs.length; i++) rows[Math.round(ys[i] - xs[i] * tan) + (size >> 1)]++;
    let s = 0;
    for (let i = 1; i < size; i++) s += (rows[i] - rows[i - 1]) ** 2;
    return s;
  };
  const best = (from, to, by) => {
    let angle = 0;
    let top = -1;
    for (let d = from; d <= to + 1e-9; d += by) {
      const s = score(d);
      if (s > top) [top, angle] = [s, d];
    }
    return angle;
  };
  const rough = best(-max, max, 0.5);
  return best(rough - 0.5, rough + 0.5, 0.1);
}

/** 相連的墨水算同一塊，每一塊呼叫一次 visit({ x0, y0, x1, y1, pixels }) */
function eachBlob({ data, width, height }, visit) {
  const seen = new Uint8Array(data.length);
  for (let start = 0; start < data.length; start++) {
    if (seen[start] || data[start] >= INK) continue;
    const pixels = [start];
    seen[start] = 1;
    let x0 = width;
    let x1 = 0;
    let y0 = height;
    let y1 = 0;
    for (let k = 0; k < pixels.length; k++) {
      const p = pixels[k];
      const x = p % width;
      const y = (p - x) / width;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const q = p + dy * width + dx;
          if (x + dx < 0 || x + dx >= width || q < 0 || q >= data.length) continue;
          if (!seen[q] && data[q] < INK) {
            seen[q] = 1;
            pixels.push(q);
          }
        }
    }
    visit({ x0, y0, x1, y1, pixels });
  }
}

/** 擦掉一塊墨水，連邊緣的灰色一起（直接改 gray） */
export function erase({ data, width }, { pixels }) {
  for (const p of pixels)
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const q = p + dy * width + dx;
        if (q >= 0 && q < data.length) data[q] = 255;
      }
}

/** 擦掉外框和分隔線：很長，但墨水只佔一點點面積或非常細（直接改 gray） */
export function eraseFrames(gray) {
  const { width, height } = gray;
  const frames = [];
  eachBlob(gray, (b) => {
    const w = b.x1 - b.x0 + 1;
    const h = b.y1 - b.y0 + 1;
    const long = w > width * 0.3 || h > height * 0.3;
    const hollow = w > width * 0.3 && h > height * 0.1 && b.pixels.length < w * h * 0.15;
    const thin = Math.max(w, h) > Math.min(w, h) * 25;
    if (long && (hollow || thin)) frames.push(b);
  });
  frames.forEach((b) => erase(gray, b));
}

/**
 * 找出段落開頭放大的首字（drop cap）：明顯比一般文字高，而且右邊緊接著文字行。
 * @param lines 第一次辨識出的文字行 bbox
 * @returns {{ x0, y0, x1, y1, pixels: number[] }[]}
 */
export function findDropCaps(gray, lines, lineHeight) {
  const found = [];
  eachBlob(gray, (b) => {
    const w = b.x1 - b.x0 + 1;
    const h = b.y1 - b.y0 + 1;
    if (h < lineHeight * 1.7 || h > lineHeight * 7 || w > h * 1.8 || w < h * 0.08) return;
    const beside = lines.some(
      (l) =>
        l.y1 > b.y0 && l.y0 < b.y1 && l.x1 > b.x1 + lineHeight * 3 && l.x0 > b.x0 - lineHeight / 2,
    );
    if (beside) found.push(b);
  });
  // 太多代表這是插圖之類的東西，不是首字
  return found.length <= 4 ? found : [];
}

// 首字剛好是 A 或 I 時，後面接這些才是同一個單字（A＋fter），否則是獨立的 a／I（A man、I think）
const AFTER_A =
  /^(?:t|s|n|m|nd|ny\w*|re|ll|ct|dd|ir|rt|ge|go|fter\w*|bout|bove|cross|gain\w*|lways|lmost|lthough|lso|mong|nother|round|sk\w*|ccording|merica\w*|ctually|lone|long|part|way|dults?)$/;
const AFTER_I =
  /^(?:t|f|n|s|ts|['’]\w+|t['’]\w+|tself|nstead|nside|nto|magine|ndeed|mmediately|nterest\w*|mportant\w*|ndia\w*|taly|nternet|nformation|deas?)$/;

export function joinDropCap(letter, text) {
  const next = text.match(/^['’\p{L}]+(?:['’]\p{L}+)?/u)?.[0] ?? '';
  const rule = { A: AFTER_A, I: AFTER_I }[letter];
  return rule && !rule.test(next) ? `${letter} ${text}` : letter + text;
}

/** 首字右邊的第一行；右邊排不出文字行就回傳 undefined（代表它其實不是首字） */
export function lineBesideDropCap(cap, lines, lineHeight) {
  return lines
    .filter(
      ({ bbox: b }) =>
        b.x0 > (cap.x0 + cap.x1) / 2 &&
        b.x0 < cap.x1 + lineHeight * 1.5 &&
        Math.abs(b.y0 - cap.y0) < lineHeight * 0.9,
    )
    .sort((a, b) => a.bbox.y0 - b.bbox.y0)[0];
}
