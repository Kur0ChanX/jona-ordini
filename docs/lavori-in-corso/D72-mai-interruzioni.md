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

PUNTO ESATTO (23/12 16:36): 23/12 16:40: PRIMA la v129 (PR 137, giro 51366976641: verde → unione squash con commit_message mio, sito e Worker, merge di main sul ramo), POI ogni push (E64). Solo commit locali, copia nella scorta. FATTO in locale: modulo (43 verdi) collegato al Worker (test-gemini-motori 14, gemini-server 69, agenda 28, sost 10); controllo settimanale chiavi: tools/controlla-chiavi.mjs + prova 11 verdi, .github/workflows/chiavi.yml (lunedì 5:43 UTC, file a parte: non salta se le prove sono rosse; 1 minuto), stesso controllo in prova-motori.yml. Mai girati su GitHub con le chiavi vere. LETTO su docs.github.com il 23/12: l'email del giro rosso va a chi ha creato il workflow o cambiato per ultimo l'orario (quindi NON è sicuro che arrivi a Mario: da vedere col primo rosso vero); repo pubblico fermo 60 giorni = GitHub spegne i calendari (la chiave Gemini la controlla comunque il server ogni notte; resta scoperta solo la chiave Cloudflare, che serve solo per pubblicare). Da fare, in ordine: avvisi URGENTI dal server come notifica allo sviluppatore, v130 (APP_VER, CACHE, NEWS, struttura.md), PR in bozza + etichetta «prova-motori», «Cosa è provato» nella skill (con la riga dei 60 giorni) e invio alla Casa del Kit. GEMINI_CARTA=no solo se Mario risponde 1 alla B46.
