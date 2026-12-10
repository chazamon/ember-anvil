/* ---------- DAY CYCLE + NEWSPAPER ---------- */
/* phases: morning (street + mines) -> afternoon (forge) -> evening (shop, clock runs per action) -> night (summary, sleep) */
const OPEN_AT=16*60, CLOSE_AT=21*60;
const PHASE_NAME={morning:'Morning',afternoon:'Afternoon',evening:'Evening',night:'Night'};
const clockTxt=m=>{const h=Math.floor(m/60),mm=m%60,h12=((h+11)%12)+1;return`${h12}:${String(mm).padStart(2,'0')}${h<12?'am':'pm'}`};
function phaseTxt(){return S.phase==='evening'&&sess&&!sess.done?`${clockTxt(S.clock)}`:PHASE_NAME[S.phase]||'Morning'}
function setPhase(p){if(S.phase!==p)sfx('phase');S.phase=p;save();hud()}
function spend(min){if(S.phase!=='evening')return;S.clock=Math.min(CLOSE_AT,S.clock+min);hud()}

/* the morning paper: one headline a day, each with Ember's reaction and an effect on today's trade */
const PAPER_DAY1={h:'Old smithy on Anvil Row changes hands',r:"That's... me. No pressure, then.",fx:{},b:'No effect today, but you made the paper'};
const PAPER_QUIET={h:'Nothing of note today',r:'A quiet one. Good day to catch up on forging.',fx:{},b:'Nothing special today'};
const PAPERS=[
 {h:'Adventurers raid goblin cave, come home with a big haul',r:"With that much gold, they'll want upgrades. I'd better have something ready.",fx:{extra:1},b:'One extra customer today'},
 {h:'Troll spotted near the east gate',r:"Shields. Everyone's going to want shields.",fx:{item:'shield',m:1.2},b:'Shields sell for 20% more'},
 {h:'Mage tower opens its doors for festival week',r:'Mages in town means staffs and rings. Noted.',fx:{type:'mage',w:2},b:'More mages visiting'},
 {h:'Marsh wyrm sighted on the south road',r:"Pip's lot will want arrows. Lots of arrows.",fx:{item:'arrows',m:1.25},b:'Arrows sell for 25% more'},
 {h:"Noble's vault robbed overnight, culprit unknown",r:'Rogues will be lying low... or shopping for daggers.',fx:{type:'rogue',w:2},b:'More rogues visiting'},
 {h:'Guild pays out bounties early this week',r:'Coin in everyone\'s pockets. Good day to have the tables full.',fx:{extra:1},b:'One extra customer today'},
 {h:'Bandits on the trade road, caravans delayed',r:"Swords, then. Bandits don't scare off with harsh words.",fx:{item:'sword',m:1.2},b:'Swords sell for 20% more'},
 {h:'Royal envoy visits the town hall',r:'Fancy folk with fancy tastes. Circlets, maybe?',fx:{item:'circlet',m:1.3},b:'Circlets sell for 30% more'},
 {h:'Heavy rain floods the lower market',r:'Quiet streets today. Not much I can do about the weather.',fx:{less:1},b:'One fewer customer today'},
 {h:"Warriors' guild holds its spring trials",r:'Warriors everywhere. Time to put the good steel out.',fx:{type:'knight',w:2},b:'More warriors visiting'},
 {h:'Cave spiders spotted in the old copper seam',r:"Nasty. Glad the guild clears these before I go down.",fx:{item:'dagger',m:1.2},b:'Daggers sell for 20% more'},
 {h:'The Iron Crown raises its prices again',r:'Good. Their loss might be my gain.',fx:{all:1.1},b:'Everything sells for 10% more'}
];
function paper(){
  if(!S.paper||S.paper.day!==S.day){
    let i=S.day===1?-1:((S.day*13)%4===0?-2:(S.day*7+3)%PAPERS.length);
    if(S.lastPaper===i)i=(i+1)%PAPERS.length;
    S.paper={day:S.day,i,read:false};S.lastPaper=i;save();
  }
  return S.paper.i===-1?PAPER_DAY1:S.paper.i===-2?PAPER_QUIET:PAPERS[S.paper.i];
}
const paperFx=()=>paper().fx;
const paperMult=r=>{const f=paperFx();return(f.item===r?f.m:1)*(f.all||1)};
function readPaper(){
  const p=paper();S.paper.read=true;save();
  const el=$('sheet'),rot=0;
  el.innerHTML=`<div class="paper" style="transform:rotate(${rot}deg)"><div class="pin"></div><div class="ptitle">Town Notices</div><div class="pday">Day ${S.day}</div><p class="phead">${p.h}</p><p class="pfx">${p.b}</p><div class="ptap">tap to put it back</div></div>`;
  el.hidden=false;
  el.onclick=()=>{el.hidden=true;audio();say([{who:S.name,t:p.r}],()=>render())};
}

/* the night summary */
function summaryHtml(){
  const m=(sess.missed||[]).length,rv=sess.reviews||[];
  /* the customer review panel: what people said today, so you can adjust prices for tomorrow */
  const col={bargain:'var(--ok)',fair:'#7a5a3a',steep:'var(--gold)',no:'var(--bad)',none:'#9a7a52'};
  const list=rv.length?`<div class="reviews"><p class="rvh">What customers said today</p>${rv.map(r=>`<p class="rv"><b>${r.who}:</b> <span style="color:${col[r.kind]}">"${r.line}"</span></p>`).join('')}</div>`:'';
  return`<div class="brow"><div class="bt"><p class="lead">Closed for the night</p><p class="sub">Sold ${sess.sold||0} · earned ${sess.earned}g${m?` · ${m} left with nothing`:''}</p></div><button class="big pulse" id="sleep">Go up to bed</button></div>${list}`;
}
