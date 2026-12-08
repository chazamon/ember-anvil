/* Upstairs: Ember's bedroom. Same timber house as the shop, so it reuses the shop's floor and walls.
   Reached by the stairs in the shop's back wall (top-right corner); the matching stairs sit in the same corner up here. */
const STAIRS={x:170,y:10,w:26,h:46,c:22,r:0};   // shop and bedroom share the spot
const STI2=new Image();STI2.src='assets/bed/stairup.png';
const BDEC=[{k:'rug',x:100,b:112,flat:1},{k:'window',x:100,b:40,wall:1},{k:'shelf',x:68,b:26,wall:1},
  {k:'bed',x:36,b:76},{k:'nightstand',x:66,b:62},{k:'washstand',x:116,b:62},{k:'wardrobe',x:153,b:64},
  {k:'chest',x:36,b:100},{k:'coatstand',x:16,b:124},{k:'desk',x:186,b:116},{k:'plant',x:200,b:130}];
const BDI=Object.fromEntries([...new Set(BDEC.map(d=>d.k))].map(k=>{const i=new Image();i.src=`assets/bed/${k}.png`;return[k,i]}));
const BEDSC=.62;
function bBox(d){const i=BDI[d.k],w=(i.naturalWidth||30)*BEDSC,h=(i.naturalHeight||30)*BEDSC;return[d.x-w/2,d.b-h,w,h]}
const BEDD=BDEC.find(d=>d.k==='bed');
function drawStairs(c){if(imgOk(STI2))c.drawImage(STI2,STAIRS.x,STAIRS.y,STAIRS.w,STAIRS.h)}

/* the day is over and it's time for bed: from the closing summary (day 2+) or the day 1 card */
const bedtime=()=>(sess&&sess.done)||(S.day===1&&typeof jobsLeft==='function'&&jobsLeft()===0);

function goUp(){if(busy)return;walkTo(STAIRS.c,STAIRS.r,()=>{E.dir=3;sCreak();SC='bed';WE.x=STAIRS.x+13;WE.y=60;WE.dir=0;WE.tx=null;WE.carry=null;
  bWalk(STAIRS.x+13,72);show('shop');if(bedtime())tip('bed','Tap the bed to sleep.')})}
function goDownstairs(){sCreak();SC='shop';E.x=cx(STAIRS.c);E.y=cy(STAIRS.r);E.dir=0;E.path=[];walkTo(HOME.c,HOME.r);render()}
function bWalk(x,y,then){WE.tx=Math.max(14,Math.min(RW-14,x));WE.ty=Math.max(66,Math.min(WFLOOR-4,y));WE.then=then||null}

function sleepNow(){
  if(S.day===1&&jobsLeft()===0){if(S.story.carryOre){S.inv.copper+=16;S.story.carryOre=0;S.story.oreStored=1}S.mess=[];S.webs=[];for(const k of DIRTY)S.dirt[k]=0}
  SC='shop';E.x=cx(STAIRS.c);E.y=cy(STAIRS.r);E.dir=0;E.path=[];endDay();
  /* morning: she comes down the stairs to the counter */
  walkTo(HOME.c,HOME.r)}

function bedTap(X,Y){
  const inB=(b)=>X>=b[0]-3&&X<=b[0]+b[2]+3&&Y>=b[1]-3&&Y<=b[1]+b[3]+3;
  if(X>=STAIRS.x-2&&X<=STAIRS.x+STAIRS.w+2&&Y<=STAIRS.y+STAIRS.h+6)return bWalk(STAIRS.x+13,64,()=>{WE.dir=3;goDownstairs()});
  if(inB(bBox(BEDD)))return bWalk(BEDD.x+20,BEDD.b+6,()=>{WE.dir=1;
    if(bedtime())sleepNow();else say([{who:S.name,t:"Not yet. There's still work to do downstairs."}])});
  bWalk(X,Y);
}

function drawBed(t){
  const c=OFF.getContext('2d');c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
  c.fillStyle='#120b08';c.fillRect(0,0,240,180);c.setTransform(2,0,0,2,ROX*2,0);
  c.drawImage(A.floor,0,0,RW*2,264,0,48,RW,132);
  c.drawImage(A.wall,0,0,(A.wall.naturalWidth||A.wall.width)*RW/240,A.wall.naturalHeight||A.wall.height,0,0,RW,48);
  c.fillStyle='#2a1a10';c.fillRect(0,0,6,180);c.fillRect(RW-6,0,6,180);c.fillRect(0,WFLOOR,RW,180-WFLOOR);
  c.fillStyle='#4a2f1d';c.fillRect(6,48,1.5,WFLOOR-48);c.fillRect(RW-7.5,48,1.5,WFLOOR-48);c.fillRect(6,WFLOOR-1.5,RW-12,1.5);
  drawStairs(c);
  const img=d=>{const i=BDI[d.k];if(!imgOk(i))return;const [x,y,w,h]=bBox(d);c.drawImage(i,Math.round(x),Math.round(y),w,h)};
  for(const d of BDEC)if(d.flat||d.wall)img(d);
  /* Ember walks the same way she does in the cellar */
  if(WE.tx!=null){const dx=WE.tx-WE.x,dy=WE.ty-WE.y,d=Math.hypot(dx,dy);WE.moving=d>1;
    if(d>1.3){WE.dir=dirOf(dx,dy);WE.x+=dx/d*1.3;WE.y+=dy/d*1.3}else{WE.x=WE.tx;WE.y=WE.ty;WE.tx=null;WE.moving=false;const f=WE.then;WE.then=null;if(f)f()}}
  const items=BDEC.filter(d=>!d.flat&&!d.wall).map(d=>({b:d.b,d:()=>img(d)}));
  items.push({b:WE.y,d:()=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(WE.x-6,WE.y+2,12,2);drawChar(c,'smith',WE.dir,WE.moving?Math.floor(t/110)%6:0,WE.x,WE.y)}});
  items.sort((a,b)=>a.b-b.b).forEach(o=>o.d());
  /* candlelight from the bedside table: two hard-edged steps, slowly breathing */
  const a=.05+.02*Math.sin(t/320);c.fillStyle='#ffc46a';c.globalAlpha=a;c.fillRect(52,40,28,26);c.globalAlpha=a*.9;c.fillRect(58,46,16,14);c.globalAlpha=1;
}
