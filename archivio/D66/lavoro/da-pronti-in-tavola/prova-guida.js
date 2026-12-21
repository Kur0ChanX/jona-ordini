// Prova della guida da sola (senza l'app): node prova-guida.js
const { chromium } = require('playwright'), path = require('path');
const u = v => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${v} Mobile/15E148 Safari/604.1`;
const V = ['Version/27.1', 'Version/26.2', 'Version/18.6', 'CriOS/140.0'];
let rossi = 0; const ok = (nome, si, altro = '') => { if (!si) rossi++; console.log(`${si ? 'VERDE' : 'ROSSA'} · ${nome}${si ? '' : ' · ' + JSON.stringify(altro)}`); };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: u(V[1]) });
  const p = await c.newPage(), errori = []; p.on('pageerror', e => errori.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'pagina-di-prova.html'));
  const passi = await p.evaluate(uu => uu.map(x => GuidaIPhone.passiIPhone(x).passi.length), V.map(u));
  ok('guida a figure: 4, 4, 3, 3 passi (iOS 27, 26, 18, Chrome)', passi.join() === '4,4,3,3', passi);
  const tipi = await p.evaluate(uu => uu.map(x => GuidaIPhone.tipoVideo(x)), V.map(u));
  ok('ogni iPhone ha il suo video', tipi.join() === '27,26,18,cr', tipi);
  const and = await p.evaluate(() => ['Chrome/143.0.0.0 Mobile Safari/537.36', 'Chrome/120.0.0.0 Mobile Safari/537.36', 'SamsungBrowser/28.0 Chrome/143.0.0.0 Mobile Safari/537.36'].map(x => GuidaIPhone.tipoAndroid('Mozilla/5.0 (Linux; Android 16) ' + x)));
  ok('video Android solo con Chrome 130 o più nuovo', and.join() === 'an,,', and);
  ok('dentro Instagram niente video', await p.evaluate(() => GuidaIPhone.tipoVideo('Mozilla/5.0 (iPhone) Instagram 300.0')) === '');
  const durate = await p.evaluate(() => ['27', '26', '18', 'cr', 'an'].map(t => GuidaIPhone.scene(t).map(s => s[3])));
  ok('5 scene per video, ognuna più corta di quella prima', durate.every(d => d.length === 5 && d.every((x, i) => !i || x < d[i - 1])), durate);
  await p.click('[data-a="gv-apri"]');
  ok('«Guarda come si fa» apre un video solo', await p.locator('.gv-volante').count() === 1);
  await p.waitForTimeout(300); await p.click('.gv-volante .gv-tel'); const f1 = await p.evaluate(() => GuidaIPhone.stato().fermo);
  await p.click('.gv-volante .gv-dida'); const f2 = await p.evaluate(() => GuidaIPhone.stato().fermo);
  ok('un tocco ferma, un altro continua', f1 && !f2, [f1, f2]);
  await p.click('.gv-chiudi'); ok('la ✕ chiude il video', await p.locator('.gv-volante').count() === 0);
  const probl = await p.evaluate(async uu => {
    GuidaIPhone.prova(); await document.fonts.ready; const out = [];
    for (const x of [...uu, 'an']) {
      GuidaIPhone.apriVolante(x === 'an' ? { tipo: 'an' } : { ua: x }); const el = document.querySelector('.gv'), S = GuidaIPhone.scene(el.dataset.gv), v = el.dataset.gv;
      let t = 0;
      for (let i = 0; i < S.length; i++) {
        t += S[i][3]; GuidaIPhone.fotogramma(el, t - 150); GuidaIPhone.stringi(el);
        if (S[i][2]) { const m = /translate\(([\d.-]+) ([\d.-]+)\)/.exec(el.querySelector('.gv-dito').getAttribute('transform')); if (!m || Math.hypot(m[1] - S[i][2][0], m[2] - S[i][2][1]) > 1) out.push(`${v} scena ${i + 1}: il dito non è sul tasto`); }
        const g = el.querySelectorAll('.gv-s')[i], lista = g.querySelector('.gv-lista'), dy = lista ? +(/translate\(0 (-?[\d.]+)/.exec(lista.getAttribute('transform')) || [0, 0])[1] : 0;
        for (const tx of g.querySelectorAll('text')) {
          const bb = tx.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2, nella = tx.closest('.gv-lista');
          if (nella && (cy + dy < 74 || cy + dy > 204)) continue;
          if (bb.x < 6.5 || bb.x + bb.width > 113.5) out.push(`${v} scena ${i + 1}: «${tx.textContent}» esce dal telefono`);
          const box = [...g.querySelectorAll('rect')].map(r => r.getBBox()).filter(r => r.width < 100 && r.width > bb.width * .5 && r.x <= cx && cx <= r.x + r.width && r.y <= cy && cy <= r.y + r.height).sort((a, z) => a.width * a.height - z.width * z.height)[0];
          if (box && (bb.x < box.x + 1 || bb.x + bb.width > box.x + box.width - 1)) out.push(`${v} scena ${i + 1}: «${tx.textContent}» esce dal riquadro`);
          for (const ic of g.querySelectorAll('rect, path, circle')) { if (ic.closest('.gv-lista') !== nella) continue;
            const q = ic.getBBox(); if (q.width > 14 || q.height > 14 || q.width < .5) continue;
            if (q.x < bb.x + bb.width && bb.x < q.x + q.width && q.y < bb.y + bb.height && bb.y < q.y + q.height) out.push(`${v} scena ${i + 1}: «${tx.textContent}» tocca un'icona`); }
        }
      }
    }
    return out;
  }, V.map(u));
  ok('dito sul tasto e scritte dentro i riquadri, in tutti i video', !probl.length, probl);
  ok('nessun errore nella pagina', !errori.length, errori);
  await b.close(); process.exit(rossi ? 1 : 0);
})();
