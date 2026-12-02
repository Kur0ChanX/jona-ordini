# D60 · Entra con Google (per tutti, sviluppatore compreso)

## Parole di Mario
- 02/12 (scritto nella #145 per errore, girato dalla #145): «Sblocca subito questa cosa, fammi entrare con come abbiamo fatto con altri progetti, fammi entrare con Google Gmail, così se cambio telefono, si cancella la memoria, mi fa rientrare con lo stesso profilo mio. Magari permettimi di entrare con Gmail, così mi ritrova il mio account. E mi sembra assurdo che devo chiedere allo chef, visto che sono io che ho creato io il programma e sono io il dev. fatto»
- 02/12 11:4x (#148): «Vai avanti da solo fino a risoluzione del problema. Mi deve praticamente creare sotto, mi deve essere tipo accedi con Google, io accedo con Google e mi salva tutto. Avevamo già avuto questo problema e dobbiamo risolverlo, ma sia per me sia per tutti gli utenti. Se cambiano account, se cambiano telefono, se li cancellano la cronologia, li cancellano la memoria temporanea, non ci deve essere questo problema, sia per me sia per i colleghi o clienti.»

## Stato trovato (02/12 11:45, controllato con le API di Firebase)
- Google: SPENTO (`createAuthUri` → OPERATION_NOT_ALLOWED). Email/password: SPENTO (PASSWORD_LOGIN_DISABLED): il «fatto» non è arrivato a Firebase.
- Domini autorizzati: solo localhost, jona-ordini.firebaseapp.com, jona-ordini.web.app → manca `jona-ristorante-by-ynoy-corp.pages.dev` (senza, Google dà `auth/unauthorized-domain`).

## Scelte (Claude, dette a Mario)
- Google = accesso di riserva PER PERSONA, come il salvagente v122 (stessa macchina: `membri/<uid Google>` {k, ok, sid, gg}). Il telefono che entra con Google diventa quella persona (come `svEnter`): niente approvazioni.
- Collegamento: da dentro, «Collega il tuo Gmail» (striscia «Metti al sicuro» e profilo); lo approva il telefono già dentro.
- Porta dello sviluppatore: campo `dev` (Gmail, solo da console) in `chiave/ristorante`; le regole lasciano entrare quel Gmail anche senza collegamento → entra nel profilo con ruolo dev. Serve per Mario adesso e per sempre («sviluppatore compreso», kit 48).
- iPhone con l'app sulla Home: Google non funziona (limite di Apple: popup senza memoria comune, ricerca 02/12) → lì il pulsante Google non c'è e resta nome utente e password (v122). In Safari sì.
- Ricerca: manuale Firebase google-signin (20/11/2026), domini autorizzati (Security > Authentication > Settings), iOS PWA (31/10/2026).

## Prossimo (#149)
- v124: «Entra con Google» e nome utente+password anche nella schermata del telefono in attesa (`screenPhone`: «Benvenuto! Dicci chi sei» e «Richiesta inviata»); oggi ci sono solo in «Avevi già l'app?» (`screenJoin`). Chi riscansiona il QR dopo aver svuotato il telefono finisce lì e deve aspettare l'approvazione. Prima: togliere la richiesta in attesa del telefono anonimo, così ai gestori non resta un telefono fantasma.
