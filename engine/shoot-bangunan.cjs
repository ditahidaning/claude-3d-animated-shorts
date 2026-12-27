// node shoot-bangunan.cjs [out.png] [clip.mp4] — sunset bangunan still (2400x1350)
// and, if a second path is given, a 5 s vertical clip (720x1280, 24 fps) via ffmpeg.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const ROOT = __dirname, OUT = process.argv[2] || 'out/bangunan.png', CLIP = process.argv[3] || null;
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
  await page.setViewport({ width: 2400, height: 1350 });
  await page.goto(`http://127.0.0.1:${port}/bangunan.html?w=2400&h=1350&t=2.5`);
  await page.waitForFunction('window.ready', { timeout: 120000 });
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
  await page.screenshot({ path: OUT });
  console.log('wrote', OUT, '2400x1350');
  if (CLIP) {
    const W = 720, H = 1280, FPS = 24, SEC = 5, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bangunan-'));
    await page.setViewport({ width: W, height: H });
    await page.goto(`http://127.0.0.1:${port}/bangunan.html?w=${W}&h=${H}&t=0`);
    await page.waitForFunction('window.ready', { timeout: 120000 });
    for (let i = 0; i < FPS * SEC; i++) {
      await page.evaluate((t) => window.seek(t), i / FPS);
      await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 88 });
    }
    fs.mkdirSync(path.dirname(path.resolve(CLIP)), { recursive: true });
    execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.jpg'),
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-movflags', '+faststart', CLIP], { stdio: 'inherit' });
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('wrote', CLIP, `${W}x${H}`, `${SEC}s`);
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
