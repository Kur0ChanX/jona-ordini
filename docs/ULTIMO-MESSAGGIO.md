# Ultimo messaggio di Mario (22/12/2026 00:19 ora italiana)

Sei una chat di servizio della Principale r3 di Jona Ordini ([segreto tolto dalla scorta]). Un solo lavoro corto, poi chiudi: niente diario, niente altri lavori, niente PR, niente sveglie, niente altre chat.

Richiesta di Mario nella chat Principale, 21/12/2026, parole sue: «vorrei portare, mi sembra che l'avevo fatto sull'applicazione pronti in tavola, avevo fatto per delle guide per installare l'app in home sia su Android sia su iOS sia su PC. Avevo fatto proprio dei passaggi creando dei video proprio su cosa doveva fare il cliente per installarla ad home. Dovresti prendere quello che ho fatto su pronti in tavola e portarlo qua. Solo il modo per installarla l'app ad home.» (intero in docs/lavori-in-corso/D66-guida-installazione.md)

Passi:
1. Ponte in SOLA LETTURA (skill chat-parallela, «Ponte tra progetti»): `add_repo` owner Kur0ChanX, repo pronti-in-tavola, access read. La guardia può chiedere un Sì a Mario: se serve, scrivigli in una riga a cosa serve e aspetta. Se è negato, fermati e dillo alla Principale: niente strade alternative.
2. Clone sparso in /home/user/ponte/pronti-in-tavola (mai dentro il progetto, niente commit né push là), ramo claude/pronti-ramo-definitivo.
3. Trova la guida per installare l'app sulla schermata Home (Android, iPhone/iPad, PC): cerca beforeinstallprompt, «schermata Home», «installa», file video (mp4, webm, gif), script che generano quei video, prove e note nei documenti (scelte di Mario, difetti trovati).
4. ATTENZIONE: il repo di Jona è PUBBLICO, Pronti in Tavola è privato. Copia SOLO ciò che riguarda la guida: codice della schermata, testi dei passaggi, script che creano i video, prove. Prima di copiare controlla che non ci siano chiavi, email, telefoni, indirizzi, nomi di persone o di clienti: toglili o metti segnaposto. I video: guarda qualche fotogramma piccolo; copiali solo se non mostrano marchio, nomi, indirizzi o dati di quell'app o del cliente, altrimenti NON copiarli e descrivili (cosa si vede, secondi, misure, passaggi). Nel dubbio non copiare.
5. Metti tutto in archivio/D66/lavoro/da-pronti-in-tavola/ con un LEGGIMI.md corto: file di origine, come funziona la guida (quando compare, come riconosce telefono e browser, passaggi parola per parola per ogni dispositivo), come sono fatti i video, cosa hai lasciato fuori e perché. File sotto 1 MB.
6. Un commit e push normale su claude/jona-ramo-definitivo (prima `git fetch` e merge normale; mai force). Non toccare index.html né altri file del progetto.
7. Un solo `send_message` a [segreto tolto dalla scorta]: «fatto» col numero del commit e 5 righe su cosa c'è, oppure cosa ti blocca. Poi titolo «🟥 👨🏻‍🍳 Ponte r1 · chiusa» e fine.

Uscite dei comandi corte, video letti solo come fotogrammi piccoli.
