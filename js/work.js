/* ---------- THE WORKSHOP (behind the shop) ----------
   Carry an ore pile to the furnace, let it smelt (it keeps going while you're away: Uncle's
   ember spirit tends it), collect the bars, then forge at the anvil. Everything faces N/E/S/W. */
const WKI=Object.fromEntries(['furnace','anvil','quench','rack','orepile','bellows','bench','coal','sack','bucket','toolbarrel','lantern','chainlamp',
  ...OK.map(m=>'ore_'+m),...OK.map(m=>'bar_'+m),'bar_hot'].map(k=>{const i=new Image();i.src=`assets/work/${k}.png`;return[k,i]}));
const SMELT_MS=6000;               /* real seconds per load, plus a little per bar */
const ORE_PER_BAR=2;
/* layout in room coordinates (the room is RW wide, drawn ROX in, like the shop) */
const WK={
  rack:{x:25,b:31,s:.5},furnace:{x:60,b:66,s:.75},bellows:{x:90,b:64,s:.5},bench:{x:164,b:64,s:.5},
  anvil:{x:96,b:98,s:.5},quench:{x:124,b:100,s:.5},orepile:{x:182,b:126,s:.5}};
/* the cellar is snug: the view stops at its front wall (WVH tall instead of the usual 180) */
const WVH=140,WFLOOR=132;
/* cellar dressing: nothing to tap, just makes the place feel worked in */
const WDEC=[{k:'coal',x:28,b:80},{k:'sack',x:14,b:96},{k:'bucket',x:142,b:102},{k:'toolbarrel',x:196,b:88},
  {k:'lantern',x:34,b:36,lamp:1},{k:'lantern',x:186,b:36,lamp:1},{k:'chainlamp',x:150,b:40,lamp:1}];
const WSPOT={furnace:{x:60,y:76,dir:3},anvil:{x:96,y:110,dir:3},orepile:{x:160,y:124,dir:2},door:{x:132,y:66,dir:3}};
/* the ladder up to the hatch, against the back wall */
const LADDER={x:132,b:64};
const LDI=new Image();LDI.src='assets/work/ladder.png';
const CELI={floor:new Image(),wall:new Image()};CELI.floor.src='assets/work/cel_floor.png';CELI.wall.src='assets/work/cel_wall.png';
const WE={x:108,y:160,tx:null,ty:null,dir:3,moving:false,then:null,carry:null};
if(!S.bars)S.bars={copper:0,iron:0,silver:0,gold:0,crystal:0};
if(S.furnace===undefined)S.furnace=null;

function goWork(){SC='work';WE.x=LADDER.x;WE.y=LADDER.b+2;WE.dir=0;WE.tx=null;if(S.story.carryOre)WE.carry={copper:16};wWalk(LADDER.x,LADDER.b+14);show('shop')}
function leaveWork(){sCreak();SC='shop';HOPEN=performance.now();E.x=cx(HATCH.c);E.y=cy(HATCH.r);E.dir=0;E.path=[];walkTo(HOME.c,HOME.r);render()}
function wWalk(x,y,then){WE.tx=Math.max(14,Math.min(RW-14,x));WE.ty=Math.max(72,Math.min(WFLOOR-4,y));WE.then=then||null}
const furnDone=()=>S.furnace&&Date.now()>=S.furnace.t0+S.furnace.dur;
function wBox(k){const P=WK[k],i=WKI[k];const w=(i.naturalWidth||40)*P.s,h=(i.naturalHeight||40)*P.s;return[P.x-w/2,P.b-h,w,h]}
const inBox=(X,Y,b,pad=3)=>X>=b[0]-pad&&X<=b[0]+b[2]+pad&&Y>=b[1]-pad&&Y<=b[1]+b[3]+pad;

function workTap(X,Y){
  if(inBox(X,Y,wBox('orepile')))return wWalk(WSPOT.orepile.x,WSPOT.orepile.y,()=>{WE.dir=2;pickOre()});
  if(inBox(X,Y,wBox('furnace')))return wWalk(WSPOT.furnace.x,WSPOT.furnace.y,()=>{WE.dir=3;useFurnace()});
  if(inBox(X,Y,wBox('anvil')))return wWalk(WSPOT.anvil.x,WSPOT.anvil.y,()=>{WE.dir=3;
    if(WE.carry)return say([{who:S.name,t:"Hammering raw ore? Uncle would've clipped my ear. Furnace first."}]);show('forge')});
  if(inBox(X,Y,wBox('quench'),1))return say([{who:S.name,t:'The quench barrel. Hot metal in, big hiss. Never gets old.'}]);
  if(X>=LADDER.x-10&&X<=LADDER.x+10&&Y<=LADDER.b+8)return wWalk(WSPOT.door.x,WSPOT.door.y,()=>{WE.dir=3;
    if(WE.carry&&!S.story.carryOre){for(const k in WE.carry)S.inv[k]+=WE.carry[k];save()}WE.carry=null;leaveWork()});
  wWalk(X,Y);
}
/* ---- the ore pile: choose a metal, carry the whole pile in one trip ---- */
function pickOre(){
  if(S.story.carryOre){S.inv.copper+=16;S.story.carryOre=0;S.story.oreStored=1;WE.carry=null;save();
    const more=S.day===1&&jobsLeft()>0;
    return say(more?[{who:S.name,t:"There. Sixteen copper ore, safe on the pile."},{who:S.name,t:"Right. Back to the cleaning."}]
      :[{who:S.name,t:"There. Sixteen copper ore, safe on the pile."},{who:S.name,t:"And that's me done. My arms feel like wet rope. I need some rest."}],()=>{if(S.day===1)checkClean()})}
  if(WE.carry)return say([{who:S.name,t:'Hands full already. Furnace first.'}]);
  const have=OK.filter(m=>S.inv[m]>=ORE_PER_BAR);
  if(!have.length)return say([{who:S.name,t:OK.some(m=>S.inv[m]>0)?"Not enough for a bar. It takes two ore.":"Empty. The mines can fix that in the morning."}]);
  workCard(`<div class="ptitle">Ore pile</div><p class="wsub">Pick a metal. ${ORE_PER_BAR} ore makes 1 bar.</p>`+
    have.map(m=>`<button class="wrow" data-m="${m}"><img src="assets/work/ore_${m}.png" alt="">${S.inv[m]} ${m}<span>${Math.floor(S.inv[m]/ORE_PER_BAR)} bar${Math.floor(S.inv[m]/ORE_PER_BAR)>1?'s':''}</span></button>`).join('')+
    /* quick smelt only once you've done it by hand at least once */
    (S.story.smelted1||S.day>2?'<button class="wq" id="wquick">Quick smelt: load it all straight in</button>':'')+`<button class="wx" id="wcancel">Leave it</button>`,
    el=>{
      el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=b.dataset.m,n=Math.floor(S.inv[m]/ORE_PER_BAR)*ORE_PER_BAR;
        S.inv[m]-=n;WE.carry={[m]:n};save();closeWorkCard()});
      if($('wquick'))$('wquick').onclick=()=>{closeWorkCard();quickSmelt()};
      $('wcancel').onclick=closeWorkCard;
    });
}
function loadFurnace(ore){const m=Object.keys(ore)[0],n=ore[m],bars=Math.floor(n/ORE_PER_BAR);
  S.furnace={m,bars,t0:Date.now(),dur:SMELT_MS+bars*400};spend(10);save()}
function useFurnace(){
  if(!S.lit){S.lit=true;spend(15);save();say([{who:S.name,t:'Kindling, coal, a bit of encouragement... There. The old girl still breathes.'}],()=>{if(S.day===1)checkClean()});return}
  if(S.furnace&&furnDone()){const f=S.furnace;S.bars[f.m]+=f.bars;S.furnace=null;S.story.smelted1=1;save();
    toast(`Took ${f.bars} ${f.m} bar${f.bars>1?'s':''} from the furnace`);
    if(WE.carry){loadFurnace(WE.carry);WE.carry=null;toast('Loaded the next batch in')}return}
  if(S.furnace){const s=Math.ceil((S.furnace.t0+S.furnace.dur-Date.now())/1000);
    return say([{who:S.name,t:`Still melting, about ${s} more second${s>1?'s':''}. The ember spirit's minding it. I can get on with something else.`}])}
  if(!WE.carry)return say([{who:S.name,t:'The furnace is hungry. Ore from the pile first.'}]);
  loadFurnace(WE.carry);WE.carry=null;
}
function quickSmelt(){
  if(!S.lit)return say([{who:S.name,t:'The furnace is cold. I need to light it first.'}]);
  if(S.furnace&&!furnDone())return say([{who:S.name,t:'The furnace is busy. I can quick smelt once it is free.'}]);
  if(S.furnace&&furnDone()){const f=S.furnace;S.bars[f.m]+=f.bars;S.furnace=null}
  let made=[];for(const m of OK){const b=Math.floor(S.inv[m]/ORE_PER_BAR);if(b){S.inv[m]-=b*ORE_PER_BAR;S.bars[m]+=b;made.push(`${b} ${m}`)}}
  spend(20);save();toast(made.length?`Smelted ${made.join(', ')} bars`:'Nothing to smelt');
}
/* ---- small parchment card over the canvas ---- */
function workCard(html,wire){const el=$('sheet');el.innerHTML=`<div class="paper wcard">${html}</div>`;el.hidden=false;el.onclick=e=>{if(e.target===el)closeWorkCard()};wire(el)}
function closeWorkCard(){const el=$('sheet');el.hidden=true;el.innerHTML='';el.onclick=null}

/* ---- the Stardew-style end of the mines ---- */
function mineSummary(haul,msg){
  const got=OK.filter(m=>haul[m]>0);
  goWork();
  workCard(`<div class="ptitle">Today's haul</div>${msg?`<p class="wsub">${msg}</p>`:''}`+
    (got.length?got.map(m=>`<div class="wrow still"><img src="assets/work/ore_${m}.png" alt="">${haul[m]} ${m}</div>`).join(''):'<p class="wsub">Nothing this time.</p>')+
    `<button class="wq" id="wgo">${got.length?'Down to the forge':'Back to the forge'}</button>`,
    ()=>{$('wgo').onclick=()=>{closeWorkCard();if(S.story.ironLine){S.story.ironLine=0;save();say([{who:S.name,t:"Iron! There's a whole section of Uncle's journal for this."},{who:'',t:'Iron recipes are open in the journal. Smelt it, then forge.'}])}}});
}

/* ---- drawing ---- */
/* the furnace: cold and grey until it's lit, then its own fire flickers softly (brighter while smelting) */
let FLAY=null;
function furnLayers(){if(FLAY)return FLAY;const i=WKI.furnace;if(!imgOk(i))return null;const W=i.naturalWidth,H=i.naturalHeight;
  const mk=()=>{const k=document.createElement('canvas');k.width=W;k.height=H;return k};const src=mk(),cold=mk(),fire=mk();
  src.getContext('2d').drawImage(i,0,0);const d=src.getContext('2d').getImageData(0,0,W,H),dc=new ImageData(new Uint8ClampedArray(d.data),W,H),df=new ImageData(W,H);
  for(let p=0;p<d.data.length;p+=4){const r=d.data[p],g=d.data[p+1],b=d.data[p+2],a=d.data[p+3];if(!a)continue;const px=(p/4)%W,py=Math.floor(p/4/W);
    /* only the fire in the mouth and the ash pit, not the red chimney bricks */
    if(px>=11&&px<=35&&py>=28&&py<=46&&r>120&&r>b+60){const l=Math.round((r*.3+g*.5+b*.2)*.32);dc.data[p]=l+6;dc.data[p+1]=l+3;dc.data[p+2]=l;df.data[p]=r;df.data[p+1]=g;df.data[p+2]=b;df.data[p+3]=a}}
  cold.getContext('2d').putImageData(dc,0,0);fire.getContext('2d').putImageData(df,0,0);return FLAY={cold,fire}}
const furnFlick=t=>Math.max(0,Math.min(1,.5+.3*Math.sin(t/170)+.2*Math.sin(t/97+1.3)));
function drawFurnace(c,t){const P=WK.furnace,i=WKI.furnace,L=furnLayers();if(!imgOk(i))return;
  const w=i.naturalWidth*P.s,h=i.naturalHeight*P.s,x=Math.round(P.x-w/2),y=Math.round(P.b-h);
  if(!S.lit&&L){c.drawImage(L.cold,x,y,w,h);return}
  c.drawImage(i,x,y,w,h);
  if(L){const busy=S.furnace&&!furnDone(),k=furnFlick(t);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(busy?.15:.05)+k*(busy?.2:.08);c.drawImage(L.fire,x,y,w,h);c.restore()}}
function wImg(c,k,P){const i=WKI[k];if(!imgOk(i))return;const w=i.naturalWidth*P.s,h=i.naturalHeight*P.s;c.drawImage(i,Math.round(P.x-w/2),Math.round(P.b-h),w,h)}
function drawWork(t){
  const c=OFF.getContext('2d');c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
  c.fillStyle='#120b08';c.fillRect(0,0,240,180);c.setTransform(2,0,0,2,ROX*2,0);
  /* the cellar: stone flags underfoot, brick walls, one real pixel per tile pixel */
  if(imgOk(CELI.floor)&&imgOk(CELI.wall)){
    for(let y=48;y<180;y+=16)for(let x=0;x<RW;x+=16)c.drawImage(CELI.floor,x,y,16,16);
    for(let y=0;y<48;y+=16)for(let x=0;x<RW;x+=16)c.drawImage(CELI.wall,x,y,16,16);
    c.fillStyle='#14110e';c.fillRect(0,47,RW,1.5);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,48.5,RW,2);
  }else{c.drawImage(A.floor,0,0,RW*2,264,0,48,RW,132);c.drawImage(A.wall,0,0,(A.wall.naturalWidth||A.wall.width)*RW/240,A.wall.naturalHeight||A.wall.height,0,0,RW,48)}
  /* soot on the wall above the furnace */
  c.fillStyle='rgba(20,12,8,.35)';c.fillRect(44,0,32,40);c.fillStyle='rgba(20,12,8,.2)';c.fillRect(40,0,40,46);
  c.fillStyle='#2a1a10';c.fillRect(0,0,6,180);c.fillRect(RW-6,0,6,180);c.fillRect(0,WFLOOR,RW,180-WFLOOR);
  c.fillStyle='#3a3530';c.fillRect(6,48,1.5,WFLOOR-48);c.fillRect(RW-7.5,48,1.5,WFLOOR-48);c.fillRect(6,WFLOOR-1.5,RW-12,1.5);
  /* move Ember */
  if(WE.tx!=null){const dx=WE.tx-WE.x,dy=WE.ty-WE.y,d=Math.hypot(dx,dy);WE.moving=d>1;
    if(d>.75){WE.dir=dirOf(dx,dy);WE.x+=dx/d*.75;WE.y+=dy/d*.75}else{WE.x=WE.tx;WE.y=WE.ty;WE.tx=null;WE.moving=false;const f=WE.then;WE.then=null;if(f)f()}}
  /* warm light on the floor in front of the furnace: two hard-edged bands, gently breathing */
  const fk=furnFlick(t),busyF=S.furnace&&!furnDone();
  if(S.lit){const F0=WK.furnace,a=(busyF?.11:.06)+fk*.04;c.fillStyle='#ffb04a';
    c.globalAlpha=a;c.fillRect(F0.x-20,F0.b,40,4);c.fillRect(F0.x-16,F0.b+4,32,4);c.fillRect(F0.x-10,F0.b+8,20,3);
    c.globalAlpha=a;c.fillRect(F0.x-12,F0.b,24,3);c.fillRect(F0.x-8,F0.b+3,16,3);c.globalAlpha=1}
  const items=Object.keys(WK).map(k=>({b:WK[k].b,d:()=>k==='furnace'?drawFurnace(c,t):wImg(c,k,WK[k])}));
  /* lanterns: a small warm patch on the wall/floor under each, hard-edged and breathing slowly */
  for(const d of WDEC)if(d.lamp){const a=.05+.025*Math.sin(t/300+d.x);c.fillStyle='#ffc46a';c.globalAlpha=a;
    c.fillRect(d.x-9,d.b-14,18,16);c.fillRect(d.x-6,d.b+2,12,4);c.globalAlpha=a*.8;c.fillRect(d.x-5,d.b-10,10,10);c.globalAlpha=1}
  for(const d of WDEC)items.push({b:d.lamp?0:d.b,d:()=>wImg(c,d.k,{x:d.x,b:d.b,s:.5})});
  items.push({b:LADDER.b-30,d:()=>{if(imgOk(LDI))c.drawImage(LDI,LADDER.x-6,LADDER.b-62,12,62)}});
  items.push({b:WE.y,d:()=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(WE.x-6,WE.y+2,12,2);
    drawChar(c,'smith',WE.dir,WE.moving?Math.floor(t/170)%6:0,WE.x,WE.y);
    if(WE.carry){const m=Object.keys(WE.carry)[0],i=WKI['ore_'+m];if(imgOk(i))c.drawImage(i,Math.round(WE.x-8),Math.round(WE.y-40+(WE.moving?Math.floor(t/110)%2:0)),16,16)}}});
  items.sort((a,b)=>a.b-b.b).forEach(o=>o.d());
  /* furnace state: flickering coals while busy, progress pips, a hot bar when done */
  const F=WK.furnace;
  if(S.furnace){
    if(!furnDone()){const p=Math.min(1,(Date.now()-S.furnace.t0)/S.furnace.dur);
      c.fillStyle='#2a1a10';c.fillRect(F.x-12,F.b-50,24,4);c.fillStyle='#ffcf3f';c.fillRect(F.x-11,F.b-49,Math.round(22*p),2);
      const oi=WKI['ore_'+S.furnace.m];if(imgOk(oi))c.drawImage(oi,F.x+13,F.b-55,10,10);
    }else{const hb=WKI.bar_hot,a=Math.round(Math.sin(t/200)*1.5);
      if(imgOk(hb))c.drawImage(hb,F.x-8,F.b-58+a,16,16);else{c.fillStyle='#ff7a2a';c.fillRect(F.x-6,F.b-52+a,12,5)}}
  }
  /* the shop door marker at the bottom */

}
