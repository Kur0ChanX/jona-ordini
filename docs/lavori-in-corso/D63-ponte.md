# D63 · Buchi del ponte con RVC (v125)

## Parole di Mario
- 21/12 20:54: «sì, sistema i buchi del ponte dopo la v124»
- 21/12 ~21:00: «2» (nomi degli ospiti tenuti 10 giorni per tutti, contati dal giorno g di `oggi_<g>`)
- 21/12 21:59: «vai, sistema i buchi del ponte»

## Scelte (Claude)
- Oltre 20 messaggi → 413 su tutta la chiamata (niente salvato a metà): uno «scartato» sembrerebbe un errore definitivo e la coda lo butterebbe.
- `agg` = contatore del server `MAX(ora, massimo+1)`: resta compatibile con `?dopo=<ora in ms>` di RVC e col -5000 dei telefoni di Jona. Niente RETURNING (Context7 senza quota): rilettura per id.
- Cambio di chiave: le due chiavi nello stesso segreto `PONTE_KEY`, separate da uno spazio (niente secondo segreto da cancellare a mano su Cloudflare).
- Annullato finale anche sul POST; l'app dà un id nuovo `ev_<id>_<n>` a un evento annullato e poi ripreso (due telefoni insieme).
- Il tetto di 5000 righe passa alla pulizia notturna: a ogni POST ripassava tutta la tabella (letture di D1).
- 401 = chiave o gettone non valido (l'app riprova lo stato), 403 solo «stato non permesso».

## Diario
- 21/12 22:09 · Server fatto: 16 prove rosse prima, 43 PASS dopo (anche TZ=Europe/Rome); test-gemini-server e test-turni verdi. App v125 scritta (htOggiG/htSave 10 giorni, 401 riprova, htEv id nuovo), prova in test-hotel da scrivere.
- 21/12 22:15 · App v125: test-hotel 5 rosse con l app di prima, 49 PASS con la nuova; test-news 95, test-moduli 75, test-agenda 61, test-ponte-server 43, tutte verdi. Mario «continua» 22:1x (da solo). Server vero: /salute ponte:false = PONTE_KEY non ancora messa, quindi oggi RVC non può entrare.
- 21/12 22:23 · RVC (22:22): forma finale già nel loro codice. Chiave: NIENTE passi a Mario per ora; da loro sarà il segreto GitHub RVC_PONTE_JONA, ci scrivono quando il loro lato è pronto. A v125 online: una riga sola («online», ora).
- 21/12 22:43 · v125 ONLINE 22:41 (PR #133, squash 943bfec): sito APP_VER=125 e cache v130 identico a main, server vero 401 senza chiave e con chiave falsa. Riga «online, ora» mandata a RVC. /salute ponte:false: PONTE_KEY si mette quando RVC scrive che è pronto.

PUNTO ESATTO (21/12 22:43): aspetta solo la chiave: quando RVC scrive «pronto», modulo sicuro per PONTE_KEY a Mario (stesso valore del loro RVC_PONTE_JONA).
