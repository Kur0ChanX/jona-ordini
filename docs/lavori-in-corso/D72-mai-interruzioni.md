# D72 · Servizi che non si fermano (Gemini cambia motore, chiavi che scadono)

Mario, 23/12 (mentre preparavo la v129), parole intere:
> Mi raccomando, verifica sempre e troviamo una soluzione definitiva che può essere valida per tutti i progetti, che quando ti faccio magari scansionare con una chiave, ad esempio una chiave Gemini che dovresti avere caricata, se Gemini fa degli aggiornamenti e cambia motore, ovviamente tu non ti interrompi, nel senso cerchi la soluzione automatica di riagganciare il nuovo motore, perché non voglio interruzioni di servizio, ecco. Se ogni settimana, ad esempio, un esempio stupido, ogni settimana Gemini rilascia un aggiornamento con un motore diverso, che mi sembra ne ha già cambiato 3 o 4 di nomi, tu ti interrompi e quindi devo aprire Claude, devo riscrivere il codice, cioè è un problema. Bisogna trovare una soluzione sia per questo progetto sia per tutti i progetti, ecco. Non voglio interruzioni di servizio, e anche le chiavi non voglio che scadano dopo un anno, perché sennò si ripresentano questo problema. Cioè non voglio interruzioni di servizi, ecco. Questo è quanto.

Mario, 23/12 16:16, parole intere (D73):
> b44 va bene e la soluzione per non bloccare gemini crea una skill che vada bene su tutti i progetti quando uso gemini in un progetto così non si interrompe mai gemini e non ha disservizi

## Cosa c'è già (letto nel codice il 23/12)
- Foto (bolle, listini, vini): tre lettori in fila, Gemini 2.5 Flash → Flash-Lite → Cloudflare Llama (fuori da Google). Se Google risponde 404 «modello spento», il telefono passa da solo a `gemini-flash-latest` e se lo ricorda 7 giorni (v118, `tools/test-gemini-sost.mjs`).
- Buchi: i nomi dei motori sono scritti a mano nel Worker (`LETTORI`, `GEM_MODELS`) e in `GEM_DIR`; nessuno avvisa quando un motore cambia o la chiave viene rifiutata; «Chiedi a Jona» e la foto dell'agenda non hanno la riserva Cloudflare (chiamano `gemCall` senza lettore).

## Fatti (fonti ufficiali di Google, lette il 23/12/2026)
- `gemini-2.5-flash` dal 1/12 gira da solo su `gemini-3.5-flash-lite` (pagina deprecations): non si ferma, ma è un Lite, che per la regola del kit legge male le foto. Con la chiave di Jona la 2.5 dava già 404 (scatola nera del 14/10).
- I nomi nuovi non dicono più «flash»: `gemini-4-hydrogen` (12/11), `gemini-helium` (18/12, piano gratis e a pagamento). Quindi neanche `gemini-flash-latest` è una garanzia: da verificare dal vivo dove punta.
- Elenco dei motori della chiave: `GET /v1beta/models` (campo `supportedGenerationMethods`), non dice se un motore è gratis. Gratis oggi: Helium, 3.8 Flash, 3.5 Flash-Lite; a pagamento Neon e Carbon (choosing-a-model).
- Le chiavi Gemini non scadono da sole (blog Google Cloud 21/11/2026). Google però rifiuta quelle senza restrizioni e quelle finite in giro; dal 28/05/2026 le chiavi nuove sono «auth key». Per le vecchie con restrizioni nessuna data. Tipo della chiave di Jona: NON controllato.

## Fatti nuovi (23/12 pomeriggio, pagine ufficiali)
- La risposta di Gemini dice quale motore ha lavorato (`modelVersion`) e se va in pensione (`modelStatus`: `modelStage`, `retirementTime`): il modulo li usa. Dal vivo: da vedere con `tools/prova-motori.mjs`.
- Google può spostare le richieste su un motore più caro (15/12: Argon → Carbon al prezzo di Carbon).
- Cloudflare ha spento 24 motori il 20/11 (errore 410): anche la riserva va provata. `llama-4-scout` non è fra quelli.
- Le richieste del giorno si contano per progetto e per motore, si azzerano a mezzanotte del Pacifico.
- Regole in contrasto: in Jona Mario ha scelto «Flash → Lite → Llama» (#139); il kit dal 21/12 dice mai Lite sulle foto. Nel modulo i Lite sono spenti di partenza (`lite`). Da chiudere con Mario quando si collega (v130).

## Piano (v130, prima della ricerca unica)
1. **Riaggancio automatico nel server**: elenco dei motori una volta al giorno e subito quando un motore risponde «spento». Un motore nuovo entra solo se supera un esame: una foto finta con testo noto, letta giusta entro il tempo. Massimo 3 esami al giorno.
2. **Ordine**: motore in uso → altri motori promossi → Cloudflare (fuori da Google), anche per «Chiedi a Jona» e l'agenda. La lista sta nel server: niente codice da riscrivere, niente app da aggiornare.
3. **Soldi**: solo motori che la chiave usa gratis; mai Neon, Carbon o Pro. Se sulla chiave c'è una carta, solo la lista ammessa.
4. **Avviso allo sviluppatore**: «motore cambiato, leggo con …» (solo informativo) e «chiave rifiutata» (urgente, intanto legge Cloudflare).
5. **Controllo delle chiavi ogni settimana** (Gemini, Cloudflare, ponte): risponde? ha una scadenza? Avviso 30 giorni prima.
6. Prova nuova `tools/test-riaggancio.mjs`: motore spento, nome mai visto, motore nuovo che legge male, chiave rifiutata, Google tutto fermo.
7. **Per tutti i progetti**: modulo generico (senza nomi di Jona) consegnato alla Casa del Kit, come per D67.
Vincoli: prima si pubblica la v129 (PR 137), poi questo codice sul ramo, sennò il giro della PR si annulla (E64).


SÌ DI MARIO (23/12 21:15, parole sue «B53 si 1 B48 1»): la v130 si pubblica. Commit 9adf08e = codice riportato alla v130 (0 differenze da 4fa700a). Dopo l'unione e il merge di `main` sul ramo: `git revert 9adf08e` rimette la v131. PUNTO: PR 138 segnata pronta, giro completo in corso; niente push finché non è finito; verde sull'ultimo commit → squash con commit_message mio → merge di main → revert di 9adf08e → sito e Worker controllati → nastro, D72 chiusa, domanda Lite.

## Diario
- 23/12 21:52 · v130 ONLINE (23/12 21:50): giro 51428677315 verde su b663972, squash 13a0c7d (PR 138). Letto dal sito vero: APP_VER 130, copia v135. Server vero: /salute e /chiave rispondono, `gemini` acceso. I tre giri su `main` verdi. Merge di main sul ramo: un conflitto solo nel registro delle richieste (tenuta la versione del ramo, E44; main non aveva righe in più). Revert di 9adf08e: v131 tornata, 0 differenze da b0949e0. Non provato: una foto letta dalla v130 dal vivo con un account vero.
- 24/12 11:58 · B46 chiusa da Mario con le foto (24/12 11:55, «b46 foto»; `archivio/D72/foto-mario/`): «Livello gratuito», «Configura la fatturazione» = nessuna carta. È il progetto giusto: la chiave del grafico si chiama «Jona Ordini» e le 44 richieste sono del 23/12. Quindi `GEMINI_CARTA = "no"` in `worker/wrangler.toml`: un motore nuovo di Google entra da solo. Vale online dalla v131. Prove verdi: riaggancio 48, gemini-motori 23, gemini-server 69. Se un giorno si collega una carta, prima si toglie quella riga.
- 24/12 12:14 · Lite sulle foto, confronto vero (giro 51571001638, 24/12 12:01-12:10, 8 foto di `docs/img/listini`): Lite 20/20 prodotti giusti sulle 3 fatture trascritte, conti giusti 66/66 righe, 21 s in tutto, 1 foto non letta (503). Cloudflare Llama 4: 8/9 giusti, 36/43 righe coi conti giusti, 278 s, 1 foto non finita in 120 s (25 prodotti; nell'app il tetto è 80 s). Errori veri: fattura DAC 252792, prezzo e quantità scambiati (pollo cosce 6,14 invece di 4,027); DAC 269380, idem (guanciale 1,27 invece di 11,882); DAC 065742, prezzi vuoti. Limite: 8 foto, un giro solo. · DECISIONE (io): il sì di Mario alla B54 veniva dal mio consiglio, dato senza il confronto; fatto nuovo → domanda B57, e fino alla risposta le foto restano come nella v130. Il lavoro è pronto in `docs/lavori-in-corso/B54-senza-lite.patch` (`git apply`): `GEM_LETT` senza `l25`, chiave sul telefono → Cloudflare dal server, prove adattate. Da finire se sceglie la 3: nel Worker `conFoto` va dichiarata prima di `if (req.lettore` (sennò errore), in `test-cantina` la v107 aspetta 3 lettori (`_n>=3`).
- 24/12 12:55 · Con la v131 (24/12 12:54) è online `GEMINI_CARTA = "no"`: un motore nuovo di Google può entrare da solo. L'ordine dei lettori delle foto è quello della v130.
- 24/12 14:48 · Mario 24/12 (dopo le 14:47): «b57 1» = il Lite resta come riserva; se legge Cloudflare, tutte le righe sono segnate «da controllare». La patch `B54-senza-lite.patch` non serve più.
- 24/12 14:54 · Fatto (B57 = 1): bolla letta da Cloudflare → niente segnato da solo, avviso in cima, «Da controllare: sulla bolla forse…», nessun «prezzo diverso»; listino → solo le righe di Cloudflare senza spunta e con la pillola (`cfr` nel risultato); vino → avviso più preciso. Tra Google e Cloudflare sulla bolla vince Google. Trovati e corretti: 2ª foto di un listino ferma fino a 60 s (`codaFlush`), spese spuntate da «fornitore per tutte», prezzi diversi contati anche sulle righe con due letture diverse. Prove: letture-sicure 38, bolla 33, fatture 28, coda-vino 30, listini-doppi 14.
- 24/12 14:58 · v132 preparata: APP_VER 132, NEWS (v112 in data/news.json), CACHE v137, struttura.md. Prove verdi sul codice finale: letture-sicure 38, news 95, moduli 75, testbar 13; prima dell'ultimo commento tolto: coda 50 (emulatore), cantina 85, bolla 33, fatture 28, coda-vino 30, listini-doppi 14, lingue 19, gemini-sost 10. test-giro in corso.

PUNTO ESATTO (24/12 14:58): aspetta B58 (ok di Mario alle 2 foto). 1 = etichetta giro-github, PR 140 pronta, verde → unione. 2 = `sel` resta vero per le righe `cf` in `impRun`. 3 = come dice Mario.
