import assert from 'node:assert/strict';
import { installPlatform } from '../src/lib/installPlatform.js';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const IPAD_DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const LINE_IOS = `${IPHONE} Line/15.10.0`;
const IG_ANDROID = `${ANDROID_CHROME} Instagram 350.0.0.0`;
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

assert.equal(installPlatform({ ua: IPHONE }), 'ios');
assert.equal(installPlatform({ ua: IPAD_DESKTOP_UA, maxTouchPoints: 5 }), 'ios');
assert.equal(installPlatform({ ua: IPAD_DESKTOP_UA, maxTouchPoints: 0 }), 'other'); // 真的 Mac
assert.equal(installPlatform({ ua: ANDROID_CHROME }), 'android');
assert.equal(installPlatform({ ua: LINE_IOS }), 'inapp');
assert.equal(installPlatform({ ua: IG_ANDROID }), 'inapp');
assert.equal(installPlatform({ ua: MAC_CHROME }), 'other');
assert.equal(installPlatform({ ua: IPHONE, standalone: true }), 'installed');
assert.equal(installPlatform(), 'other');

console.log('通過加到主畫面平台判斷測試');
