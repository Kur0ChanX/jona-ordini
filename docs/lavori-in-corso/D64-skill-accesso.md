# D64 · Skill «accesso garantito» per tutti i progetti

## Parole di Mario (21/12/2026 ~21:05, intere)
«Ecco, crea una skill per account che per ogni progetto facciamo l'ingresso per utente con Google. Insomma, tutte le procedure che adesso non so quali, però quelle devi vedere tu per non perdere praticamente se uno magari resetta la memoria del browser che non riesce più a rientrare, tutte queste problematiche qui. Con la skill, con tutte le esperienze che abbiamo avuto, creiamo una skill già bella che è pronta per magari un eventuale nuovo progetto che ha l'accesso garantito, che non perde l'accesso con l'impronta, con il codice, con l'ingresso con Google. Insomma, poi il resto lo devi vedere tu. Comunque vorrei creare una skill, almeno è già bella che è pronta, con tutte le esperienze che abbiamo avuto, che è già successo anche in passato, che ci ha sbattuto fuori anche a noi come programmatori, e non siamo più riusciti a entrare, oppure ha sbattuto fuori gli utenti. Insomma, dopo tutta l'esperienza che abbiamo avuto, creiamo una skill già bella che è pronta, rodata e ottimizzata.»

## Scelte (Claude)
- Skill del kit (per tutti i progetti): prima in Jona `.claude/skills/accesso-garantito/SKILL.md`, poi proposta al kit (`docs/PER-IL-KIT.md` + messaggio alla chat che fa il kit), così arriva a tutti col kit.
- Fatta quando: la skill c'è, passa `tools/test-skill-intestazioni.py`, ha regole d'oro coi casi veri, architettura, checklist per un progetto nuovo, schermate d'ingresso, trappole, prove obbligatorie, fonti con data; la casa del kit l'ha ricevuta.
- Fable: non serve (si mettono in ordine esperienze vissute).

## Diario
- 21/12 21:05 · aiutante (analista, Opus Extra) scrive la bozza in scratchpad/skill-accesso/SKILL.md dalle fonti di Jona + ricerca web (passkey, Google su iPhone PWA, memoria svuotata); chiesto alla chat RVC le sue esperienze e chi fa il kit.
- 21/12 21:12 · Bozza dell aiutante (137 righe, fonti con data) letta e messa in .claude/skills/accesso/SKILL.md; prova intestazioni ERRORI 0; nessun nome vero né Gmail. Proposta in docs/PER-IL-KIT.md. 3 punti deboli di Jona → D65.
- 21/12 21:14 · Unite le esperienze di RVC (linkWithCredential stesso uid per telefoni personali, PIN+impronta, Ricollega a tempo, password dimenticata senza Claude, 4 strade scartate, 2 prove fisse). Casa del Kit = session_01WTjqUtM4X1RoX7BBfMgPnG: proposta mandata.
- 22/12 09:50 · Kit 108 guardato: la skill `accesso` non c'è ancora; nella lista della Casa del Kit è «da leggere e portare a Mario per il sì». La bozza era ferma alla v124: aggiunte 5 trappole e 2 prove della v126 (D65, E68, E69), intestazioni senza errori.

PUNTO ESATTO (22/12 09:50): aspetta il sì di Mario nella chat Casa del Kit; mandato alla casa il commit nuovo. Qui niente da fare finché non rispondono.
