# C7 · Funzioni dell'inverno non finite (📋 11/10 15:25)
Parole di Mario (11/10 15:25): «si e poi procedi con il resto … le prove non posso farle adesso si proverà tutto il prossimo anno devo creare un software praticamente pronto con tutte le funzioni prima». Idee scelte da lui il 07/10: `docs/PIANO-INVERNO.md`, regola «partono tutte spente», interruttore in Impostazioni → Funzioni.
Ordine: O consegne in ritardo → K riepilogo del lunedì → U ricerca unica → J tetto di spesa → R «Il mio giorno» → H più lingue.

## O · Consegne in ritardo (v129)
Cosa c'è già: `vArrivi` ordina per `o.consegna` (AAAA-MM-GG), `o.fascia` mattina/pomeriggio; `deadlineTick` ogni minuto; `notify`; avvisi ad app chiusa: `/agenda` del Worker prende avvisi a orario `{k,at,t,x,subs}` (`agSrv` nell'app, `agSalva`/`agTickSrv` nel Worker).
Scelte (mie, col perché):
- In ritardo = ordine inviato, non ricevuto, con giorno di consegna passato; oggi solo dopo un'ora: mattina 13:00, pomeriggio o senza fascia 19:00 (prima sarebbe un falso allarme). Ore regolabili da `config/app`. Senza giorno di consegna: mai in ritardo.
- Un avviso solo per ordine e giorno, ai gestori, con id fisso `rit_<ordine>_<giorno>`: due telefoni non lo fanno doppio. Solo per ritardi fino a 3 giorni: all'accensione niente valanga di avvisi vecchi.
- In Arrivi: segno rosso «in ritardo», e per chi gestisce «Cambia giorno»: il fornitore ha spostato la consegna, l'ordine smette di essere in ritardo e l'avviso può ripartire col giorno nuovo.
- In agenda (se accesa): riga di sola lettura «Consegna: <fornitore>» nel giorno.
- Interruttore `ritardi` in `FUNZ`, spento di partenza (regola del piano).
Fatto quando: `tools/test-ritardi.mjs` verde (oggi prima e dopo l'ora, ieri, ricevuto, senza giorno, spenta, due telefoni un solo avviso, giorno cambiato, agenda) + `test-giro`, `test-turni`, `test-agenda-*`; foto a Mario di Arrivi prima e dopo.

## U · Ricerca unica (v131)
Parole di Mario: «con tutte le funzioni prima» (11/10 15:25); scelta U del 07/10: «una barra che trova prodotti, persone, messaggi ed eventi».
Cosa c'è già: ricerca prodotti in Catalogo (`S.q`, `norm`), nei listini e nell'inventario. Nessuna ricerca in chat, agenda, persone. Si riusa `norm` e il confronto a parole del Catalogo.
Come funziona:
- Barra larga «Cerca in tutta l'app» sotto la riga in alto (in ogni scheda; nel Catalogo dello staff c'è già un campo: lì, sotto i risultati, «Cerca «parola» in tutta l'app») → foglio con una casella; risultati mentre si scrive (da 2 lettere), a gruppi: Prodotti, Persone, Messaggi, Agenda. Al massimo 5 per gruppo, poi «Vedi tutti».
- Tocco: prodotto → la sua scheda per chi gestisce, Catalogo già filtrato per lo staff; persona → scheda Staff per chi gestisce, chat diretta per lo staff; messaggio → la sua chat (`chGo`); evento → il suo giorno in agenda.
- Solo dati già nel telefono: zero letture in più, va senza rete.
Chi vede cosa (il rischio vero: far trovare ciò che non si può vedere):
- messaggi solo con `chCan(m.c, realU())`, mai quelli eliminati; eventi solo con `agSee(e, realU())`; appunti dell'agenda («nt») mai, sono personali;
- «Vedi come» dello sviluppatore: messaggi restano i suoi (`realU`, come la chat); eventi, prodotti e prezzi come la persona vista (`meU`, come l'agenda e il Catalogo);
- persone: solo `stato==='attivo'` allo staff; telefono ed email mai nei risultati; `S.wallMode` sono le schermate senza profilo (accesso, attesa), non un tablet: lì la barra non c'è;
- funzione `agenda` spenta → niente gruppo Agenda; sviluppatore senza Catalogo → il prodotto apre il listino del fornitore.
Limiti da dire nell'app: i messaggi sono gli ultimi 500 caricati (`chWatch`), quindi in fondo al gruppo «Cerco negli ultimi 500 messaggi».
Casi da provare: accenti e maiuscole, due parole in ordine diverso, niente trovato, caratteri HTML in un messaggio, 320 px (misurato con `tools/allineamenti.mjs`), 2.000 prodotti senza scatti, tasto indietro, lettore di schermo.
Cambiato in corsa (23/12, io): prima il piano metteva una lente in alto, ma E35 lo vietava già (riga piena) e la prova l'ha visto: tasti fuori schermo. Mario il 07/10 aveva scritto «una barra»: quindi barra.
Difetto vecchio trovato con la stessa prova e corretto: Agenda e Hotel accesi insieme → a 361-430 px il tasto del profilo usciva (6 px chi gestisce, 42 px F&B Manager). Classe `pieno` sulla testata: forma corta fino a 460 px. Serve anche alla D63 (hotel).
Interruttore `ricerca` in `FUNZ`, spento di partenza (regola del piano).
Da mostrare a Mario prima di pubblicare: foto della testata a 390 px e del foglio coi risultati. Proposte da chiedere, non da fare: cercare anche fornitori e ordini.
Fatto quando: `tools/test-ricerca.mjs` verde (gestore, staff di cucina, sviluppatore «Vedi come», chat diretta di altri mai trovata, evento «Solo io» di un altro mai trovato, funzione spenta) + `test-giro`, `test-moduli`; foto approvate.
VINCOLO (cambiato il 23/12 17:30, era «solo in locale»): il codice della v131 è spinto sul ramo, commit 067a884, quindi sta anche nella PR 138 (v130), che resta in BOZZA. Al sì di Mario sulla B48 la v130 deve uscire com'era quando l'ha letta: prima `git revert 067a884` e push, poi PR pronta e giro; dopo l'unione e il merge di `main` si rimette con il revert del revert. Mai segnare pronta la PR 138 con dentro la ricerca unica, salvo che Mario dica sì a tutte e due insieme.

PUNTO ESATTO (23/12 17:23): U ricerca unica (v131) fatta, provata e SPINTA sul ramo (067a884), spenta dietro l'interruttore «ricerca»; non online. tools/test-ricerca.mjs 53 verdi, 10 prove generali verdi. Aspetta Mario: B49 aspetto della barra, B48 v130. Prima di pubblicare la v130: togliere 067a884 con git revert (VINCOLO qui sopra). Mancano per la v131: APP_VER, NEWS, CACHE in sw.js, riga in struttura.md, dopo l'unione della v130. PROSSIMO PASSO: J tetto di spesa per reparto, prima il piano.
