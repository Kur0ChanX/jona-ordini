---
name: gemini-sempre
description: "Usala ogni volta che un progetto usa Gemini (foto, testi, ricerca) o quando Gemini cambia motore o rifiuta la chiave: il server si riaggancia da solo al motore buono e il servizio non si ferma."
metadata:
  origin: bozza del 23/12/2026 dal progetto Jona Ordini (D72, D73). Provata con un Google finto (48 controlli) e coi motori veri: «Cosa è provato».
---

# Gemini sempre acceso

Livello 2 del kit. Mario, 23/12/2026: «crea una skill che vada bene su tutti i progetti quando uso gemini in un progetto così non si interrompe mai gemini e non ha disservizi»; «non voglio interruzioni di servizio, e anche le chiavi non voglio che scadano».

Parole usate: **motore** = il modello di Gemini che risponde (`gemini-…`). **Riserva** = un motore di un'altra ditta, usato quando Google non risponde. **Esame** = una domanda di cui si sa già la risposta giusta. **Stato** = la memoria del riaggancio sul server.

## 1. Perché si ferma (fatti, fonti ufficiali lette il 23/12/2026)
| Cosa succede | Esempio vero |
|---|---|
| Un motore si spegne | `gemini-2.5-flash`: errore 404 per le chiavi nuove |
| Google sposta le richieste su un altro, in silenzio | dal 1/12 `gemini-2.5-flash` è servito da un Lite; dal 15/12 `gemini-4-argon` da Carbon, al prezzo di Carbon |
| I nomi cambiano forma | `gemini-helium`, `gemini-4-hydrogen`: «flash» non c'è più |
| La chiave viene fermata | senza restrizioni, finita in giro, progetto da verificare, conto da pagare |
| Il credito prepagato finisce | chiave con una carta: a 0 $ Google ferma tutto, non torna al piano gratis |
| La riserva si spegne | Cloudflare, 20/11/2026: 24 motori spenti insieme, errore 410 |
| Google è sovraccarico (errore 503) | 23/12/2026: lo stesso motore rifiuta, risponde e rifiuta nel giro di pochi secondi |
| Finiscono le richieste del giorno | il conto è per motore: gli altri rispondono ancora |

Pagine: https://ai.google.dev/gemini-api/docs/deprecations · https://ai.google.dev/gemini-api/docs/billing · https://ai.google.dev/gemini-api/docs/api-key · https://developers.cloudflare.com/changelog/post/2026-11-05-planned-model-deprecations/

## 2. Regole d'oro
1. **Nessun nome di motore nel codice del progetto.** Stanno solo in `AMMESSI` di `riaggancio.js`; il resto lo trova il server dall'elenco di Google.
2. **La chiave sta sul server**, nel gestore dei segreti. Il telefono chiama il server, mai Google: così un motore nuovo non chiede di aggiornare l'app.
3. **Un motore entra solo se supera l'esame.** Risponde ma legge male = dati sbagliati: peggio di un errore.
4. **Almeno una riserva fuori da Google**, provata ogni settimana.
5. **Mai spendere da solo.** Con una carta sulla chiave, o se non si sa, entrano solo i nomi di `AMMESSI`. I Pro mai, nemmeno senza carta.
   **Sempre il Flash gratuito più nuovo, pensiero medio** (Mario, 25/12/2026: «Per ogni volta che cambio motore non devo andare io su Claude e dirti quale utilizzare, devi farlo tu, sempre l'equivalente a questo»). Un motore uscito dopo il primo giro va in cima da solo dopo due esami superati di fila. Il livello di pensiero lo mette il server (`pensiero`, di partenza `medium`), mai chi chiama: i motori nuovi rifiutano livelli diversi (`minimal` dà errore 400) e senza livello ragionano al massimo, più lenti.
   **Più nuovo non vuol dire pronto** (misura del 25/12/2026, 8 fatture vere, pensiero medio): `gemini-4-hydrogen` 8 lette su 8 in 6-20 secondi; `gemini-helium`, uscito da 7 giorni, legge uguale ma 3 su 7 oltre 2 minuti; `gemini-flash-latest` 1 su 7. Un motore lento sta dietro (`LENTI` alla partenza, poi da solo: due richieste vere di fila oltre 40 secondi) e torna in cima dopo 3 notti di fila con l'esame sotto 8 secondi, o almeno pari a quello del motore in uso la stessa notte (di notte Google può essere lento per tutti: un limite fisso da solo non passerebbe mai); se non risponde nessuno dei due, quella notte non conta; se ci ricasca, 6 notti, poi 12.
6. **Chi gestisce lo sa.** Ogni cambio manda un avviso, una volta sola. La persona che usa l'app non vede niente, salvo «letto con la riserva, controlla» sulle foto.
7. **Il servizio totale non si promette.** Con Google e tutte le riserve fermi l'app lo dice chiaro e lascia scrivere a mano.

## 3. I file
- `riaggancio.js`: il modulo, senza dipendenze (in testa: cosa fa e cosa gli serve). Si copia nel server del progetto così com'è.
- `test-riaggancio.mjs`: la prova, senza rete né chiave. Si copia fra le prove; si corregge solo la riga di `import`.
- `controlla-chiavi.mjs` e `test-controlla-chiavi.mjs`: il controllo settimanale delle chiavi (§6), lanciato da un workflow a parte (`schedule` + `workflow_dispatch`, un minuto): in quello delle prove salterebbe quando le prove sono rosse. La parte `SERVER` (cosa deve rispondere `/salute`) si adatta al progetto o si lascia vuota.

## 4. Come si collega
Il progetto dà quattro cose: la chiave, dove salvare lo stato, come avvisare, le riserve.

**Cloudflare Worker** (stato in D1; tabella `CREATE TABLE IF NOT EXISTS prom (id TEXT PRIMARY KEY, v TEXT)`)
```js
import { riaggancio, testo } from "./riaggancio.js";
const gemini = env => riaggancio({
  chiave: env.GEMINI_KEY,
  carta: null, // false solo dopo aver visto che la chiave non ha un metodo di pagamento
  leggi: async () => { const r = await env.DB.prepare("SELECT v FROM prom WHERE id = 'gemini'").first(); return r ? JSON.parse(r.v) : null; },
  scrivi: s => env.DB.prepare("INSERT OR REPLACE INTO prom (id, v) VALUES ('gemini', ?)").bind(JSON.stringify(s)).run(),
  avvisa: x => avvisaChiGestisce(env, x),                    // funzione del progetto: notifica o riga nel registro
  riserve: [{ nome: "cloudflare", usa: corpo => leggiConCloudflare(env, corpo) }], // funzione del progetto: risponde nel formato di Gemini, o null
});
// richiesta:       const r = await gemini(env).chiama(corpo);  → r.ok, testo(r.j), r.motore, r.riserva
// scheduled():     ctx.waitUntil(gemini(env).aggiorna());      una volta al giorno
```
**Firebase Functions** (stato in un documento Firestore che nessun telefono legge; serve il piano Blaze, con una carta: → riga «Lavori automatici» di `nuova-funzione`)
```js
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineSecret } = require("firebase-functions/params");
const CHIAVE = defineSecret("GEMINI_KEY");
exports.motori = onSchedule({ schedule: "every day 03:17", timeZone: "Europe/Rome", secrets: [CHIAVE], timeoutSeconds: 300 }, () => gemini(CHIAVE.value()).aggiorna());
```
**Solo sito, senza server**: prima serve un piccolo server (un Worker basta). Una chiave nel sito la vede chiunque e Google la blocca.

**Più lavori diversi** (foto, ricerca, traduzione): un riaggancio per lavoro, con il suo `id` di stato e il suo `esame`, fatto come la domanda vera (stessi parametri). Un motore può leggere bene le foto e non saper cercare.

**App che passa già da sola a un altro lettore**: `chiama(corpo, { riserve: false })` prova solo i motori di Google e lascia la riserva all'app (sennò la riserva risponde due volte).

**Stato perso o database guasto**: il modulo risponde lo stesso, ma rifà gli esami a ogni richiesta: più lento e più richieste consumate. Lo stato va sempre salvato.

## 5. Progetto che usa già Gemini
1. `grep -rnE "gemini-[0-9a-z]|generativelanguage" --include=*.js --include=*.html .`: ogni nome scritto a mano è un punto che si fermerà.
2. Si collega il modulo sul server, tenendo la strada vecchia finché la prova vera è verde.
3. Le app già installate chiedono ancora i nomi vecchi: il server li accetta e risponde col motore buono.
4. Si tolgono i nomi dal codice.

## 6. Le chiavi
- Una chiave di Gemini non ha una scadenza, ma Google la può fermare. Le chiavi create in AI Studio dal 28/05/2026 sono «auth key», legate solo a Gemini: sono quelle giuste. Una «Standard» senza restrizioni viene rifiutata.
- Tipo e restrizioni: https://aistudio.google.com/api-keys, colonna «Key Type». Lo guarda Mario: prima dei passi rileggo la pagina ufficiale (→ skill `domande` «Passi a mano»).
- Carta sì o no: https://aistudio.google.com/projects, colonna «Billing Tier». «Set up billing» = nessuna carta → `carta: false`, riaggancio del tutto automatico. Solo da guardare: premere quel pulsante collega una carta.
- Una chiave nuova può rispondere 401 per circa un minuto. La vecchia si toglie solo quando la nuova risponde.
- Ogni progetto la sua chiave, sul suo account. Mai in chat, nei file o su GitHub.
- `aggiorna()` prova la chiave di Gemini ogni giorno. Le altre chiavi del progetto si controllano una volta a settimana: Cloudflare con `GET https://api.cloudflare.com/client/v4/user/tokens/verify` (`status` ed `expires_on`), avviso 30 giorni prima della scadenza. Un token Cloudflare senza data di fine non scade.
- **Repo pubblico fermo da 60 giorni = GitHub spegne i workflow a orario** (https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows, letto il 23/12/2026). Il controllo di Gemini sta quindi sul server (cron del Worker), mai solo su GitHub.
- L'email di un giro a orario rosso va a chi ha creato il workflow o ne ha cambiato l'orario, non per forza a Mario: ciò che è urgente lo avvisa il server.

## 7. Avvisi
Tutti nel registro degli errori del progetto, ma quelli non urgenti sono **informazioni**: non si contano fra gli «errori nuovi» (Mario, 25/12/2026: tre informazioni mostrate come errori). Il motore in uso si vede in una riga delle Impostazioni di chi cura l'app. Quelli urgenti anche come notifica, solo a chi cura l'app (utente sviluppatore), mai ai gestori del locale: non possono farci niente. Prima si scrive la riga, poi si manda la notifica: se la notifica non parte, la riga resta.
| Tipo | Cosa scrivere | Urgente |
|---|---|---|
| `motore` | «Gemini ha cambiato motore, tutto funziona» | no |
| `migliore` | «Un Flash più nuovo è pronto, legge bene ed è veloce: uso quello, non devi fare niente» | no |
| `lento` | «Il motore è diventato lento, uso un altro e lo riprovo ogni notte» | no |
| `spostato`, `pensione` | «Google sta cambiando un motore: ci penso io» | no |
| `nuovo` | «C'è un motore nuovo: non lo uso da solo, perché sulla chiave risulta una carta». Mai «potrebbe costare» a chi è sul piano gratis: con `carta: false` questo avviso non esce | no |
| `riserva` | «Google non risponde, uso la riserva» | no |
| `riserva-rotta` | «La riserva non funziona: va cambiata» | sì |
| `legge-male` | «Il motore ha sbagliato la prova: controlla le letture» | sì |
| `chiave` | «Google rifiuta la chiave: ne serve una nuova» | sì |
| `fermo` | «Nessun motore risponde» | sì |

## 8. Fatto quando
- `test-riaggancio.mjs` è verde nel progetto.
- Prova coi motori veri, dal server: una foto o domanda vera letta giusta, e lo stato mostra almeno 2 motori buoni.
- Prova del guasto vero: nello stato metto in `uso` un nome inventato → la richiesta dopo riesce e arriva l'avviso.
- Prova della riserva: chiave sbagliata in un ambiente di prova → risponde la riserva e arriva l'avviso.
- Consumo stimato e scritto: 1 elenco e al massimo 3 esami al giorno, più 1 riesame a settimana.

## 9. Manutenzione
- `AMMESSI` si aggiorna quando arriva l'avviso `nuovo`: leggo prezzi e livello nella pagina ufficiale, poi aggiungo il nome col sì di chi paga.
- **Lite**: spenti di partenza (regola del kit in `ricerca-aggiornata`: leggono male le foto). `lite: true` solo per testi semplici.

## Cosa è provato
- 23/12/2026: 48 controlli con un Google finto; 12 guasti messi apposta nel modulo, tutti visti dalla prova.
- 23/12/2026: collegato al Worker di Jona Ordini, 21 controlli con Google, Cloudflare, database e telefoni finti (`tools/test-gemini-motori.mjs` di quel progetto): chiave rifiutata, motore spento, riserva spenta, database guasto.
- 23/12/2026 17:02, coi motori veri (giro 51375956392 di Jona Ordini): fattura vera letta giusta 6 righe su 6 con `gemini-4-hydrogen` mentre `gemini-helium` era sovraccarico; motore inventato sostituito nella stessa richiesta; chiave sbagliata riconosciuta e riserva partita.
- Due giri prima, rossi, hanno trovato un difetto che il Google finto non mostrava: col 503 il modulo si arrendeva. Ora di notte riprova l'esame e nelle richieste fa un secondo giro dopo 2,5 secondi.
- NON provati dal vivo: `modelStatus` (la pensione annunciata), mai visto nelle risposte; il credito finito; Firebase Functions.
