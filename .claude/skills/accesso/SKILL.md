---
name: accesso
description: "Usala per ogni app con un accesso: progetto nuovo, funzioni su profili, accessi o telefoni, regole del database. Nessuno resta fuori, sviluppatore compreso: si rientra col profilo di prima."
metadata:
  origin: bozza del 21/12/2026 dal progetto Jona Ordini (D58-D60, D65, E59, E61, E68, E69, v120-v126); regola «Nessuno resta mai fuori» di `docs/kit-progetto/REGOLE.md`
---

# Accesso garantito: nessuno resta mai fuori

Livello 2 del kit. La regola corta è «Nessuno resta mai fuori» in `REGOLE.md`; la domanda veloce è la riga «Mai fuori» di `nuova-funzione`. Qui c'è il come: regole d'oro, architettura, passi sulla console, schermate, trappole, prove.

Parole usate: **accesso anonimo** = Firebase dà al telefono un numero (`uid`) senza chiedere niente. **Gettone** = prova firmata che il telefono manda al server. **Regole** = file che dice al database chi legge e chi scrive. **Console** = sito di Firebase dove il gestore accende le cose. **Passkey** = accesso con impronta, viso o codice del telefono, salvato nel portachiavi (Google o iCloud).

## 1. Quando usarla
- Progetto nuovo con un accesso (anche solo «chi sei?»): prima della prima riga di codice.
- Funzione nuova o cambiata che tocca profili, accessi, telefoni, «Esci», ruoli, profili spenti.
- Prima di cambiare le regole del database, i modi d'accesso sulla console, il dominio dell'app o la versione di Firebase.
- Quando qualcuno scrive «sono fuori», «non riesco a entrare», «mi chiede di collegare il telefono».

## 2. Regole d'oro (ognuna nata da un caso vero)
1. **Identità sul server, mai solo nel telefono.** Il telefono tiene solo copie. Perché: il 20/11/2026 un telefono Android (app dalla Home) perde la memoria di Chrome e lo sviluppatore resta fuori da due app nello stesso momento: chiave, accesso e profilo aperto vivevano solo lì (E59).
2. **La memoria protetta aiuta, non salva.** `navigator.storage.persist()` ferma le pulizie automatiche, non quelle a mano. Perché: il 20/11 la causa vera era «Cancella dati di navigazione» con tutto spuntato tranne le password (E59 ter). Restano solo password salvate, passkey e account Google.
3. **Accesso di riserva PER PERSONA, non per telefono.** Perché: legato al telefono anonimo (strada scartata nella v122) si rompe con tablet condivisi, più telefoni per persona, telefono tolto, password cambiata dal gestore.
4. **Almeno due strade da soli per ognuno.** Nome utente + password (salvata dal telefono) e «Entra con Google». Dove Google non va (iPhone con l'app sulla Home) resta la password. Poi la passkey.
5. **Almeno 2 persone possono sbloccare le altre.** Sotto 2: avviso ai gestori. L'app rifiuta solo l'azione che scenderebbe sotto 2; non blocca mai una persona. Perché: il 20/11 l'unico rientro passava da un collega, un gestore e la password insieme.
6. **Porta dello sviluppatore che non dipende da nessuno.** Il suo Gmail sta nel campo `dev`, scritto a mano nella console, non nel codice. Perché: il 20/11 lo sviluppatore doveva farsi riabilitare dal gestore («sono io il creatore e mi deve abilitare…?», E61). Il 02/12 scartato il Gmail nelle regole: il repo è pubblico.
7. **Mai profili doppi al rientro.** «Ho già un profilo» è il pulsante principale; nome uguale a un profilo che c'è → avviso «È lui: ricollega». Perché: il 20/11 «Sono nuovo: creo il mio profilo» era il pulsante grande e creava doppioni.
8. **Il Gmail privato non lo vede nessuno.** Email dell'assistenza di Google = Gmail del progetto: Google la mostra a tutti sulla schermata d'accesso. Foto della console: si guardano, non si salvano. Perché: il 02/12 una foto della console mostrava chiave e Gmail privato (D60-D61).
9. **Ogni schermata dove arriva una persona fuori ha le stesse vie di rientro** (sezione 5). Perché: il 21/12 «Accedi», dopo «Esci», non aveva Google (corretto nella v124); prima il telefono in attesa non aveva nessun rientro.
10. **«Fatto» sulla console non basta: si prova con l'API.** Perché: il 02/12, dopo il «fatto», Google ed Email/password erano ancora spenti e mancava il dominio dell'app.
11. **Mai cancellare da soli** accessi, profili o telefoni: le pulizie sono un elenco ai gestori con «Togli». Lo strumento che ridà un profilo parte in sola lettura (kit, E518 ed E520).
12. **Ruoli**: chi gestisce e perde l'accesso non entra MAI come cliente né con un profilo nuovo (kit, riga «Mai fuori»).
13. **«Sono fuori»: prima la diagnosi sul server** (`membri`, profilo, modi d'accesso accesi), poi il rientro. Se la causa è nostra: «ho sbagliato io», causa e difesa (E61).

## 3. Architettura consigliata (Firebase)
I pezzi (nomi di Jona tra parentesi):
- **Telefono**: accesso anonimo → `membri/<uid>` `{k, ok:false, req}` = in attesa. Lo approva un telefono già dentro (`ok:true`). Le regole fanno leggere i dati solo a un `membri` con `ok` non falso (`membro()`).
- **Chiave del gruppo**: `chiave/<nome>` `{v}` (nel QR o link d'invito). Creata una volta, l'app non la cambia. Il campo `dev` (Gmail o elenco) lo scrive SOLO la console.
- **Profilo**: `staff/<id>` sul server (nome, ruolo, stato, nome utente, impronta della password). Il telefono ricorda solo quale profilo è aperto.
- **Riserva con password** (v122): un account Firebase Email/password per persona. Email finta `<nomeutente>@utenti.<dominio>` (niente email vere), password ricavata da nome utente + password. Ha il suo `membri/<uid>` `{k, ok, sid, sv:true}` (`sid` = id del profilo). Lo crea un'app secondaria (seconda copia di Firebase con persistenza `none`, così non sostituisce l'accesso del telefono); lo approva il telefono che è dentro.
- **Google** (v123): `membri/<uid Google>` `{k, ok, sid, gg:true, mail}`, collegato da dentro con «Collega il tuo Gmail».
- **Rientro** (`svEnter`, `ggEnter`): accesso → legge il suo `membri` → `k` e `sid` → apre quel profilo → ricarica. Mai moduli, mai profili nuovi. Toglie la richiesta anonima rimasta in attesa (`rieVia`), così ai gestori non resta un telefono fantasma.
- **Porta dello sviluppatore** (v123): regola `devMail()` = accesso Google, email verificata, uguale al campo `dev` → legge la chiave e si crea il suo `membri` approvato; entra nell'unico profilo con ruolo `dev`.
- **Memoria protetta** (v120): `persist()` all'avvio; nella scheda del profilo i gestori vedono «memoria protetta sì/no» e «rientro pronto sì/no».
- **Sonde** (`svProbe`, `ggProbe`): una volta al giorno controllano se Email/password e Google sono accesi. Spenti → l'app lo dice e non mostra un pulsante rotto.
- **Passkey, passo futuro**: Firebase le sta costruendo (anteprima pubblica prevista nel primo semestre 2027, fonte in sezione 8). Oggi servirebbe un server che firma un gettone su misura (`signInWithCustomToken`) con la chiave di servizio di Firebase: è proprio la strada scartata per il Worker. Quindi: aspettare l'anteprima e provarla prima su un progetto di prova.

Perché questa e non l'altra:
| Strada scartata | Motivo |
|---|---|
| «Telefono del server» (robot nel Worker che approva) | il Worker diventa un telefono approvato: chi ruba il suo database entra; superata dall'accesso per persona |
| Chiave di servizio di Firebase nel Worker | segreto potentissimo, passi a mano per il gestore |
| Biglietti `inviti/<gettone>` preparati dai telefoni | scadono dopo 8 giorni; copie delle password che invecchiano |
| Password collegata al telefono anonimo (`linkWithCredential`) | tablet condivisi, più telefoni, telefono tolto, cambio password |
| Gmail dello sviluppatore nelle regole | il repo è pubblico |
| Sblocco dello sviluppatore a mano dalla console | dipende da altri e da un computer |
| Google nell'app iPhone dalla Home (popup) | il popup non torna: memoria separata da Safari |
| Solo memoria protetta | non ferma la cancellazione a mano |
| Identità anonima per postazione (RVC) | profili doppi |
| Profilo nuovo al rientro (Pronti in Tavola) | ricette sparite |
| Impronta riproposta appena il PIN torna dal server (RVC) | prima la persona mostra di sapere il PIN |
| Domanda che blocca senza tempo (RVC) | la persona resta ferma |

**Variante di RVC** (telefoni personali, 21/12): password con `linkWithCredential` sul telefono anonimo → STESSO uid (va bene quando ogni telefono è di una persona; con tablet condivisi meglio l'account per persona di Jona). Per i responsabili PIN (torna dal server) e impronta (WebAuthn, vive SOLO nella memoria del sito): dopo il PIN giusto l'app chiede «Anche con l'impronta?» (26/11, impronta sparita con la memoria). **«Ricollega»** dalla pagina Telefoni: chi gestisce riaggancia il telefono al profilo DI PRIMA con un permesso a tempo che legge solo quel telefono. **Password dimenticata**, senza Claude: dopo il «Ricollega» l'app dice «Password dimenticata? Scegline una nuova adesso» (`updatePassword` subito; se Firebase vuole un ingresso recente: «Tempo scaduto: fatti ricollegare di nuovo»).

## 4. Progetto nuovo: passi in ordine, con la prova dopo ognuno
**C** = Claude (codice). **G** = il gestore sulla console: passo a mano con la skill `domande`, percorso esatto e nomi dei pulsanti presi dal manuale Firebase del giorno. La chiave web va in una variabile (`$KEY`), mai stampata.
1. **C** · Regole con `membri`, `chiave`, `devMail()`; prove con gli emulatori (Auth e Firestore). Prova: le prove della sezione 7 verdi in locale.
2. **G** · Sicurezza → Authentication → «Sign-in method» → **Anonimo** acceso.
3. **G** · **Email/password**: primo interruttore («Attiva»), NON «Link via email» → Salva. Prova (C):
   `curl -s -X POST "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=$KEY" -H 'content-type: application/json' -d '{"email":"prova-x@utenti.esempio","password":"x"}'`
   Acceso = `INVALID_LOGIN_CREDENTIALS` (o `EMAIL_NOT_FOUND`). Spento = `PASSWORD_LOGIN_DISABLED`.
4. **G** · **Google**: Attiva; nome pubblico = nome dell'app; **email dell'assistenza = Gmail del progetto**, mai quello privato → Salva. Prova (C): stesso indirizzo con `accounts:createAuthUri` e corpo `{"providerId":"google.com","continueUri":"https://<dominio dell'app>/"}`. Acceso = c'è `authUri`. Spento = `OPERATION_NOT_ALLOWED` o `CONFIGURATION_NOT_FOUND`.
5. **G** · Authentication → Settings → **Domini autorizzati**: il dominio dell'app. Ogni dominio nuovo va aggiunto PRIMA del trasloco. Prova: dal dominio vero «Entra con Google» apre la finestra di Google; se manca, l'errore è `auth/unauthorized-domain`.
6. **G** · Firestore → Regole → incolla il file delle regole → **Pubblica**. Prova: una lettura senza accesso dà `PERMISSION_DENIED`; un telefono nuovo resta in attesa.
7. **G** · Firestore → documento della chiave → campo **`dev`** = Gmail dello sviluppatore (testo o elenco). Prova: lo sviluppatore, da un browser vuoto, «Entra con Google» → dentro nel suo profilo, senza approvazioni.
8. **G** · Progetto Firebase con **almeno 2 proprietari** (Gmail del progetto + sviluppatore). Consiglio, da verificare in Jona: se l'unico proprietario perde il suo Gmail, nessuno può più toccare la console.
9. **C** · Sonde nell'app e strisce «Metti al sicuro il tuo accesso» e «Collega il tuo Gmail» per chi è già dentro.
10. **C** · Prove della sezione 7 nelle veloci della PR; foto delle schermate d'ingresso al gestore (skill `foto`).

## 5. Le schermate d'ingresso: stesse vie dappertutto
Ogni schermata dove arriva una persona fuori ha, dall'alto:
1. «Entra con Google» (nascosto solo dove non funziona: iPhone con l'app sulla Home);
2. «Rientra con nome utente e password» in un vero `<form>` (`autocomplete="username"` e `current-password`), così il telefono propone la password salvata;
3. «Hai un codice o un QR?» e «È la prima volta? Chiedi il QR»;
4. «Sono nuovo» solo in fondo, mai come pulsante principale.

| Chi arriva | Schermata di Jona | Vie di rientro |
|---|---|---|
| Prima apertura o telefono svuotato | «Avevi già l'app?» (`screenJoin`) | Google, password, «È la prima volta?» |
| Telefono in attesa (ha riscansionato il QR) | «Benvenuto» e «Richiesta inviata» (`screenPhone` + `phRieH`, v124) | Google, password |
| Dopo «Esci» o profilo spento | «Accedi» (`screenLogin`, Google dal 21/12) | Google, password, «Crea il tuo profilo» |
| Profilo disattivato | messaggio | chi può riattivarlo, per ruolo (mai un nome scritto nel codice) |

Come si tiene: un solo pezzo di schermata condiviso (come `phRieH`) usato da tutte, e una prova che apre ogni schermata e cerca gli stessi pulsanti. Schermata d'ingresso nuova = riga nuova qui e nella prova.
«Esci» chiude solo il profilo aperto, non l'accesso al database (in Jona `logout()`): il telefono resta approvato.

## 6. Trappole note
| Trappola | Cosa succede | Difesa |
|---|---|---|
| Identità solo nel browser | telefono svuotato = fuori (20/11) | identità e rientro sul server |
| «Cancella dati di navigazione» | sparisce tutto, anche con `persist()` (20/11) | password salvata, Google, poi passkey |
| Safari su iPhone | dopo 7 giorni di Safari senza aprire il sito cancella la memoria; l'app sulla Home conta a parte | rientro da soli; consigliare l'app sulla Home |
| «Fatto» sulla console non salvato | modo d'accesso spento (02/12) | prova con l'API (sezione 4) |
| Dominio non autorizzato | `auth/unauthorized-domain` (02/12) | dominio nell'elenco prima di pubblicare o traslocare |
| Google nell'app iPhone dalla Home | il popup non torna nell'app (02/12) | lì niente pulsante Google, resta la password |
| Sblocco solo tramite il gestore | lo sviluppatore aspetta altri (20/11) | porta `dev` dalla console |
| Gmail dello sviluppatore nel codice | visibile a tutti (repo pubblico) | solo nel campo `dev` della console |
| Email dell'assistenza = Gmail privato | Google la mostra a chi entra | Gmail del progetto |
| «Sono nuovo» pulsante principale | profilo doppio (20/11) | «Ho già un profilo» in cima, avviso doppione |
| Telefono in attesa senza rientro | aspetta l'approvazione; telefono fantasma ai gestori | rientro anche lì (v124), richiesta anonima tolta |
| «Accedi» senza Google | chi fa «Esci» ha una via sola (21/12) | stesse vie in ogni schermata (v124) |
| Accesso legato al telefono | tablet condiviso e più telefoni si rompono | accesso per persona |
| Cambio password | Firebase chiude le sessioni di quell'account su ogni dispositivo | prova «telefono rientrato con la password, poi cambio password» |
| Pulizia automatica degli anonimi (Identity Platform, 30 giorni) | i telefoni solo anonimi vengono cancellati | non accenderla finché qualcuno entra solo da anonimo |
| Nuova versione di Firebase | il popup Google può rompersi (iPad Safari con la 12, sezione 8) | rifare le prove d'accesso su WebKit e sul telefono vero |
| Attese corte nelle prove | su GitHub 12 s non bastavano (v124) | 25 s; aspettare lo stato giusto, non un tempo fisso |
| Un campo con due significati (di chi è l'accesso, chi usa ora il tablet) | sul tablet condiviso Google apre il profilo di un altro (v123-v125) | un campo, un significato; ogni accesso provato sul tablet in due (v126) |
| Accesso creato prima e scritto nel profilo dopo | app chiusa a metà = accesso orfano, password che nessuno conosce (v122-v125) | prima scrivo cosa voglio, poi creo, poi confermo; un lavoro alla volta (v126) |
| Password cambiata mentre il telefono è chiuso | alla riapertura «Benvenuto! Dicci chi sei»: sembra una persona nuova | chiedere la password nuova e riaprire lo stesso profilo (v126) |
| Cambio password del gestore rimasto a metà | l'app dice «pronto» e la persona resta fuori | «pronto» solo dopo la prova vera; il lavoro si finisce da solo alla riapertura (v126) |
| Tablet già dentro, Google con un Gmail non collegato | il tablet perde il profilo che aveva | l'accesso nuovo si prova a parte; quello vecchio resta finché il nuovo non riesce (v126) |
| Meno di 2 che sbloccano | resta un solo «salvatore» | avviso e azione rifiutata, mai blocco di persone |
| Profilo spento solo nell'app | chi non lavora più lì vede «Accedi», ma per il database il suo telefono vale ancora: legge e scrive (provato in emulatore, 22/12) | spegnere o eliminare un profilo chiude anche i suoi accessi sul server; riaccenderlo li riapre da solo |
| Di chi è un accesso letto dal campo «chi usa ora il telefono» | si chiude fuori una persona attiva (provato, 22/12) | il padrone si ricava dal legame scritto nel profilo o dall'accesso stesso; il telefono usato da più persone lo decide chi gestisce |
| Prove con la configurazione vera | leggono dal database del cliente (22/12) | un solo file caricato prima di ogni prova mette una configurazione vuota e ferma i server veri |

## 7. Prove obbligatorie prima di dire «fatto»
«Telefono svuotato» = contesto nuovo del browser, senza memoria. In ogni prova: stesso id del profilo di prima, numero di profili invariato, dati di prima visibili. Esempi di Jona tra parentesi.
1. Telefono svuotato → password → stesso profilo; password sbagliata → resta fuori (`tools/test-firebase-salvagente.mjs`, parte C).
2. Telefono svuotato → «Entra con Google» → stesso profilo (`tools/test-firebase-google.mjs`, L).
3. «Esci» → «Accedi» → Google → dentro (`test-firebase-google`, E).
4. Telefono in attesa → Google → dentro, nessun telefono fantasma (`test-firebase-google`, P).
5. iPhone con l'app sulla Home → niente pulsante Google, la password sì (`test-firebase-google`, I) + prova sul telefono vero.
6. Sviluppatore fuori → rientra da solo con la porta `dev`, senza profili nuovi (`test-firebase-google`, D).
7. Gmail sconosciuto → fuori, chiave non leggibile (X); Gmail cambiato → il vecchio non apre più (G).
8. «Ho già un profilo» o «Sono nuovo» con lo stesso nome → nessun doppione (`tools/test-firebase-rientro.mjs`, A e D).
9. Chi sblocca non scende sotto 2 → avviso (`test-firebase-rientro`, E).
10. Password cambiata dal gestore → vecchia fuori, nuova dentro (`test-firebase-salvagente`, D). Telefono già rientrato con la password: resta dentro, o chiede la password nuova e ritrova lo stesso profilo (`tools/test-firebase-buchi.mjs`, 2, 3 e 6).
11. Modo d'accesso spento → messaggio chiaro, niente errore (`test-firebase-salvagente`, F).
12. Memoria protetta chiesta all'avvio (`tools/test-memoria-protetta.mjs`).
13. Tablet condiviso in due: Google apre il profilo giusto e un Gmail non collegato non butta fuori chi è dentro (`test-firebase-buchi`, 1, 8 e 9). App chiusa a metà o rete caduta durante un cambio password: nessun accesso orfano (`tools/test-firebase-orfano.mjs`).
14. Le 2 prove fisse di ogni progetto: browser vuoto → stesso uid e un solo profilo (RVC `telefono-svuotato.spec.js`); chi gestisce perde l'accesso → rientra da gestore, mai come cliente.
15. Sul telefono vero, prima di chiudere: Android con l'app dalla Home e iPhone (Safari e Home).
16. Persona spenta o eliminata → il suo telefono non legge e non scrive più sul database (provato chiedendo al server, non guardando la schermata); riaccesa → rientra da sola; il telefono condiviso resta collegato (`tools/test-firebase-fermo.mjs`).

## 8. Fonti della ricerca web (lette il 21/12/2026)
- Passkey in Firebase: responsabile prodotto di Firebase Auth, issue GitHub `firebase/firebase-ios-sdk#11548`, commento dell'8/12/2026: passkey native per Android, iOS e Web, anteprima pubblica prevista nel primo semestre 2027, non legata a Identity Platform. UserVoice di Firebase, risposta del 12/10/2026: anteprima nel primo trimestre 2027. Note di versione Firebase del 17/06/2026: CLI 15.21.0, passkey finte nell'emulatore.
- Passkey nella PWA: progressivewebapps.com (25/09/2026, sito non ufficiale): WebAuthn e passkey anche nelle app sulla Home di iOS (dalla 13); stessa passkey tra Safari e app sulla Home (portachiavi iCloud). Google for Developers, «Passkey support on Android and Chrome» (19/05/2025): Chrome su Android 9 o più, passkey in Gestore password di Google, sincronizzate. Da verificare sul telefono vero.
- Google con Firebase: manuale «Authenticate Using Google with JavaScript» e «Best practices for using signInWithRedirect» (aggiornati il 20/11/2026): popup o redirect; per app non ospitate su Firebase Hosting: popup, oppure proxy di `/__/auth`. Google rifiuta l'accesso dentro le webview; nell'app iPhone dalla Home il popup non torna (iloveblogs.blog, 31/10/2026, non ufficiale). Una guida non ufficiale (busynest, senza data) dice che il redirect con `authDomain` sul proprio dominio funziona: da verificare. Issue `firebase-js-sdk#10318` (19/08/2026): popup Google rotto su iPad Safari con Firebase 12.
- Memoria: manuale «Authentication State Persistence» (09/10/2025): di base l'accesso resta finché non si esce, per un solo dominio; sul web sta in IndexedDB (manuale Flutter del 18/11/2026). WebKit «Updates to Storage Policy» (10/08/2023): `persist()` concesso con regole proprie, es. app sulla Home. openpwa.net (05/10/2026): 7 giorni di Safari; l'app sulla Home ha un contatore suo.
- Sessioni: manuale «Manage User Sessions» (03/12/2025): il gettone di rinnovo scade se l'utente è cancellato, spento, o cambia password o email. Manuale «Authenticate Anonymously» (03/12/2025): pulizia automatica degli anonimi oltre 30 giorni solo con Identity Platform e solo se accesa.
- Email dell'assistenza: Google «Best Practices for Implementing Sign in with Google» (18/03/2026): l'email di supporto è mostrata in pubblico sulla schermata di consenso.
