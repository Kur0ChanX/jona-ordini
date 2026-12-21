# Guida «salva l'app sulla schermata Home», presa da Pronti in Tavola (D66)

Copia del 21/12/2026, letta in sola lettura (ramo `claude/pronti-ramo-definitivo`, commit `4185f4b`). Nomi, indirizzo, marchio e colori di quell'app tolti: al loro posto `NOME APP`, `NA`, `indirizzo-app…`, `CHI GESTISCE`, grigio-blu `#334155`.

**Da sapere subito**
- I «video» NON sono file: sono disegni animati fatti dal codice. Vanno senza rete e sono nitidi su ogni schermo.
- Il video c'è per **iPhone** e per **Android con Chrome**. Per **PC e iPad ci sono solo i passi scritti**: Mario li ricorda col video, ma nel codice non c'è. Per l'iPad era previsto e non è stato fatto.

## File
| Qui | Da dove viene | Cos'è |
|---|---|---|
| `guida-video.js` | `guida-iphone.js` | disegni, video, scelta del telefono; gira da solo |
| `guida.css` | pezzi di `style.css` | stile; colori in cima (`--g-…`) |
| `invito-salva-app.txt` | pezzi di `app.js` | invito, passi scritti, tasto a un tocco; da solo NON gira |
| `registra-video.js` | `tools/video-guida-iphone.js` | registra gli mp4 da far vedere |
| `prova-guida.js` | pezzi di `tools/prova.js` | prova della guida da sola (10 controlli) |
| `pagina-di-prova.html` | nuova | pagina neutra per prova e registratore |
| `esempio-video.jpg` | nuova | fotogrammi: iPhone sopra, Android sotto |

Provato qui il 21/12: `node prova-guida.js` 10 su 10 verdi; i 6 video registrati senza errori (circa 15 s e 100 KB l'uno). Non provato: telefoni veri.

## Quando compare
1. 2,5 s dopo l'apertura sale in basso una carta piccola, senza velo scuro: **«Vuoi salvare l'app sul telefono?»** (sul computer / sull'iPad). Righe: «Non occupa spazio: meno di una foto» · «Si apre con un tocco, gratis» · «Ti avvisa quando il tuo ordine è pronto». Tasti: «Non ora» · «Sì, salvala».
2. Mai sopra un foglio aperto né mentre la persona scrive (riprova dopo 8 s); prima viene il nome della persona.
3. «Non ora», «Più tardi» e la ✕ del video = torna domani.
4. «Sì, salvala» → la strada giusta per quel telefono (tabella sotto).
5. Già dentro l'app salvata: niente invito, solo le notifiche. App già salvata ma link aperto nel browser (solo Chrome Android): «Ce l'hai già!».
6. Un posto fisso resta sempre: carta «Salva l'app sul telefono» con 4 schede (iPhone, Android, iPad, Computer), anche per chi ha un telefono non riconosciuto.

## Come riconosce il telefono
| Caso | Come | Cosa mostra |
|---|---|---|
| Chrome dà il tasto (Android, PC) | evento `beforeinstallprompt` | un tocco: finestra di Chrome |
| iPhone Safari | `Version/NN`: 27, 26, 18 o meno | video |
| iPhone Chrome | `CriOS` | video suo |
| Android Chrome 130+ senza tasto | `Chrome/NN`, esclusi gli altri browser | video Android |
| Android Firefox, Samsung e altri | nome del browser | passi scritti |
| iPad | `iPad`, o Mac col tocco | passi scritti |
| Computer | tutto il resto | passi scritti |
| Dentro Instagram o Facebook | `Instagram`, `FBAN`, `FBAV` | «Apri nel browser» |

Se il tasto di Chrome arriva a video aperto, il video si chiude e compare il tasto.

## Passaggi, parola per parola
**Video iPhone Safari**
1. «Cerca questo tasto: **Condividi**. Di solito è in basso, al centro.»
2. «Tocca **Condividi**. Non c'è? Tocca **⋯** o il tasto accanto all'indirizzo: è lì dentro.»
3. «**Scorri in giù** e tocca **Aggiungi alla schermata Home**»
4. iOS 26 e 27: «Lascia **acceso** «Apri come app web» e tocca **Aggiungi**». iOS 18 o meno: «Tocca **Aggiungi** in alto a destra»
5. «Fatto! Ora apri **NOME APP** dalla sua icona»

**Video iPhone Chrome**: uguale, ma 1 «In alto a destra, accanto all'indirizzo.» e 2 «Tocca **Condividi** in alto a destra»; al 4 il testo di iOS 26 e 27.

**Video Android Chrome**
1. «Cerca questo tasto: **tre puntini ⋮**. Di solito è in alto a destra (o in basso a destra).»
2. «Tocca **⋮** in alto a destra»
3. «Tocca **Installa e crea scorciatoia**. Non c'è? Scorri in giù il menu.»
4. «Tocca **Installa**. Se te lo chiede ancora, tocca di nuovo **Installa**.»
5. «Fatto! Ora apri **NOME APP** dalla sua icona»

**Android, altri browser (scritti)**: 1 «Tocca i **3 puntini** in alto a destra. Su Samsung Internet: **≡** in basso.» · 2 «Tocca **Installa e crea scorciatoia** (o **Installa app**, **Aggiungi a schermata Home**).» · 3 «Tocca **Installa**.»

**Android Firefox (scritti)**: 1 «Tocca i **3 puntini** a destra, in alto o in basso.» · 2 «Tocca **Installa** (o **Aggiungi app alla schermata principale**). Non c'è? Tocca prima **Altro**.» · 3 «Tocca **Aggiungi**. Su Xiaomi non compare? Nelle impostazioni del telefono dai a Firefox il permesso per le scorciatoie.»

**iPad (scritti)**: 1 «Tocca **Condividi** in alto a destra, accanto all'indirizzo.» · 2 «Tocca **Mostra altro** e poi **Aggiungi alla schermata Home**. Non c'è? In fondo tocca **Modifica azioni** e aggiungilo.» · 3 «Lascia acceso **Apri come app web** e tocca **Aggiungi**.»

**Computer (scritti)**: 1 «**Chrome**: tocca i **3 puntini** in alto a destra → **Trasmetti, salva e condividi** → **Installa pagina come app**. A volte basta l'icona col computer e la freccia, a destra nell'indirizzo.» · 2 «**Edge**: tocca **…** in alto a destra → **Altri strumenti** → **App** → **Installa questo sito come app**.» · 3 «Tocca **Installa**: la trovi nel menu Start e sulla barra in basso.»

## Come sono fatti i video
- Riquadro fisso in cima alla pagina: a sinistra un telefono disegnato, a destra numero, testo e puntini. La persona fa i passi mentre guarda.
- Un pallino fa da dito: va sul tasto in 0,7 s e tocca (onda). 5 scene da 4 · 3,4 · 3,2 o 2,9 · 2,5 · 2,2 s, circa 15 s, poi ricomincia.
- Un tocco ferma, un altro continua; la ✕ chiude. Con «riduci movimento» parte fermo.
- Android segue il tema scuro o chiaro del telefono.
- mp4: 540 px di larghezza, 20 fotogrammi al secondo, `node registra-video.js <cartella> 26,an`.

## Scelte di Mario già fatte là
- Prima la domanda, poi il video; subito, non dopo 30 s. «Salvare», non «installare», nei nostri testi; i tasti veri di Chrome e Safari restano coi loro nomi.
- Una strada sola, senza bivi. Prima il simbolo da cercare, poi dove sta.
- La prima scena è la più lenta, poi sempre più veloci.
- Su Android i 3 puntini grandi, prima della parola «Samsung».

## Difetti trovati là
- La versione di iOS non basta: il posto di Condividi dipende anche dalla barra scelta in Safari. Per questo c'è la scena «cerca il simbolo».
- Link aperto da WhatsApp su Android: Chrome non dà mai il tasto a un tocco, quindi lì serve il video. Su iPhone WhatsApp apre Safari.
- Dentro Telegram su iPhone «Aggiungi alla schermata Home» non c'è: prima si apre in Safari.
- Scorrendo l'elenco di Condividi, l'iPhone copre il video: per questo ricomincia da solo.
- Le scritte uscivano dai riquadri: ora si misurano (`stringi`) e la prova lo controlla.
- «Ce l'hai già!» non è mai stato provato dentro la finestra di WhatsApp.

## Per portarla in Jona
- Il manifest di Jona è a schermo intero (`fullscreen`): «già dentro l'app» va controllato anche con `display-mode: fullscreen`, come fa già `iosWeb()`. Il codice copiato guarda solo `standalone`.
- Per «Ce l'hai già!» serve `related_applications` nel manifest: Jona non ce l'ha.
- «Meno di una foto» era vero là (2,1 MB): in Jona va misurato prima di scriverlo.
- Jona ha già passi simili in `PUSH_INST` e `PUSH_HELP` (`index.html`): da unire, non da raddoppiare.
- I nomi dei tasti vengono da fonti di novembre e dicembre 2026: ricontrollarli prima di pubblicare.

## Lasciato fuori
- I video mp4 già registrati là: si vedono marchio, menù e prezzi di quell'app. Si rifanno puliti col registratore.
- Le foto dei telefoni, le note di lavoro e i messaggi: parlano del cliente e di persone.
- Le prove dell'invito dentro l'app: usano dati e funzioni di quell'app. Cosa controllano: carta senza velo e sopra la barra in basso, «Sì» → video o finestra di Chrome, «Non ora» → domani, foglio aperto → la carta aspetta, tasto di Chrome che arriva a video aperto, «Ce l'hai già!».
- I commenti del codice (nomi e citazioni): al loro posto poche note nuove.
