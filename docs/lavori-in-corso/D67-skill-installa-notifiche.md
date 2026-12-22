# D67 · Skill generica «installa l'app e accendi le notifiche»

Mario, 22/12/2026 00:37: «Sì, appena fatto tutto, e hai preso le cose giuste da pronti in tavola, fanne una skill generica che vada bene in modo accurato su tutti i miei futuri progetti, ecco. Quindi con i video per far capire come si installa la web app su Home, sia su Android, sia su iOS e sia su PC, e la questione delle notifiche, importantissimo, incentivare ad attivare le notifiche in qualche modo, geniale e strategico.»

## Diario
- 22/12 01:42 · Bozza in `archivio/D67/lavoro/installa-e-notifiche/SKILL.md`. Scritto cosa è provato (browser finti) e cosa no.

- 22/12 03:50 · Modulo generico pronto: `archivio/D67/lavoro/d67-modulo.py` lo ricava da `archivio/D66/lavoro/guida.js` (se l'aspetto cambia: prima `d66-mod.py`, poi lui). Esce `installa-e-notifiche/installa-app.js` (un file solo, colori e carattere suoi). Prova `prova-installa.mjs` su un'app inventata: 35 verdi. Telefoni veri: NON provato.

- 22/12 03:52 · Notifiche in un file pronto: `notifiche-app.js` (scritto a mano, dalle regole provate in Jona) e `prova-notifiche.mjs`, 20 verdi. L'app dà le sue funzioni (`chi`, `chiave`, `salva`, `togli`, `prova`, `persi`, `installa`); il service worker con «push» resta dell'app. Allineamenti misurati solo per `installa-app.js` (360, 390, 1366: nessun problema).
- Decisione (io): Jona NON passa a questi due file. Ha già il suo sistema provato, e riscriverlo sarebbe un rischio senza vantaggi per chi la usa. I file servono ai progetti nuovi.

- 22/12 04:01 · Allineamenti di `notifiche-app.js` misurati dentro la sua prova (360, 390, 1366; anche il foglio «bloccate»): nessun problema, 26 verdi.
- 22/12 09:50 · Ferma fino a B37 (telefoni veri): solo dopo si propone alla Casa del Kit. Idea per la prossima versione: `test-guida` anche su WebKit, che gira solo su GitHub.

PUNTO ESATTO (22/12 04:01): bozza completa in `archivio/D67/lavoro/installa-e-notifiche/` (skill, 2 moduli, 2 prove, esempio). In quest'ordine: 1) v127 online; 2) prova su telefoni veri (Android, iPhone, computer) e correzioni riportate qui; 3) proposta alla Casa del Kit, l'unica che cambia il kit. Se Mario cambia l'aspetto della guida: `d66-mod.py`, poi `d67-modulo.py`, poi le due prove.
