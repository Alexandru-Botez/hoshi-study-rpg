# Hoshi · Diario delle stelle

Un gioco di studio in italiano. Hoshi, la custode di un osservatorio, accompagna le sessioni con dialoghi scritti per le cinque fasi di preparazione allo scritto e all’orale.

## Gioca

Apri **dist/index.html** in un browser moderno. Per servire il gioco a un indirizzo locale stabile, dalla cartella del progetto esegui `python -m http.server 8000 --bind 127.0.0.1 --directory dist` e apri [il gioco locale](http://127.0.0.1:8000). Tutti gli elementi del gioco, compresa l’illustrazione, sono inclusi.

Il calendario copre il periodo dal 3 dicembre 2026 al 12 gennaio 2027, estremi inclusi. Mostra la missione di oggi durante il piano. Il selettore della data permette di visitare ciascuna delle 41 giornate. Nell’ultima settimana i minuti di Anki e quelli di pratica Moodle contribuiscono allo stesso obiettivo.

1. Scegli una missione e una durata. Per gli scritti puoi impostare anche 120, 150 o 180 minuti.
2. Se inizi con fatica, chiedi una mano a Hoshi. Puoi creare un piano «se… allora…» oppure scegliere un’azione da provare per due minuti.
3. Studia sui tuoi materiali. Alla fine conferma i minuti effettivi. Ogni minuto intero vale 2 XP e ogni 100 XP si sale di livello. Dopo 2, 25, 60, 120 e 240 minuti cumulativi si aprono cinque ricordi narrativi. Puoi fare pause e riprendere in qualsiasi momento.

Il timer si basa su una scadenza salvata e riprende anche dopo un ricaricamento. Al termine di una sessione l’utente conferma o riduce i minuti effettivi. Le attività su Notion, Obsidian, Moodle e Anki si svolgono nelle rispettive applicazioni. Il gioco usa la conferma personale.

## Dati

Sessioni, progressi e piano personale vengono conservati in localStorage. Browser, profili e indirizzi diversi hanno archivi separati. La cancellazione dei dati del sito elimina il diario locale. Il salvataggio aprendo direttamente un file dipende dal browser. Il repository contiene il codice e l’immagine di gioco.

## Metodo

| Ricerca | Scelta di gioco | Limite |
|---|---|---|
| [Sailer e Homner, The Gamification of Learning](https://doi.org/10.1007/s10648-019-09498-w) | Progressi visibili, missioni e ricordi legati ai minuti di attività. | Gli effetti sulla motivazione variano per contesto e qualità dello studio. Le soglie in XP sono scelte di design. |
| [The when and how of planning, meta-analisi di 642 test](https://doi.org/10.1080/10463283.2024.2334563) | Il giocatore associa un segnale a un’azione modificabile e può iniziarla subito. | I risultati riguardano il perseguimento di obiettivi in generale. I due minuti sono una scelta pratica del gioco. |
| [NHS, Facing your fears](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/facing-your-fears/) | Hoshi propone piccoli passi di difficoltà crescente, ripetibili liberamente. | È un adattamento per affrontare il materiale di studio. L’efficacia clinica del gioco non è stata valutata. |

## Sviluppo e verifiche

Il progetto è HTML, CSS e JavaScript senza dipendenze di runtime. Le regole del calendario, del timer e degli sblocchi si trovano in `dist/game.js`. L’interfaccia è in `dist/app.js`. Esegui `node --test test.cjs` per verificare calendario, conteggi e timer.

L’illustrazione originale di Hoshi è inclusa in [dist/hoshi.jpg](dist/hoshi.jpg). È stata generata con ImageGen per questo gioco. Il [prompt originale](ART.txt) documenta la direzione artistica.
