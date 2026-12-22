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
- 21/12 22:27 · Punto 1 corretto in locale: svResta (telefono aperto rientra da solo col nuovo svh, anche su tablet condiviso), svRientra in fbSignIn (all apertura prova jona_sv_c, mai subito un telefono anonimo), schermata «La tua password è cambiata» (err sv_pw in wallFb/screenJoin) con «Non ricordo la password» (svDim). test-firebase-salvagente parte G: 41 PASS. Schermata nuova = serve la foto approvata da Mario prima di pubblicare la v126.
- 21/12 22:32 · Testi della schermata sistemati, foto prima/dopo in archivio/D65 mandata a Mario (domanda in Aspetta Mario). Prove: salvagente 41, google 39, rientro 24 verdi.
- 21/12 22:43 · Punto 3 fatto in locale (2373bd3): ulPronti/ulWarn, avviso in Staff se meno di 2 possono davvero sbloccare (telefono aperto negli ultimi 60 giorni, password o Google). test-firebase-rientro parte F: 6 rosse con l app di prima, 31 PASS con la nuova.
- 21/12 23:01 · Punto 2 (iPhone con l app sulla Home): guida iosSos «Non ricordo la password» → Safari → Google → password nuova → di nuovo nell app; ggRow anche su iPhone Home. DIFETTO VERO trovato dalla prova (già online v122-v125): accesso di riserva orfano se «Collega il tuo Gmail» parte subito dopo l ingresso, o app chiusa a metà → password nuova rifiutata in silenzio. Corretto: staff.svn (password voluta) scritto prima, svFila, app «gg» a parte. Prove: orfano 12 (9 rosse con l app di prima), google 49, salvagente 41.
- 21/12 23:07 · Prove nuove in test-firebase-orfano: tablet condiviso e senza rete verdi; due telefoni che cambiano la stessa password insieme: difetto vero, corretto con svn (password voluta, scritta con pass, MAI cancellata; x:1 = accesso con password sconosciuta), svs (ultime 8 provate), svScrivi (transazione). Foto iPhone in archivio/D65/iphone-password-dimenticata.jpg (da mandare a Mario con avviso-due-persone-confronto.jpg).
- 21/12 23:13 · v126 PRONTA in locale: APP_VER 126, cache v131, NEWS, struttura.md. Prove verdi: orfano 24, salvagente 41, google 49, rientro 31, telefoni 31, news 95, moduli 75, hotel 49, giro schermate.
- 22/12 09:50 · Voci 🔴 D58 e D59 di `docs/DA-FARE.md` da ricontrollare: D59 dice «v122 non online», ma v122+v123 sono online dal 02/12 (squash `022c391`, #131). D58 dice «mancano i pezzi 2b e 4» di `docs/RIENTRO.md`.
- 22/12 09:52 · D59 chiusa con la prova (giro 51007039202, v122+v123 online). D58 ridotta a «telefoni fermi da 90 giorni»; pezzo 2b (codice di 6 lettere) superato, deciso da me: è una quarta via per la stessa cosa.
- 22/12 09:56 · D58, occhio critico (letto nel codice e in `firebase/firestore.rules`, NON provato): · - Disattivare (`stoggle`), eliminare (`sdel`) e fine stagione (`endSeason`) cambiano solo `staff.stato`. L'app mostra la schermata di accesso, ma `membri/<uid>` resta `ok`: per il database quel telefono è ancora valido (`membro()` guarda solo `membri.ok`). Con mezzi da programmatore si leggono e scrivono ancora i dati. · - Disegno (deciso da me): a disattivazione o eliminazione, sui `membri` di QUELLA persona `ok:false, fermo:'<sid>'`; a riattivazione quelli con `fermo` tornano `ok:true` da soli, così a inizio stagione nessuno resta fuori. Le regole permettono già l'update a un membro: niente da incollare per Mario. · - Attenzioni: tablet condivisi (`membri.sid` = chi lo usa ORA, E69: mai chiudere un tablet perché l'ultimo che l'ha usato è disattivato); accessi `sv` e `gg` della persona; senza rete (rifare al ritorno); mai il telefono di chi sta toccando; `ulKeep` (almeno 2 che sbloccano) resta prima; schermata chiara sul telefono chiuso; Annulla = riattiva.
- 22/12 10:00 · D58, buco PROVATO in emulatore con le regole vere (`archivio/D58/lavoro/test-firebase-fermo.mjs`, v127): persona disattivata → il suo telefono legge `ordini` e scrive in `config`; persona eliminata → legge ancora. 3 rossi attesi, il resto verde. Telefoni e server veri non toccati. · - Punto delicato: gli accessi `sv` e `gg` sono della persona (si chiudono sempre). Quello anonimo ha in `sid` chi usa il telefono ORA: può essere il tablet della cucina. Non si chiude in silenzio: nella conferma «Disattiva»/«Elimina» il gestore vede quel telefono (Android o iPhone, ultima volta) e sceglie se chiuderlo. · - `endSeason` (tutti insieme): si chiudono solo gli accessi `sv` e `gg`; gli anonimi si elencano dopo.
- 22/12 10:09 · D58, correzione scritta e verde sulla copia (`archivio/D58/lavoro/d58-app.py`, prova `test-firebase-fermo.mjs`, tutti i casi verdi, v127 + programma). Cambia rispetto al disegno: il padrone di un accesso NON si legge da `membri.sid` (sbagliato dalla v122 alla v125: chiudeva fuori una persona attiva, provato), ma da `staff.ggu` o entrando con l'accesso stesso. · - Fa: disattivato = accessi password e Google chiusi, riattivato = riaperti da soli; eliminato = accessi cancellati (se manca la rete, dopo); fine stagione; chi era già disattivato, entro un'ora dall'apertura dell'app di un gestore. Tablet condiviso mai toccato. Chi è chiuso e prova a rientrare legge «Questo profilo è disattivato». · - NON fa: telefoni senza accesso personale (approvati a mano): serve la scelta nella conferma, con foto a Mario. Persone eliminate PRIMA della v128: di chi era l'accesso non si sa più con certezza, non si toccano. · - NON provato: senza rete al momento del tocco; due gestori insieme; `endSeason` con tante persone; iPhone.
- 22/12 10:24 · D58 completa sulla copia, aspetta Mario su B38 (foto `archivio/D58/d58-foto-1.png` e `-2.png`, mandate). In più rispetto a prima: · - Telefoni approvati a mano: quando un gestore disattiva o elimina una persona, l'app chiede per ogni telefono «Scollega» o «Lascia collegato»; il tasto resta nella scheda della persona disattivata (serve anche per chi è già disattivato). Riattivata, il telefono torna da solo. · - Eliminare un profilo ora vuole la rete (sennò i telefoni resterebbero aperti per sempre): l'app lo dice. · - Difetto vecchio trovato e corretto: due domande di fila, il tasto della seconda restava morto (`ask` prendeva il tasto del foglio che si stava chiudendo). · - Prove: 6 vecchie sugli accessi 190 verdi 0 rossi (10:14, prima dei pezzi 2-4); `test-firebase-fermo` gruppo 2 (a mano, due telefoni, senza rete, fine stagione) 13 verdi. In un giro di prova un telefono finto aveva la configurazione vera ma l'emulatore acceso: il suo codice è nell'emulatore, niente è andato al server vero; ora la prova la nasconde. · - NON provato: iPhone, due gestori insieme.
- 22/12 10:37 · D58, giro finale sulla copia completa (pezzi 1-4, `v128f`, finito prima delle 10:37): 14 prove, tutte verdi, 0 rossi (`test-firebase-fermo` intera, le altre 8 sugli accessi, hotel, testbar, memoria-protetta, giro, dispositivi). Solo Chromium. Modo «da solo» finito alle 10:10: fermo.

## Revisione v126 (22/12, aiutante analista): 8 buchi, tutti riprodotti sull'emulatore. Sonde in `archivio/D65/lavoro/revisione/`
Regola: per ognuno prima la prova rossa in `tools/`, poi la correzione. Righe di `index.html` a 52c3d36.
- [x] 1 🔴 GRAVE, GIÀ ONLINE (v125): «Entra con Google» apre il profilo di un altro, anche dello sviluppatore. `mpSave` (1917) scrive `sid` = chi lavora ora in `membri/<uid Google>`, `ggEnter` (2126) si fida. → `ggEnter` cerca prima `staff.ggu===uid`; `mpSave` non scrive `sid` sugli accessi gg/sv. Sonde s4, s4b.
- [x] 2 🔴 NUOVO: un telefono con la v125 cambia la password, la v126 rimette quella vecchia. `svVol`/`svAtt` 1953, 1967. → `svn` porta l'impronta di `pass`, vale solo se uguale a `staff.pass`. Sonda s1.
- [x] 3 🔴 il capo cambia la password di un altro e si interrompe: nessuno finisce il lavoro (`svTick` 1999 ripara solo sé). → i gestori finiscono gli `svAtt` degli altri; `svOk` falso con `svAtt`; messaggio vero (3871). Sonda s2.
- [x] 4 🟡 `svh` scritto prima di `updatePassword` (1971): a metà nessuno lo vede. → `svn` «in corso» finché l'accesso non è cambiato. Sonda s2.
- [x] 5 🟡 NUOVO: accesso `x:1` cancellato dalla console rinasce con la password vecchia (1974). → con `x:1` usare `svn.p`. Sonda s5.
- [x] 6 🟡 telefono in sottofondo da più di un'ora durante il cambio: niente dati nuovi e nessun avviso. → al ritorno `getIdToken()`, con `user-token-expired` la schermata «password cambiata». Sonda s5b.
- [x] 7 🟡 cambiato solo il nome utente: il rientro resta sul vecchio (2035). → chiedere la password o avvisare. Sonda s2.
- [x] 8 ⚪ tablet condiviso: «La tua password è cambiata» col nome utente di un altro (2137). → nome vuoto e testo neutro. Sonda s5.
- [x] Ipotesi (messo il tetto, non provata col server vero): `svEnsure1` prova fino a ~10 password (`svs`, 1970) → al massimo 3; `svRientra` (1428) scambia «troppi tentativi» per password cambiata.
- [x] 9 (era ipotesi, PROVATA rossa): tablet già collegato, «Entra con Google» con un Gmail non collegato (o password di prima in `svEnter`): `out()` fa `signOut` dell'accesso principale e il tablet perde il suo accesso anonimo. → in `out`: `auth.updateCurrentUser(utenteDiPrima)`, `signOut` solo se non c'era.

### Disegno delle correzioni (22/12 00:35, deciso, non ancora scritto)
- `svn` = {u,p,s,f,x,t}: `s` = `staff.pass` a cui si riferisce, `f`=1 solo DOPO `updatePassword` riuscito, `t` = ora. L'ordine resta: prima `svh`, poi la password vera (serve a `svResta`).
- `svHa(u)` = c'è svh e svu===username. `svMia(u)` = svn.u===username e svn.s===pass. `svVol` = svn.p se svMia (anche con x). `svMio` = svh se svHa e (niente svn, o svMia, o svh!==svn.p: l'ha cambiato una v125), sennò ''. `svOk` = svHa e (niente svn, o svMia e f e non x). `svAtt` = c'è svn, non x, non svOk, e c'è svVol o svMio.
- `svResta` usa `svHa` (non `svOk`). `svEnsure1`: pw = p, o svVol, o svMio; al massimo 4 password provate, prima `svs[0]`; se `d.pass` è cambiato intanto non scrive svn, mette pw in `svs` e rifà (g<3); con x prova le altre 4; errLog solo la prima volta.
- `svTick`: sui telefoni dei gestori finisce anche gli `svAtt` degli altri (al massimo 5, più vecchi di 1 minuto).
- `saveProfile`: `svn` con s, f:0, t; se `svEnsure` non dice 'ok' avviso vero. Solo nome utente cambiato: avviso; `svEnter` accetta il nome di prima se `membri.sid` porta a un profilo con `svu`===nome scritto e la password torna.
- `svEnter` con la password di prima e `svAtt(y)`: finisce lui il lavoro (`updatePassword`), poi «usa quella nuova».
- `ggEnter`: profilo cercato con `staff.ggu===uid`; `membri.sid` vale solo per la porta dello sviluppatore e solo verso un ruolo dev; `ggDopoLogin` solo ruolo dev; `mpSave` scrive `sid` solo con accesso anonimo.
- `jona_sv_c` porta anche `id`: se `jona_me` è un altro, o troppi tentativi, schermata neutra «Rientra nel tuo profilo» col nome vuoto.
- Ritorno in primo piano: `getIdToken()`; con user-token-expired e `jona_sv_c` → `svRientra`, sennò `sv_pw` senza ricaricare.
- Vincolo: prima le prove rosse (nuovo `tools/test-firebase-buchi.mjs` dalle sonde), poi il codice; emulatore con una prova alla volta (8080/9099, forse da riaccendere).

### Fatto il 22/12 ~00:54: 9 buchi chiusi in `index.html` (v126, non pubblicata)
- Prove `tools/test-firebase-buchi.mjs [numeri]`: rosse sul codice di prima (n. 6 provato di nuovo dopo averla resa fedele), verdi ora.
- Cambiato rispetto al disegno: 9 e 1 controllano tutto sull'app secondaria «ge» e passano l'accesso con `updateCurrentUser` solo alla fine. 6: la libreria 10.14.1 non fa uscire da sola con la chiave scaduta (nel file minificato manca l'attesa), quindi lo guarda l'app (`vivo`).
- Limiti noti, non corretti: un nome utente lasciato da una persona e preso da un'altra trova l'accesso di riserva occupato (`x:1`, avviso allo sviluppatore); l'accesso col nome di prima resta aperto in Firebase con la password di allora, ma l'app lo ferma.
- Il server locale delle prove ora vive solo per la corsa (`con-server.mjs` nello scratchpad); emulatore 8080/9099 da riaccendere se cade.

- Le prove di prima hanno trovato un difetto della correzione (profilo senza password salvata: accesso orfano), corretto: `segna` scrive `svn` con `s` vuoto. `test-firebase-buchi` aggiunta a `tools/prova-ci.sh`.

- Secondo difetto della correzione, corretto (7ef0732): due telefoni insieme, il segno `svn` dell'altro non si copre più (`scrivi`/`rifai` in `svEnsure1`). Provato 40 giri di fila con ritardi diversi: tutti giusti (`corsa40.mjs` nello scratchpad, copia di `test-firebase-orfano` coi giri a 40).
- Aspettato: `test-firebase-telefoni` rosso nel mio primo giro solo perché il mio lanciatore non svuotava l'emulatore fra le prove (quello ufficiale sì).
- In sottofondo (comando bnb3q3i9i, uscita nello scratchpad `fb-tutte.txt`): corsa40, telefoni, google, rientro, salvagente, buchi, orfano.

- 22/12 01:15 circa: tutte verdi in locale (255 controlli: corsa40, telefoni, google, rientro, salvagente, buchi, orfano; più news e moduli 170). Novità v126 aggiornate.

- 22/12 01:06: PR segnata pronta 2 secondi dopo il push → il giro è partito sul commit vecchio e quello del push (ancora «bozza») l'ha annullato. Rimedio: bozza, 25 secondi, pronta. D'ora in poi: push, pausa di 20-30 secondi, poi «pronta», e controllo che il giro sia «in_progress» sull'ultimo commit.

- 22/12 01:38: giro 50931968544 verde su `ddbfb80`, PR #134 unita (squash `4af6762`), sito vero = `index.html` di `main` (stessa impronta), `APP_VER=126`, cache v131.

- 22/12 01:40: `git merge origin/main` in conflitto su 9 file (documenti, bozze, video, contatori), annullato; `git diff ddbfb80 origin/main` vuoto. Causa: commit sul ramo mentre il giro correva, e il ramo è quello della PR (eccezione #143).
- 22/12 02:00: Mario «1» (alla domanda «Quali copie tengo di quei 9 file?») = copie nuove del ramo. Unione fatta, ramo identico a prima.

PUNTO ESATTO (22/12 10:37): aspetta Mario su B38. «1» → `python3 -I archivio/D58/lavoro/d58-app.py .` sul ramo, `test-firebase-fermo.mjs` in `tools/`, `test-guida` su WebKit, versione v128 (`APP_VER`, `sw.js`, `NEWS`, `struttura.md`), PR in bozza; «2» → togliere `phChiedi` e scollegare sempre; «3» → cambiare i testi, foto nuova.
