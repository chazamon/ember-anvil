/* ---------- SHOP ---------- */
function rShop(){
  $('note').hidden=!(S.news.length&&SC==='shop'&&!sess&&S.intro);
  rCounter();
  $('decor').innerHTML=DECOR.map(d=>`<div class="gcard${S.decor[d.id]?' owned':''}"><b>${d.n}</b><span>${d.d}</span><button data-d="${d.id}" ${S.decor[d.id]||S.gold<d.cost?'disabled':''}>${S.decor[d.id]?'Owned':d.cost+'g'}</button></div>`).join('');
  $('decor').querySelectorAll('button[data-d]').forEach(b=>b.onclick=()=>{const d=DECOR.find(x=>x.id===b.dataset.d);if(S.gold<d.cost)return;S.gold-=d.cost;S.decor[d.id]=true;save();toast(`${d.n} added`);render()});
}
function rCounter(){
  const c=$('counter');
  const bar=(lead,sub,btns,extra='')=>`<div class="brow"><div class="bt"><p class="lead">${lead}</p>${sub?`<p class="sub">${sub}</p>`:''}</div>${btns}</div>${extra}`;
  if(edit){
    c.innerHTML=bar(sel?`Moving: ${FURN[sel].n}`:'Move furniture',sel?'Drag it, tap the arrows, or tap an empty spot.':'Drag any piece, or tap one to pick it.','<button class="big" id="done">Done</button>',`<div class="bbtns">${sel&&ROT[sel]?'<button id="rot">Turn 90°</button>':''}<button id="dflt">Reset layout</button></div>`);
    $('done').onclick=()=>{edit=false;sel=null;rCounter()};if($('rot'))$('rot').onclick=rotSel;$('dflt').onclick=()=>{S.layout=JSON.parse(JSON.stringify(DEF_LAYOUT));sel=null;save();toast('Layout reset')};return;
  }
  if(SC==='work'){
    const f=S.furnace,fs=f?(furnDone()?`${f.bars} ${f.m} bar${f.bars>1?'s':''} ready in the furnace!`:`Smelting ${f.m}...`):S.lit?'Furnace lit and ready.':'The furnace is cold.';
    c.innerHTML=bar('Cellar forge',fs,'<button id="wshop">Up to the shop</button>');
    $('wshop').onclick=()=>leaveWork();return;
  }
  if(SC==='bed'){
    c.innerHTML=bar('Bedroom',bedtime()?'Tap the bed to sleep.':'Your room above the shop.','<button id="bdown">Downstairs</button>');
    $('bdown').onclick=()=>bWalk(STAIRS.x+13,64,()=>{WE.dir=3;goDownstairs()});return;
  }
  if(SC==='street'){
    const pr=S.paper&&S.paper.day===S.day&&S.paper.read;
    c.innerHTML=bar('Anvil Row',pr?`Today: ${paper().b}`:S.phase==='morning'?"Today's news is on the noticeboard.":'',`<button id="inside">Go inside</button>`);
    $('inside').onclick=()=>goInside();return;
  }
  if(S.day===1&&S.intro&&!sess){day1Card(c);return}
  if(!sess){
    const st=S.shelves.filter(Boolean).length,pr=S.paper&&S.paper.day===S.day&&S.paper.read,ps=pr?` · ${paper().b}`:'';
    if(S.phase==='morning'){
      c.innerHTML=bar(`Morning, ${S.name}`,(S.mined?'Back from the mines.':'The road to the mines is at the end of the street.')+ps,
        `<button id="skip">Skip the mines</button>`,`<div class="bbtns">${st?'<button id="open">Open early</button>':''}<button id="mv">Move furniture</button></div>`);
      $('skip').onclick=()=>{setPhase('afternoon');goWork()};
    }else{
      c.innerHTML=bar('Afternoon',(st?`${st} piece${st>1?'s':''} on the tables. Open up when you're ready.`:S.items.length?(freeSlot()>=0?'Put your new stock out: tap Stock.':'Fix a table so you can put stock out.'):'Tables are empty. Forge something out back.')+ps,
        (!st&&!S.items.length&&!canForge()&&!hasOre()&&!furnDone())?'<button class="big" id="callit">Call it a day</button>':`<button class="big${st?' pulse':''}" id="open" ${st?'':'disabled'}>Open shop</button>`,'<div class="bbtns"><button id="mv">Move furniture</button></div>');
      if($('callit'))$('callit').onclick=()=>{setPhase('night');sess={left:0,earned:0,sold:0,missed:[],done:true};rCounter()};
    }
    if($('open'))$('open').onclick=openShop;$('mv').onclick=()=>{edit=true;sel=null;rCounter()};return;
  }
  if(sess.done){c.innerHTML=summaryHtml();$('sleep').onclick=goUp;return}
  const k=sess.cust;
  if(sess.phase==='browse'){
    c.innerHTML=bar(k.label,k.carry?'Bringing something to the counter...':'Having a look around...','',`<div class="bbtns"><button id="early">Close early</button></div>`);
    $('early').onclick=()=>{sess.done=true;setPhase('night');rCounter()};return;
  }
  if(sess.phase==='pay'){
    c.innerHTML=bar(k.label,`Paying ${k.price}g for your ${iname(k.item).toLowerCase()}...`,'',`<div class="bbtns"><button id="early">Close early</button></div>`);
    $('early').onclick=()=>{sess.done=true;setPhase('night');rCounter()};return;
  }
  /* result: customers keep coming on their own; you can still close early */
  const more=sess.left>1&&S.shelves.some(Boolean)&&S.clock<CLOSE_AT;
  c.innerHTML=bar(k.label,sess.msg,'',more?'<div class="bbtns"><button id="early">Close early</button></div>':'');
  if(more)$('early').onclick=()=>{sess.done=true;setPhase('night');rCounter()};
}
/* names to fit each sprite: the warrior looks are bearded men, the mage looks are young women, rogue and hunter could be anyone */
const WNAMES={knight:['Tomas','Garrick','Osric','Aldric','Brom','Halvar','Dunstan','Ewan'],mage:['Edda','Mira','Lena','Hilde','Tilda','Nessa','Yara','Elspeth'],rogue:['Kit','Rowan','Fenn','Ash','Robin','Sable','Quinn','Lark'],hunter:['Kit','Rowan','Fenn','Corin','Robin','Wren','Lark','Ash']};
function makeCust(){
  const w={knight:1,rogue:1,mage:1,hunter:1};const pf=paperFx();if(pf.type)w[pf.type]+=pf.w;
  if(S.fx.rack)w.knight+=1.5;if(S.decor.armor)w.knight+=1.5;if(S.fx.books)w.mage+=1.5;if(S.decor.antlers)w.hunter+=1.5;if(S.decor.curtain)w.rogue+=1.5;
  if(!S.seen.silver)w.mage=.3;
  let type=wpick(Object.entries(w));sess.regs=sess.regs||[];
  /* a regular comes in at most once a day; most customers are passing adventurers with their own looks and names */
  const reg=!S.regs[type].away&&!sess.regs.includes(type)&&Math.random()<.2;if(reg)sess.regs.push(type);
  const TN={knight:'warrior',rogue:'rogue',mage:'mage',hunter:'hunter'};let label,spr=type;
  if(reg)label=`${REGS[type]} the ${TN[type]}`;
  else if(type==='knight'&&Math.random()<.3){spr='guard'+['','2','3'][ri(3)];label='A town guard'}
  else{spr=type+(Math.random()<.5?'2':'3');const pool=WNAMES[type].filter(n=>!Object.values(REGS).includes(n)&&n!==sess.lastName);const nm=pool[ri(pool.length)];sess.lastName=nm;label=`${nm}, a passing ${TN[type]}`}
  const stock=S.shelves.map((it,i)=>it&&{it,i}).filter(Boolean);
  const match=stock.filter(s=>R[s.it.r].tag===type).sort((a,b)=>val(b.it)-val(a.it));
  let pick=match[0],m=true;
  if(!pick&&stock.length&&Math.random()<.55){pick=stock[ri(stock.length)];m=false}
  if(!pick)return{type,reg,label,spr,none:true};
  const v=val(pick.it);
  return{type,reg,label,spr,slot:pick.i,item:pick.it,v,m,willing:Math.round(v*rnd(.95,1.3)*(m?1.1:.8)*priceMult()*paperMult(pick.it.r)*(reg?1.1:1))};
}
let LASTPOS=null,REACT=null;
/* a little 14px pixel face for how a price lands: bargain (grin), fair (smile), steep (wince), no (frown) */
function moodFace(c,x,y,m){const P=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(x+a,y+b,w,h)};
  const fill={bargain:'#9fd36b',fair:'#f2d27a',steep:'#f0a85a',no:'#e0705a'}[m]||'#f2d27a',ink='#3a2519';
  P(4,0,6,1,ink);P(2,1,2,1,ink);P(10,1,2,1,ink);P(1,2,1,2,ink);P(12,2,1,2,ink);P(0,4,1,6,ink);P(13,4,1,6,ink);P(1,10,1,2,ink);P(12,10,1,2,ink);P(2,12,2,1,ink);P(10,12,2,1,ink);P(4,13,6,1,ink);
  P(4,1,6,12,fill);P(2,2,10,10,fill);P(1,4,12,6,fill);
  if(m==='no'){P(3,4,3,1,ink);P(8,4,3,1,ink)}
  P(4,5,2,2,ink);P(8,5,2,2,ink);
  if(m==='bargain'){P(3,8,8,1,ink);P(4,9,6,2,'#fff');P(4,9,1,2,ink);P(9,9,1,2,ink);P(4,11,6,1,ink)}
  else if(m==='fair'){P(4,9,1,1,ink);P(9,9,1,1,ink);P(5,10,4,1,ink)}
  else if(m==='steep'){P(4,10,1,1,ink);P(5,9,1,1,ink);P(6,10,2,1,ink);P(8,9,1,1,ink);P(9,10,1,1,ink)}
  else{P(5,9,4,1,ink);P(4,10,1,1,ink);P(9,10,1,1,ink)}}
const UII=Object.fromEntries(['bubble','tick','cross','coin'].map(k=>{const i=new Image();i.src=`assets/ui/${k}.png`;return[k,i]}));
const react=k=>{REACT={k,t:performance.now()};if(k==='cross')sfx('discard')};
function setCust(){
  const k=sess.cust=makeCust();k.pos={x:cx(DOOR.c),y:cy(DOOR.r)+12};k.path=[[DOOR.c,DOOR.r]];
  /* which tables they look at: maybe one other stocked table first, then the one with their item */
  const tabs=stations().filter(t=>S.shelves.slice(t*3,t*3+3).some(Boolean));
  const own=k.none?null:Math.floor(k.slot/3),others=tabs.filter(t=>t!==own);
  k.stages=[];if(others.length&&(k.none||Math.random()<.7))k.stages.push({t:others[ri(others.length)]});
  if(own!==null)k.stages.push({t:own,take:true});
  if(!k.stages.length)k.stages.push({t:-1});
  if(!k.none)k.stages.push({counter:true});
  sess.phase='browse';spend(k.none?10:20);
}
function openShop(){audio();SC='shop';S.phase='evening';S.clock=OPEN_AT;sess={left:custCount(),earned:0,sold:0,missed:[]};save();setCust();rCounter();hud()}
function nextCust(){audio();sess.left--;if(sess.left<=0||!S.shelves.some(Boolean)||S.clock>=CLOSE_AT){sess.done=true;setPhase('night')}else setCust();rCounter()}
/* ---- set prices: each piece on display has a price; customers buy it or walk away, nobody haggles ---- */
const priceOf=it=>it.price||val(it);
/* how a customer feels about the price, decided when they reach the piece: bargain / fair / steep / no */
function judge(k){const it=S.shelves[k.slot];if(!it)return'gone';k.price=priceOf(it);const r=k.price/k.willing;
  return r<=.85?'bargain':r<=1?'fair':(r<=1.12&&Math.random()<.4)?'steep':'no'}
const an=n=>(/^[aeiou]/i.test(n)?'an ':'a ')+n;
const RV={
  bargain:n=>[`Bargain! I'll be back.`,`Can't believe the ${n} was only that much.`,`Cheaper than the Crown, that's for sure.`],
  fair:n=>[`Fair price for ${an(n)}.`,`Good ${n}, fair price.`,`No complaints.`],
  steep:n=>[`Bit steep for ${an(n)}, but I needed it.`,`Pricey. Still, it's a good ${n}.`],
  no:n=>[`Too rich for ${an(n)}. Maybe the Crown has it cheaper.`,`I'm not paying that for ${an(n)}.`,`Lovely ${n}, shame about the price.`],
  none:t=>[`Nothing here for ${an(t)}.`,`No ${t} gear today? I'll try the Crown.`]};
function review(k,kind,arg){const ls=RV[kind](arg);(sess.reviews=sess.reviews||[]).push({who:k.label.split(',')[0],line:ls[ri(ls.length)],kind})}
function sale(){
  const k=sess.cust,p=k.price;react('tick');sfx('chime');sCoins();S.gold+=p;sess.earned+=p;sess.sold=(sess.sold||0)+1;S.shelves[k.slot]=null;k.paid=true;
  if(k.reg)S.regs[k.type]={away:true,item:k.item};
  sess.phase='result';
  sess.msg=k.reg?`${REGS[k.type]} pays ${p}g and heads off on a quest with it. Find out how it went tomorrow.`:`Bought your ${iname(k.item).toLowerCase()} for ${p}g.`;
  save();hud();rCounter();
}
function walkOut(k){
  react('cross');sess.phase='result';
  if(k.reg){S.rep=Math.max(0,S.rep-1);sess.msg=`${REGS[k.type]} frowns at the price tag and leaves. Reputation down.`}
  else sess.msg=`Looks at the price of your ${iname(k.item).toLowerCase()}, shakes their head and leaves.`;
  save();hud();rCounter();
}
function endDay(){sfx('phase');if(S.story&&S.story.watered){S.story.watered=0;S.fx.plant=1}
  const news=[];
  for(const t of TYPES){const g=S.regs[t];if(!g.away)continue;const it=g.item,n=REGS[t],nm=R[it.r].n.toLowerCase();
    if(it.q===2){const tip=Math.round(val(it)*.4),loot=S.day>=4?'crystal':'silver';S.gold+=tip;S.inv[loot]++;S.rep+=2;news.push(`${n} ${WIN[t]} with your masterwork ${nm}. Left a ${tip}g tip and a lump of ${loot}.`)}
    else if(it.q===1){const tip=Math.round(val(it)*.15);S.gold+=tip;S.rep+=1;news.push(`${n} came back in one piece. The ${nm} held up. ${tip}g tip.`)}
    else if(Math.random()<.5){S.rep=Math.max(0,S.rep-1);news.push(`${n}'s ${nm} ${BREAK[t]}. Not happy. Reputation down.`)}
    else news.push(`${n} got by with the ${nm}. No complaints, no tip.`);
    S.regs[t]={};}
  
  S.news=news;S.day++;S.mined=false;S.last=null;sess=null;S.phase='morning';S.clock=OPEN_AT;SC='shop';E.x=cx(HOME.c);E.y=cy(HOME.r);E.path=[];save();render();
}
/* character, slime and furniture art: CraftPix.net free packs (craftpix.net/file-licenses), characters dressed from the Free Base 4-Direction Female Character */
const CH_SRC={smith:'assets/characters_old/smith.png',knight:'assets/characters_old/knight.png',rogue:'assets/characters_old/rogue.png',mage:'assets/characters_old/mage.png',hunter:'assets/characters_old/hunter.png'};
const SL_SRC={slime:'assets/mobs/slime.png',bat:'assets/mobs/bat.png',golem:'assets/mobs/golem.png'};
const OB_SRC={barrel:'assets/props/barrel.png',armor:'assets/props/armor.png',banner_r:'assets/props/banner_r.png',banner_b:'assets/props/banner_b.png',skull:'assets/props/skull.png',goods:'assets/props/goods.png',crates:'assets/props/crates.png'};
const PORT_SRC={mage:'assets/portraits/mage.png',rogue:'assets/portraits/rogue.png',hunter:'assets/portraits/hunter.png'};
const PLINE={knight:it=>`"Another ${it}? Lovely. The last one's somewhere inside a troll."`,rogue:()=>'"Something quiet and sharp. Don\'t ask what for."',mage:()=>'"Silver, darling. Iron makes my spells taste of pennies."',hunter:()=>'"There\'s a marsh wyrm out there with my name on it. Well. It will have."'};
const BRAM_SRC='assets/portraits/knight.png';
const ldI=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>{const i=new Image();i.src=v;return[k,i]}));const CHI=ldI(CH_SRC),SLI=ldI(SL_SRC),OBI=ldI(OB_SRC);
const FOLKS=['farmer','farmer2','farmer3','oldwoman','oldwoman2','oldwoman3','kid','kid2','kid3','guard','guard2','guard3','merchant','merchant2','merchant3'];
const PX64={...Object.fromEntries(FOLKS.map(k=>[k,`assets/characters/${k}.png`])),smith:'assets/characters/smith.png',knight:'assets/characters/knight.png',rogue:'assets/characters/rogue.png',mage:'assets/characters/mage.png',hunter:'assets/characters/hunter.png',...Object.fromEntries(['knight','rogue','mage','hunter'].flatMap(t=>[2,3].map(n=>[t+n,`assets/characters/${t}${n}.png`])))};const PXI=ldI(PX64);
const FOOT={farmer:64,farmer2:64,farmer3:64,guard:64,guard2:64,guard3:64,hunter:56,kid:63,kid2:63,kid3:63,knight:60,mage:58,merchant:64,merchant2:64,merchant3:64,oldwoman:62,oldwoman2:62,oldwoman3:62,rogue:58,smith:57,knight2:60,knight3:60,rogue2:58,rogue3:58,mage2:58,mage3:58,hunter2:56,hunter3:56};
// ground shadow sits right under the feet (feet overlap its top row), so nobody looks like they float
function cShad(c,k,x,y,a){const fb=Math.round(y-28.5)+(FOOT[k]||64)/2,X=Math.round(x);c.fillStyle=`rgba(0,0,0,${a})`;c.fillRect(X-5,fb-2,10,2);c.fillRect(X-4,fb,8,.5)}
function drawChar(c,k,dir,f,x,y){if(k==='smith'&&(dir===1||dir===2)&&!f)f=1;const p=PXI[k];if(imgOk(p)){c.drawImage(p,f*64,dir*64,64,64,Math.round(x)-16,Math.round(y-28.5),32,32);return}const i=CHI[k];if(imgOk(i))c.drawImage(i,f*28,dir*40,28,40,Math.round(x-14),Math.round(y-35),28,40)}
const dirOf=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);
const SLB={slime: 42, bat: 42, golem: 42};
const MOBN={slime:'slime',bat:'bone slime',golem:'magma slime'};
/* shop floor grid: 8px cells, furniture is solid, customers path around it */
/* the room is RW wide and drawn ROX in from the canvas edge, so it matches the shop's outside */
const ROX=16,RW=208,FX=8,FY=50,CS=8,FC=24,FR=15,DOOR={c:12,r:14};
const FURN={t0:{w:5,h:3,n:'Table'},t1:{w:5,h:3,n:'Table'},t2:{w:5,h:3,n:'Table'},t3:{w:5,h:3,n:'Table'},plant:{w:2,h:2,need:'plant',n:'Fern'},books:{w:3,h:2,need:'books',n:'Bookshelf'},rack:{w:5,h:2,need:'rack',n:'Weapon rack'},barrel:{w:4,h:3,need:'barrel',n:'Ale barrel',img:1},goods:{w:6,h:2,need:'goods',n:'Supply shelf',img:1},crates:{w:4,h:3,need:'crates',n:'Crates',img:1},armor:{w:3,h:2,need:'armor',n:'Armour stand',img:1},rug:{w:14,h:7,need:'rug',flat:1,n:'Rug'}};
const DEF_LAYOUT={t0:{c:3,r:3},t1:{c:10,r:3},t2:{c:3,r:8},t3:{c:10,r:8},rug:{c:2,r:5},plant:{c:1,r:12},books:{c:13,r:0},rack:{c:1,r:0},barrel:{c:20,r:12},goods:{c:16,r:10},crates:{c:16,r:12},armor:{c:7,r:12}};
if(!S.layout||!S.lay2){S.layout=JSON.parse(JSON.stringify(DEF_LAYOUT));S.lay2=1}
for(const k in DEF_LAYOUT)if(!S.layout[k])S.layout[k]={...DEF_LAYOUT[k]};
/* tables and the weapon rack can be turned 90 degrees: their footprint swaps */
const ROT={t0:1,t1:1,t2:1,t3:1,rack:1};
const dimOf=(id,lay)=>{const f=FURN[id],p=(lay||S.layout)[id];return p&&p.rot&&ROT[id]?{w:f.h,h:f.w}:{w:f.w,h:f.h}};
/* places stock can go: the four tables, plus the weapon rack (index 4) for blades */
const stations=()=>[0,1,2,3].concat(S.decor.rack?[4]:[]);
const stId=i=>i===4?'rack':'t'+i;
const active=()=>Object.keys(FURN).filter(id=>!FURN[id].need||S.decor[FURN[id].need]);
const cx=c=>FX+c*CS+4,cy=r=>FY+r*CS+6;
function solidGrid(lay,skip){
  const g=Array.from({length:FR},()=>Array(FC).fill(0));
  for(let r=3;r<=9;r++)for(let c=15;c<FC;c++)g[r][c]=2;
  if(S.decor.fire)for(let c=7;c<=12;c++)g[0][c]=2;
  for(const id of active()){if(id===skip||FURN[id].flat)continue;const p=lay[id],f=dimOf(id,lay);for(let r=p.r;r<p.r+f.h;r++)for(let c=p.c;c<p.c+f.w;c++)if(g[r]&&c<FC)g[r][c]=1}
  return g;
}
function fits(lay,id){
  const p=lay[id],f=dimOf(id,lay),F0=FURN[id];if(p.c<0||p.r<0||p.c+f.w>FC||p.r+f.h>FR)return false;if(F0.flat)return true;
  const g=solidGrid(lay,id);
  for(let r=p.r;r<p.r+f.h;r++)for(let c=p.c;c<p.c+f.w;c++){if(g[r][c])return false;if(r>=12&&c>=11&&c<=13)return false}
  return true;
}
const COUNTER_CELLS=[[19,10],[18,10],[20,10],[21,10],[17,10],[19,11],[18,11],[20,11]];
const cellAtP=p=>[Math.max(0,Math.min(FC-1,Math.round((p.x-FX-4)/CS))),Math.max(0,Math.min(FR-1,Math.round((p.y-FY-6)/CS)))];
function frontCells(lay,i){const id=stId(i),p=lay[id],{w,h}=dimOf(id,lay),mx=p.c+(w>>1),my=p.r+(h>>1);return[[mx,p.r+h],[mx-1,p.r+h],[mx+1,p.r+h],[p.c-1,my],[p.c+w,my],[mx,p.r-1]]}
function gpath(g,goals,from){
  const [c0,r0]=from||[DOOR.c,DOOR.r],K=(c,r)=>c+','+r,gs=new Set(goals.map(([c,r])=>K(c,r))),seen=new Set([K(c0,r0)]),q=[[c0,r0,[]]];
  while(q.length){const [c,r,p]=q.shift();if(gs.has(K(c,r)))return p;
    for(const [dc,dr] of DIRS){const nc=c+dc,nr=r+dr;if(nc<0||nr<0||nc>=FC||nr>=FR||g[nr][nc]||seen.has(K(nc,nr)))continue;seen.add(K(nc,nr));q.push([nc,nr,[...p,[nc,nr]]])}}
  return null;
}
/* everyone must still be able to walk from the front door to every table and the counter */
const BACKDOOR_CELLS=[[21,0],[20,0],[21,1],[20,1]];
const reachable=lay=>{const g=solidGrid(lay);return stations().every(i=>gpath(g,frontCells(lay,i)))&&!!gpath(g,COUNTER_CELLS)};
const blockedWhat=lay=>{const g=solidGrid(lay);const bad=stations().find(i=>!gpath(g,frontCells(lay,i)));return bad!==undefined?(bad===4?'the weapon rack':'a table'):'the counter'};
let edit=false,sel=null;
function bbox(id){const p=S.layout[id],x=FX+p.c*CS,y=FY+p.r*CS,f=FURN[id];
  if(f.img){const i=OBI[id];return[x,y+f.h*CS-i.height,Math.max(f.w*CS,i.width),i.height]}
  if(FDR[id])return FDR[id](x,y);
  return[x,y,f.w*CS,f.h*CS]}
$('shopc').addEventListener('scenetap',e=>{
  if(!edit)return;let {X,Y}=scenePoint(e);X-=ROX;
  const ids=active().sort((a,b)=>(FURN[a].flat?-999:S.layout[b].r)-(FURN[b].flat?-999:S.layout[a].r));
  const hit=ids.find(id=>{const [x,y,w,h]=bbox(id);return X>=x&&X<x+w&&Y>=y&&Y<y+h});
  if(!sel||(hit&&hit!==sel&&!FURN[hit].flat)){if(hit){sel=hit;rCounter()}return}
  if(hit===sel)return;
  const f=dimOf(sel),lay=JSON.parse(JSON.stringify(S.layout));
  lay[sel]={...lay[sel],c:Math.round((X-FX)/CS-f.w/2),r:Math.round((Y-FY)/CS-f.h/2)};
  if(!fits(lay,sel))return toast('Doesn’t fit there');
  if(!reachable(lay))return toast(`That would block off ${blockedWhat(lay)}`);
  S.layout=lay;sel=null;save();toast('Placed');rCounter();
});
const shad=(c,x,y,w)=>{c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+2,y,w,3)};
/* furniture art by repair level: 0 worn, 1 repaired, 2 upgraded */
const FURI=Object.fromEntries('plant0 plant1 table0 table1 table2 table0_side table1_side table2_side booksweb books0 books1 books2 rack0_empty rack1_empty rack2_empty rack0_side rack1_side rack2_side counter'.split(' ').map(k=>{const i=new Image();i.src=`assets/furn/${k}.png`;return[k,i]}));
const fimg=k=>{const i=FURI[k];return i.complete&&i.naturalWidth?i:null};
const fkey=id=>id[0]==='t'?'table'+(S.fx[id]||0)+(S.layout[id]&&S.layout[id].rot?'_side':''):id==='plant'?'plant'+(S.fx.plant?1:0):id==='books'?(webList().length&&!S.fx.books?'booksweb':'books'+(S.fx.books||0)):'rack'+(S.fx.rack||0)+(S.layout.rack&&S.layout.rack.rot?'_side':'_empty');
/* drawn rectangle for each piece, in room coords */
const FSC={t:.667,plant:.5,books:.5,rack:.6};
const FDR={};for(const id of ['t0','t1','t2','t3','plant','books','rack'])FDR[id]=(x,y)=>{const i=FURI[fkey(id)],s=FSC[id[0]==='t'?'t':id],w=(i.naturalWidth||60)*s,h=(i.naturalHeight||40)*s;
  if(id==='plant')return[x+8-w/2,y+16-h,w,h];const d=dimOf(id),W=d.w*CS,H=d.h*CS;return[x+(W-w)/2,y+H-h,w,h]};
const fdraw=(c,id,x,y)=>{const i=fimg(fkey(id));if(!i)return;const [a,b,w,h]=FDR[id](x,y),d=S.dirt&&S.dirt[id]||0;
  if(d)c.filter=`brightness(${1-d*.14}) saturate(${1-d*.1})`;c.drawImage(i,Math.round(a),Math.round(b),w,h);c.filter='none';
  /* hammer marker on clean-but-broken pieces once there's something to fix them with */
  if(!d&&id!=='plant'&&!S.fx[id]&&S.day>=2&&S.bars.copper>=1&&!sess&&IT.hammer){const bob=Math.round(Math.sin(performance.now()/250));c.drawImage(IT.hammer,Math.round(a+w/2-5),Math.round(b-12+bob),10,10)}};
const DRAW={
  t:(c,x,y,i)=>{const rot=S.layout['t'+i].rot;if(rot)shad(c,x,y+38,24);else shad(c,x,y+22,40);fdraw(c,'t'+i,x,y);
    if(rot){for(const j of [0,1,2]){const it=S.shelves[i*3+j];if(it)tableIcon(c,it.r,x+12,y+[9,16,23][j])}}
    else for(const j of [0,2,1]){const it=S.shelves[i*3+j];if(it)tableIcon(c,it.r,x+[11,20.5,30][j],y+(j===1?6:2.5))}},
  plant:(c,x,y)=>{shad(c,x,y+14,16);fdraw(c,'plant',x,y)},
  books:(c,x,y)=>{shad(c,x,y+14,24);fdraw(c,'books',x,y)},
  rack:(c,x,y)=>{const rot=S.layout.rack.rot;if(rot)shad(c,x,y+38,16);else shad(c,x,y+14,32);fdraw(c,'rack',x,y);
    const [a,b,w,h]=FDR.rack(x,y);for(const j of [0,1,2]){const it=S.shelves[12+j];if(it)rackIcon(c,it.r,a,b,w,h,j,rot)}}
};
function drawShop(t){
  if(SC==='street'){drawStreet(t);return}
  if(SC==='work'){drawWork(t);return}
  if(SC==='bed'){drawBed(t);return}
  const c=OFF.getContext('2d'),D=S.decor,L=S.layout;c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
  c.fillStyle='#120b08';c.fillRect(0,0,240,180);c.setTransform(2,0,0,2,ROX*2,0);
  c.drawImage(A.floor,0,0,RW*2,264,0,48,RW,132);
  c.fillStyle='rgba(255,226,160,.09)';c.beginPath();c.moveTo(20,50);c.lineTo(64,50);c.lineTo(94,110);c.lineTo(42,110);c.fill();
  c.drawImage(A.wall,0,0,(A.wall.naturalWidth||A.wall.width)*RW/240,A.wall.naturalHeight||A.wall.height,0,0,RW,48);
  c.drawImage(A.win,18,6,46,34);
  if(D.curtain){c.fillStyle='#2a1a10';c.fillRect(10,4,62,1.5);c.drawImage(A.cur,12,5,9,39);c.drawImage(A.cur,61,5,9,39)}
  if(D.fire){c.drawImage(A.fire,66,6,42,51);c.fillStyle='#4a2c17';c.fillRect(78,45.5,18,2.5);
    for(let i=0;i<10;i++){const h=7+Math.sin(t/110+i*1.3)*2.5+Math.sin(t/57+i)*1;c.fillStyle='#c2381a';c.fillRect(77+i*2.1,46-h,2,h);c.fillStyle='#ef7a24';c.fillRect(77.5+i*2.1,46-h*.7,1.5,h*.7);c.fillStyle='#ffd66b';c.fillRect(78+i*2.1,46-h*.35,1,h*.35)}
    const gl=c.createRadialGradient(87,56,4,87,60,80);gl.addColorStop(0,'rgba(255,140,40,.22)');gl.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=gl;c.fillRect(0,20,200,140)}
  if(D.skull)c.drawImage(OBI.skull,74,3);
  if(D.antlers)c.drawImage(A.ant,107,2,28,14);
  if(D.banners){c.drawImage(OBI.banner_r,140,4);c.drawImage(OBI.banner_b,156,4)}
  if(D.sign){c.fillStyle='#2b1b11';c.fillRect(112,16,1,4);c.fillRect(130,16,1,4);c.drawImage(A.sign,104,20,34,14);c.fillStyle='#3a2519';c.font='bold 8px "Pixelify Sans",monospace';c.textAlign='center';c.fillText('SMITHY',121,30);c.textAlign='start'}
  c.fillStyle='#2a1a10';c.fillRect(0,0,6,180);c.fillRect(RW-6,0,6,180);c.fillRect(0,172,88,8);c.fillRect(128,172,RW-128,8);
  c.fillStyle='#4a2f1d';c.fillRect(6,48,1.5,124);c.fillRect(RW-7.5,48,1.5,124);c.fillRect(6,170.5,82,1.5);c.fillRect(128,170.5,RW-134,1.5);
  c.drawImage(A.mat,92,160,32,12);drawFrontDoor(c);
  drawHatch(c);drawStairs(c);
  if(webList().length)cobwebs(c);
  drawMess(c);
  if(D.rug)c.drawImage(A.rug,FX+L.rug.c*CS,FY+L.rug.r*CS,112,56);
  if(edit){c.fillStyle='rgba(255,255,255,.08)';for(let r=0;r<=FR;r++)c.fillRect(FX,FY+r*CS,FC*CS,.5);for(let k=0;k<=FC;k++)c.fillRect(FX+k*CS,FY,.5,FR*CS)}
  const L2=[];
  for(const id of active()){if(FURN[id].flat)continue;const p=L[id],x=FX+p.c*CS,y=FY+p.r*CS;const F=FURN[id];L2.push({y:y+dimOf(id).h*CS,d:()=>{if(F.img){const i=OBI[id];shad(c,x,y+F.h*CS-3,F.w*CS-2);c.drawImage(i,Math.round(x+(F.w*CS-i.width)/2),y+F.h*CS-i.height)}else if(id[0]==='t')DRAW.t(c,x,y,+id[1]);else DRAW[id](c,x,y)}})}
  L2.push({y:130,d:()=>{shad(c,128,125,70);const ci=fimg('counter');if(ci)c.drawImage(ci,128,105,70,21);else c.drawImage(A.counter,128,100,70,26);const av=WKI.anvil;if(imgOk(av))c.drawImage(av,136,105-av.naturalHeight*.35,av.naturalWidth*.35,av.naturalHeight*.35)}});
  emberShop(c,t,L2);
  if(BRAM.on){const mv=stepBram();L2.push({y:BRAM.y+.5,d:()=>{cShad(c,'knight',BRAM.x,BRAM.y,.22);drawChar(c,'knight',mv?BRAM.dir:BRAM.dir,mv?Math.floor(t/110)%6:0,BRAM.x,BRAM.y)}})}
  const k=sess&&sess.cust&&!sess.cust.gone&&(!sess.done||sess.cust.leaving)?sess.cust:null;
  if(k&&k.pos){
    let mv=false;const w=k.path[0];
    if(w){const gx=cx(w[0]),gy=cy(w[1])+(k.leaving&&k.path.length===1?14:0),dx=gx-k.pos.x,dy=gy-k.pos.y,d=Math.hypot(dx,dy);if(d>.01)k.dir=dirOf(dx,dy);if(d<=FDT){k.pos.x=gx;k.pos.y=gy;k.path.shift()}else{k.pos.x+=dx/d*FDT;k.pos.y+=dy/d*FDT}mv=true}
    else custArrive(k,t);
    const b=mv?(Math.floor(t/120)%2):(Math.sin(t/400)>0?0:1);
    L2.push({y:k.pos.y+.5,d:()=>{cShad(c,k.spr||k.type,k.pos.x,k.pos.y,.22);drawChar(c,k.spr||k.type,mv?(k.dir||0):(k.face??0),mv?Math.floor(t/110)%6:0,k.pos.x,k.pos.y);
      if(k.carry&&!k.paid&&IT[k.item.r])c.drawImage(IT[k.item.r],Math.round(k.pos.x+3),Math.round(k.pos.y-12),10,10)}});
    LASTPOS={x:k.pos.x,y:k.pos.y};
    /* thought bubble: what they're after, once they've reached it */
    if(!mv&&k.mood&&!k.leaving&&imgOk(UII.bubble)){const bx=Math.round(k.pos.x-12),by=Math.round(k.pos.y-58+Math.sin(t/300));L2.push({y:999,d:()=>{c.drawImage(UII.bubble,bx,by,24,24);moodFace(c,bx+5,by+4,k.mood)}})}
  }
  L2.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
  /* reaction pop-up after a sale or a walk-out */
  if(REACT&&LASTPOS){const age=(performance.now()-REACT.t)/1000;if(age>1.6)REACT=null;else{const im=UII[REACT.k];if(imgOk(im))c.drawImage(im,Math.round(LASTPOS.x-7),Math.round(LASTPOS.y-44-age*10),14,14)}}
  if(edit&&sel){const p=L[sel],f=dimOf(sel),a=.5+.5*Math.sin(t/150);c.strokeStyle=EDRAG.on&&EDRAG.moved?(EDRAG.ok?'#6fdc5a':'#ff5a4a'):`rgba(255,207,63,${.5+a*.5})`;c.lineWidth=1;c.strokeRect(FX+p.c*CS+.5,FY+p.r*CS+.5,f.w*CS-1,f.h*CS-1)}
}

/* a customer reached the end of their walk: look at a table, carry to the counter, or leave */
function custArrive(k,t){
  if(k.leaving){if(!k.gone){k.gone=true;setTimeout(()=>{if(sess&&!sess.done&&sess.cust===k)nextCust()},700)}return}
  if(sess.phase==='result'||sess.done){k.leaving=true;k.path=[...(gpath(solidGrid(S.layout),[[DOOR.c,DOOR.r]],cellAtP(k.pos))||[]),[DOOR.c,DOOR.r]];return}
  if(sess.phase!=='browse'&&sess.phase!=='pay')return;
  if(k.cur===undefined){k.cur=null}
  if(k.cur&&!k.wait){k.wait=t+(k.cur.counter?900:k.cur.take?1800:1400);k.face=3;if(k.cur.take){k.mood=judge(k);if(k.mood==='gone'){k.mood=null;k.cur.take=false}}}
  if(k.wait&&t<k.wait)return;
  if(k.cur&&k.cur.take){const m=k.mood;k.mood=null;
    if(m==='no'){k.cur=null;k.wait=0;review(k,'no',R[k.item.r].n.toLowerCase());walkOut(k);return}
    k.carry=true;k.liked=m}
  if(k.cur&&k.cur.counter&&sess.phase==='browse'){sess.phase='pay';k.face=3;k.wait=t+1200;rCounter();return}
  if(k.cur&&k.cur.counter&&sess.phase==='pay'){review(k,k.liked||'fair',R[k.item.r].n.toLowerCase());sale();return}
  k.wait=0;const nx=k.stages.shift();
  if(!nx){sess.phase='result';sess.missed.push(k.type);review(k,'none',{knight:'warrior',rogue:'rogue',mage:'mage',hunter:'hunter'}[k.type]);sess.msg='Has a browse, finds nothing for them, and heads off. Probably to the Iron Crown.';rCounter();return}
  k.cur=nx;const g=solidGrid(S.layout);
  const goals=nx.counter?COUNTER_CELLS:nx.t>=0?frontCells(S.layout,nx.t):[[DOOR.c,DOOR.r-3]];
  k.path=gpath(g,goals,cellAtP(k.pos))||[];
}

/* ---- furniture editing: nudge one square, or press and drag ---- */
function tryMove(id,c,r,quiet){
  const lay=JSON.parse(JSON.stringify(S.layout));lay[id]={...lay[id],c,r};
  if(!fits(lay,id)){if(!quiet)toast('Doesn’t fit there');return false}
  if(!reachable(lay)){if(!quiet)toast(`That would block off ${blockedWhat(lay)}`);return false}
  S.layout=lay;save();return true}
function nudge(dc,dr){if(!sel)return;const p=S.layout[sel];if(tryMove(sel,p.c+dc,p.r+dr)){sTick&&sTick();haptic&&haptic(8)}}
const EDRAG={on:false};
function pieceAt(X,Y){const ids=active().filter(id=>!FURN[id].flat).sort((a,b)=>S.layout[b].r-S.layout[a].r);
  return ids.find(id=>{const [x,y,w,h]=bbox(id);return X>=x-3&&X<x+w+3&&Y>=y-3&&Y<y+h+3})}
function editDown(X,Y){const id=pieceAt(X,Y);if(!id)return false;const p=S.layout[id];
  Object.assign(EDRAG,{on:true,id,c0:p.c,r0:p.r,ox:X-(FX+p.c*CS),oy:Y-(FY+p.r*CS),moved:false,ok:true});return true}
function editMove(X,Y){if(!EDRAG.on)return;const c=Math.round((X-EDRAG.ox-FX)/CS),r=Math.round((Y-EDRAG.oy-FY)/CS),p=S.layout[EDRAG.id];
  if(c===p.c&&r===p.r)return;EDRAG.moved=true;sel=EDRAG.id;
  const lay=JSON.parse(JSON.stringify(S.layout));lay[EDRAG.id]={...p,c,r};EDRAG.ok=fits(lay,EDRAG.id)&&reachable(lay);
  S.layout[EDRAG.id]={...p,c,r}}
function editUp(){if(!EDRAG.on)return false;const moved=EDRAG.moved;EDRAG.on=false;
  if(moved){if(EDRAG.ok){save();sTick&&sTick();toast('Placed')}else{const why=fits(S.layout,EDRAG.id)?`That would block off ${blockedWhat(S.layout)}`:'Doesn’t fit there';S.layout[EDRAG.id]={...S.layout[EDRAG.id],c:EDRAG.c0,r:EDRAG.r0};toast(why)}rCounter()}
  return moved}

/* turn the picked piece 90 degrees around its middle, nudging it a little if it won't fit as is */
function rotSel(){const id=sel;if(!id||!ROT[id])return;const p=S.layout[id],{w,h}=dimOf(id);
  const nc=p.c+Math.round((w-h)/2),nr=p.r+Math.round((h-w)/2);
  for(const [dc,dr] of [[0,0],[0,-1],[0,1],[-1,0],[1,0],[0,-2],[0,2],[-2,0],[2,0],[-1,-1],[1,1],[1,-1],[-1,1]]){
    const lay=JSON.parse(JSON.stringify(S.layout));lay[id]={c:nc+dc,r:nr+dr,rot:p.rot?0:1};
    if(fits(lay,id)&&reachable(lay)){S.layout=lay;save();sTick();haptic(8);rCounter();return}}
  toast('No room to turn it here. Move it somewhere roomier first.')}
