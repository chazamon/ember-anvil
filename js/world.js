/* ---------- WORLD: Ember walking, the street, dialogue, the opening ---------- */
let SC='shop',busy=false,PEND=0;
/* a story beat that's about to happen: keeps the guide arrow away until it's done */
const later=(fn,ms)=>{PEND++;setTimeout(()=>{PEND--;fn()},ms)};
/* hand-placed 5x7 pixel letters for the signs: one glyph pixel = half a world unit = one real pixel of the frame */
const GLY={A:['01110','10001','10001','11111','10001','10001','10001'],D:['11110','10001','10001','10001','10001','10001','11110'],
E:['11111','10000','10000','11110','10000','10000','11111'],G:['01110','10001','10000','10111','10001','10001','01111'],
I:['11111','00100','00100','00100','00100','00100','11111'],L:['10000','10000','10000','10000','10000','10000','11111'],
M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],
S:['01111','10000','10000','01110','00001','00001','11110'],V:['10001','10001','10001','10001','01010','01010','00100']};
/* sign lettering written straight, then the whole block turned to sit on a tilted board (crisp, no stepped letters) */
const PTR={};
function pixTextRot(c,lines,cx,cy,ang,col,hi){const key=lines.join('|')+col+hi;let t=PTR[key];
  if(!t){const Q=4,w=Math.max(...lines.map(l=>l.length))*6+1,h=lines.length*9+1;t=document.createElement('canvas');t.width=w*Q;t.height=h*Q;const x=t.getContext('2d');x.scale(Q,Q);t.Q=Q;
    const put=(dy,cl)=>{x.fillStyle=cl;lines.forEach((str,li)=>{const lw=str.length*6-1,x0=Math.round((w-lw)/2);[...str].forEach((ch,i)=>{const g=GLY[ch];if(!g)return;
      g.forEach((row,j)=>{for(let k=0;k<5;k++)if(row[k]==='1')x.fillRect(x0+i*6+k,li*9+j+dy,1,1)})})})};
    if(hi)put(1,hi);put(0,col);PTR[key]=t}
  c.save();c.translate(cx,cy);c.rotate(ang);c.imageSmoothingEnabled=false;const q=t.Q*2;c.drawImage(t,-t.width/q/2,-t.height/q/2,t.width/q,t.height/q);c.restore()}
function pixText(c,str,cx,y,col,hi,slope){
  const p=.5,w=str.length*6-1,x0=Math.round((cx-w*p/2)*2)/2,sl=slope||0;
  /* slope: the letters step up one pixel every 1/slope pixels, to follow a tilted board */
  const put=(dx,dy,cl)=>{c.fillStyle=cl;[...str].forEach((ch,i)=>{const g=GLY[ch];if(!g)return;
    g.forEach((row,j)=>{for(let k=0;k<5;k++)if(row[k]==='1'){const u=i*6+k,off=-Math.round((u-w/2)*sl)*p;c.fillRect(x0+u*p+dx,y+j*p+dy+off,p,p)}})})};
  if(hi)put(0,p,hi);put(0,0,col);
}
                    /* which scene the shop canvas shows: 'shop' or 'street' */
const HOME={c:19,r:5};            /* Ember's spot behind the counter */
const E={x:cx(HOME.c),y:cy(HOME.r),path:[],dir:0,then:null,moving:false};
VOICE.ember={f:340,w:'triangle',v:.08};

/* ---- dialogue box over the scene ---- */
let DLG=null;
function say(lines,done){
  DLG={lines,i:0,done,typing:false,t:null};
  /* the box sits over whichever scene is on screen */
  const host=tab==='mine'?$('minescene'):$('shopc').parentNode;if($('dlg').parentNode!==host)host.appendChild($('dlg'));
  $('dlg').hidden=false;showLine();
}
function showLine(){
  const L=DLG.lines[DLG.i];clearInterval(DLG.t);if(L.fn)L.fn();
  if(!L.who&&/^\*knock/i.test(L.t))sKnock((L.t.match(/knock/gi)||[]).length);
  else if(L.ding||(!L.who&&/^You (got|found)|first sale|unlocked|are open/i.test(L.t))){sDing();haptic(30)}
  $('dlgwho').textContent=L.who||'';$('dlgwho').hidden=!L.who;
  const el=$('dlgtxt');el.className=L.who?'':'narr';el.textContent='';
  let k=0,n=0;DLG.typing=true;const v=L.who===S.name?'ember':L.who?'none':null;
  DLG.t=setInterval(()=>{k++;el.textContent=L.t.slice(0,k);const ch=L.t[k-1];
    if(v&&SOUND&&/[a-z0-9]/i.test(ch||'')&&(n++%2===0))blip(v);
    if(k>=L.t.length){clearInterval(DLG.t);DLG.typing=false}},26);
}
function dlgTap(){
  if(!DLG)return;audio();sTick();haptic(8);
  if(DLG.typing){clearInterval(DLG.t);DLG.typing=false;$('dlgtxt').textContent=DLG.lines[DLG.i].t;return}
  DLG.i++;
  if(DLG.i>=DLG.lines.length){const d=DLG.done;DLG=null;$('dlg').hidden=true;if(d)d();return}
  showLine();
}
$('dlg').addEventListener('click',()=>{audio();dlgTap()});

/* ---- Ember in the shop: grid walking ---- */
function eGrid(){
  const g=solidGrid(S.layout).map(r=>r.slice());
  for(let r=0;r<FR;r++)for(let c=15;c<FC;c++){if(g[r][c]===2)g[r][c]=(r>=3&&r<=5)?0:1}
  for(const [c,r] of [[21,3],[22,3],[21,4],[22,4]])g[r][c]=1;   /* don't walk over the hatch */
  return g;
}
const cellOf=(x,y)=>({c:Math.max(0,Math.min(FC-1,Math.round((x-FX-4)/CS))),r:Math.max(0,Math.min(FR-1,Math.round((y-FY-6)/CS)))});
function walkTo(tc,tr,then){
  const g=eGrid(),s=cellOf(E.x,E.y),K=(c,r)=>c*100+r,prev=new Map([[K(s.c,s.r),null]]),q=[[s.c,s.r]];
  let best=[s.c,s.r],bd=Math.hypot(s.c-tc,s.r-tr);
  while(q.length){const [c,r]=q.shift();const d=Math.hypot(c-tc,r-tr);if(d<bd){bd=d;best=[c,r]}if(d===0)break;
    for(const [dc,dr] of DIRS){const nc=c+dc,nr=r+dr;if(nc<0||nr<0||nc>=FC||nr>=FR||g[nr][nc]||prev.has(K(nc,nr)))continue;prev.set(K(nc,nr),[c,r]);q.push([nc,nr])}}
  const path=[];let cur=best;while(cur&&!(cur[0]===s.c&&cur[1]===s.r)){path.unshift(cur);cur=prev.get(K(cur[0],cur[1]))}
  E.path=path.map(([c,r])=>({x:cx(c),y:cy(r)}));E.then=then||null;if(!E.path.length&&then){E.then=null;then()}
}
function stepEmber(sp){
  const w=E.path[0];E.moving=!!w;
  if(!w)return;
  const dx=w.x-E.x,dy=w.y-E.y,d=Math.hypot(dx,dy);if(d>.01)E.dir=dirOf(dx,dy);
  if(d<=sp){E.x=w.x;E.y=w.y;E.path.shift();if(!E.path.length){E.moving=false;const f=E.then;E.then=null;if(f)f()}}else{E.x+=dx/d*sp;E.y+=dy/d*sp}
}
function emberShop(c,t,L2){
  if(SC!=='shop')return;
  if(sess&&!sess.done){E.path=[];E.x=cx(HOME.c);E.y=cy(HOME.r);E.dir=0}
  stepEmber(.75);
  const cell=cellOf(E.x,E.y),off=(cell.r<=5)?Math.max(0,Math.min(1,(E.x-118)/10))*14:0;
  const bob=!E.moving&&Math.sin(t/500)>0?0:(E.moving?0:1);
  L2.push({y:E.y+off,d:()=>{drawChar(c,'smith',E.moving?E.dir:(cell.r<=5&&cell.c>=15?0:E.dir),E.moving?Math.floor(t/170)%6:0,E.x,E.y+off-bob);
    if(S.story&&S.story.carryOre){const oi=WKI.ore_copper;if(imgOk(oi))c.drawImage(oi,Math.round(E.x-8),Math.round(E.y+off-40),16,16)}}});
}
/* six cobwebs, each its own little job */
const WEBS=[{id:'tl',x:6,y:0,w:30,h:27},{id:'tr',x:140,y:0,w:26,h:24,flip:1},{id:'bl',x:6,y:48,w:22,h:20,a:.8},{id:'br',x:180,y:92,w:22,h:20,flip:1,a:.8},
  {id:'s1',x:92,y:0,w:12,h:30,strand:1},{id:'s2',x:118,y:0,w:10,h:26,strand:1}];
const webList=()=>Array.isArray(S.webs)?S.webs:(S.webs?WEBS.map(w=>w.id):[]);
const webOf=id=>WEBS.find(w=>w.id===id);
function cobwebs(c){
  const w=STI.cobweb,h=STI.strand;if(!imgOk(w))return;
  for(const id of webList()){const W=webOf(id);if(!W)continue;const im=W.strand?h:w;if(!imgOk(im))continue;
    c.globalAlpha=W.a||1;if(W.flip){c.save();c.translate(W.x+W.w,W.y);c.scale(-1,1);c.drawImage(im,0,0,W.w,W.h);c.restore()}else c.drawImage(im,W.x,W.y,W.w,W.h);c.globalAlpha=1}
}
/* the cellar hatch in the floor behind the counter: the way down to the forge */
const HATCH={x:176,y:75,w:16,h:14,c:21,r:5};let HOPEN=0;
const HTI=Object.fromEntries(['hatch','hatch_open'].map(k=>{const i=new Image();i.src=`assets/shop/${k}.png`;return[k,i]}));
function drawHatch(c){const i=performance.now()-HOPEN<450?HTI.hatch_open:HTI.hatch;if(imgOk(i))c.drawImage(i,HATCH.x,HATCH.y,HATCH.w,HATCH.h)}
function goDown(){walkTo(HATCH.c,HATCH.r,()=>{E.dir=3;HOPEN=performance.now();sCreak();setTimeout(goWork,380)})}

/* ---- taps on the shop canvas ---- */
function scenePoint(e){const R0=$('shopc').getBoundingClientRect();return{X:CAM.x+(e.clientX-R0.left)/R0.width*CAM.vw,Y:(e.clientY-R0.top)/R0.height*(CAM.vh||180)}}
$('shopc').addEventListener('scenetap',e=>{
  tipTapped();if(edit||DLG||!S.intro||!$('sheet').hidden||busy)return;audio();
  let {X,Y}=scenePoint(e);
  if(SC==='street')return streetTap(X,Y);
  X-=ROX;
  if(SC==='work')return workTap(X,Y);
  if(SC==='bed')return bedTap(X,Y);
  if(X>=STAIRS.x-2&&X<=STAIRS.x+STAIRS.w+2&&Y>=STAIRS.y&&Y<=STAIRS.y+STAIRS.h+6){goUp();return}
  /* a tap right on a piece of furniture goes to that piece, even if clutter or a cobweb is close by */
  const inR=(b,p)=>X>=b[0]-p&&X<=b[0]+b[2]+p&&Y>=b[1]-p&&Y<=b[1]+b[3]+p;
  /* whatever is drawn in front wins: cobwebs are on the walls behind everything; clutter only if it sits in front */
  const fb=Math.max(-1,...['plant','rack','books','t0','t1','t2','t3'].filter(id=>S.layout[id]&&inR(bbox(id),0)).map(id=>{const b=bbox(id);return b[1]+b[3]}));
  const mb=S.day===1?Math.max(-1,...S.mess.filter(id=>inR(messBox(messOf(id)),0)).map(id=>messOf(id).b)):-1;
  if(fb>=0&&mb<fb&&furnTap(X,Y))return;
  if(messTap(X,Y))return;
  if(furnTap(X,Y))return;
  if(sess&&!sess.done)return;
  if(X>=84&&X<=132&&Y>=150){walkTo(DOOR.c,DOOR.r,()=>goStreet());return}
  if(X>=HATCH.x-4&&X<=HATCH.x+HATCH.w+4&&Y>=HATCH.y-6&&Y<=HATCH.y+HATCH.h+4){goDown();return}
  if(X>=126&&X<=200&&Y>=84&&Y<=128){walkTo(HOME.c,HOME.r,()=>{E.dir=0});return}
  const t=cellOf(X,Y);walkTo(t.c,t.r);
});

/* ---- the street (PixelLab art; the street is 480 wide, the camera follows Ember) ---- */
const STW=672,BSC=.75,PSC=.5;
const STI=Object.fromEntries('mine cloud0 cloud1 cloud2 cloud3 gild house house1 house2 house4 crown road board sign lamp barrel crates windowbox barrow pots bush trough cat backdoor cobweb strand'.split(' ').map(k=>{const i=new Image();i.src=`assets/street/${k}.png`;return[k,i]}));
const imgOk=i=>i&&i.complete&&i.naturalWidth>0;
/* buildings: left x, bottom y, flip */
const BLD=[{k:'gild',x:4,b:128},{k:'house',x:128,b:128},{k:'house1',x:214,b:128},{k:'crown',x:294,b:128},{k:'house2',x:404,b:128},{k:'house4',x:482,b:128}];
/* props: centre x, base y */
const PROPS=[{k:'windowbox',x:25,b:123},{k:'board',x:96,b:127},{k:'cat',x:82,b:134},{k:'bush',x:122,b:127},
  {k:'pots',x:195,b:131},{k:'lamp',x:215,b:135},{k:'barrow',x:275,b:136},{k:'crates',x:304,b:135},{k:'barrel',x:390,b:133},
  {k:'trough',x:501,b:137},{k:'lamp',x:478,b:135}];
const MINESIGN={k:'sign',x:588,b:124};PROPS.push(MINESIGN);
const QUEUE=[['guard2',345,140],['mage',355,150],['rogue',362,161]];   /* not the knight: that's Bram, and he's at your door */
const CLOUDS=[[20,10,1],[130,6,0],[250,14,1],[380,8,0],[500,12,1]];
const SE={x:62,y:138,tx:null,ty:null,dir:0,then:null,moving:false};
let CAMX=0,CAMLOOK=null;   /* CAMLOOK: a street x the camera looks at instead of Ember */
const camFor=x=>Math.max(0,Math.min(STW-240,Math.round(x-120)));
const SPOTS={door:{x:62,y:138}};
function goStreet(){sCreak();if(S.phase==='evening'&&sess&&!sess.done)return;SC='street';SE.x=62;SE.y=138;SE.dir=0;SE.tx=null;CAMX=camFor(SE.x);render()}
function goInside(){CAMLOOK=null;sCreak();SC='shop';E.x=cx(DOOR.c);E.y=cy(DOOR.r);E.dir=3;E.path=[];walkTo(DOOR.c,DOOR.r-2);render()}
function streetWalk(x,y,then){SE.tx=Math.max(8,Math.min(STW-8,x));SE.ty=Math.max(busy?100:136,Math.min(174,y));SE.then=then||null}
/* the end of Anvil Row: the cobbles give way to a dirt track that climbs to the mine mouth */
function roadEnd(c){
  const X0=578,MX=574,MB=131;
  /* the hillside and mine entrance (PixelLab art) */
  if(imgOk(STI.mine))c.drawImage(STI.mine,MX,MB-84,96,84);
}
function goMines(){
  SE.dir=3;
  if(S.day===1)return say([{who:S.name,t:"Not today. The shop's a state. Clean first, caves tomorrow."}]);
  if(S.mined)return say([{who:S.name,t:"I've been down once today. My arms have filed a complaint."}]);
  if(S.phase!=='morning')return say([{who:S.name,t:"The mines are a morning job. They'll keep till tomorrow."}]);
  busy=true;streetWalk(624,100,()=>{$('fade').classList.add('on');
    setTimeout(()=>{busy=false;SE.y=146;show('mine');enterMine();setTimeout(()=>$('fade').classList.remove('on'),80)},380)});
}
function streetTap(X,Y){
  X+=CAMX;
  if(X>=82&&X<=110&&Y>=100&&Y<=130)return streetWalk(96,140,()=>{SE.dir=3;readPaper()});
  /* only the signpost or the mine mouth itself take you in; anywhere else down there is just a walk */
  const onSign=X>=MINESIGN.x-12&&X<=MINESIGN.x+12&&Y>=MINESIGN.b-30&&Y<=MINESIGN.b+6;
  const onMouth=X>=606&&X<=652&&Y>=58&&Y<=128;
  if(onSign||onMouth)return streetWalk(624,146,()=>goMines());
  if(X>=294&&X<=398&&Y<130)return streetWalk(334,142,()=>{SE.dir=3;say([{who:S.name,t:RIVAL_LINES[S.day%RIVAL_LINES.length]}])});
  if(X>=50&&X<=76&&Y>=84&&Y<=132)return streetWalk(SPOTS.door.x,136,()=>goInside());
  streetWalk(X,Y);
}
const RIVAL_LINES=["The Iron Crown. Busy as ever. Smug as ever.","Half that queue used to buy from Uncle.","Shiny sign. I bet their blades are all polish and no temper.","One day that queue's going to be outside my door.","They sell three swords for the price of one. Guess which one lasts."];
function drawImg(c,k,x,y,sc,flip){const i=STI[k];if(!imgOk(i))return false;const w=i.naturalWidth*sc,h=i.naturalHeight*sc;
  if(flip){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(i,0,0,w,h);c.restore()}else c.drawImage(i,x,y,w,h);return true}
function drawStreet(t){
  const c=OFF.getContext('2d');c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
  const ev=S.phase==='evening'||S.phase==='night';
  /* move Ember */
  if(SE.tx!=null){const dx=SE.tx-SE.x,dy=SE.ty-SE.y,d=Math.hypot(dx,dy);SE.moving=d>1;if(d>.45){SE.dir=dirOf(dx,dy);SE.x+=dx/d*.45;SE.y+=dy/d*.45}else{SE.x=SE.tx;SE.y=SE.ty;SE.tx=null;SE.moving=false;const f=SE.then;SE.then=null;if(f)f()}}
  const want=camFor(CAMLOOK??SE.x);CAMX+=Math.sign(want-CAMX)*Math.min(Math.abs(want-CAMX),CAMLOOK!=null?3:2);
  const cx0=Math.round(CAMX);
  /* sky: flat bands and slow pixel clouds */
  const SKY=ev?['#3b2a52','#6a3d5e','#b8604a','#e08c50']:['#7fb6e0','#93c4e8','#aed3ee','#c9e3f3'];
  SKY.forEach((col,i)=>{c.fillStyle=col;c.fillRect(0,i*12,240,i===3?120:12)});
  if(ev)c.filter='sepia(.6) saturate(1.6) hue-rotate(-25deg) brightness(.95)';
  CLOUDS.forEach(([x0,y0],i)=>{const x=Math.round(((x0-cx0*.3+t/400)%300+300)%300-40),im=STI['cloud'+(i%4)];
    if(imgOk(im))c.drawImage(im,x,y0-4,32,16)});
  c.filter='none';
  c.setTransform(2,0,0,2,-cx0*2,0);
  c.fillStyle='#6f8f45';c.fillRect(0,96,STW,30);c.fillStyle='#5d7c3a';for(let x=0;x<STW;x+=7)c.fillRect(x,96+((x*13)%9),3,2);
  /* road: the texture repeated, every other copy mirrored so the joins are seamless */
  if(imgOk(STI.road)){for(let k=0;k*240<STW;k++){c.save();c.translate(k%2?k*240+240:k*240,120);c.scale(k%2?-1:1,1);c.drawImage(STI.road,0,0,240,96);c.restore()}}
  else{c.fillStyle='#c9a77c';c.fillRect(0,120,STW,70)}
  c.fillStyle='rgba(40,25,15,.22)';c.fillRect(0,120,STW,2);
  roadEnd(c);
  /* buildings */
  for(const B of BLD){const i=STI[B.k];if(!imgOk(i))continue;drawImg(c,B.k,B.x,B.b-i.naturalHeight*BSC,BSC,B.flip)}
  /* depth-sorted props, queue and Ember */
  const items=PROPS.map(P=>({b:P.b,d:()=>{const i=STI[P.k];if(imgOk(i))drawImg(c,P.k,P.x-i.naturalWidth*PSC/2,P.b-i.naturalHeight*PSC,PSC)}}));
  QUEUE.forEach(([k,x,y],i)=>{const look=Math.floor(t/2600+i*1.7)%5,d=look===1?1:look===3?2:3;items.push({b:y,d:()=>{c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x-6,y+2,12,2);drawChar(c,k,d,0,x,y)}})});
  streetFolk(t,items,c);
  items.push({b:SE.y,d:()=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(SE.x-6,SE.y+2,12,2);drawChar(c,'smith',SE.dir,SE.moving?Math.floor(t/240)%6:0,SE.x,SE.y)}});
  items.sort((a,b)=>a.b-b.b).forEach(o=>o.d());
  /* our tarnished shop sign */
  /* the shop name as a normal text box, then turned to sit on the tilted board */
  if(imgOk(STI.gild)){c.save();c.translate(64.8,79.6);c.rotate(-Math.atan(.13));c.fillStyle='#2a1608';
    c.font='700 5.6px "Pixelify Sans", monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('GILDED',0,-2.6);c.fillText('ANVIL',0,2.8);c.restore()}
  /* sign text + unread-notice marker */
  pixText(c,'MINES',MINESIGN.x-0.75,MINESIGN.b-20,'#2a1a0e','#c9955c');
  c.setTransform(2,0,0,2,0,0);
  if(ev){c.fillStyle='rgba(40,20,60,.28)';c.fillRect(0,0,240,180)}
}

/* ---- the opening ---- */
function startIntro(){
  SC='street';SE.x=62;SE.y=138;SE.dir=0;CAMX=0;
  $('dlg').hidden=false;$('dlgwho').hidden=true;$('dlgtxt').className='narr';
  $('dlgtxt').innerHTML=`What's your name?<div class="namerow"><input id="pname" maxlength="14" value="Ember" aria-label="Your name"><button id="pok">That's me</button></div>`;
  $('pname').addEventListener('click',e=>e.stopPropagation());
  $('pok').onclick=e=>{e.stopPropagation();audio();S.name=($('pname').value.trim()||'Ember').slice(0,14);save();
    const N=S.name;
    say([
      {who:'',t:`The cart rattles off, leaving you on Anvil Row with one bag and one very creased letter.`},
      {who:'Mum & Dad',t:`${N}, love. Your uncle's forge is yours now. We can't leave the farm, and there's still money owed on that shop.`},
      {who:'Mum & Dad',t:`He always said you had the knack. Go show them. (Dad says eat something green once a week.)`},
      {who:N,t:`So this is it. The Gilded Anvil.`,fn:()=>{SE.dir=3}},
      {who:N,t:`...Somebody's going to have to re-gild it. Guess that's me.`},
      {who:N,t:`And down the road, the Iron Crown. With a queue. Of course it has a queue.`,fn:()=>{CAMLOOK=CROWN_DOOR.x;SE.dir=2}},
      {who:N,t:`Fine. They've got a head start. I've got stubbornness. Runs in the family.`,fn:()=>{CAMLOOK=null;SE.dir=3}}
    ],()=>{goInside();later(()=>say([
      {who:N,t:`Oh, Uncle. When did you last pick up a broom?`},
      {who:N,t:`He used to sit me on that counter while he haggled. Never lost a sale. Never once.`},
      {who:N,t:`Right. Sleeves up.`}
    ],()=>{S.intro=true;save();render();bramVisit1()}),500)});
  };
  render();
}

/* townsfolk who wander along Anvil Row now and then: some pass through, some pop into the Iron Crown or come out of it */
const FOLK={list:[],next:0,kinds:[...FOLKS,...FOLKS,'rogue','mage','hunter']};
const CROWN_DOOR={x:350,y:132};
function streetFolk(t,items,c){
  if(!FOLK.next)FOLK.next=t+1500;
  if(t>FOLK.next&&FOLK.list.length<4){FOLK.next=t+4000+Math.random()*6000;
    const k=FOLK.kinds[Math.floor(Math.random()*FOLK.kinds.length)],y=167+Math.random()*7,left=Math.random()<.5,r=Math.random();
    let w;
    w={x:left?-12:STW+12,y,tx:left?STW+12:-12,ty:y,k};   /* just passing, on the road in front of the Crown's queue */
    w.sp=.28+Math.random()*.12;FOLK.list.push(w)}
  FOLK.list=FOLK.list.filter(w=>{
    const dx=w.tx-w.x,dy=w.ty-w.y,d=Math.hypot(dx,dy);if(d<1)return false;
    /* walk along the road first, then turn up to the door */
    let mx=dx,my=0;if(w.into&&Math.abs(dx)<1.5){mx=0;my=dy}else if(!w.into&&Math.abs(w.y-w.ty)>1&&w.y<140){mx=0;my=dy}
    const m=Math.hypot(mx,my)||1;w.x+=mx/m*w.sp;w.y+=my/m*w.sp;
    w.dir=Math.abs(mx)>Math.abs(my)?(mx<0?1:2):(my<0?3:0);
    items.push({b:w.y,d:()=>{c.fillStyle='rgba(0,0,0,.2)';c.fillRect(w.x-6,w.y+2,12,2);drawChar(c,w.k,w.dir,Math.floor(t/120)%6,w.x,w.y)}});
    return true});
}
