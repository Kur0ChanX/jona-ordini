# Ultima risposta di Claude (02/12/2026 13:17 ora italiana)

Ho trovato la causa del rosso nelle prove della v123. Durante il collegamento del Gmail, il programma aspettava la risposta di Firebase al massimo 12 secondi. Sul server di GitHub, che è lento, non bastavano, e lo stesso poteva capitare a un collega con una rete lenta.

- **Correzione**: l'attesa ora è di 25 secondi. Se un giorno fallisce ancora, nel registro degli errori dell'app si vede in quale passo.
- **Prova**: in locale verdi la prova di Google (31 su 31, 2 giri) e quella del salvagente (30 su 30). Solo Chrome: gli Apple girano solo su GitHub.
- Il giro completo su GitHub è ripartito, …
