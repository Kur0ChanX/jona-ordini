# Passaggio di consegne (02/12/2026, chiusura della #150)

Sessione attuale: #151 (dopo la #150 `session_01WTjqUx1vwNVBE38Ya5NAPw`, chiusa dopo il ponte verso RVC (hook spenti con 2 repo) 02/12; la apre la #150 con `create_session` (catena 6 di 8)).

- **Già deciso da Mario (non richiedere)**: «Entra con Google» per tutti, sviluppatore compreso (D60); il suo Gmail privato non deve vederlo nessuno: email dell'assistenza di Google = Gmail del ristorante (D61); «vai aggiungilo» = v124 (Google anche sul telefono in attesa).
- **Da non rifare**: v123 ONLINE e Mario dentro («fatto va» 20:26); 5 passi su Firebase fatti e controllati con le API (Google, Email/password, dominio acceso; `dev` scritto; regole pubblicate); Gmail del ristorante già messa come Editor del progetto (Mario lavora con lei in InPrivate); v124 scritta e provata in locale (7 prove verdi, Chrome), PR #132 in BOZZA, foto mandata; **Kit 69 installato** (#150, «installa» di Mario, prove del kit 46/46 verdi, commit 40b6037).
- **Cosa preme a Mario adesso**: che nessuno dello staff resti più fuori; privacy del suo Gmail.

## Stato (02/12 23:53 ora italiana)
- Ramo comune ≠ origin: PUSH DA FARE (verifica: `git rev-parse HEAD` = `origin/claude/jona-ramo-definitivo`). Nessun giro in corso. PR aperte: #132 (bozza) v124 · «Avevi già l'app?» anche sul tele. Scorte NON unite: scorta-principale-20261202-01WTjqUx1vwN/claude/jona-ramo-definitivo.
- v123 ONLINE (`curl -s https://jona-ristorante-by-ynoy-corp.pages.dev/ | grep -o 'APP_VER=[0-9]*'` → 123). v124 solo sul ramo (`APP_VER=124`, `CACHE` v128; v104 spostata in `data/news.json`).
- Firebase (02/12 14:12, API come in `docs/lavori-in-corso/D60-google.md`): Google acceso (`createAuthUri` → `authUri`), Email/password acceso (`signInWithPassword` finto → `INVALID_LOGIN_CREDENTIALS`), dominio in `authorizedDomains`. Campo `dev` in `chiave/ristorante` e regole nuove: messi da Mario (foto 14:21, non salvata: c'erano la chiave e il suo Gmail).
- Email dell'assistenza di Google: da confermare con la Gmail del ristorante (D61, Mario ha aperto Google con lei in InPrivate, foto senza il campo).

## Prossimi passi
1. Avvio: gli hook del Kit 69 partono da qui (nuovi: `chiave-ambiente.py`, `riquadro-sessioni.py`). Se l'avvio dice ATTENZIONE, avvisa Mario. Poi `git rm` delle copie `*.prima-del-kit` se tutto va (lo dice `estrai-kit.py`). Preferenze del kit = v42, Mario ha v40: a fine giornata il testo di `docs/kit-progetto/PREFERENZE-CHAT.txt` a Mario (skill `nuova-regola` §5).
2. Risposta di Mario alla foto della v124 («1» = pubblica): PR #132 pronta, giro «prove» verde → squash corto (dentro c'è anche il Kit 69) → merge di `main` sul ramo → sito `APP_VER=124` → a Mario. «2» = cambia come dice.
3. Chiudere D60/D58/D59 con la foto di Mario dentro l'app (chiesta 20:26, senza il suo Gmail).
4. D61: chiedere a Mario se l'email dell'assistenza è ora quella del ristorante (foto del campo).
5. E62: proporre a RVC che `scarica-kit.py` dica «serve il ponte» al 404 (il proxy chiude i repo fuori dalla sessione); la mia correzione l'ha coperta il kit.
6. Più avanti: passkey; D58 pezzi 2b e 4; proporre a RVC la ricetta salvagente + Google.

## Strade provate e scartate
- Kit con la chiave `RVC_KIT_TOKEN`: il proxy del cloud ora chiude RVC alla sessione (404). Fatto col ponte (`add_repo` in lettura, ok di Mario 21:35): spegne gli hook, per questo sessione nuova.
- Pezzo 3 col «telefono del server» (robot nel Worker): troppo codice e un segreto potente in D1.
- Accesso di riserva legato al telefono anonimo (`linkWithCredential`): cambio password e sganciamento chiedono accesso recente, tablet condiviso, togliere un telefono toglierebbe il salvagente. Scelto: accesso per persona (v122) e lo stesso per Google (v123).
- Google sull'iPhone con l'app sulla Home: impossibile (Google rifiuta la webview, il popup non torna: ricerca 02/12, articolo 31/10/2026 e issue firebase): lì resta nome utente e password.
- Sblocco di Mario da console (passi #147, Firestore a mano): Mario non l'ha fatto e lo trova assurdo; sostituito dalla porta dello sviluppatore (campo `dev`).
- Gmail dello sviluppatore scritto nelle regole: scartato, il repo è pubblico (privacy); va nel campo `dev` della chiave, solo dalla console.

## Sessione #150 in breve
- Avvio: scorte mie unite. Mario: «Mi raccomando aggiorna il kit» → causa del 404 trovata (E62), ok al ponte, Kit 47 → Kit 69 installato.
- File toccati: tutto il kit (`.claude/`, `tools/`, `.github/workflows/bacheca-invio.yml` e `pulisci-scorte.yml`, `atlante/`), `.claude/settings.json` (unito: resta `impegno-check.py`), `CLAUDE.md` (Guida Disneyland 🏰; vecchio in `archivio/claude-md/`), `docs/DA-FARE.md` (K48 → Kit 69), `docs/ERRORI.md` (E62), `docs/ERRORI-STORIA.md`, `docs/CHI-FA-COSA.md`.
- Controllo Da fare: 0 voci aggiunte (kit: K48 aggiornata; domande del kit 48 e 69 chiuse).

## Motore e forza di pensiero
Motore: **claude-opus-5-5** (Opus 5.5) · impegno **Medio** (`medium`, dal registro della sessione): la sessione nuova nasce con questi (C474, `create_session` con `model` ed `effort`), mai chiesti a Mario (E277).

## Numeri liberi
Prossimo E libero: E63.

## Ultimo messaggio di Mario (02/12/2026 ~21:40)
«installa»

## Messaggi di Mario di questa sessione
Scritti dallo script (C469): dopo «→» cosa ne è stato (C…, file, commit o «risposta alla domanda N»).
- 2026-12-02 20:42 · [AVVIO] Sessione #150 di Jona Ordini (repo Kur0ChanX/jona-ordini, ramo claude/jo… → avvio fatto, scorta mia unita
- 2026-12-02 21:14 · Mi raccomando aggiorna il kit, eh. → E62, ponte, Kit 69 (commit 40b6037)
- 2026-12-02 21:35 · Sì, ti do l'ok io. → ponte verso RVC fatto
- 2026-12-02 ~21:40 · installa → Kit 69 installato, prove 46/46

Ultimo, intero:
> installa

