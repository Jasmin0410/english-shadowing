import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, minifySync } from 'vite';
import react from '@vitejs/plugin-react';

const squeeze = (markup) =>
  markup
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();

/** JS 和 CSS 由 Vite 壓縮；這裡補上它不處理的 HTML（含 inline script）、manifest 和 SVG */
function minifyStatic() {
  let outDir;
  return {
    name: 'minify-static',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html
          .split(/(<script>[\s\S]*?<\/script>)/)
          .map((part) => {
            const code = part.match(/^<script>([\s\S]*)<\/script>$/)?.[1];
            if (code === undefined) return squeeze(part);
            const result = minifySync('inline.js', code, { module: false });
            if (result.errors?.length) throw new Error(result.errors[0].message);
            return `<script>${result.code.trim()}</script>`;
          })
          .join(''),
    },
    closeBundle() {
      const rewrite = (name, change) => {
        const file = resolve(outDir, name);
        writeFileSync(file, change(readFileSync(file, 'utf8')));
      };
      rewrite('manifest.webmanifest', (text) => JSON.stringify(JSON.parse(text)));
      rewrite('favicon.svg', squeeze);
    },
  };
}

export default defineConfig({
  plugins: [react(), minifyStatic()],
  // 相對路徑：dist/ 放到任何子目錄（例如 GitHub Pages）都能開
  base: './',
  // 圖片辨識用到時才載入；先告訴 Vite，開發時才不會第一次用到就重新整理頁面
  optimizeDeps: { include: ['tesseract.js'] },
  build: {
    minify: true, // 縮短變數名、去掉空白和註解
    cssMinify: true,
    sourcemap: false, // 不要把原始碼一起放上網站
    rollupOptions: {
      output: {
        // Tesseract 會自己找 eng.traineddata.gz，這個檔名不能加雜湊
        assetFileNames: (a) =>
          a.names?.[0]?.endsWith('.gz')
            ? 'assets/[name][extname]'
            : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
