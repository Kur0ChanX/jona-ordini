# Diario degli errori (lezioni)

Si legge a ogni avvio. Una lezione per riga, numeri E invariati. Storia completa in `docs/ERRORI-STORIA.md`, solo se serve. Lezioni per SCRIVERE codice o prove: `.claude/rules/struttura.md` e `.claude/rules/prove.md`. Errore nuovo = una riga qui (o nella regola della sua zona) + la riga completa in ERRORI-STORIA.md, poi commit.

## Lezioni ereditate da RVC (numeri «RVC E..»)
- **RVC E1** Si lavora solo in Claude Code. Ogni file ricevuto va subito in `archivio/` con commit.
- **RVC E7** Prima di chiedere a Mario (o di scrivere un prompt a un aiutante), `grep` in documenti e archivio.
- **RVC E11** Chat nuova solo per una catena nuova, cambio account o chat morta, mai per continuare (skill `compattazione`).
- **RVC E19** «unrelated histories» dopo uno squash: prima `git fetch --unshallow origin`, poi merge normale.
- **RVC E20** Mai `prove … | grep … && git commit`: prima l'esito delle prove, poi il commit a parte.
- **RVC E21** Mai inventare il nome di un pulsante. Nel selettore: medium = «Medio», high = «Alto», xhigh = «Extra».
- **RVC E23 E32 E33 E36** Prima `grep -n`, poi solo le righe utili. All'avvio niente `list_sessions` completo, `actions_list`, `list_events`, `Artifact read` di controllo.
- **RVC E24** Un solo ramo. Il ramo nuovo per sessione ha diviso il lavoro in due.
- **RVC E28** Mai `add_repo` di un secondo repo: spegne in silenzio gli hook.
- **RVC E29** Segreti mai in chat né nel repo: modulo sicuro (`request_credential`), mai variabili d'ambiente.
- **RVC E30** Mai dire «non è successo» senza una prova che lo possa vedere.
- **RVC E31** Dopo lo squash: unire `main` PRIMA di ogni altro commit.
- **RVC E37 E48 E49** Foto: io guardo una copia piccola, al massimo ~1000×1000 px (contano i pixel, non i KB; hook `foto-check.py`); a Mario un telefono per foto, una schermata per foto, pezzi alti al massimo ~1100 px.
- **RVC E59** File di `.claude/`: ok di Mario (scritto) nella chat di quella sessione.
- **RVC E60** Dopo un riavvio: unire la scorta e leggere `docs/ULTIMO-MESSAGGIO.md`.
- **RVC E64** Scheda delle domande persa: rifarla subito, scritta anche in chiaro con le scelte numerate. Foto e domanda nello stesso messaggio.
- **RVC E61** Prima di ogni push `git fetch`: lavoro di un'altra chat si unisce con un merge normale, mai forzare.
- **RVC E65** Dopo «worker process was restarted»: se il mio ultimo passo era uno strumento e non il resoconto a Mario, il turno NON è finito: continuo e scrivo il resoconto.
- **RVC E66** `effort_level` assente in `get_session` = Mario non l'ha scelto nel selettore: non prova «normale». `"effortLevel"` in `.claude/settings.json` vale anche nel cloud.
- **RVC E67** File con righe lunghissime (tabelle): `grep -n -o '.\{0,80\}parola.\{0,80\}'`, mai `grep` semplice (una riga sola = migliaia di token).

## Avvio e rami Git
- **E1** Se la sessione parte su «HEAD staccato»: `git checkout <ramo>` + `git merge --ff-only origin/<ramo>` prima di lavorare (lo segnala `avvio-check.py`).
- **E5** Se `--ff-only` fallisce per ramo locale vecchio: `git branch -m <ramo> vecchio-locale-…`, poi `git checkout -b <ramo> --track origin/<ramo>`; mai `reset --hard`.
- **E13** Ramo locale stantio con storia diversa («unrelated histories»): lo ripara `avvio-check.py` rinominandolo `vecchio-<ramo>-<data>`; non cancellare niente.
- **E7** Gli appunti (`DA-FARE.md`, consegne) si cambiano in un solo ramo; unire `main` subito dopo ogni squash.
- **E44** Dopo `git merge` controllare SEMPRE l'esito prima di altri comandi (mai `git commit -a` nella stessa riga); in conflitto sugli appunti tenere la versione del ramo con `git checkout <commit> -- file`.
- **E39** Mentre `prove` gira sulla PR non fare push (annulla e rifà ripartire le prove): commit in locale, push dopo lo squash. Anche la scorta all'avvio (C87 salta solo dopo un giro VERDE).
- **E11** Push rifiutato con «Internal Server Error»: non forzare, far controllare a Mario githubstatus.com («Git Operations»), riprovare quando è verde.
- **E9** Se i comandi non partono all'avvio (controllo permessi guasto): leggere le consegne, riprovare più tardi, non insistere.

## Handoff e sessioni
- **E31** Non aggiungere altri repo (`add_repo`) a una sessione Jona: gli hook non si caricano più; i file di RVC si chiedono con `send_message`. Se serve, commit e push a mano dopo ogni passo e `get_session`.
- **E4** Si lavora solo in Claude Code, mai nella chat di claude.ai; ogni file ricevuto si salva subito nel progetto e si committa.
- **E45** Un agente appena creato in `.claude/agents/` si carica solo dalla sessione dopo: nella stessa usare `general-purpose` con «Prima leggi .claude/agents/<nome>.md».

- **E63** `lavoro.py firma` stampa il PERCORSO del file col messaggio: si usa `git commit -q -F "$(python3 -I tools/lavoro.py firma '<titolo>' --coda '<righe>')"` (Co-Authored nella `--coda`), mai con `-F -`.
- **E71** Domande a Mario senza numero: pagina «Da fare» bloccata ≠ niente numero. Il B<n> si prende sempre (`tools/domanda.py`).
- **E64** PR pronta col giro in corso: niente push sul ramo, NEMMENO di soli documenti (vince sulla skill `pr`; dal 25/12 `prove.yml` li mette in fila). Commit locali, push dopo l'unione. Fra push e «pronta» 25 secondi, poi controllo il giro.

## Scorta automatica (`scorta.py`)
- **E28** `scorta.py` salta come «ultimo messaggio di Mario» i testi di sistema (`<task-notification`, `<system-reminder`, `<wake `, `[SYSTEM NOTIFICATION`).
- **E32** `togli_segreti()` in `scorta.py` toglie i link segreti (repo pubblico); controllare la scorta con `git show <commit>:docs/ULTIMO-MESSAGGIO.md`, non `git log -p`.
- **E34** Anche `<cross-session-message` va saltato (`AVVISI_DI_SISTEMA`, prova 3c-bis in `tools/test-scorta.py`).
- **E40** Anche `<agent-message` va saltato (prova 3c-ter).
- **E42** Anche l'avviso «This session's worker process was restarted…» va saltato (prova 3c-quater).
- **E43** Anche il prompt di avvio dell'handoff (`git fetch origin claude/`) va saltato (prova 3c-quinquies).

## Comunicazione con Mario e domande
- **E2, E29, E37** Superate dal kit 27.3 (scelta di Mario #143): domande SCRITTE con scelte numerate, niente strumento a tocco (vedi `docs/kit-progetto/REGOLE.md`, «Domande a Mario»).
- **E61** Quando un problema nasce dal mio codice (es. E59, Mario fuori da Jona), lo dico subito e chiaro: «ho sbagliato io», la causa e la difesa; mai solo la soluzione come se fosse capitato da solo (Mario 20/11: «non fai finta di niente»).
- **E3** Per scelte e confronti mandare un'immagine (prima/dopo).
- **E30** Se la risposta scritta a mano contiene una domanda o «roba così» non è una scelta: rispondere e rifare la domanda a tocco.
- **E38** (aperto, causa non chiara: tocco fantasma o risposta automatica) Prima di lavori grossi dopo una risposta a tocco ripetere la scelta in chiaro; se Mario dice di non aver toccato, fermare subito le sessioni aperte (interrupt).
- **E6** Regole di Firebase: nelle istruzioni dire «menù a sinistra → icona **Firestore** → scheda **Regole**» (il link diretto porta alla home).
- **E51** Nelle guide per iPhone chiedere prima «la apri dall'icona o da Safari?» (le notifiche esistono solo nell'app dalla Home).
- **E21** Prima di dare colpa all'aggiornamento controllare la vista della barra Test: le Novità dipendono dal ruolo.
- **E56** Se Mario boccia tutte le bozze e dice «fallo tu», NON scegliere una bozza bocciata: disegnare una cosa nuova e mostrargliela prima di metterla nell'app.

## Leggere i file
- **E53** File con righe lunghissime (tabelle, index.html): `grep -n -o '.\{0,80\}parola.\{0,80\}'`, mai `grep` semplice (una riga sola = migliaia di token).

## Prove e GitHub
- **E10** `test-firebase-flow` può fallire tra le 23:30 e mezzanotte: non è un guasto, rilanciarla dopo.
- **E14** Aggiungendo un indirizzo al Worker aggiornare tutti i Worker finti (`grep -l jona-notifiche tools/*.mjs`) (#124: dimenticato `/turni` → 2 prove Firebase rosse).
- **E26** Prova rossa legata all'ora: rilanciare in locale; se fallisce sempre cercare un'ora fissa nei dati di prova (togliere l'ora limite agli altri fornitori di prova).
- **E33** Controlli: check `prove` senza badare alle maiuscole, indirizzo `https://jona-ristorante-by-ynoy-corp.pages.dev/` senza index.html; prima di un'attesa lunga provare il comando una volta.
- **E54** Mai `list_workflow_runs` (stampa il messaggio intero dello squash, migliaia di token): stato con `get_check_runs` (il numero del giro è nel suo `html_url`, `/runs/<id>/`); squash merge sempre con `commit_message` corto.
- **E49** «App chiusa con la fotocamera aperta» = pagina nuova (`nuova()`), non reload; prima di dire «bloccato» guardare il passo del lavoro (`list_workflow_jobs`).
- **E57** Prova che fallisce a caso con tempi lunghi: prima di alzare le attese, 5 giri sul codice originale + diagnosi (in `test-coda` era un difetto vero). Niente «Mario» neanche nei commenti di `index.html` (`test-testbar`).

## Immagini, animazioni e disegni
- **E16** Difetto segnalato in un'immagine: segnare le zone sullo screenshot di Mario e fargliele scegliere prima di correggere; poi prima/dopo sullo stesso punto.
- **E17** Dopo ogni correzione di un'immagine animata: foglio con 9-12 fotogrammi sulla zona segnalata e sui bordi vicini, guardato sul video generato.
- **E19** Per richieste di gusto: prima 1 immagine con 2-3 bozze ferme e conferma di Mario, poi si costruisce solo quella; «scrivere» = tratti in ordine come una mano.

## App e codice
- **E59** Identità solo nella memoria del browser = persone fuori quando il telefono la svuota. Ogni app: rientro dal server, almeno 2 persone che sbloccano, prova «telefono svuotato → stesso profilo» (skill `accesso`).
- **E68** Cosa creata su un servizio e scritta nel profilo solo DOPO = orfana se si interrompe (accesso di riserva, v122-v125). Prima scrivo cosa voglio, poi creo, poi confermo; un lavoro alla volta. Prova: `test-firebase-orfano`.
- **E69** Un campo con due significati (`membri.sid`: di chi è l'accesso, chi usa ora il tablet) = «Entra con Google» nel profilo di un altro (v123-v125). Un campo, un significato; ogni accesso si prova sul tablet condiviso in due. Prova: `test-firebase-buchi` 1, `-fermo` 5.
- **E72** Due funzioni provate da sole e mai accese insieme = tasto del profilo fuori schermo (Agenda + Hotel, 361-430 px, 23/12). Un pezzo in alto si prova con TUTTE le funzioni accese, per ogni ruolo. Prova: `test-ricerca`.
- **E74** Prova rossa a caso con «S is not defined» (23/12): mentre la pagina si ricarica `waitForFunction` si arrende subito, non aspetta. Nelle prove che ricaricano la pagina: `attesa` di `tools/attesa.mjs`. Prove con l'emulatore lanciate a mano: prima si svuota (come `prova-ci.sh`).
- **E75** A Mario «salta il Lite, legge Cloudflare» (B54) dato come consiglio senza misura: su 8 fatture vere Cloudflare scambia prezzo e quantità, il Lite no (24/12). Prima di consigliare un lettore di foto: `prova-lettori.yml` (etichetta «prova-lettori»), poi la domanda coi numeri.
- **E76** Coda che gira sull'elenco copiato alla partenza: la 2ª e la 3ª foto di un listino, aggiunte mentre leggeva la 1ª, restavano ferme fino a 60 s (dalla v115, trovato il 24/12). Chi arriva durante il giro fa ripartire il giro. Prova: `test-letture-sicure` punto 10.
- **E77** Un documento interno del kit (`moduli/app-con-prove.md`) pubblicato sul sito dal 21/12, trovato il 25/12: il passo che prepara il sito copia cartelle intere. Prova: `test-sito-pubblicato` (esegue il passo vero e guarda i file).
- **E78** L'avviso «ERRORI CHE SI RIPETONO» guarda 7 giorni: resta anche a guasto curato (D75, 25/12). Prima la data dell'ULTIMO blocco nel registro, poi la causa. «Unpushed commit(s)» durante un giro completo è un'attesa giusta: un push lo annulla.
- **E79** Il motore di Gemini cambiava solo da morto e l'avviso «potrebbe costare» contava come errore (Mario 25/12, foto). A ogni automatismo: «se ne esce uno migliore, che fa?»; un'informazione non è un errore. Prove: `test-riaggancio`, `test-avvisi-motori`.
