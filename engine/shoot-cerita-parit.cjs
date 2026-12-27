// node shoot-cerita-parit.cjs stills <dir> t1 t2 ...   — cek framing
// node shoot-cerita-parit.cjs render <out.mp4> [fps]    — render vertikal 720x1280 (video saja)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const ROOT = __dirname, MODE = process.argv[2] || 'stills';
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.glb':'model/gltf-binary' };
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/opt/meta-chromium/chrome'].find(f => fs.existsSync(f));
(async () => {
  const srv = http.createServer((q,r)=>{ const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
    r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
  const port = srv.address().port;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
    args: ['--no-sandbox','--disable-dev-shm-usage','--enable-gpu','--ignore-gpu-blocklist',
      ...(process.platform==='linux' ? ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] : [])] });
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  const W = +(process.env.RW||720), H = +(process.env.RH||1280);
  await page.setViewport({ width: W, height: H });
  await page.goto(`http://127.0.0.1:${port}/cerita-parit.html?w=${W}&h=${H}&t=2`);
  await page.waitForFunction('window.ready', { timeout: 120000 });
  const total = await page.evaluate(() => window.TOTAL);
  console.log('TOTAL', total);
  if (MODE === 'stills') {
    const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
    for (const ts of process.argv.slice(4)) {
      const t = +ts;
      await page.evaluate((t) => window.seek(t), t);
      await page.screenshot({ path: path.join(dir, `t${String(t).replace('.','_')}.png`) });
      console.log('still', t);
    }
  } else {
    const OUT = process.argv[3], FPS = +(process.argv[4] || 20);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cerita-'));
    const n = Math.ceil(total * FPS), t0 = Date.now();
    const F0 = +(process.env.F0||0), F1 = +(process.env.F1||n);
    const dir2 = process.env.FRAMEDIR || dir; fs.mkdirSync(dir2,{recursive:true});
    for (let i = F0; i < F1; i++) {
      await page.evaluate((t) => window.seek(t), i / FPS);
      await page.screenshot({ path: path.join(dir2, `f${String(i).padStart(5,'0')}.jpg`), type: 'jpeg', quality: 88 });
      if (i % 100 === 0) console.log(i, '/', n, Math.round((Date.now()-t0)/1000) + 's');
    }
    if (process.env.FRAMEDIR) { console.log('frames done', F0, F1); await browser.close(); srv.close(); return; }
    fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
    execFileSync('ffmpeg', ['-y','-framerate',String(FPS),'-i',path.join(dir,'f%05d.jpg'),
      '-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-movflags','+faststart',OUT], { stdio: 'inherit' });
    fs.rmSync(dir, { recursive: true, force: true });
    console.log('wrote', OUT, `${W}x${H}`, total + 's', FPS + 'fps');
  }
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
