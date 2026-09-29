/* Moja Droga — zrzuty ekranu sekcji Bahasa (ocena wizualna motywu jasnego i ciemnego)
   Uruchomienie: node tools/screenshots.js
   Otwiera aplikacje w widoku telefonu 390x844 i zapisuje PNG do katalogu tymczasowego.
   Zrzuty: lista + sitko poziomu, kartka o pantun, karta wiersza z rymem a-b-a-b (jasno/ciemno).
   Wymaga Chrome/Edge (patrzy tools/cdp.js). */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { launch, sleep } = require('./cdp');
const ROOT = path.join(__dirname, '..');
const PORT = 8123;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html';
  const p = path.join(ROOT, rel);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(p));
});
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await launch();
  const p = await browser.page('about:blank');
  await p.mobile(390, 844, 2);
  await p.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await p.goto('http://127.0.0.1:' + PORT + '/index.html');
  await sleep(3000);
  const shot = async name => {
    const r = await p.send('Page.captureScreenshot', { format: 'png' });
    const f = path.join(os.tmpdir(), name);
    fs.writeFileSync(f, Buffer.from(r.result.data, 'base64'));
    console.log('  ✓ ' + f);
  };
  await p.ev('document.getElementById("bnBhs").click()'); await sleep(900);
  await shot('bhs-1-dom-light.png');
  await p.ev('document.getElementById("bLvl-1").click()'); await sleep(600);
  await shot('bhs-2-sitko-light.png');
  await p.ev('document.getElementById("bLvl-0").click()'); await sleep(400);
  await p.ev("switchBhsGroup('pantun')"); await sleep(700);
  await shot('bhs-3-pantun-kartka-light.png');
  await p.ev('(function(){var g=BHS_GROUPS[1];openBhsItem(g.items[0],bhsKey(g.id,g.items[0].id),g.id);})()'); await sleep(800);
  await shot('bhs-4-karta-rym-light.png');
  await p.ev('document.getElementById("bThemeBtn").click()'); await sleep(600);
  await shot('bhs-5-karta-rym-dark.png');
  await p.ev('document.getElementById("bBackItem").click()'); await sleep(700);
  await shot('bhs-6-dom-dark.png');
  p.close(); browser.kill(); server.close();
})();