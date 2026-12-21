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

## Dalle ultime consegne (#150, 02/12; il Kit 89 toglie le consegne: lo stato vive qui)
- Già deciso da Mario (non richiedere): «Entra con Google» per tutti, sviluppatore compreso; il suo Gmail privato non lo vede nessuno → email dell'assistenza di Google = Gmail del ristorante (D61); «vai aggiungilo» = v124.
- Fatto: v123 ONLINE e Mario dentro («fatto va» 02/12 20:26); su Firebase Google ed Email/password accesi, dominio `jona-ristorante-by-ynoy-corp.pages.dev` autorizzato, campo `dev` e regole nuove messi da Mario (foto 14:21 non salvata: c'erano la chiave e il suo Gmail); Gmail del ristorante già Editor del progetto. v124 scritta e provata in locale (7 prove verdi, Chrome), PR #132 in bozza, foto `docs/img/v124/attesa-avevi-gia-app-mario.jpg`.
- Strade scartate: Google sull'iPhone con l'app sulla Home (Google rifiuta la webview, il popup non torna; lì resta nome utente e password); sblocco di Mario da console (Mario: «assurdo») → porta dello sviluppatore `dev`; Gmail dello sviluppatore scritto nelle regole (repo pubblico) → solo nel campo `dev` dalla console; accesso di riserva legato al telefono anonimo (`linkWithCredential`) e «telefono del server» (vedi `docs/RIENTRO.md`).
- Prossimi passi: (1) ok di Mario alla foto della v124 («1» = PR #132 pronta → giro «prove» verde → squash → merge di `main` sul ramo → sito `APP_VER=124`); (2) foto di Mario dentro l'app senza il suo Gmail → chiudere D60, D58, D59; (3) D61: foto del campo «Email dell'assistenza» con la Gmail del ristorante; (4) più avanti: passkey, D58 pezzi 2b e 4, ricetta salvagente + Google proposta a RVC.

## Diario
- 21/12 20:20 · Mario manda 2 foto («Accedi» senza Google; dentro l app come Admin Chef) e scrive «si publica» = v124 sì. Aggiunto Google anche in screenLogin (stesso pulsante), prova E in test-firebase-google.
- 21/12 20:36 · Mario 21/12: «sì, rispondi alla chat di RVC» → aiutante in sola lettura prepara le 14 risposte sul ponte (D17), poi send_message a RVC. Push fermi finché gira il giro della PR #132.
- 21/12 20:38 · Risposte sul ponte mandate a RVC (aiutante in sola lettura, controllate 2 righe a mano). Mancano lato Jona (proposte, non fatte, da chiedere a Mario): oltre 20 messaggi persi in silenzio (index.js:695), dopo = ora non contatore, nomi ospiti 30 giorni e rimandati a RVC, annullato che torna vivo, chiave di riserva, 401/413, ponte:jona e quanti nel GET.
- 21/12 20:53 · Da RVC (20:5x, parole di Mario lì): sui nomi degli ospiti ora preferisce ~10 giorni («cosa cambia per noi?»), non deciso. Idea di RVC: staff vede solo oggi e domani, i giorni vecchi solo chi gestisce. Da chiedere a Mario qui (2 · 10 · 14 giorni; staff separato dai gestori) dopo la risposta sui 4 buchi.
- 21/12 20:54 · Mario 21/12: «sì, sistema i buchi del ponte dopo la v124» → D63. Chiesto: giorni dei nomi degli ospiti (1 · 2 · 2 · 10 · 3 · staff oggi e domani, gestori 10).
- 21/12 20:57 · v124 ONLINE (squash 182af5b, sito APP_VER=124 e cache v129 verificati). Lezione E64 (push durante il giro lo annulla).
- 21/12 20:57 · Mario 21/12 ~21:00: «2» = nomi degli ospiti tenuti 10 giorni per tutti (non 30, non 2; staff e gestori uguali). Va nella D63.

PUNTO ESATTO (21/12 20:57): v124 online. Prossimo: D63 buchi del ponte (sì di Mario): oltre 20 → errore/scartati, contatore per dopo, elenco ospiti tolto dopo 10 giorni dal giorno g e non rimandato a RVC, annullato non torna vivo, PONTE_KEY_VECCHIA, 401/413, ponte:jona e quanti nel GET; prove test-ponte-server. Aspetta Mario: prova «Esci» → «Entra con Google» (D62).
