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

PUNTO ESATTO (23/12 10:06): 23/12: consegne in ritardo fatte e provate (test-ritardi; agenda v58 v59 v61 v81, moduli, turni, bolla, notifiche, orari-coperti verdi). Manca: test-giro intero (dura oltre 80 s: tetto 300), misura allineamenti di Arrivi e Controllo merce, voce in NEWS v129 e riga in struttura.md, foto a Mario. Poi K riepilogo del lunedì.
