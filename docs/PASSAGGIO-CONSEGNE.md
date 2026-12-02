# Passaggio di consegne (02/12/2026, chiusura della #149)

Sessione attuale: #150 (dopo la #149 `session_01WTjqUx8udnu8y58hWt1rpy`, chiusa alla soglia 02/12 20:41; la apre la #149 con `create_session` (catena 5 di 8)).

- **Già deciso da Mario (non richiedere)**: «Entra con Google» per tutti, sviluppatore compreso (D60); il suo Gmail privato non deve vederlo nessuno: email dell'assistenza di Google = Gmail del ristorante (D61); «vai aggiungilo» = v124 (Google anche sul telefono in attesa).
- **Da non rifare**: v123 ONLINE e Mario dentro («fatto va» 20:26); 5 passi su Firebase fatti e controllati con le API (Google, Email/password, dominio acceso; `dev` scritto; regole pubblicate); Gmail del ristorante già messa come Editor del progetto (Mario lavora con lei in InPrivate); v124 scritta e provata in locale (7 prove verdi, Chrome), PR #132 in BOZZA, foto mandata.
- **Cosa preme a Mario adesso**: che nessuno dello staff resti più fuori; privacy del suo Gmail.

## Stato (02/12 20:45 ora italiana)
- Ramo comune = origin (verifica: `git rev-parse HEAD` = `origin/claude/jona-ramo-definitivo`). PR #132 (v124) in BOZZA: niente prove finché non è pronta.
- v123 ONLINE (`curl -s https://jona-ristorante-by-ynoy-corp.pages.dev/ | grep -o 'APP_VER=[0-9]*'` → 123). v124 solo sul ramo (`APP_VER=124`, `CACHE` v128; v104 spostata in `data/news.json`).
- Firebase (02/12 14:12, API come in `docs/lavori-in-corso/D60-google.md`): Google acceso (`createAuthUri` → `authUri`), Email/password acceso (`signInWithPassword` finto → `INVALID_LOGIN_CREDENTIALS`), dominio in `authorizedDomains`. Campo `dev` in `chiave/ristorante` e regole nuove: messi da Mario (foto 14:21, non salvata: c'erano la chiave e il suo Gmail).
- Email dell'assistenza di Google: da confermare con la Gmail del ristorante (D61, Mario ha aperto Google con lei in InPrivate, foto senza il campo).

## Prossimi passi
1. Risposta di Mario alla foto della v124 («1» = pubblica): PR #132 pronta (`gh api -X PATCH …/pulls/132 -F draft=false` o `…/ccr/ready_for_review`), giro «prove» verde → squash corto → merge di `main` sul ramo → sito `APP_VER=124` → a Mario. «2» = cambia come dice.
2. Chiudere D60/D58/D59 con la foto di Mario dentro l'app (chiesta 20:26, senza il suo Gmail). Testo WhatsApp per lo staff già dato.
3. D61: chiedere a Mario se l'email dell'assistenza è ora quella del ristorante (foto del campo).
4. Kit 48 (domanda aperta) e kit più nuovo: Preferenze di Mario v40, kit qui v38, RVC risponde 404 al download.
5. Più avanti: passkey; D58 pezzi 2b e 4; proporre a RVC la ricetta salvagente + Google.

## Strade provate e scartate
- Pezzo 3 col «telefono del server» (robot nel Worker): troppo codice e un segreto potente in D1.
- Accesso di riserva legato al telefono anonimo (`linkWithCredential`): cambio password e sganciamento chiedono accesso recente, tablet condiviso, togliere un telefono toglierebbe il salvagente. Scelto: accesso per persona (v122) e lo stesso per Google (v123).
- Google sull'iPhone con l'app sulla Home: impossibile (Google rifiuta la webview, il popup non torna: ricerca 02/12, articolo 31/10/2026 e issue firebase): lì resta nome utente e password.
- Sblocco di Mario da console (passi #147, Firestore a mano): Mario non l'ha fatto e lo trova assurdo; sostituito dalla porta dello sviluppatore (campo `dev`).
- Gmail dello sviluppatore scritto nelle regole: scartato, il repo è pubblico (privacy); va nel campo `dev` della chiave, solo dalla console.

## Sessione #149 in breve
- Avvio: scorte #145 e mie unite. Mario ha fatto i 5 passi su Firebase con le mie guide (foto in `docs/foto-mario/`, solo quelle senza dati privati).
- Prove v123 rosse su GitHub 3 volte (`test-firebase-google` L): causa = scrittura di `membri` dall'app secondaria `sv` appesa (`fb_slow`, «creo»), in locale mai. Correzione: `svNuova` (app secondaria nuova a ogni collegamento), attese 25 s, diagnosi della console nella riga FAIL. Verde → v123 online 14:33 → Mario dentro.
- v124: `phRieH` «Avevi già l'app?» sul telefono in attesa, `rieVia` toglie la richiesta fantasma; prova P in `test-firebase-google`.
- File toccati: `index.html`, `sw.js`, `data/news.json`, `tools/test-firebase-google.mjs`, `.claude/rules/struttura.md`, `docs/DA-FARE.md` (D61, Aspetta Mario), `docs/ERRORI.md` (E39), `docs/ERRORI-STORIA.md`, `docs/CHI-FA-COSA.md`, `docs/lavori-in-corso/D60-google.md`, `docs/img/v124/`, `docs/foto-mario/`.
- Controllo Da fare: 1 voce aggiunta (D61) + riga «Aspetta Mario» della foto v124.

## Motore e forza di pensiero
Motore: **claude-opus-5-5** (Opus 5.5) · impegno **Medio** (`medium`, dal registro della sessione): la sessione nuova nasce con questi (C474, `create_session` con `model` ed `effort`), mai chiesti a Mario (E277).

## Numeri liberi
Prossimo E libero: E62.

## Ultimo messaggio di Mario (02/12/2026 20:32)
«vai aggiungilo»

## Messaggi di Mario di questa sessione
Scritti dallo script (C469): dopo «→» cosa ne è stato (C…, file, commit o «risposta alla domanda N»).
- 2026-12-02 12:05 · [AVVIO] Sessione #149 di Jona Ordini (repo Kur0ChanX/jona-ordini, ramo claude/jo… → avvio fatto, scorta #145 unita (commit 58649a0)
- 2026-12-02 12:13 · ora? → passo 1 Google, guida
- 2026-12-02 12:27 · Così va bene? E poi mi confermi che ogni persona, staff, che si dimentica magari… → risposta: ognuno col suo Gmail (D60 in docs/DA-FARE.md)
- 2026-12-02 12:32 · Allora, io ho una Gmail del ristorante, io no questa qui è la mia mail privata. … → D61 in docs/DA-FARE.md
- 2026-12-02 12:38 · Ma adesso cosa devo fare? Devo scollegare e mettere la mail del ristorante? Oppu… → D61, guida A/B
- 2026-12-02 13:30 · Puoi farmi una guida più dettagliata? Nel senso, partendo dal punto A, mhmm, non… → guida A/B con link
- 2026-12-02 14:23 · Appena poi pubblica perché cioè sono tutta la mattina che non riesco a entrare. … → v123 online 14:33
- 2026-12-02 20:26 · fatto va → D60 Mario dentro
- 2026-12-02 20:32 · vai aggiungilo → v124, PR #132

Ultimo, intero:
> vai aggiungilo

