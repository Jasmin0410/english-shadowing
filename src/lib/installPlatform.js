// 判斷「加到主畫面」要怎麼做。只看瀏覽器資訊，不連外部服務。
//
// 回傳：
//   'installed'      已經是從主畫面打開的（全螢幕模式），不用再顯示按鈕
//   'ios'            iPhone／iPad：沒有安裝 API，要用「分享 → 加入主畫面」
//   'android'        Android：瀏覽器沒有主動提供安裝時，教使用者從選單加
//   'inapp'          LINE、Instagram、Facebook 等 App 內建的瀏覽器：沒辦法加到主畫面，要先用瀏覽器開
//   'other'          其他（例如電腦版 Firefox）：只有瀏覽器提供安裝時才顯示按鈕
export function installPlatform({ ua = '', maxTouchPoints = 0, standalone = false } = {}) {
  if (standalone) return 'installed';
  if (/\bLine\/|FBAN|FBAV|Instagram|MicroMessenger|KAKAOTALK|Threads/i.test(ua)) return 'inapp';
  // iPadOS 13 以後預設用 Mac 版 UA，要用觸控點數來分辨
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'other';
}

export function currentInstallPlatform() {
  if (typeof window === 'undefined') return 'other';
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  return installPlatform({
    ua: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints || 0,
    standalone,
  });
}
