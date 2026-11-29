// tools/make-icon.js: the app's icon, drawn here: the mark at the top of the page (a calendar leaf with a
// star) on the page's light blue. No photograph, no lettering, nothing from another site.
//
//   npm install --no-save playwright          (the browser that draws)
//   node tools/make-icon.js .                 writes icon-1024/512/192/180.png
//
// Only icon-180.png (the home screen of an iPhone), icon-192.png and icon-512.png are kept in the repository.
// The square is filled to its corners: a phone rounds the corners itself, and would show black where a
// picture is transparent. Keep the colours the same as the mark in index.html (header .logo).
const { chromium } = require('playwright');
const path = require('path');
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" fill="#8FCDF7"/>
<rect x="13" y="17" width="38" height="34" rx="7" fill="#fff"/>
<path d="M13 24a7 7 0 0 1 7-7h24a7 7 0 0 1 7 7v4H13z" fill="#FFD166"/>
<rect x="22" y="11" width="5" height="12" rx="2.5" fill="#fff" stroke="#1F82D0" stroke-width="2"/>
<rect x="37" y="11" width="5" height="12" rx="2.5" fill="#fff" stroke="#1F82D0" stroke-width="2"/>
<path d="M32 31.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#1F82D0"/>
</svg>`;
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch();
  for (const size of [1024, 512, 192, 180]) {
    const p = await b.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await p.setContent(`<style>html,body{margin:0;background:#8FCDF7}svg{display:block;width:${size}px;height:${size}px}</style>${MARK}`);
    await p.screenshot({ path: path.join(out, `icon-${size}.png`), clip: { x: 0, y: 0, width: size, height: size } });
    await p.close();
  }
  await b.close();
})();
