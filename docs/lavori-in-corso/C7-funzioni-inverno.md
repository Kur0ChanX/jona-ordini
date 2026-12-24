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
VINCOLO (23/12): il codice della v131 (ricerca, tetto, «Il mio giorno», lingue) è sul ramo e quindi nella PR 138 (v130), che resta in BOZZA. Al sì di Mario sulla B48 la v130 esce com'era quando l'ha letta: i comandi stanno in `D72-mai-interruzioni.md`, PUNTO ESATTO (un posto solo). Mai segnare pronta la PR 138 con dentro la v131, salvo che Mario dica sì a tutte e due insieme.

## J · Tetto di spesa per reparto (dopo la v131)
Parole di Mario: scelta J del 07/10 «Budget per reparto: tetto mensile con avviso (riusa «Consumi e costi»)»; 11/10 15:25 «con tutte le funzioni prima».
Cosa c'è già: `rpCalc(R)` divide già la spesa per reparto (`R.rep`, quote `l.da[].r` di ogni riga d'ordine, quantità arrivate se la consegna è controllata). Si riusa, niente conto nuovo. Avvisi: si copia lo schema di `rieTick` (id fisso, due telefoni non lo doppiano).
Come funziona:
- Funzione `tetti` in `FUNZ`, spenta di partenza. Accesa: in Impostazioni, sotto l'interruttore (come `avOre`), una casella in euro al mese per ogni reparto di `REPARTI`; vuota = nessun tetto. Soglia del primo avviso 80 % (`config/app.tetAv`, scelta fra 50 e 95, passo 5).
- Dati: `config/app.tetti` {<reparto>: euro}. Li mette chi gestisce, senza programmare.
- In «Consumi e costi», in cima e sempre sul mese in corso: una riga per reparto col tetto: «Cucina · 3.240 € di 5.000 €», barra, quanto resta. Con almeno 3 ordini e 7 giorni dal primo ordine del mese, anche «di questo passo circa 6.100 € a fine mese (stima)»: con un ordine solo la stima spaventava per niente.
- In Invii, sopra gli ordini: «Cucina: con gli ordini pronti arriva a 4.900 €, su un tetto di 5.000 €», solo se supera la soglia (somma di tutti gli ordini pronti, non uno per uno: con tanti ordini piccoli ognuno sembrava a posto). È il momento in cui serve.
- Avviso ai gestori alla soglia e al 100 %, una volta per mese, reparto, soglia e valore del tetto: id `tet_<AAAA-MM>_<reparto>_<80|100>_<tetto>`; se il tetto cambia, l'avviso può tornare.
Buchi pensati prima:
- MAI bloccare un ordine: solo avvisi (regola di Mario).
- Righe senza prezzo: il totale è più basso del vero → si scrive «N righe senza prezzo, non contate».
- Righe senza reparto (ordini vecchi): riga «Senza reparto», fuori dai tetti ma visibile, così i conti tornano.
- Più di 300 ordini nel mese: il telefono ne tiene 300 → `rpOld` legge gli altri; per l'avviso al massimo una lettura ogni 12 ore; finché mancano, niente cifra parziale.
- Prezzi e importi solo `isMgr` (lo staff e l'F&B Manager non vedono i prezzi, come oggi): niente nelle notifiche allo staff.
- Mese nuovo: riparte da solo (data di invio dell'ordine). Ordine annullato o consegna controllata: il conto si aggiorna, l'avviso già dato resta.
- App chiusa: l'avviso nasce quando un gestore manda l'ordine, quindi con l'app aperta; niente server.
- IVA: gli importi sono quelli dei listini, l'app non sa se con o senza IVA → scritto sotto la barra «prezzi dei listini».
Fatto quando: `tools/test-tetti.mjs` verde (spenta = niente; reparti divisi; 79 % / 80 % / 100 %; un avviso solo con due gestori; tetto cambiato; mese nuovo; senza prezzo; senza reparto; staff non vede niente; 320 px) + `test-giro`, `test-moduli`, `test-riepilogo`; foto a Mario.
Codice: può stare sul ramo dietro l'interruttore; prima di pubblicare la v130 si toglie come la v131 (VINCOLO sopra: annotare qui il commit).

Decisioni di J (23/12, io): niente euro nel titolo né nel testo dell'avviso (si legge sul telefono bloccato, come per il riepilogo), solo la percentuale; segno `config/app.tetU` oltre all'id fisso, così un avviso cancellato non torna; scesi dal 100 % (merce non arrivata) non si riavvisa; «5.000» si legge cinquemila (`tetNum`); tetto = numero intero, 0 = nessuno.
Come esce: v131 = ricerca unica + tetto di spesa + «Il mio giorno» insieme, spente di partenza, DOPO la v130 e dopo i sì a B49, B50 e B51 (chi non ha il sì resta fuori e aspetta). In quella versione: APP_VER 131, NEWS, CACHE in `sw.js`, righe in `struttura.md`.

## R · «Il mio giorno» (FATTA e provata il 23/12, 7239b4c; aspetta B51)
Parole di Mario: scelta R del 07/10 «una schermata con ordini da fare, consegne attese, eventi, chi è in turno»; 11/10 15:25 «con tutte le funzioni prima».
Cosa c'è già: eventi (`agDay`, `agStrip`), responsabili in servizio (`rsStrip`), turni di oggi (`orOggi`), consegne (`conGg`, `ritDue`), fornitori da ordinare oggi (`promInfo`, `dlInfo`), richieste da approvare. Mancano solo l'insieme e l'ordine. Nessun conto nuovo.
Come funziona:
- Funzione `giorno` in `FUNZ`, spenta di partenza, solo `isMgr(meU())`.
- NON una scheda nuova (quelle di chi gestisce sono già 6) né un'icona in alto (E35): una carta in cima alla PRIMA scheda, «Il mio giorno · 2 ordini da fare · 3 consegne · 1 evento». Tocco → foglio alto `giSheet`.
- Foglio, in ordine di urgenza: 1 «Da fare adesso» (richieste da approvare, ordini pronti da mandare, fornitori da ordinare oggi con l'ora limite, consegne in ritardo) · 2 «Consegne di oggi» · 3 «Eventi di oggi» coi coperti · 4 «Chi c'è» (chi è in servizio adesso, chi arriva dopo). Ogni riga si tocca e porta al punto giusto (A.tab, agOpenG, rsChat). In fondo «Domani»: consegne ed eventi, una riga ognuno.
- Accesa, per chi gestisce la carta prende il posto di `agStrip` («Oggi in hotel») e `rsStrip` nella prima scheda: meno strisce in cima, non una in più.
Buchi pensati prima:
- Restano SEMPRE fuori dalla carta: `agNuovi` («Per te in agenda», ha «Ok, visto»), telefoni da approvare, messaggi dell'hotel, app da aggiornare. Sono cose che aspettano una risposta.
- «Appunto» veloce (`agNtQuick`) sta nella striscia dell'agenda: va messo nel foglio, altrimenti sparisce.
- `conGg` risponde solo con la funzione `ritardi` accesa: per la carta serve la lista anche da spenta (funzione a parte, senza toccare l'agenda).
- Funzioni spente (agenda, orari non pubblicati): la sezione non c'è, mai «0 eventi» se l'agenda è spenta.
- Niente da fare: la carta resta con «Tutto a posto per oggi», così si capisce che funziona.
- Mezzanotte e app lasciata aperta: «oggi» si ricalcola a ogni disegno (E73), il giro di `deadlineTick` ridisegna.
- «Vedi come» dello sviluppatore: come le strisce di oggi. Staff: non vede niente.
- Zero letture in più: tutto già nel telefono, va senza rete.
Fatto quando: `tools/test-giorno.mjs` verde (spenta = strisce di prima; conti giusti; ogni riga porta al posto giusto; ordine mandato → sparisce; ritardo in cima; «Per te in agenda» resta fuori; «Appunto» raggiungibile; agenda spenta; giorno vuoto; mezzanotte; staff; 320 px) + `test-agenda`, `test-orari-resp`, `test-giro`; foto a Mario.

Com'è venuta, cosa cambia dal piano: in più i cambi turno da approvare; un fornitore con l'ordine già pronto non compare due volte; passata l'ora limite un «oggi si ordina» sparisce (come il promemoria); ritardi solo con la funzione `ritardi` accesa e fino a 3 giorni (come la notifica); chi c'è raggruppato per reparto, i responsabili con «Scrivi»; lo sviluppatore senza «Vedi come» non vede le righe delle schede che non ha.
Trovato e corretto: in ogni foglio lungo, scorrendo, il testo spuntava 6 px sopra il titolo (`.sh-h`). Visto e lasciato: nella testata di tutti i fogli con sottotitolo la ✕ sta 2 px più giù del titolo.
Prove: `test-giorno` 41 verdi; agenda 61, agenda-v81 39, orari-resp 20, ritardi 28, ricerca 53, riepilogo 26, testbar 13, demo 30, campi-16 4, report 63, tetti 36, giro verde. Non provata: telefoni veri, dati del ristorante, Safari (lo fa GitHub).

## H · Più lingue (inglese per lo staff FATTO e provato il 23/12: schermate, accesso, telefono in attesa, avvisi ad app chiusa; approvato da Mario il 23/12 21:15, «B53 si 1»; altre lingue B52)
Parole di Mario: ottobre «aggiungi piú lingue» (`docs/RICHIESTE-MARIO.md`); scelta H del 07/10 «Inglese e altre per lo staff stagionale»; 11/10 15:25 «con tutte le funzioni prima».
Misure del 23/12 (demo, vista Staff, 5 schede e i loro fogli): 339 scritte diverse (6.455 lettere) senza le Novità; Novità 220 scritte (19.237 lettere). Mancano dal conto avvisi a comparsa, errori, accesso e registrazione, notifiche: stima 450-600 in tutto. Con la CPU rallentata 6 volte: tradurre una schermata 1,2 ms, disegnarla 3,1 ms.
Strade guardate: (a) `t('…')` attorno a ogni scritta: riscrivere mezza app, rischio alto, scartata; (b) traduttore del browser: nell'app sulla Home non c'è una strada sicura uguale per tutti (non provato), scartata; (c) SCELTA: dizionario applicato dopo il disegno. `paint()` riscrive sempre tutto il pezzo e `render` salta se non è cambiato niente, quindi basta passare i testi appena disegnati. Il codice delle schermate non cambia, l'italiano non paga niente, una frase che manca resta in italiano (mai una schermata rotta).
Come funziona:
- `lingue/<l>.json`: {frase italiana: traduzione}, numeri come `#` («# ordini»), pezzi variabili come `{}`. Si scarica solo a chi sceglie quella lingua, poi resta nella copia del telefono (senza rete va). File in `FILES` di `sw.js` solo se piccoli, sennò copia al primo uso; cartella nel `cp -r` del deploy.
- `lgPasso(el)` in `paint()`, `toast`, `ask` e negli altri punti con `innerHTML` diretto (13): testi, `placeholder`, `aria-label`, `title`.
- Funzione `lingue` in `FUNZ`, spenta di partenza. Scelta della lingua nel menù del profilo e nella prima schermata (chi arriva non sa ancora l'italiano); proposta da sola la lingua del telefono, mai cambiata senza un tocco. Salvata in `staff.lingua` (server) e nel telefono.
- Date e giorni: `toLocale…('it-IT')` (52 punti) con una costante; giorni e mesi scritti a mano dal dizionario.
Buchi pensati prima:
- MAI tradotti: nomi dei prodotti (gli ordini vanno ai fornitori italiani), nomi delle persone, messaggi, note, eventi scritti a mano. Si segnano con `translate="no"` e il passo li salta.
- Chi gestisce resta in italiano (schermate di gestione fuori dalla prima versione); «Vedi come: Staff» mostra la lingua del profilo vero.
- Notifiche: il testo lo scrive il telefono di un altro in italiano. Nella campanella si traduce quando si legge; sul telefono bloccato lo traduce `sw.js` con lo stesso dizionario (lingua in IndexedDB `jona-kv`: `sw.js` non legge localStorage).
- Fuori dalla prima versione, e detto a Mario: 212 cocktail, schede dei vini, Novità vecchie.
- Parole con due significati («Prima»): chiave più precisa `Prima@<foglio>`.
- Traduzioni lunghe che sfondano i pulsanti: giro a 320 px in ogni lingua.
- Chi fa le traduzioni: io; prima di accenderla una persona che parla quella lingua la rilegge. Frase sbagliata: correzione dalle Impostazioni dello sviluppatore (`config/lingue_<l>`), senza programmare.
- Scritta nuova senza traduzione: la prova elenca le frasi rimaste in italiano e diventa rossa.
- Lettere: il carattere dell'app dichiara latino esteso e cirillico; bengalese, hindi e arabo userebbero quello del telefono (da provare); l'arabo si legge da destra, è un lavoro a parte.
Idee per dopo: «Traduci» sotto un messaggio della chat o una nota (con Gemini); cercare un prodotto nella propria lingua («lemon» trova «Limoni»).
Fatto quando: `tools/test-lingue.mjs` verde (spenta = identica; inglese in ogni scheda dello staff e nell'accesso; prodotti e messaggi intatti; numeri e plurali; campanella e `sw.js`; senza rete; 320 px; nessuna frase dimenticata) + `test-giro`; foto a Mario.
Cosa non aspetta Mario: il meccanismo e l'inglese (già scelti). Aspetta B52: quali altre lingue.

Decisioni prese scrivendo il codice di H (23/12, io):
- Un solo `MutationObserver` (`LG.ob`) al posto di `lgPasso` nei 13 punti: prende anche avvisi, chat e moduli, si accende solo con una lingua scelta; gira prima che la schermata si veda.
- Frase cercata intera, poi coi pezzi variabili `{}`, poi a pezzi su « · », poi elenchi con la virgola solo se li conosco tutti, poi senza simbolo davanti, poi date (`@date`). Quindi niente cambi ai 52 `it-IT`.
- `<option>` senza `value`: l'osservatore mette il `value` italiano prima di tradurre, sennò si salverebbe la traduzione.
- Saltati: testo dei messaggi (`.cht-m p`), `translate="no"`, textarea. Il numero di `#` e `{}` di ogni traduzione deve essere uguale all'italiano, nello stesso ordine: lo controlla la prova.
- La lingua del telefono si propone una volta (`lgChiedi`, striscia), mai da sola. Salvata in `staff.lingua`. Chi gestisce resta in italiano; «Vedi come: Staff» usa la lingua del profilo vero.
- Prima schermata (accesso, registrazione): secondo pezzo; prima di entrare il telefono non legge `config`, quindi l'interruttore va letto da `pubblico/stato` (da guardare).
- `LG.manca=new Set()` dalla prova raccoglie le frasi rimaste in italiano.

Prove di H: `test-lingue` 19 verdi, demo 30, giorno 41, testbar 13, campi-16 4. Dizionario inglese ~428 frasi, 21 KB (8 KB compressi), scaricato solo da chi lo sceglie. Limiti detti: tradotto da me, da far rileggere; restano in italiano accesso, notifiche sul telefono bloccato, guida delle notifiche, cocktail, vini, Novità; schermate con Firebase vero non provate; `test-giro` da rilanciare.
Lezione: una frase tradotta a metà («4 articoli, ordered yesterday») non finisce in `LG.manca`: si vede solo nella foto; ora i pezzi `{}` coi numeri si traducono e la prova ha il caso.

Secondo pezzo di H (io, 23/12): la lingua prima di entrare vive nel telefono (`jona_lg`) e passa nel profilo all'ingresso. Un telefono in attesa sa se è accesa da `pubblico/porta.lingue`: così niente regole nuove da incollare a mano (scartato un documento nuovo). Gli avvisi li traduce il telefono che li riceve (`sw.js`), non chi li manda: valgono anche quelli del server. Messaggi della chat e titoli dell'agenda mai toccati.
Prove: `test-lingue` 19, `test-lingue-accesso` 17, `test-firebase-lingue` 18, più demo, moduli, librerie, apertura, notifiche, push-iphone, campi-16, news, v40, telefoni, rientro, salvagente, google, push, fermo, buchi verdi; `test-giro` verde. Non provato: iPhone, iPad, Mac, un telefono vero. Restano in italiano: guida delle notifiche, cocktail, vini, Novità.
Errori trovati dalle prove: giro infinito sui cambi turno (corretto); pulsante scelto illeggibile sul fondo scuro (corretto, ora misurato).

## Diario
- 23/12 21:52 · v130 pubblicata senza le funzioni nuove; poi rimesse sul ramo (revert di 9adf08e, 0 differenze di codice da b0949e0). Inglese approvato da Mario (B53).
- 24/12 11:58 · Mario il 24/12: 11:53 «b49 va bene» = ricerca approvata; 11:55 «b52 21 b46 foto»: il 21 era il sì a «Il mio giorno» (B51; la B52 ha solo 1, 2, 3), preso così e detto a Mario, che può correggere prima della v131. B52 resta aperta.
- 24/12 12:01 · Mario 24/12 ~12:0x, parole sue: «tetto di spesa va bene, solo inglese, salta il Lite  Se però decidono di non mettere un tetto, comunque il grafico dei consumi te li fa vedere lo stesso.» = B50 sì, B52 opzione 1 (solo inglese), B54 opzione 1. Il grafico: nel codice `rpSheet` lo disegna sempre, `tetBox` è un riquadro a parte. DA FARE: prova nuova in `test-tetti` (grafico presente con funzione spenta, accesa senza importi, un reparto solo) e scritta più chiara quando non c'è nessun tetto. · Lite (B54): si toglie `l25` da `GEM_LETT` (`index.html`), quindi foto = Flash → Cloudflare. RESTA `l25` nella ricerca vini sul web (`moduli/cantina.js` `conG`, solo testo, non legge foto): scelta mia. `GEM_SOST` e `LETTORI` del Worker restano (app vecchie). Prove da aggiornare: test-bolla, -cantina, -coda, -gemini-server, -letture-sicure. Attenzione: la seconda lettura delle bolle dubbie ora la fa Cloudflare. · Prima di togliere il Lite: confronto vero Lite contro Cloudflare su 8 fatture, giro GitHub 51571001638 («Prova lettori foto», ora parte solo con l'etichetta «prova-lettori»). Se Cloudflare legge molto peggio, dirlo a Mario coi numeri. · Pubblicazione v131: i sì di Mario a B49, B50, B51, B53 erano «l'ok prima di pubblicarla»; giro completo verde → unione (REGOLE «Rami e PR»).
- 24/12 12:14 · v131 scritta: APP_VER 131, NEWS (v111 passata in `data/news.json`), CACHE v136, `struttura.md`. Dentro: ricerca, «Il mio giorno», tetto, inglese (spente), `GEMINI_CARTA`, scritta «Nessun tetto scritto: i consumi si vedono lo stesso». FUORI: il Lite (aspetta B57, vedi D72). Prove verdi in locale: news 95, moduli 75, testbar 13, giorno 41, ricerca 53, tetti 39, lingue 19, lingue-accesso 17, gemini-server 69, gemini-motori 21, riaggancio 48, cantina 85, letture-sicure 19, librerie 17. `test-giro` in sottofondo. · Kit 126: l'hook l'ha installato e rimesso indietro da solo (computer occupato dalle mie prove), riprova da solo fra circa 2 ore con un commit locale: NON spingerlo finché gira il giro della PR 139 (tocca `tools/`).
- 24/12 12:16 · `test-giro` verde in locale. PR 139 aggiornata e segnata pronta: giro completo su GitHub (etichetta giro-github, circa 32 min).
- 24/12 12:55 · v131 ONLINE dalle 12:54 del 24/12: giro 51573537781 verde su `0089c81`; dopo solo `cd29a8e` (archivio dei messaggi, lavoro notturno); PR 139 unita, squash `701c897`. Prova: `index.html`, `sw.js`, `lingue/en.json`, `moduli/lingua.js` online identici a `main`; Worker pubblicato, `/salute` risponde; sul sito vero in demo le quattro funzioni partono spente e si accendono, nessun errore. Non provato: iPhone, iPad, Mac, telefono vero. · Visto lì, da correggere nella prossima versione: gli avvisi dicono «Il mio giorno accesa» e «Tetto di spesa accesa» → «Accesa: Il mio giorno».
- 24/12 14:01 · Scritta degli avvisi corretta per la v132: «Accesa: Tetto di spesa», «Spenta: …» (`funzSet`), per tutte le funzioni. Prova nuova in `test-tetti`: rossa sul codice vecchio, verde sul nuovo; verdi tetti 40, giorno 41, ricerca 53, agenda 61. Resta da mettere in NEWS con la v132.

PUNTO ESATTO (24/12 14:01): C7 chiusa; la scritta degli avvisi è pronta nella bozza della v132 (PR 140), non ancora online. Il prossimo lavoro è D72 e aspetta la B57.
