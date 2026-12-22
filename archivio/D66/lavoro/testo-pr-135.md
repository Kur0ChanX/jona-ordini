**Cosa cambia per chi usa l'app**
- Chi apre l'app dal browser vede «Vuoi salvare l'app?», con un video corto per Android, iPhone e computer. Su iPad e sugli altri browser ci sono i passi scritti. La guida resta nel menù del profilo.
- Dopo aver mandato una richiesta, l'app propone di farsi avvisare quando arriva la risposta. Insiste, ma non blocca mai.
- La carta delle notifiche dice quanti avvisi non sono ancora letti, con lo stesso numero della campanella.
- Notifiche bloccate al computer: ora i passi sono quelli del computer.
- Se il server delle notifiche non risponde, l'app riprova da sola al massimo una volta al minuto, non più a ogni cambio di dati.

**Prove**
- `tools/sicura.mjs`: nessuna prova parla più col server vero delle notifiche.
- `test-cantina` aspetta la foto invece di un tempo fisso.
- Nuove: `test-guida`, `test-notifiche`. Su una copia identica a questo codice, in locale: tutte verdi.
- Non provato: Safari (gira qui su GitHub) e telefoni veri.
- `test-coda` è stata rossa una volta su 10 il 22/12, causa non trovata. La prova ora scrive cosa mancava.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01WTjqUu6yDpB9YoZBkWUzez
