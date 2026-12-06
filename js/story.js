/* ---------- STORY: day 1 cleaning, Bram's licence, Bram on day 2 ---------- */
const CLI=Object.fromEntries(['dust','crate','strawcrate','stool','shelf','journal','note'].map(k=>{const i=new Image();i.src=`assets/clutter/${k}.png`;return[k,i]}));
/* clutter in shop-room coordinates: centre x, base y; find = what's hidden under it */
const MESS0=[{id:'d1',k:'dust',x:22,b:152},{id:'d2',k:'dust',x:70,b:160,flip:1},{id:'d3',k:'dust',x:150,b:162},
  {id:'cr',k:'crate',x:24,b:112},{id:'sc',k:'strawcrate',x:184,b:152,find:'stash'},{id:'st',k:'stool',x:156,b:76},{id:'sh',k:'shelf',x:52,b:74}];
if(S.mess===null||S.mess===undefined)S.mess=S.day===1?MESS0.map(m=>m.id):[];
const MS=.5;
const messOf=id=>MESS0.find(m=>m.id===id);
function messBox(m){const i=CLI[m.k];const w=(i.naturalWidth||40)*MS,h=(i.naturalHeight||30)*MS;return[m.x-w/2,m.b-h,w,h]}
const DIRTY=['t0','t1','t2','t3','books','rack'];
const jobsLeft=()=>S.mess.length+webList().length+DIRTY.filter(k=>S.dirt[k]>0).length+(S.story.oreStored?0:1);
const JOBS=MESS0.length+WEBS.length+DIRTY.length+1;
if(!Array.isArray(S.webs))S.webs=S.webs?WEBS.map(w=>w.id):[];
const cellAt=(x,y)=>({c:Math.max(0,Math.min(FC-1,Math.round((x-FX-4)/CS))),r:Math.max(0,Math.min(FR-1,Math.round((y-FY-6)/CS)))});

function drawMess(c){
  for(const id of S.mess){const m=messOf(id),i=CLI[m.k];if(!m||!imgOk(i))continue;const [x,y,w,h]=messBox(m);
    if(m.flip){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(i,0,0,w,h);c.restore()}else c.drawImage(i,x,y,w,h)}
}
/* taps during the cleaning day; returns true if it handled the tap */
function messTap(X,Y){
  if(S.day!==1)return false;
  for(const id of S.mess){const m=messOf(id);const b=messBox(m);
    if(X>=b[0]-3&&X<=b[0]+b[2]+3&&Y>=b[1]-3&&Y<=b[1]+b[3]+3){const t=cellAt(m.x,m.b+6);walkTo(t.c,t.r,()=>cleanUp(id));return true}}
  for(const id of webList()){const W=webOf(id);if(!(X>=W.x-8&&X<=W.x+W.w+8&&Y<=W.y+W.h+12))continue;
    const cc=Math.max(1,Math.min(FC-2,Math.round((W.x+W.w/2-FX-4)/CS))),rr=W.y>=40?Math.min(FR-1,Math.round((W.y+W.h-FY)/CS)+1):0;
    walkTo(cc,rr,()=>{E.dir=3;S.webs=webList().filter(x=>x!==id);spend(4);save();sTick();haptic(12);
      toast(S.webs.length?['Swish. One down.','Sorry, spider.','Down it comes.','Achoo! Dusty.','Another one gone.'][S.webs.length%5]:'Cobwebs gone. Sorry, spiders.');poof();checkClean()});return true}
  return false;
}
function poof(){audio();try{blip&&blip()}catch(e){}}
function cleanUp(id){
  const m=messOf(id);E.dir=3;S.mess=S.mess.filter(x=>x!==id);spend(15);save();
  const name={dust:'Swept up. Achoo.',crate:'Broken crate: kindling now',strawcrate:'Cleared the straw crate',stool:'Stool back on its feet',shelf:'Broken shelf: also kindling'}[m.k];
  if(m.find==='stash'){S.story.carryOre=1;save();
    say([{who:S.name,t:"Straw everywhere... hang on. There's something heavy under here."},{who:S.name,t:'Copper ore! A whole stash of it. Sneaky old man.'},
         {who:S.name,t:"That's enough to fix up the tables and still forge something to sell. It goes on the ore pile down in the cellar for now."}],checkClean);return}
  toast(name);checkClean();
}
function checkClean(){render();
  if(S.day===1&&!jobsLeft()&&!S.story.cleanDone){S.story.cleanDone=1;save();
    say([{who:S.name,t:'Still old. Still battered. But clean!'},{who:S.name,t:"It's starting to look like his shop again. Maybe even mine."},{who:S.name,t:'Tomorrow, the mines. Tonight, the softest thing I can find to fall on.'}],()=>render())}}

/* ---- Bram ---- */
const BRAM={on:false,x:108,y:160,dir:3,path:[]};
let DOOROPEN=0;
/* someone knocks: Ember walks to the front door, opens it, and Bram steps in to a clear spot */
function bramArrive(lines,then){
  say(lines,()=>{busy=true;
    walkTo(DOOR.c,DOOR.r-2,()=>{E.dir=0;sCreak();DOOROPEN=1;
      BRAM.on=true;BRAM.x=cx(DOOR.c);BRAM.y=cy(DOOR.r)+14;BRAM.dir=3;
      setTimeout(()=>{const g=solidGrid(S.layout);
        BRAM.path=[[DOOR.c,DOOR.r],...(gpath(g,[[DOOR.c+3,DOOR.r-2],[DOOR.c+3,DOOR.r-3],[DOOR.c-3,DOOR.r-2],[DOOR.c+2,DOOR.r-4]],[DOOR.c,DOOR.r])||[])];
        BRAM.done=()=>{DOOROPEN=0;sCreak();BRAM.dir=1;E.dir=2;busy=false;then()}},350)});
  });
}
function stepBram(){
  const w=BRAM.path[0];if(!w)return false;const gx=cx(w[0]),gy=cy(w[1]),dx=gx-BRAM.x,dy=gy-BRAM.y,d=Math.hypot(dx,dy);
  if(d>.01)BRAM.dir=dirOf(dx,dy);
  if(d<=.9){BRAM.x=gx;BRAM.y=gy;BRAM.path.shift();if(!BRAM.path.length&&BRAM.done){const f=BRAM.done;BRAM.done=null;f()}}else{BRAM.x+=dx/d*.9;BRAM.y+=dy/d*.9}
  return true;
}
function drawFrontDoor(c){
  if(!DOOROPEN)return;c.fillStyle='#f0d49a';c.fillRect(88,172,40,8);
  c.fillStyle='rgba(255,230,170,.22)';c.beginPath();c.moveTo(88,172);c.lineTo(128,172);c.lineTo(138,132);c.lineTo(78,132);c.fill();
}
function bramVisit1(){
  if(S.story.bram1)return;
  later(()=>bramArrive([{who:'',t:'*Knock knock*'},{who:S.name,t:"Huh? We're not open... Coming!"}],()=>say([
    {who:'',t:'A very large man ducks under the door frame.'},
    {who:'Bram',t:"Easy, easy! Didn't mean to make you jump. Heard someone was in the old smithy again."},
    {who:'Bram',t:"Bram. Your uncle hammered out every dent I ever earned. ...So you're the one he never shut up about."},
    {who:'Bram',t:"You've got his scowl, you know."},
    {who:S.name,t:"I'm not scowling. This is my cleaning face."},
    {who:'Bram',t:"Ha! That's exactly what he used to say."},
    {who:'Bram',t:'So. Back in business?'},
    {who:S.name,t:"Trying. Copper only, though. The guild won't let me past the shallow floors without a mining licence."},
    {who:'Bram',t:"Is that all? Hold on..."},
    {who:'Bram',t:"My party cleared a dungeon yesterday. This licence was going back to the guild, but you've already got a smithing licence with the shop. That's all they ask."},
    {who:'Bram',t:"So it's yours. Saves me a walk."},
    {who:S.name,t:"Bram... are you sure? Thank you."},
    {who:'Bram',t:"Don't go soppy on me. I'll square it with the guild. You get this place clean today, and I'll swing by tomorrow."},
    {who:'Bram',t:"And open a window. Smells like a goblin's sock in here."},
    {who:'',t:'You got a mining licence. The iron floors (3 and down) are open to you.'}
  ],()=>{bramLeave(()=>{S.licence=true;S.story.bram1=1;save();render()})})),400);
}
function bramBuy(){
  if(S.day!==2||S.story.bramBuy||!S.items.length)return;S.story.bramBuy=1;save();
  const pick=S.items.findIndex(x=>x.r==='shortsword')>=0?S.items.findIndex(x=>x.r==='shortsword'):S.items.findIndex(x=>['dagger','knife'].includes(x.r))>=0?S.items.findIndex(x=>['dagger','knife'].includes(x.r)):0;
  setTimeout(()=>{SC='shop';show('shop');
    bramArrive([{who:'',t:'*Knock knock knock*'},{who:S.name,t:"Oh! That's early... Coming!"}],()=>{
      const it=S.items[pick],price=val(it),nm=R[it.r].n.toLowerCase();
      say([{who:S.name,t:'Bram? What are you doing here so early?'},{who:'Bram',t:'Morning to you too!'},
        {who:'Bram',t:"I came to offer some muscle. Shift the heavy stuff, chuck out the junk..."},
        {who:'Bram',t:"...but you've beaten me to it. Look at this place! He'd be proud, you know."},
        {who:S.name,t:"It's getting there."},
        {who:'Bram',t:`Hang on. Is that a new ${nm}? I just so happen to need one of those. You selling?`},
        {who:S.name,t:'For you? Sure. Have it.'},
        {who:'Bram',t:"Not for free, you won't. Take the coin. There. That makes me your first customer!"},
        {who:'Bram',t:"I'll be back soon for upgrades, mark my words. Right. Off to test this on some orcs."},
        {who:S.name,t:'Try and bring it back in one piece!'},
        {who:'Bram',t:'No promises!'},
        {who:'',t:`Bram bought the ${nm} for ${price}g. Your first sale!`}],
        ()=>{S.items.splice(pick,1);S.gold+=price;S.rep=(S.rep||0)+1;save();hud();render();bramLeave(()=>say([{who:S.name,t:'My first sale!'},{who:S.name,t:"Right. These tables won't fill themselves."}],()=>{render();tip('more','Forge a few more pieces, put them out with Stock, then open up.')}))});
    });
  },700);
}
/* the counter card on the cleaning day */
function day1Card(c){
  const left=jobsLeft(),done=JOBS-left;
  c.innerHTML=`<div class="brow"><div class="bt"><p class="lead">${left?'Cleaning day':'All clean!'}</p><p class="sub">${left?`${done} of ${JOBS} jobs done${S.story.carryOre?' · Carry the copper down the hatch to the cellar':jobName()?' · Next: '+jobName().toLowerCase():''}`:'Time for some sleep.'}</p></div>${left?'':'<button class="big pulse" id="sleep1">Sleep</button>'}</div>`;
  if($('sleep1'))$('sleep1').onclick=()=>{if(S.story.carryOre){S.inv.copper+=16;S.story.carryOre=0;S.story.oreStored=1}S.mess=[];S.webs=[];for(const k of DIRTY)S.dirt[k]=0;endDay()};
}

/* ---- repairing and upgrading the shop furniture ---- */
const FIXN={t:'table',books:'bookshelf',rack:'weapon rack'};
const UPG={t:50,books:70,rack:60};
function furnTap(X,Y){
  if(sess&&!sess.done)return false;
  /* generous tap areas: a margin round each piece plus the hammer icon above it; the closest piece wins */
  const hits=['plant','rack','books','t0','t1','t2','t3'].map(id=>{const b=bbox(id),P=7;
    return(X>=b[0]-P&&X<=b[0]+b[2]+P&&Y>=b[1]-16&&Y<=b[1]+b[3]+P)?{id,d:Math.hypot(X-(b[0]+b[2]/2),Y-(b[1]+b[3]/2))}:null}).filter(Boolean).sort((a,b)=>a.d-b.d);
  if(!hits.length)return false;const id=hits[0].id;
  /* walk round to the front of it first, face it, then do the job */
  const p=S.layout[id],d=id==='plant'?{w:2,h:2}:dimOf(id),fc=Math.max(0,Math.min(FC-1,p.c+(d.w>>1))),fr=Math.min(FR-1,p.r+d.h);
  walkTo(fc,fr,()=>{E.dir=3;furnAct(id)});return true;
}
function furnAct(id){
  {
    if(S.dirt[id]>0){S.dirt[id]--;save();audio();toast(S.dirt[id]===2?'Scrub, scrub...':S.dirt[id]===1?'Nearly there...':'Clean! Still wobbly, but clean.');checkClean();return true}
    if(id==='plant'){if(S.fx.plant){toast('Look at you. Thriving.');return true}
      if(S.story.watered){say([{who:S.name,t:"You've had your drink. Don't get greedy."}]);return true}
      S.story.watered=1;save();say([{who:S.name,t:"You poor thing. Some water, a bit of sun... let's see how you look tomorrow."}]);return true}
    const k=id[0]==='t'?'t':id,lv=S.fx[id]||0,n=FIXN[k];
    if(lv===0&&S.day===1){say([{who:S.name,t:"Clean, but it wobbles like a newborn foal. I'll fix it once I've smelted some bars."}]);return true}
    if(lv===0)workCard(`<div class="ptitle">Worn ${n}</div><p class="wsub">${k==='t'?'Wobbly legs and a cracked top. It can\'t hold any stock until it\'s fixed, and customers pay a bit less while your tables look like this.':k==='books'?'Sagging shelves and tatty books. Fixed up, it draws in mages.':'Rickety, with one rusted sword left on it. Fixed up, it draws in warriors.'}</p><button class="wq" id="fxgo" ${S.bars.copper<1?'disabled':''}>Repair it: 1 copper bar</button>${S.bars.copper<1?'<p class="wsub">No copper bars yet. Smelt some ore in the workshop.</p>':''}<button class="wx" id="fxno">Not now</button>`,
      ()=>{$('fxno').onclick=closeWorkCard;$('fxgo').onclick=()=>{if(S.bars.copper<1)return;S.bars.copper--;S.fx[id]=1;save();closeWorkCard();toast(`Repaired the ${n}`);sClang&&sClang();render();
        if(!S.story.allFixed&&!brokenAll().length){S.story.allFixed=1;save();later(()=>say([{who:'',t:`*${S.name} wipes the sweat off her forehead*`},
          {who:S.name,t:'Phew. Every table stands on its own four legs again.'},{who:S.name,t:"Now they need something on them. To the anvil!"}],()=>render()),300)}}});
    else if(lv===1)workCard(`<div class="ptitle">${n[0].toUpperCase()+n.slice(1)}</div><p class="wsub">Solid again. You could have it properly done up.</p><button class="wq" id="fxgo" ${S.gold<UPG[k]?'disabled':''}>Upgrade it: ${UPG[k]}g</button><button class="wx" id="fxno">Not now</button>`,
      ()=>{$('fxno').onclick=closeWorkCard;$('fxgo').onclick=()=>{if(S.gold<UPG[k])return;S.gold-=UPG[k];S.fx[id]=2;save();closeWorkCard();toast(`Upgraded the ${n}`);render()}});
    else toast(`The ${n} looks great.`);
    return true}
  return false;
}

/* Bram heads back out the front door */
function bramLeave(then){
  const g=solidGrid(S.layout);DOOROPEN=1;sCreak();busy=true;
  BRAM.path=[...(gpath(g,[[DOOR.c,DOOR.r]],[Math.round((BRAM.x-FX-4)/CS),Math.round((BRAM.y-FY-6)/CS)])||[]),[DOOR.c,DOOR.r+2]];
  BRAM.done=()=>{BRAM.on=false;DOOROPEN=0;sCreak();busy=false;then()};
}
