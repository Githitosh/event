// tools/make-icon.js: the app's icon, drawn here: EVENT / NEWS in a heavy condensed serif (Playfair Display Black, OFL) over a
// daytime sky with far mountains in haze. Everything is drawn by this script; no photograph is used.
//
//   npm install --no-save playwright @fontsource/playfair-display     (the browser that draws, and the lettering)
//   node tools/make-icon.js .                                         writes icon-1024/512/192/180.png
//
// Only icon-180.png (the home screen of an iPhone), icon-192.png and icon-512.png are kept in the repository.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const font = fs.readFileSync(require.resolve('@fontsource/playfair-display/files/playfair-display-latin-900-normal.woff2')).toString('base64');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  await p.setContent(`<style>@font-face{font-family:"Icon Serif";font-weight:900;src:url(data:font/woff2;base64,${font}) format("woff2")}html,body{margin:0;background:#fff}canvas{display:block}</style><canvas id="c" width="1024" height="1024"></canvas>`);
  await p.evaluate(async () => {
    await document.fonts.load('900 300px "Icon Serif"');
    const c = document.getElementById('c'), x = c.getContext('2d'), W = 1024, H = 1024;
    let seed = 20261129; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    // the sky of a clear day: deeper blue above, pale towards the land
    const sky = x.createLinearGradient(0, 0, 0, H);
    [[0, '#5f9fe8'], [0.2, '#7db4f0'], [0.42, '#a5ccf6'], [0.6, '#cbe1fa'], [0.73, '#e6f0fc'], [1, '#f5f9fe']].forEach(([t, col]) => sky.addColorStop(t, col));
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    // light around the middle of the sky, as on a bright day
    const glow = x.createRadialGradient(560, 430, 0, 560, 430, 620); glow.addColorStop(0, 'rgba(255,255,255,.34)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    // thin high clouds, drawn as soft streaks
    const streak = (cx, cy, rx, ry, a, tilt = 0) => { x.save(); x.translate(cx, cy); x.rotate(tilt); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.6, `rgba(255,255,255,${a * 0.45})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); };
    for (let i = 0; i < 26; i++) streak(rnd() * W, 40 + rnd() * 330, 150 + rnd() * 330, 8 + rnd() * 22, 0.10 + rnd() * 0.16, -0.05 + rnd() * 0.04);
    for (let i = 0; i < 10; i++) streak(rnd() * W, 380 + rnd() * 200, 220 + rnd() * 300, 10 + rnd() * 16, 0.10 + rnd() * 0.12, -0.03);
    // far mountains: a ridge line made of a few gentle rises and fine roughness
    // smooth unevenness: a few waves of different lengths, each with its own random heights
    const waves = lens => lens.map(([len, amp]) => { const n = Math.ceil((W + 80) / len) + 2, v = Array.from({ length: n }, () => (rnd() - 0.5) * 2 * amp); return px => { const t = (px + 40) / len, i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return v[i] * (1 - u) + v[i + 1] * u; }; });
    const ridge = (base, peaks, lens, col, blur) => {
      const ws = waves(lens);
      const y = px => { let v = base; for (const [cx, h, w] of peaks) v -= h * Math.exp(-(((px - cx) / w) ** 2)); for (const f of ws) v += f(px); return v; };
      x.save(); x.filter = `blur(${blur}px)`; x.fillStyle = col; x.beginPath(); x.moveTo(-20, H); for (let px = -20; px <= W + 20; px += 2) x.lineTo(px, y(px)); x.lineTo(W + 20, H); x.closePath(); x.fill(); x.restore();
    };
    ridge(772, [[708, 128, 62], [690, 60, 150], [560, 40, 120], [380, 52, 150], [120, 30, 150], [940, 66, 90]], [[240, 16], [96, 9], [38, 4.5], [15, 1.8]], 'rgba(158,183,217,.72)', 2.2);
    ridge(798, [[60, 44, 140], [300, 26, 130], [540, 36, 170], [830, 40, 150], [1000, 56, 80]], [[200, 12], [80, 7], [30, 3.5], [12, 1.4]], 'rgba(178,199,226,.80)', 1.8);
    // haze lying on the land, thicker towards the bottom
    const haze = x.createLinearGradient(0, 690, 0, H); haze.addColorStop(0, 'rgba(244,248,253,0)'); haze.addColorStop(0.22, 'rgba(244,248,253,.55)'); haze.addColorStop(0.5, 'rgba(246,249,253,.86)'); haze.addColorStop(1, 'rgba(250,252,255,.97)');
    x.fillStyle = haze; x.fillRect(0, 690, W, H - 690);
    for (let i = 0; i < 9; i++) streak(rnd() * W, 800 + rnd() * 120, 300 + rnd() * 300, 14 + rnd() * 16, 0.22 + rnd() * 0.16);
    // the warm line between the two words
    x.save(); x.translate(520, 520); x.rotate(-0.016); x.filter = 'blur(7px)';
    const line = x.createLinearGradient(-500, 0, 500, 0); line.addColorStop(0, 'rgba(240,122,104,0)'); line.addColorStop(0.12, 'rgba(240,128,110,.78)'); line.addColorStop(0.8, 'rgba(240,128,110,.74)'); line.addColorStop(1, 'rgba(240,122,104,0)');
    x.fillStyle = line; x.beginPath(); x.ellipse(0, 0, 480, 7, 0, 0, 7); x.fill(); x.restore();
    // the words: tall, heavy, condensed
    x.fillStyle = '#17181c'; x.textBaseline = 'alphabetic'; x.font = '900 322px "Icon Serif"'; x.letterSpacing = '5px';
    const squeeze = 630 / x.measureText('EVENT').width;
    const word = (t, baseline) => { const w = x.measureText(t).width * squeeze; x.save(); x.translate((W - w) / 2 + 2, baseline); x.scale(squeeze, 1); x.fillText(t, 0, 0); x.restore(); return Math.round(w); };
    window.widths = [word('EVENT', 479), word('NEWS', 796), squeeze.toFixed(3)];
  });
  console.log('widths of the words and the squeeze:', await p.evaluate(() => window.widths.join(', ')));
  await p.locator('#c').screenshot({ path: path.join(out, 'icon-1024.png') });
  // the smaller sizes, scaled down smoothly from the same drawing
  for (const size of [512, 192, 180]) {
    const data = await p.evaluate(size => { const s = document.createElement('canvas'); s.width = s.height = size; const y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; let src = document.getElementById('c'), w = 1024; while (w / 2 >= size) { const h = document.createElement('canvas'); h.width = h.height = w / 2; const z = h.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(src, 0, 0, w / 2, w / 2); src = h; w /= 2; } y.drawImage(src, 0, 0, size, size); return s.toDataURL('image/png').split(',')[1]; }, size);
    fs.writeFileSync(path.join(out, `icon-${size}.png`), Buffer.from(data, 'base64'));
  }
  await b.close();
})();
