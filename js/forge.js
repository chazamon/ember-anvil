/* ---------- FORGE ---------- */
function rForge(){
  $('ores').innerHTML=OK.map(k=>`<span class="chip"><img class="oi" src="assets/work/bar_${k}.png" alt="" onerror="this.src='${ORU[k]}'">${S.bars[k]} ${k}</span>`).join('')+`<p class="sub" style="width:100%">Unsmelted ore: ${OK.filter(k=>S.inv[k]).map(k=>S.inv[k]+' '+k).join(', ')||'none'}</p>`;
  const lockTxt=r=>{const m=Object.keys(r.need).find(k=>k!=='copper'&&!(S.seen&&S.seen[k]));return r.need.iron&&!S.licence?'Needs a mining licence':m?`Bring home some ${m} to read this page`:'Not yet'};
  /* the very first piece is guided: the shortsword, nothing else until it's made */
  const first=!S.story.forged1&&!S.items.length&&!S.shelves.some(Boolean)&&!S.story.bramBuy;
  const list=RECIPES.filter(known).sort((a,b)=>first?(b.id==='shortsword')-(a.id==='shortsword'):0);
  const fixes=first?brokenAll().length:0;
  const ok=r=>has(r.need)&&!fg&&(!first||r.id==='shortsword')&&!fixes;
  $('recipes').innerHTML=(fixes?`<p class="ftip"><b>Fix up the shop first.</b> ${fixes} piece${fixes>1?'s':''} still need${fixes>1?'':'s'} repairing, one copper bar each. Keep 2 bars back for the sword.</p>`:'')+(first&&!fixes?`<p class="ftip"><b>Your first piece: a copper shortsword.</b> Every adventurer wants one. <i>Forge</i> plays the hammer game for a better one, <i>Quick</i> skips it.</p>`:'')+list.map(r=>`<div class="it${first&&r.id==='shortsword'?' pick':''}${first&&r.id!=='shortsword'?' later':''}">${first&&r.id==='shortsword'?'<span class="ribbon">Start here</span>':''}${ic(r.id)}<div class="t"><b>${r.n}</b><span>${first&&r.id!=='shortsword'?'After your first shortsword · ':''}${needTxt(r.need)} · worth ${r.v}g+ · ${r.tag==="knight"?"warrior":r.tag}s like it</span></div><div class="fbtns"><button data-f="${r.id}" ${ok(r)?'':'disabled'}>Forge</button><button class="qk" data-q="${r.id}" ${ok(r)?'':'disabled'}>Quick</button></div></div>`).join('')+
    (S.journal?RECIPES.filter(r=>!known(r)).map(r=>`<div class="it locked">${ic(r.id)}<div class="t"><b>???</b><span>Uncle's journal · ${lockTxt(r)}</span></div></div>`).join(''):`<p class="sub">Ember knows a few simple pieces by heart.</p>`);
  paintIcons($('recipes'));
  $('recipes').querySelectorAll('button[data-f]').forEach(b=>b.onclick=()=>startForge(b.dataset.f));
  $('recipes').querySelectorAll('button[data-q]').forEach(b=>b.onclick=()=>quickCraft(b.dataset.q));
  $('toWork').hidden=SC!=='work';
}
function startForge(id){
  const r=R[id];if(!has(r.need)||fg)return;
  for(const k in r.need)S.bars[k]-=r.need[k];save();
  fg={id,t0:performance.now(),dur:1300,hits:[],sparks:[],swing:0,flash:0,done:false,q:0,last:performance.now()};
  $('fgame').hidden=false;$('fdone').hidden=true;$('strike').hidden=false;
  $('fname').textContent=`Forging: ${r.n}`;$('fhint').textContent='Tap when the ring lands on the gold circle. Three strikes.';
  rForge();$('fgame').scrollIntoView({behavior:'smooth',block:'center'});
}
const FT=26; let FHOT=null; /* target ring radius */
function ringR(now){const p=((now-fg.t0)%fg.dur)/fg.dur;return 70-p*66}
function forgeTick(now){
  const dt=Math.min(.05,(now-fg.last)/1000);fg.last=now;
  const c=$('fcv').getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(1,0,0,1,0,0);
  /* flat workshop backdrop: plank wall, floor, and the real anvil */
  c.fillStyle='#3a2414';c.fillRect(0,0,240,150);c.fillStyle='#2e1d12';for(let x=0;x<240;x+=24)c.fillRect(x,0,2,104);
  c.fillStyle='#5a3a22';c.fillRect(0,104,240,46);c.fillStyle='#4a2f1d';c.fillRect(0,104,240,2);
  const av=WKI.anvil;if(imgOk(av))c.drawImage(av,120-av.naturalWidth,148-av.naturalHeight*2,av.naturalWidth*2,av.naturalHeight*2);
  /* item, hot then cooling */
  const heat=fg.done?0:1-fg.hits.length*.28,cx=120,cy=62;
  const tc=FHOT||(FHOT=document.createElement('canvas'));tc.width=32;tc.height=32;const x=tc.getContext('2d');x.clearRect(0,0,32,32);x.drawImage(IT[fg.id],0,0);
  if(heat>0){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(255,${120+heat*60|0},40,${.6*heat})`;x.fillRect(0,0,32,32);x.globalCompositeOperation='source-over'}
  c.drawImage(tc,cx-32,cy-32,64,64);
  if(!fg.done){
    c.lineWidth=3;c.strokeStyle='rgba(255,214,107,.55)';c.beginPath();c.arc(cx,cy,FT,0,7);c.stroke();
    const r=ringR(now),d=Math.abs(r-FT);c.strokeStyle=d<4?'#fff4c8':d<10?'#ffd66b':'#ef7a24';c.lineWidth=2;c.beginPath();c.arc(cx,cy,Math.max(1,r),0,7);c.stroke();
  }
  /* hammer */
  fg.swing=Math.max(0,fg.swing-dt*5);const a=-.9+(fg.swing>0?Math.sin(fg.swing*Math.PI)*1.1:0);
  c.save();c.translate(196,44);c.rotate(a);c.fillStyle='#6b4428';c.fillRect(-2,0,5,46);c.fillStyle='#3a2519';c.fillRect(-2,38,5,8);
  c.fillStyle='#4a525c';c.fillRect(-12,-8,25,12);c.fillStyle='#7c8794';c.fillRect(-12,-8,25,3);c.restore();
  /* sparks + flash */
  for(const p of fg.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.l-=dt}fg.sparks=fg.sparks.filter(p=>p.l>0);
  for(const p of fg.sparks){c.fillStyle=p.l>.35?'#fff4c8':'#ef7a24';c.fillRect(p.x|0,p.y|0,2,2)}
  if(fg.flash>0){c.fillStyle=`rgba(255,240,200,${fg.flash*.3})`;c.fillRect(0,0,240,150);fg.flash=Math.max(0,fg.flash-dt*4)}
  /* pips */
  for(let i=0;i<3;i++){const h=fg.hits[i];c.fillStyle=h===undefined?'#3a2a20':h===1?'#fff4c8':h>=.6?'#ffd66b':h>0?'#c2471c':'#7a1f1a';c.fillRect(8+i*12,8,8,8)}
  if(fg.done){c.font='bold 14px "Pixelify Sans",monospace';c.textAlign='center';c.fillStyle=['#cfd6dc','#6fe3ff','#ffd34d'][fg.q];c.fillText(Q[fg.q].n+'!',120,140);c.textAlign='start'}
}
function strike(){sClang();
  if(!fg||fg.done)return;const now=performance.now(),d=Math.abs(ringR(now)-FT),s=d<4?1:d<10?.6:d<18?.25:0;
  fg.hits.push(s);fg.dur*=.8;fg.t0=now;fg.swing=1;fg.flash=s;
  const n=s===1?26:s>=.6?16:s>0?8:3;for(let i=0;i<n;i++){const an=-Math.PI*Math.random();fg.sparks.push({x:120,y:66,vx:Math.cos(an)*(60+Math.random()*120),vy:Math.sin(an)*(80+Math.random()*120),l:.4+Math.random()*.5})}
  if(SOUND){try{audio();const o=AC.createOscillator(),gg=AC.createGain();o.type='square';o.frequency.value=s===1?880:s>0?620:220;gg.gain.setValueAtTime(.08,AC.currentTime);gg.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.15);o.connect(gg).connect(AC.destination);o.start();o.stop(AC.currentTime+.16)}catch(e){}}
  $('fhint').textContent=(s===1?'Perfect strike!':s>=.6?'Good hit.':s>0?'Glancing blow.':'Missed the heat.')+` (${fg.hits.length}/3)`;
  if(fg.hits.length<3)return;
  const avg=fg.hits.reduce((a,b)=>a+b,0)/3;fg.q=avg>=.85?2:avg>=.5?1:0;fg.done=true;
  const r=R[fg.id],it={r:fg.id,q:fg.q};S.items.push(it);S.story.forged1=1;save();
  let more=0;const inv={...S.bars};while(more<20&&Object.entries(r.need).every(([k,v])=>inv[k]>=v)){for(const k in r.need)inv[k]-=r.need[k];more++}
  $('strike').hidden=true;$('fdone').hidden=false;$('fall').checked=false;
  $('fbatch').hidden=!more;$('fallt').textContent=`Also craft ${more} more at ${Q[fg.q].n} quality now`;fg.more=more;
  $('fhint').textContent=`Made a ${iname(it).toLowerCase()} (${val(it)}g).`;
}
function quickCraft(id){const r=R[id];if(!has(r.need)||fg)return;S.story.forged1=1;for(const k in r.need)S.bars[k]-=r.need[k];S.items.push({r:id,q:0});spend(10);save();toast(`Quick crafted a common ${r.n.toLowerCase()}`);rForge();bramBuy()}
$('toWork').onclick=()=>show('shop');
$('strike').onclick=strike;$('fcv').onclick=strike;
$('fok').onclick=()=>{
  if(!fg||!fg.done)return;const r=R[fg.id];let n=0;
  if($('fall').checked){for(let i=0;i<fg.more&&has(r.need);i++){for(const k in r.need)S.bars[k]-=r.need[k];S.items.push({r:fg.id,q:fg.q});n++}}
  const q=fg.q;fg=null;save();$('fgame').hidden=true;
  toast(n?`Forged ${n+1} ${Q[q].n.toLowerCase()} ${r.n.toLowerCase()}s`:`Added to your stock`);rForge();bramBuy();
};
