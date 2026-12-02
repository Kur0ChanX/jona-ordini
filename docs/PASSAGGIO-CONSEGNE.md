# Passaggio di consegne (02/12/2026, chiusura della #148)

Sessione attuale: #149 (dopo la #148 `session_01WTjqUuFkomvQcB5q61j1dK`, chiusa alla soglia 02/12 12:05; la apre la #148 con `create_session` (catena 3 di 8)).

- **Già deciso da Mario (non richiedere)**: «Entra con Google» per tutti, sviluppatore compreso (02/12, parole intere in `docs/lavori-in-corso/D60-google.md`); «Vai avanti da solo fino a risoluzione del problema». Foto della v122 approvate (20/11). Niente sblocco dallo chef («assurdo che devo chiedere allo chef»).
- **Da non rifare**: v123 scritta e provata (prove legate verdi in locale, solo Chrome: `test-firebase-google` 31/31, salvagente 30/30, rientro, telefoni, news, moduli, giro); PR #131 già PRONTA con etichetta `giro-github` (giro partito 02/12 ~12:00); stato di Firebase già letto con le API (vedi Stato); kit 48 già scaricato e confrontato; CLAUDE.md già sotto il tetto (985 token).
- **Cosa preme a Mario adesso**: rientrare in Jona SUBITO, col suo Gmail, e che nessuno (lui, colleghi, clienti) resti più fuori cambiando telefono o svuotando la memoria.

## Stato (02/12 12:05 ora italiana)
- Ramo comune = origin (verifica: `git rev-parse HEAD` = `origin/claude/jona-ramo-definitivo`). Giri in corso: Prove automatiche. PR aperte: #131 v122+v123 · Salvagente e Entra con Googl.
- v121 ONLINE (sito con `APP_VER=121`: `curl -s https://jona-ristorante-by-ynoy-corp.pages.dev/ | grep -o 'APP_VER=[0-9]*'`). v122 e v123 solo sul ramo (`APP_VER=123` in `index.html`, `CACHE` v127).
- Firebase (controllato 02/12 11:45 con le API, si rifà così): Google SPENTO (`POST identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=$K` con `{"providerId":"google.com","continueUri":"https://jona-ristorante-by-ynoy-corp.pages.dev/"}` e Referer del sito → `OPERATION_NOT_ALLOWED` = spento, `authUri` = acceso); Email/password SPENTO (`signInWithPassword` con email inesistente → `PASSWORD_LOGIN_DISABLED`); domini autorizzati SENZA `jona-ristorante-by-ynoy-corp.pages.dev` (`GET identitytoolkit.googleapis.com/v1/projects?key=$K` → `authorizedDomains`). `K=$(grep -o "apiKey: '[^']*" firebase-config.js | cut -d"'" -f2)`. Il campo `dev` della chiave non si può leggere da qui (lo vede solo la console): chiedere a Mario la foto o provare con «Entra con Google» a v123 online.
- Regole nuove (`firebase/firestore.rules`, porta dello sviluppatore `devMail()`) NON ancora incollate in Firebase: aggiungono permessi solo al Gmail del campo `dev`, si possono incollare anche prima della v123 online.

## Prossimi passi
1. A Mario, se non l'ha già fatto, il 5° passo (le regole): link da aprire `https://raw.githubusercontent.com/Kur0ChanX/jona-ordini/claude/jona-ramo-definitivo/firebase/firestore.rules` → tieni premuto → «Seleziona tutto» → «Copia»; poi console Firebase → menù a sinistra → icona **Firestore** → scheda **Regole** (E6: il link diretto porta alla home) → cancella tutto → incolla → **Pubblica**. Prima di darlo: l'evento della PR, e controllare i nomi dei pulsanti.
2. Quando Mario scrive «fatto 1 2 3 4» (passi del messaggio della #148: Google acceso con email di supporto, Email/password, dominio `jona-ristorante-by-ynoy-corp.pages.dev`, campo `dev` = suo Gmail minuscolo in `chiave/ristorante`): rifare i 3 controlli dello Stato; un passo non arrivato → dirgli quale, con i pulsanti.
3. «prove» verde sulla #131 → squash con `commit_message` corto → merge di `main` sul ramo (in conflitto: `git checkout --ours`, il contenuto di `main` = commit provato) → sito con `APP_VER=123` → a Mario: «apri l'app → Entra con Google». Rosso → causa vera, correggere, rifare il giro.
4. Se su Android l'app sulla Home non torna dalla finestra di Google (popup): ipotesi da provare = `signInWithRedirect` di ripiego (Chrome non blocca i cookie di terzi). Prima la foto di Mario.
5. Dopo che Mario è dentro: foto della sua schermata (👁 di D60, D58, D59 → chiuderle con la prova); ricordare a tutti «Collega il tuo Gmail»; kit 48 (domanda aperta); proporre a RVC (kit) la ricetta del salvagente + Google (prossimo passo 4 della #147, ora con D60).
6. Più avanti: passkey (impronta o viso); D58 pezzi 2b e 4.

## Strade provate e scartate
- Pezzo 3 col «telefono del server» (robot nel Worker): troppo codice e un segreto potente in D1.
- Accesso di riserva legato al telefono anonimo (`linkWithCredential`): cambio password e sganciamento chiedono accesso recente, tablet condiviso, togliere un telefono toglierebbe il salvagente. Scelto: accesso per persona (v122) e lo stesso per Google (v123).
- Google sull'iPhone con l'app sulla Home: impossibile (Google rifiuta la webview, il popup non torna: ricerca 02/12, articolo 31/10/2026 e issue firebase): lì resta nome utente e password.
- Sblocco di Mario da console (passi #147, Firestore a mano): Mario non l'ha fatto e lo trova assurdo; sostituito dalla porta dello sviluppatore (campo `dev`).
- Gmail dello sviluppatore scritto nelle regole: scartato, il repo è pubblico (privacy); va nel campo `dev` della chiave, solo dalla console.

## Sessione #148 in breve
- Avvio: scorte #146 e #148 unite (messaggio di Mario 20:55 del 20/11 archiviato); CLAUDE.md 1060 → 985 token; kit 48 pronto in attesa del «1».
- 02/12: Mario fermo su «Collega questo telefono» da 12 giorni, scrive per errore nella #145 (girato qui) e poi qui. v123 «Entra con Google» fatta: accesso per persona come v122, porta dello sviluppatore, striscia «Collega il tuo Gmail», riga nel profilo, iPhone con l'app sulla Home senza Google.
- File toccati: `index.html`, `sw.js`, `data/news.json` (v103 spostata), `firebase/firestore.rules`, `tools/test-firebase-google.mjs` (nuovo), `tools/test-firebase-salvagente.mjs` (striscia Google prima), `tools/prova-ci.sh`, `tools/README.md`, `.claude/rules/struttura.md`, `CLAUDE.md`, `docs/RIENTRO.md`, `docs/DA-FARE.md`, `docs/CHI-FA-COSA.md`, `docs/lavori-in-corso/D60-google.md` (nuovo).
- Controllo Da fare: 1 voce aggiunta (D60) + riga «Aspetta Mario» dei 4 passi; K48 aggiunta all'avvio.

## Motore e forza di pensiero
Motore: **claude-opus-5-5** (Opus 5.5) · impegno **Extra** (`xhigh`, dal registro della sessione): la sessione nuova nasce con questi (C474, `create_session` con `model` ed `effort`), mai chiesti a Mario (E277).

## Numeri liberi
Prossimo E libero: E62.

## Ultimo messaggio di Mario (02/12/2026 11:43)
«Vai avanti da solo fino a risoluzione del problema. Mi deve praticamente creare sotto, mi deve essere tipo accedi con Google, io accedo con Google e mi salva tutto. Avevamo già avuto questo problema e dobbiamo risolverlo, ma sia per me sia per tutti gli utenti. Se cambiano account, se cambiano telefono, se li cancellano la cronologia, li cancellano la memoria temporanea, non ci deve essere questo problema, sia per me sia per i colleghi o clienti.»

## Messaggi di Mario di questa sessione
Scritti dallo script (C469): dopo «→» cosa ne è stato (C…, file, commit o «risposta alla domanda N»).
- 2026-11-20 21:42 · [AVVIO] Sessione #148 di Jona Ordini (repo Kur0ChanX/jona-ordini, ramo claude/jo… → avvio fatto, consegne seguite, scorte unite
- 2026-12-02 11:43 · Vai avanti da solo fino a risoluzione del problema. Mi deve praticamente creare … → D60, v123 Entra con Google, PR #131 pronta (prima il messaggio nella #145, girato: «fatto» non arrivato a Firebase)

Ultimo, intero:
> Vai avanti da solo fino a risoluzione del problema. Mi deve praticamente creare sotto, mi deve essere tipo accedi con Google, io accedo con Google e mi salva tutto. Avevamo già avuto questo problema e dobbiamo risolverlo, ma sia per me sia per tutti gli utenti. Se cambiano account, se cambiano telefono, se li cancellano la cronologia, li cancellano la memoria temporanea, non ci deve essere questo problema, sia per me sia per i colleghi o clienti.

