import assert from 'node:assert/strict';
import {
  eraseFrames,
  findDropCaps,
  findSkew,
  flatten,
  joinDropCap,
  lineBesideDropCap,
} from '../src/lib/ocrImage.js';

// 用色塊模擬：小方塊是一般的字
const page = (width, height, paper = () => 255) => {
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++) data[i] = paper(i % width, Math.floor(i / width));
  const rect = (x0, y0, w, h, v = 0) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) data[y * width + x] = v;
  };
  return { gray: { data, width, height }, rect };
};
const text = ({ rect }, x0, y0, x1, v, slope = 0) => {
  for (let x = x0; x < x1; x += 10) rect(x, Math.round(y0 + (x - x0) * slope), 5, 12, v);
};
const at = (g, x, y) => g.data[y * g.width + x];

// 陰影拉平：暗處的紙變白，字還是黑的
const shaded = page(400, 200, (x) => 230 - x * 0.4);
for (let y = 20; y < 180; y += 25) text(shaded, 20, y, 380, 20);
const flat = flatten(shaded.gray);
assert.ok(at(flat, 398, 100) > 220 && at(flat, 372, 25) < 100);

// 深底淺字會反轉；文字很密的白底不能誤判（白色縫隙也比周圍亮）
const dark = page(400, 200, () => 17);
for (let y = 20; y < 180; y += 25) text(dark, 20, y, 380, 235);
assert.ok(at(flatten(dark.gray), 2, 2) > 220);
const dense = page(400, 200);
for (let y = 4; y < 190; y += 16) text(dense, 4, y, 394, 0);
assert.ok(at(flatten(dense.gray), 12, 6) > 220);

// 歪斜角度
for (const deg of [-4, 0, 3]) {
  const p = page(800, 400);
  for (let y = 80; y < 320; y += 30) text(p, 60, y, 740, 0, Math.tan((deg * Math.PI) / 180));
  assert.ok(Math.abs(findSkew(p.gray) - deg) < 0.5, `${deg} → ${findSkew(p.gray)}`);
}

// 外框要擦掉，字要留著
const framed = page(400, 200);
framed.rect(10, 10, 380, 3);
framed.rect(10, 187, 380, 3);
framed.rect(10, 10, 3, 180);
framed.rect(387, 10, 3, 180);
text(framed, 30, 50, 370, 0);
eraseFrames(framed.gray);
assert.equal(at(framed.gray, 200, 11), 255);
assert.equal(at(framed.gray, 32, 55), 0);

// 放大的首字：右邊有文字行才算
const cap = page(400, 200);
cap.rect(20, 40, 45, 60);
const lines = [
  { x0: 72, y0: 40, x1: 380, y1: 60 },
  { x0: 72, y0: 70, x1: 380, y1: 90 },
];
const caps = findDropCaps(cap.gray, lines, 20);
assert.equal(caps.length, 1);
assert.equal(caps[0].x1, 64);
assert.equal(findDropCaps(cap.gray, [{ x0: 20, y0: 150, x1: 380, y1: 170 }], 20).length, 0);
const asLines = lines.map((bbox) => ({ bbox }));
assert.equal(lineBesideDropCap(caps[0], asLines, 20), asLines[0]);
assert.equal(lineBesideDropCap(caps[0], [asLines[1]], 20), undefined);

// 首字接回單字
assert.equal(joinDropCap('W', 'hat do you think'), 'What do you think');
assert.equal(joinDropCap('I', 't was late'), 'It was late');
assert.equal(joinDropCap('I', "'m a student"), "I'm a student");
assert.equal(joinDropCap('I', 'think so'), 'I think so');
assert.equal(joinDropCap('A', 'fter lunch'), 'After lunch');
assert.equal(joinDropCap('A', 'man came in'), 'A man came in');
console.log('通過圖片前處理測試');
