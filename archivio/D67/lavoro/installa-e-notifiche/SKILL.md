---
name: installa-e-notifiche
description: "Usala per ogni web app che la gente tiene sul telefono o sul computer: farla salvare sulla schermata Home coi video e far accendere le notifiche, senza mai bloccare l'app."
metadata:
  origin: bozza del 22/12/2026 dal progetto Jona Ordini (D66, D67). Provata con browser finti, NON ancora su telefoni veri.
---

# Installare l'app e accendere le notifiche

Livello 2 del kit. Mario, 22/12/2026: «con i video per far capire come si installa la web app su Home, sia su Android, sia su iOS e sia su PC», «incentivare ad attivare le notifiche in qualche modo, geniale e strategico».

Parole usate: **installare** = mettere l'icona dell'app sulla Home, senza negozio. **Permesso** = la domanda del telefono «Consenti / Non consentire». **Iscrizione** = l'indirizzo segreto con cui il server fa suonare quel telefono. **Richiesta del browser** (`beforeinstallprompt`) = su Android e computer il browser può installare con un tocco.

## 1. Quando usarla
- App nuova che si usa più di una volta: prima della prima pubblicazione.
- App che c'è già e ha notifiche che pochi accendono.
- Quando qualcuno scrive «non trovo più l'app», «non mi arriva niente», «come la metto sulla Home».

## 2. Regole d'oro
1. **Mai bloccare l'app.** Si invoglia e si insiste, ma si usa sempre tutto. Scelta di Mario (21/11, 04/12, 22/12/2026).
2. **Prima l'icona, poi le notifiche.** Su iPhone le notifiche arrivano solo all'app aperta dalla Home: chiedere il permesso nel browser è un vicolo cieco. Lì il tasto porta al video.
3. **Installare prima di registrarsi, su iPhone.** L'app sulla Home ha una memoria sua: chi installa dopo deve rientrare. Il rientro deve già funzionare (skill `accesso`).
4. **Una cosa alla volta.** Mai la carta dell'icona e quella delle notifiche insieme.
5. **Il «no» al telefono è quasi definitivo.** Dopo «Non consentire» l'app non può più chiedere: si sblocca solo a mano. Quindi prima si spiega con parole nostre, poi si apre la domanda vera.
6. **Un solo sistema.** Se l'app ha già una richiesta di notifiche si migliora quella, mai due.

## 3. L'idea forte: chiedere quando serve
La domanda arriva **subito dopo un gesto che aspetta una risposta**, non all'apertura.

| Chi | Momento | Domanda |
|---|---|---|
| Chi manda | richiesta inviata | «Vuoi sapere quando ti rispondono?» |
| Chi riceve | prima richiesta arrivata | «Vuoi saperlo subito la prossima volta?» |
| Chi ha perso avvisi | apertura | «4 avvisi da leggere» |

Solo la prima e la terza riga sono provate. Attorno alla domanda:
- **Disegno della finestra del telefono** col «Consenti» colorato. Il disegno funziona anche da tasto: i meno pratici toccano quello.
- **Tasto con lo scopo**, non col nome tecnico: «Avvisami quando risponde», non «Attiva notifiche». Accanto «Più tardi», mai «No».
- **Notifica vera appena accese**: è la prova che funzionano.
- **Il numero è lo stesso della campanella.** Due conti diversi confondono (errore del 22/12, visto solo nella foto).

## 4. Quando torna
| Caso | Torna |
|---|---|
| «Non ora» all'icona | dopo 1, 3, 7, poi 30 giorni |
| Video guardato, non installata | domani |
| App installata | mai più |
| «Più tardi» alle notifiche | domani |
| Spente apposta dal profilo | dopo 7 giorni, mai riaccese da sole |

La carta dell'icona non compare mai: a chi scrive, col carrello pieno, con un foglio aperto, in demo, con un invito che vale una volta sola, sugli indirizzi di prova. Una riga fissa nel menù del profilo riapre la guida, anche per aiutare un collega.

## 5. Quale strada per quale telefono
Nomi dei tasti controllati il 22/12/2026 nelle guide di Apple, Google, Microsoft e Mozilla. **Cambiano: prima di usarli si ricontrollano** (skill `ricerca-aggiornata`) e si aggiorna la data qui.

| Dove | Aiuto | Tasti |
|---|---|---|
| Android, Chrome | un tocco, o video | ⋮ → Installa e crea scorciatoia → Installa |
| Android, Samsung | passi scritti | menù → Aggiungi pagina a → Schermata Home |
| iPhone, Safari | video | Condividi → (Mostra altro) → Aggiungi alla schermata Home |
| iPhone, Chrome | video | Condividi in alto a destra → come sopra |
| iPad | passi scritti | Condividi → (Mostra altro) → Aggiungi alla schermata Home |
| Computer, Chrome | un clic, o video | icona nell'indirizzo → Installa |
| Computer, Edge | un clic, o video | icona nell'indirizzo, o … → Altri strumenti → App |
| Mac, Safari | passi scritti | Condividi → Aggiungi al Dock |
| Windows, Firefox 143+ | passi scritti | tasto nell'indirizzo |
| Dentro Instagram e simili | passi scritti | prima «Apri nel browser» |

Se c'è la richiesta del browser vale sempre quella: un tocco batte qualunque video.

## 6. I video
- **Disegnati dal codice**, non file: ogni fotogramma dipende solo dal tempo. Vanno senza rete, non pesano, prendono icona e nome dell'app.
- **15 secondi**, un passo per scena: cerca il tasto (ingrandito) → tocca → scegli la voce → conferma → «Fatto!» con l'icona vera sulla Home.
- Si fermano con un tocco, ripartono da soli, si chiudono col tasto indietro del telefono.
- Ogni scena ha una riga di riserva: «Non c'è? Scorri in giù il menù».
- Un segno sta sempre con la sua parola (`tre puntini` + spazio unito + `⋮`), sennò va a capo da solo.
- Mai promesse false: «non occupa spazio» si scrive solo dopo aver pesato l'app.

## 7. I casi brutti (ognuno ha la sua prova)
| Caso | Cosa fa l'app |
|---|---|
| Domanda chiusa senza scegliere (`default`) | «Non ancora attive», si riprova; mai «bloccate» |
| «Non consentire» (`denied`) | passi per sbloccarle, l'app resta tutta usabile |
| Senza rete | lo dice, non finge che siano accese |
| Due tocchi veloci | una domanda sola |
| Memoria svuotata, permesso già dato | si riaccendono da sole, in silenzio |
| Spente apposta, anche con una versione vecchia | restano spente |
| Tablet usato da più persone | gli avvisi seguono chi è entrato |

**Come si distinguono «spente apposta» e «memoria svuotata»:** un segno che resta dopo «Spegni» (in Jona `jona_push_k`). C'è il segno → le ha spente una persona. Non c'è → memoria vuota.

## 8. Cosa serve nell'app
- **Piccolo e sempre caricato:** ascolto della richiesta del browser (`preventDefault`, tenuta da parte), controllo «già installata», carta, azioni, riga nel menù.
- **Modulo caricato solo quando serve:** video, passi, foglio con 4 schede (Android, iPhone, iPad, computer).
- **`manifest.webmanifest`:** `related_applications` di tipo `webapp` con `url` e `id` assoluti, per sapere se l'app è già installata (Chrome). Non ancora provato in Jona.
- **Server delle notifiche:** accetta solo gli indirizzi dei veri servizi push, con un tetto per invio; toglie le iscrizioni scadute. Controllare anche chi chiede l'invio è più sicuro, ma va pensato per gli avvisi che partono dal service worker con l'app chiusa (in Jona è la voce D3).
- **Service worker:** il modulo nuovo va nell'elenco dei file salvati per l'uso senza rete.

### I file pronti (stessa cartella)
| File | A cosa serve |
|---|---|
| `installa-app.js` | carta, video, passi scritti e foglio con 4 schede, in un file solo e senza librerie. Nome, icona, indirizzo e colori si danno in `window.INSTALLA_APP` (esempio in testa al file) |
| `esempio.html` | la pagina più piccola che lo usa |
| `prova-installa.mjs` | la prova: 9 browser finti, giorni di «Non ora», un tocco, dove non deve comparire, video sempre pieni |
| `notifiche-app.js` | la domanda dopo il gesto, la carta in cima, i passi per sbloccarle, tutta la tabella del punto 7 |
| `prova-notifiche.mjs` | la prova di ogni riga del punto 7, con database e server finti |

Provati su un'app inventata coi browser finti, non su telefoni veri. `installa-app.js` lo genera un programma: non si cambia a mano. Le funzioni che dipendono dal database e dal server (salvare, togliere, mandare la prova) le dà l'app a `notifiche-app.js`; il service worker con «push» resta dell'app.

## 9. Prove da portare in ogni progetto
1. **Guida:** la carta compare, il video giusto per 9 browser, «Non ora» coi giorni giusti, un tocco se il browser lo permette, tasto indietro, 4 schede, i posti dove NON deve comparire.
2. **Notifiche:** tutta la tabella del punto 7, più domanda dopo l'invio, tasti visibili senza scorrere, disegno che funziona da tasto.
3. **Allineamenti misurati** a 360, 390 e 1366.
4. **Mai coi server veri:** la prova ferma ogni richiesta fuori da `localhost`, e un controllo lo verifica. Perché: il 22/12 un indirizzo finto scritto con `**` nel nome del sito non prendeva niente, e la prova parlava col server vero.
5. **Telefoni veri:** un Android, un iPhone, un computer, prima di dire «fatto». I browser finti non provano né la Home né il suono.

## 10. Passi
1. Leggi cosa c'è già nell'app (`grep` di `beforeinstallprompt`, `requestPermission`, `pushManager`).
2. Scegli il gesto che aspetta una risposta (punto 3): è la scelta che conta di più. Se non è chiaro, domanda a Mario.
3. Ricontrolla i nomi dei tasti e la data.
4. Icona e notifiche su una copia, prove verdi, foto e video a Mario.
5. Dopo il sì: nell'app, Novità, telefoni veri.

## Ancora da provare
- Tutto su telefoni veri.
- La domanda a chi riceve (seconda riga del punto 3).
- iOS 17.2+ che copia i cookie di Safari nell'app sulla Home: idea per non far rientrare chi installa dopo.
