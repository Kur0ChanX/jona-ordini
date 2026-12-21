# D65 · 3 punti deboli del rientro

Nati dalla skill `accesso` (21/12/2026). Via di Mario: «continua» (21/12, da solo fino alle 10:10).
1. Cambio password e telefono rientrato con la password.
2. iPhone con l'app sulla Home: solo password (Google non si può usare lì).
3. «Almeno 2 che sbloccano» conta i profili, non i telefoni. In più, prove: tablet condiviso, due persone, senza rete.

## Punto 1: cosa so
- **Visto con una prova imitata** (`tools/bozze/d65-sonda.mjs`, emulatore + risposta TOKEN_EXPIRED finta): telefono rientrato con nome utente e password (accesso `sv`), poi la password cambia → al rinnovo del gettone `auth/user-token-expired`; l'app aperta sembra a posto; alla riapertura `fbSignIn` crea un accesso anonimo nuovo → «Benvenuto! Dicci chi sei» e un telefono in più in attesa. La persona è fuori, anche se la password l'ha cambiata lei.
- **Non visto dal vero**: l'emulatore da solo NON chiude le sessioni dopo `updatePassword`; che il server vero lo faccia lo dice la guida Firebase «Manage User Sessions», non una nostra prova. Mai provarlo sugli account veri del ristorante.
- Non tocca i telefoni entrati col QR (accesso anonimo) né quelli entrati con Google (altro accesso).
- Oggi si rimedia da soli: «Avevi già l'app?» con la password nuova, ma resta il telefono fantasma se non passa da lì.

## Strada scelta (Claude, da fare)
- Il telefono riceve già il nuovo `staff.svh` (è la password dell'accesso di riserva): quando cambia e l'accesso principale è quello `sv` (email), rientra subito con `svMail` + `svh` nuovo, stesso uid, senza chiedere niente.
- Riserva all'apertura: in `fbSignIn`, se l'accesso `sv` è caduto, prima prova le credenziali salvate, solo dopo l'accesso anonimo. Senza rete: niente accesso anonimo nuovo, si aspetta.
- Profilo disattivato: NON deve rientrare (controllare `stato`).
- Ordine: prima la prova rossa in `tools/test-firebase-salvagente.mjs` (parte nuova, con TOKEN_EXPIRED finto come nella sonda), poi il codice, versione v126 DOPO che la v125 è online.

## Diario
- 21/12 22:20 · Punto 1 riprodotto con la risposta di Firebase imitata: dopo il cambio password il telefono rientrato con la password finisce su «Benvenuto! Dicci chi sei».

PUNTO ESATTO (21/12 22:20): Prima la v125: giro PR #133 sul commit 70044a6 verde → squash → sito APP_VER=125 → 401 dal server vero → merge main → scrivere a RVC che è online. NESSUN push prima (E64; questo commit è solo locale). Poi D65 punto 1: prova rossa, codice, v126. In sottofondo: server 8765 e emulatore Firebase (miei, si spengono da soli).
