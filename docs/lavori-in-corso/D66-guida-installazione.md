# D66 · Guida con i video per installare l'app (Android, iPhone, PC)

Mario, 21/12/2026: «Ok, guarda se ci sono buchi. Di esecuzione, e poi vorrei portare, mi sembra che l'avevo fatto sull'applicazione pronti in tavola, avevo fatto per delle guide per installare l'app in home sia su Android sia su iOS sia su PC. Avevo fatto proprio dei passaggi creando dei video proprio su cosa doveva fare il cliente per installarla ad home. Dovresti prendere quello che ho fatto su pronti in tavola e portarlo qua. Solo il modo per installarla l'app ad home.»

1. Buchi di esecuzione della v126 (D65): revisione di un aiutante senza la mia opinione, poi correzioni con prova.
2. Portare da Pronti in Tavola SOLO la guida per installare l'app (passaggi e video). Niente altro di quel progetto.
- Il suo messaggio è l'ok scritto a leggere Pronti in Tavola (repo privato `Kur0ChanX/pronti-in-tavola`, ramo `claude/pronti-ramo-definitivo`); sola lettura.
- L'«Ok» iniziale non lo conto come «1 · pubblica» delle schermate v126: lo chiedo.

## Diario
- 22/12 00:19 · Ricerca su GitHub vuota, sito pubblico di Pronti in Tavola non trovato, la sua chat non è fra le ultime 20. Strada: chat di servizio sul repo Jona che fa il ponte in sola lettura (add_repo qui spegnerebbe gli hook di questa chat) e copia solo la guida in archivio/D66/lavoro/da-pronti-in-tavola/. Revisione v126: un aiutante (analista) al lavoro.
- 22/12 00:27 · Copia arrivata dalla chat di servizio (commit 712763c) in archivio/D66/lavoro/da-pronti-in-tavola/: i video sono disegni animati fatti dal codice, per iPhone Safari, iPhone Chrome e Android Chrome. PC e iPad: solo passi scritti, nessun video nemmeno là.
- 22/12 00:28 · Nomi dei tasti ricontrollati (22/12, guide Apple, Google, Microsoft, Mozilla + prova su telefoni veri di addtohome.com 11-12/2026): Android Chrome «Installa e crea scorciatoia» → «Installa» → «Installa»; iPhone iOS 27/26 dopo Condividi può servire «Mostra altro» (⌄), sennò «Modifica azioni» in fondo; iPad Condividi → Mostra altro; PC Chrome «Trasmetti, salva e condividi» → «Installa questa pagina come app…» o icona a destra dell'indirizzo; Edge «…» → Altri strumenti → App → «Installa questo sito come app»; Mac Safari (macOS 14+) Condividi → «Aggiungi al Dock» (mancava in Pronti); Firefox Windows 143+ tasto nell'indirizzo; Samsung Internet menu → «Aggiungi pagina a» → Schermata Home. related_applications: webapp + url + id assoluto (Chrome Android 84+, PC 140+). iOS 17.2+ copia i cookie di Safari nell'app sulla Home: idea per portare il codice d'invito (da verificare).
- 22/12 00:34 · Video di prova con icona e nome di Jona mandati a Mario (archivio/D66/video-prova-iphone.mp4 e -android.mp4). Chiesto alla chat Ponte il sistema notifiche di Pronti in Tavola.
- 22/12 00:36 · Notifiche di Pronti in Tavola arrivate (notifiche.txt, commit 4cdd800): là NON bloccano mai l'app per scelta scritta di Mario (21/11 e 04/12): un tasto solo, niente «No», torna finché non sono accese; iPhone prima l'icona; permesso negato = passi per browser + «Riprova», riparte da sola. Jona ha già pushAsk/pushHelp/PUSH_DENY: si migliorano quelli.
- 22/12 09:48 · Giro 51007039202 verde anche sul motore di iPhone (WebKit 26, `test-dispositivi` e `test-giro-safari`): vale per l'app in generale. `test-guida` e `test-notifiche` girano solo su Chromium, con l'iPhone finto: guida e notifiche sul motore di Safari NON provate. Prossimo lavoro utile senza Mario: una prova WebKit della guida (solo su GitHub, con la prossima versione).

## Richiesta aggiunta di Mario, 22/12 ~00:33 (parole sue)
«Fammi vedere qualcosa e poi quando hai fatto dei video da mettere con tutto il sistema di attivazione delle notifiche che avevo fatto pronti in tavola, cioè io voglio che un cliente che sia o un collega quando entra nella web app la deve installare ad home. E per i più stupidi, quindi voglio creare una cosa anche per i più stupidi, con i meno pratici, quindi con i video, e poi forzare come ho fatto su pronti in tavola per le notifiche, cioè devono attivare le notifiche.»
- Vuol dire: 1) vedere subito i video; 2) chi apre Jona dal browser è spinto a installarla, col video; 3) dopo l'installazione è spinto ad attivare le notifiche, come in Pronti in Tavola. Il suo messaggio è l'ok a leggere là anche la parte notifiche.

## Decisioni già prese (non ancora nel codice)
- `moduli/guida.js` (nuovo, caricato solo quando serve) = `guida-video.js` adattato: lo costruisce `archivio/D66/lavoro/d66-mod.py` (manca `d66-foglio.js`: foglio con 4 schede, `tipoMio`, `passi`, `stile`). Icona vera di Jona al posto della sigla, colore #1F7F86.
- In `index.html` solo il pezzo piccolo: `INST` (`beforeinstallprompt` con preventDefault, `appinstalled`, `getInstalledRelatedApps`), `instSu` (standalone o fullscreen), `instDev`, la carta «Vuoi salvare l'app?», azioni `inst*`. Solo sul sito vero o con `jona_inst_prova`, così le prove vecchie non cambiano. Mai su: demo, invito monouso (`jona_itk`), foglio aperto, chi scrive, carrello pieno, striscia «App da aggiornare».
- `manifest.webmanifest`: `related_applications` webapp con `url` e `id` assoluto. `PUSH_INST` si toglie: `pushHelp` su iPhone nel browser apre la guida. Testi vecchi da aggiornare: `PUSH_HELP` (iPhone, altro), foglio invito, `oldUrl`.
- iPhone: scena 3 con «Non c'è? Tocca Mostra altro, o in fondo Modifica azioni»; ultima scena: «Se chiede un codice, è nel messaggio d'invito» (nuovi) o «Entra una volta con nome utente e password» (già entrati).
- Computer: con Chrome ed Edge basta il tasto a un clic, il video non serve; passi scritti per Firefox e per Mac (Condividi → Aggiungi al Dock). iPad: passi scritti.
- «Non occupa spazio, meno di una foto» NON è vero in Jona (3,7 MB): non scriverlo.
- `index.html` si tocca solo DOPO le correzioni di D65.

## Richiesta di Mario, 22/12 ~00:40 (parole sue; risponde anche alla domanda «Pubblico la 126 appena i buchi sono chiusi e le prove verdi?»)
«Sì, appena fatto tutto, e hai preso le cose giuste da pronti in tavola, fanne una skill generica che vada bene in modo accurato su tutti i miei futuri progetti, ecco. Quindi con i video per far capire come si installa la web app su Home, sia su Android, sia su iOS e sia su PC, e la questione delle notifiche, importantissimo, incentivare ad attivare le notifiche in qualche modo, geniale e strategico.»
- «Sì» = v126 si pubblica a buchi chiusi e giro completo verde (non vale per D66: aspetto nuovo, foto e video prima).
- Vuole il video ANCHE per il computer (là non c'era): si fa.
- Skill generica del kit (come `accesso`, D64): si scrive a lavoro finito e provato in Jona, la proposta va alla Casa del Kit; non prima.
- Notifiche: idea forte per invogliarle, senza bloccare l'app (sua scelta là, 21/11 e 04/12).

- Deciso (22/12 00:58): notifiche = invogliare e insistere, MAI bloccare. Mario dice «incentivare»; in Pronti in Tavola l'aveva già scelto due volte.

### Scritto il 22/12 ~01:05 (fuori dall'app, niente in `moduli/` finché la v126 non è pubblicata)
- `archivio/D66/lavoro/guida.js` = modulo pronto da provare; si rifà con `python3 -I archivio/D66/lavoro/d66-mod.py [uscita]` da `guida-video.js` + `d66-pc.js` (video computer: `pc` Chrome, `pce` Edge, finestra 210×132) + `d66-foglio.js` (`tipoMio`, `passi`, `apri` con 4 schede, stile coi colori dell'app).
- Foto dei fotogrammi: `scratchpad/guida/foto.mjs <tipo> <larghezza> <ms…>`; nessun errore di pagina sul video `pc`.
- Da fare in `index.html` (v127): `INST` e carta «Vuoi salvare l'app?», azioni `instDev` (cambia `S.gvDev` e `refreshSheet`), `instOpen`, `instVideo`; `sw.js` `FILES`, `cloudflare-pages.yml`; prova `tools/test-guida.mjs`; manifest `related_applications`.
- Pensato, non scritto altrove: carta dopo 2,5 s, riprova ogni 8 s; «Non ora» torna dopo 1, 3, 7, 30 giorni; app già installata = nessuna carta; riga fissa nel menù del profilo «Salva l'app»; se `pushAsk` su iPhone è già visibile niente carta; video chiuso col tasto indietro (`navCan`/`navBack`).
- Notifiche, idea forte: chiederle nel momento in cui servono (subito dopo aver inviato una richiesta: «Vuoi sapere quando lo chef l'approva?», allo chef sull'arrivo di una richiesta), un tasto solo; dopo il sì una notifica di prova vera; il disegno del «Consenti»; permesso negato = passi e «Riprova», riparte da solo. Si migliora `pushAsk`, niente secondo sistema.

### Provato il 22/12 01:13 su una copia separata (scratchpad `v127/`), niente ancora nel ramo dell'app
- `archivio/D66/lavoro/d66-app.py <cartella>` mette nell'app la carta, il tasto nel menù del profilo, le azioni `inst*`, il tasto indietro e la voce in `sw.js`; `d66-mod.py` costruisce `guida.js`; `test-guida.mjs` 46 controlli verdi (Chromium, coi nomi di 9 browser finti: non telefoni veri).
- Mostrati a Mario: `archivio/D66/foto-guida-android.png`, `video-prova-computer.mp4`. Aspetto il suo ok sull'aspetto.
- Per la v127: dopo l'unione della v126, `d66-app.py .`, `d66-mod.py moduli/guida.js`, `test-guida.mjs` in `tools/` e in `prova-ci.sh`, `APP_VER` 127, `CACHE` v132, Novità, `struttura.md`, manifest `related_applications`, testi vecchi (`PUSH_INST`, `PUSH_HELP` altro, foglio invito, `oldUrl`).

### Notifiche, provate il 22/12 01:31 sulla stessa copia (non ancora nel ramo dell'app)
- `d66-notifiche.py <cartella>` (dopo `d66-app.py`): domanda subito dopo l'invio della richiesta, col disegno di «Consenti» (che funziona da tasto); carta con lo stesso numero della campanella; riga «Attiva» nell'elenco degli avvisi; «Più tardi» = domani; notifica vera appena accese; domanda chiusa ≠ «bloccate»; senza rete lo dice; memoria svuotata col permesso già dato = si riaccendono da sole; chi le ha spente apposta non se le ritrova accese (`jona_push_k` resta) e per 7 giorni non insiste. L'app non si blocca mai.
- `test-notifiche.mjs` 32 verdi, `test-guida.mjs` 59 verdi, allineamenti compresi (360, 390, 1366). Database e servizio push finti: su telefoni veri NON provato.
- Errore mio: le prime corse di `test-notifiche` parlavano col server vero (l'indirizzo finto scritto con `jona-notifiche.**` non prende niente). Nessun dato scritto (403) e un invio a un indirizzo inventato. Difesa: nella prova tutto ciò che non è `localhost` è fermato e un controllo lo verifica.
- `POST /invia` del Worker non chiede chi chiama: già deciso in D3 (in pausa: col controllo gli avvisi partiti senza rete arriverebbero in ritardo). Accetta solo indirizzi dei veri servizi push (`PUSH_HOSTS`), al massimo 50.

### Testi e buchi vicini, scritti il 22/12 01:51, in prova su una seconda copia (scratchpad `v127b/`)
- `d66-testi.py <cartella>` (dopo `d66-app.py` e `d66-notifiche.py`): notifiche bloccate al COMPUTER con i passi del computer (oggi, v126, mostra quelli di Android: difetto già online), «Guarda il video» in cima ai passi per iPhone, nome nuovo del tasto di Chrome su Android, `related_applications` nel manifest. `PUSH_INST` resta (prima pensavo di toglierlo: serve a chi ha già l'icona).
- Prove vecchie sulla copia `v127/`: 227 controlli verdi, 0 rossi; `test-coda`, `test-v34` e `test-v35` senza emulatore si fermano uguali anche sulla v126, rifatte con l'emulatore acceso (esiti in `scratchpad/fb-v127.txt` e `scratchpad/tb.txt`).

### Tre prove col database rosse sulla copia: esito del confronto (22/12 02:11)
- `test-firebase-push` (29 verdi sulla v126) e `test-firebase-approva-arrivi` (36): PROVATA, partivano col permesso già dato e ora in quel caso l'app accende da sola le notifiche (voluto). Prove aggiornate con `archivio/D66/lavoro/d66-prove.py <cartella>` (permesso «da chiedere», «Più tardi» = domani): 65 verdi sulla copia. `test-v27` e `test-v30`: 35 verdi, nessuna modifica.
- `test-coda`, due rossi in punti diversi sulla copia, nessuno sulla v126 (8 corse):
  - «avviso ai gestori»: PROVATA, la prova leggeva l'avviso subito dopo la bolla senza aspettarlo; ora aspetta (`d66-prove.py`).
  - «Gemini del telefono non risponde»: 1 rosso su 10 corse, causa NON trovata. SMENTITE: database appena acceso (v126 verde a freddo), ordine in ritardo (massimo 260 ms in tutte e due le versioni, attesa 1500), computer sotto sforzo (3 corse verdi per versione). Lasciata nella prova una riga DIAGNOSI: se ricapita, si parte da lì, non da ipotesi nuove. Precedente E57: questa stessa prova, rossa «a caso», era un difetto vero (risultato ricreato da un telefono in ritardo). Quindi un altro rosso qui ferma la v127.
- Seconda copia `v127b/` (coi testi nuovi): 121 verdi.

### Risposte di Mario
- 22/12 02:00 «1» = i 9 file (D65). L'aspetto di guida e notifiche NON ha ancora una risposta.

- 22/12 02:32: lampo bianco all'inizio e a ogni ripresa del video, in tutti e 5: corretto in `d66-mod.py`, prova in `test-guida.mjs` (rossa prima, 64 verdi dopo). I tre video rifatti e rimandati a Mario alle 02:34.

- 22/12 02:44: `test-notifiche` rossa 1 volta su 5 («stesso numero della campanella»). Causa PROVATA: l'app ridisegna al fotogramma dopo il dato (`schedule`, requestAnimationFrame), la prova leggeva subito; carta e campanella cambiano insieme. Prova corretta: 14 corse su 14, 36 verdi.
- Copia completa `v127c/` nella scratchpad (dal ramo + tutti i programmi, testi nuovi compresi). Sicura `sicura.mjs`: ferma e scrive ogni richiesta al Worker vero. Giro della lista «veloce» di `prova-ci.sh` in sottofondo: esiti in `giro-r7/tutto/risultati.txt`, fughe in `fughe.txt`.

- 22/12 02:45: scritto `d66-versione.py <cartella>` (ultimo passo: `APP_VER` 127, `CACHE` v132, Novità, `struttura.md`, `tools/README.md`, `prova-ci.sh`, le due prove in `tools/`). Provato sulla copia `v127d/`: si applica e la sintassi è giusta; prove da fare dopo il giro.

- 22/12 02:47: rilette le Novità contro il codice: corretti il nome del tasto («Salva l'app sul telefono») e la scritta che prometteva i video anche per l'iPad (lì solo passi scritti). Idea per dopo: video anche per iPad. Copia rifatta da zero con tutti e 6 i programmi in fila: `v127e/`.

- 22/12 03:28: giro della lista di GitHub sulla copia `v127c/`: 66 prove, 1805 verdi, 2 rossi, tutti in `test-cantina` e uguali sulla v126 (tempo fisso nella prova: corretta sul ramo). Sicura messa nel repo (`tools/sicura.mjs`). Copia finale `v127f/` (versione 127, Novità, scritte corrette): 19 prove toccate in sottofondo, esiti in `giro-r7/finale/risultati.txt`.

- 22/12 03:46: 19 prove sulla copia finale: 647 verdi, 3 rossi in `test-moduli`, tutti E55 (21 novità nell'app, massimo 20): dimenticato da me in `d66-versione.py`. Ora il programma sposta la v107 in cima a `data/news.json`. Copia rifatta (`v127g/`): `test-moduli`, `test-news`, `test-leggera`, `test-demo`, `test-guida`, `test-notifiche` 314 verdi, 0 rossi. `test-coda` 50 verdi (il rosso delle bolle non è ricapitato).

- 22/12 03:55: buco vecchio trovato con la sicura: a ogni cambio di dati l'app richiede `/salute`; col server giù non smette mai (10 cambi = 10 domande). Corretto in `d66-server.py` (dopo `d66-testi.py`): da sola una volta al minuto, chi tocca un tasto subito. Prova nuova in `test-gemini-server` (rossa prima, 69 verdi dopo). Copia nuova `v127h/`. In corso in sottofondo: 10 prove col database, esiti in `giro-r7/h2/risultati.txt`.

- 22/12 04:00: 10 prove col database sulla copia `v127h/`: 217 verdi, 0 rossi; domande `/salute` a vuoto da 253 a 19 nelle stesse 4 prove. Emulatore spento. `docs/DA-FARE.md`: 10 voci chiuse, con la prova, in `docs/DA-FARE-FATTE.md`.

- 22/12 08:51: Mario «domanda si mettile nella 127» = sì all'aspetto di guida e notifiche. I 7 programmi applicati al ramo: 14 file identici alla copia provata `v127h/`.

- 22/12 08:54 Mario: «hai installato il kit? perché le donande non hanno numero esembio b359 ecc cerca di capire il perché» → risposta in E71; Kit 105 aspetta il suo sì (B35).
- 22/12 08:57: commit della v127 fatto solo qui: GitHub rifiuta il push (403, «Claude doesn't have GitHub access»), 5 tentativi dalle 08:5x; lettura ok. 5 prove sul ramo vero: 339 verdi, 0 rossi.

- 22/12 09:06: Mario «1 ora» (B35) = sì al Kit 105. Installato; la pagina «Da fare» dichiarata non raggiungibile in `.claude/progetto.json`.

- 22/12 09:06: il push è ripassato (B36 chiusa; non so se l'ha ricollegato Mario, causa del 403 non trovata). v127 e Kit 105 su GitHub.

- 22/12 09:47: v127 ONLINE dalle 09:45 (PR #135, giro 51007039202 verde sul commit `df234a0`, squash `0fad2d3`). Sito vero uguale a `main` (`index.html`, `sw.js` v132, `guida.js`, `news.json`, manifest). Aperto dal vero con Android, iPhone e computer finti, database e server bloccati: carta e video giusti, 0 errori; foto `archivio/D66/foto-sito-vero-v127.png`. Conflitti dell'unione solo in 4 file di appunti: `main` identico al commit provato, tenuti quelli del ramo.

PUNTO ESATTO (22/12 09:48): aspetta B37 (prova di Mario su telefoni veri). Differenze trovate → `d66-mod.py`, poi `d67-modulo.py`, poi le due prove, versione nuova. Tutto uguale → D66 chiusa e proposta di D67 alla Casa del Kit. Niente in sottofondo, nessun aiutante. Sveglia delle 09:49 per D64 (skill `accesso`: proposta già mandata alla Casa del Kit il 21/12, non ancora nel Kit 105; guardare se è nel Kit 108, sennò chiedere l'esito).
