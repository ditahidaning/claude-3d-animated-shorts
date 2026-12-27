// node shoot-bu-guru.cjs [out.png] [variants] — PNG still of the buGuru preset (bu-guru.html)
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = __dirname, OUT = process.argv[2] || 'out/bu-guru.png', VARIANTS = process.argv[3] === 'variants';
const W = VARIANTS ? 1600 : 1080, H = VARIANTS ? 1200 : 1350;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/opt/meta-chromium/chrome'].find(f => fs.existsSync(f));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const port = srv.address().port;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-gpu', '--ignore-gpu-blocklist',
      ...(process.platform === 'linux' ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await page.setViewport({ width: W, height: H });
  await page.goto(`http://127.0.0.1:${port}/bu-guru.html?w=${W}&h=${H}${VARIANTS ? '&variants=1' : ''}`);
  await page.waitForFunction('window.ready', { timeout: 120000 });
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
  await page.screenshot({ path: OUT });
  console.log('wrote', OUT, `${W}x${H}`);
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
