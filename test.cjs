const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('./dist/game.js');

test('41 giorni consecutivi con il carico del piano originale', () => {
  const phases = [0,0,0,0,0];
  const simulations = [];
  let minimum = 0;
  for(let n=0;n<41;n++){
    const day = new Date(Date.UTC(2026,11,3+n)).toISOString().slice(0,10);
    const m=G.mission(day);
    phases[m.index]++;
    minimum+=m.goal;
    if(m.activity==='Simulazione Moodle') simulations.push(day);
  }
  assert.deepEqual(phases,[13,7,5,9,7]);
  assert.deepEqual(simulations,['2026-12-28','2026-12-30','2027-01-01','2027-01-03','2027-01-05']);
  assert.equal(minimum,73*60);
});
test('timer persistente, pausa e registrazione solo di minuti interi',()=>{
  const end=1000000, s={end,duration:25,left:1500000};
  assert.equal(G.earned(s,end-1400000),1);
  const paused={...s,end:null,left:1400000};
  assert.equal(G.earned(paused,end+10000),1);
  assert.equal(G.earned(s,end+10000),25);
  assert.equal(G.remaining(JSON.parse(JSON.stringify(s)),end-5000),5000);
});
test('Anki e Moodle condividono il traguardo; i ricordi restano dopo una pausa',()=>{
  const day='2027-01-07';
  const entries=[{day,activity:'Anki',minutes:30},{day,activity:'Moodle',minutes:90},{day:'2026-12-04',minutes:2}];
  const total=G.totals(entries,day);
  assert.deepEqual(total,{minutes:122,xp:244,level:3,today:120});
  assert.equal(total.today,G.mission(day).goal);
  assert.equal(G.stories.filter(([n])=>n<=total.minutes).length,4);
});
