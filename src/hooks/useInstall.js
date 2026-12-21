import { useSyncExternalStore } from 'react';
import { currentInstallPlatform } from '../lib/installPlatform.js';

// Chrome／Edge／Samsung 瀏覽器可以安裝時會發出 beforeinstallprompt。
// 這個事件可能在 React 畫好之前就發生，所以在模組載入時就開始接。
let deferred = null; // 留著之後按按鈕時再叫出安裝視窗
let installed = false;
let snapshot = { canPrompt: false, installed: false };
const listeners = new Set();

function update() {
  snapshot = { canPrompt: deferred !== null, installed };
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // 不要自動跳出瀏覽器的小橫幅，改由我們的按鈕觸發
    deferred = e;
    update();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    update();
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getSnapshot = () => snapshot;

/** 回傳 { platform, canPrompt, show, prompt }。prompt() 會叫出瀏覽器的安裝視窗，回傳是否接受。 */
export function useInstall() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const platform = state.installed ? 'installed' : currentInstallPlatform();
  const show =
    platform !== 'installed' &&
    (state.canPrompt || platform === 'ios' || platform === 'android' || platform === 'inapp');

  const prompt = async () => {
    const e = deferred;
    if (!e) return false;
    deferred = null; // 每個事件只能用一次
    update();
    e.prompt();
    const choice = await e.userChoice.catch(() => null);
    return choice?.outcome === 'accepted';
  };

  return { platform, canPrompt: state.canPrompt, show, prompt };
}
