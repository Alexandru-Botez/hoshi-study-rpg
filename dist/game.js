/* Regole condivise dal gioco e dai test. Le date del piano sono giorni civili. */
const HoshiGame = (() => {
  const phases = [
    {name:'Appunti', title:'L’archivio stellare', dates:'3–15 dicembre', from:'2026-12-03', to:'2026-12-15', color:'lavender', icon:'book', time:'2 ore al giorno', task:'Porta un argomento da Notion a Obsidian e integra i passaggi mancanti dalle dispense della prof.', step:'Apri una nota in Notion e copiane il titolo in Obsidian.'},
    {name:'Teoria ed esercizi', title:'Il laboratorio', dates:'16–22 dicembre', from:'2026-12-16', to:'2026-12-22', color:'mint', icon:'flask', time:'2 ore al giorno', task:'Ripassa un argomento, chiudi gli appunti e rifai gli esercizi collegati. Controlla il passaggio dove ti sei fermato.', step:'Scegli un esercizio e scrivi la regola che pensi di usare.'},
    {name:'Schema personale', title:'La carta del cielo', dates:'23–27 dicembre', from:'2026-12-23', to:'2026-12-27', color:'gold', icon:'map', time:'1 ora al giorno', task:'Costruisci il tuo schema partendo dagli appunti. Per ogni algoritmo annota i passaggi chiave e la complessità.', step:'Scrivi il nome di un algoritmo al centro di una pagina vuota.'},
    {name:'Scritti Moodle', title:'Le prove di Orione', dates:'28 dic – 5 gen', from:'2026-12-28', to:'2027-01-05', color:'rose', icon:'scroll', time:'2–3 ore di prova · 1 ora di correzione'},
    {name:'Anki e pratica', title:'La voce delle stelle', dates:'6–12 gennaio', from:'2027-01-06', to:'2027-01-12', color:'blue', icon:'cards', time:'2 ore al giorno in tutto', task:'Alterna prove pratiche su Moodle e risposte a voce alle flashcard Anki. Entrambe le attività contano nelle due ore.', step:'Gira una flashcard solo dopo aver provato a rispondere a voce.'}
  ];
  const stories = [
    [2,'La chiave di ottone','Hoshi apre il cassetto della scrivania. «La prima notte ho osservato una stella sola. Ti tengo il posto accanto alla finestra.»'],
    [25,'Un nome sulla mappa','Sul margine della carta Hoshi disegna una piccola croce. «Qui è dove siamo partiti. Come chiameresti questa stella?»'],
    [60,'Il telescopio','Con un giro della ghiera la macchia nel cielo diventa un ammasso di stelle. Hoshi sorride. «Certi dettagli arrivano al secondo sguardo.»'],
    [120,'La lettera di Orione','Tra due pagine trovi un foglio piegato. Hoshi vi ha copiato il primo errore che le ha insegnato a orientare il telescopio.'],
    [240,'L’alba in cupola','La cupola si tinge di rosa. Hoshi chiude il quaderno e ti passa una tazza calda. «Il cielo di domani può aspettare.»']
  ];
  const dayNumber = day => Date.parse(day+'T00:00:00Z') / 86400000;
  const localDay = (d = new Date()) => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const clampDay = day => day < phases[0].from ? phases[0].from : day > phases[4].to ? phases[4].to : day;
  function mission(day) {
    const index = phases.findIndex(p => p.from <= day && day <= p.to);
    if(index < 0) throw new RangeError('Data fuori dal piano');
    const p = phases[index];
    if(index !== 3) return {...p,index,goal:index === 2 ? 60 : 120,activity:p.name};
    const exam = (dayNumber(day)-dayNumber(p.from)) % 2 === 0;
    return {...p,index,goal:exam ? 120 : 60,activity:exam?'Simulazione Moodle':'Correzione Moodle',
      task:exam?'Scegli uno scritto Moodle e svolgilo a tempo. Riserva da due a tre ore per la prova.':'Riprendi lo scritto di ieri. Individua il primo errore, spiegalo e rifai il passaggio senza guardare.',
      step:exam?'Apri una prova Moodle e leggi soltanto la prima consegna.':'Apri la prova di ieri e cerchia il primo passaggio incerto.'};
  }
  function totals(entries, day) {
    const minutes = entries.reduce((n,x)=>n+x.minutes,0);
    return {minutes,xp:minutes*2,level:1+Math.floor(minutes/50),today:entries.filter(e=>e.day===day).reduce((n,x)=>n+x.minutes,0)};
  }
  const remaining = (session,now=Date.now()) => session.end === null ? session.left : Math.max(0,session.end-now);
  const earned = (session,now=Date.now()) => Math.max(0,Math.floor((session.duration*60000-remaining(session,now))/60000));
  return {phases,stories,localDay,clampDay,mission,totals,remaining,earned};
})();
if(typeof module !== 'undefined') module.exports = HoshiGame;
