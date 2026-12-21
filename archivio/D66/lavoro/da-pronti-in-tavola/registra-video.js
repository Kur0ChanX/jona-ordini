// Registra in mp4 i video della guida, uno per tipo di telefono, fermando il disegno a ogni fotogramma (velocità vera).
// Gli mp4 servono solo a farli vedere: nell'app il video è il disegno animato di guida-video.js.
// Uso: node registra-video.js <cartella di uscita> [27,26,18,cr,an,anc]   (an = Android scuro, anc = Android chiaro)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const { execFileSync } = require('child_process');
const [OUT, SOLO] = process.argv.slice(2);
if (!OUT) { console.log('Uso: node registra-video.js <cartella> [27,26,18,cr,an,anc]'); process.exit(2); }
const UA = v => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${v} Mobile/15E148 Safari/604.1`;
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const VERSIONI = { 27: ['Version/27.1', 'iPhone con iOS 27 · Safari'], 26: ['Version/26.2', 'iPhone con iOS 26 · Safari'],
  18: ['Version/18.6', 'iPhone con iOS 18 o più vecchio · Safari'], cr: ['CriOS/140.0', 'iPhone · Chrome'],
  an: ['', 'Android · Chrome · tema scuro'], anc: ['', 'Android · Chrome · tema chiaro'] };
const FPS = 20;
(async () => {
  const b = await chromium.launch();
  for (const k of Object.keys(VERSIONI).filter(k => !SOLO || SOLO.split(',').includes(k))) {
    const [ua, nome] = VERSIONI[k], an = k === 'an' || k === 'anc';
    const c = await b.newContext({ viewport: an ? { width: 412, height: 915 } : { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: an ? UA_ANDROID : UA(ua), colorScheme: k === 'an' ? 'dark' : 'light' });
    const p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto('file://' + path.join(__dirname, 'pagina-di-prova.html'));
    await p.addStyleTag({ content: '.gv-volante { top: 44px !important; animation: none !important; } #scritta-lavoro { position: fixed; top: 0; left: 0; right: 0; z-index: 99999; background: #1d1d1f; color: #fff; font: 700 15px system-ui; padding: 8px 10px; text-align: center; }' });
    await p.evaluate(([t, an]) => { GuidaIPhone.prova(); GuidaIPhone.apriVolante(an ? { tipo: 'an' } : {});
      const d = document.createElement('div'); d.id = 'scritta-lavoro'; d.textContent = `VIDEO DI PROVA · ${t}`; document.body.appendChild(d); }, [nome, an]);
    await p.evaluate(() => document.fonts.ready);
    const giro = await p.evaluate(() => GuidaIPhone.scene(document.querySelector('.gv').dataset.gv).reduce((a, s) => a + s[3], 0));
    const dir = path.join(OUT, `fotogrammi-${k}`); fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(giro / 1000 * FPS);
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => GuidaIPhone.fotogramma(document.querySelector('.gv'), t), i * 1000 / FPS);
      await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) });
    }
    const mp4 = path.join(OUT, `video-guida-${k}.mp4`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', mp4]);
    console.log(`${k}: ${n} fotogrammi, ${(giro / 1000).toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB, errori: ${err.length ? err.join(' | ') : 'nessuno'}`);
    await c.close();
  }
  await b.close();
})();
