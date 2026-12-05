/* ---------- WORLD: Ember walking, the street, dialogue, the opening ---------- */
let SC='shop',busy=false;
/* hand-placed 5x7 pixel letters for the signs: one glyph pixel = half a world unit = one real pixel of the frame */
const GLY={A:['01110','10001','10001','11111','10001','10001','10001'],D:['11110','10001','10001','10001','10001','10001','11110'],
E:['11111','10000','10000','11110','10000','10000','11111'],G:['01110','10001','10000','10111','10001','10001','01111'],
I:['11111','00100','00100','00100','00100','00100','11111'],L:['10000','10000','10000','10000','10000','10000','11111'],
M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],
S:['01111','10000','10000','01110','00001','00001','11110'],V:['10001','10001','10001','10001','01010','01010','00100']};
function pixText(c,str,cx,y,col,hi){
  const p=.5,w=str.length*6-1,x0=Math.round((cx-w*p/2)*2)/2;
  const put=(dx,dy,cl)=>{c.fillStyle=cl;[...str].forEach((ch,i)=>{const g=GLY[ch];if(!g)return;
    g.forEach((row,j)=>{for(let k=0;k<5;k++)if(row[k]==='1')c.fillRect(x0+(i*6+k)*p+dx,y+j*p+dy,p,p)})})};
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
  const L=DLG.lines[DLG.i];clearInterval(DLG.t);
  $('dlgwho').textContent=L.who||'';$('dlgwho').hidden=!L.who;
  const el=$('dlgtxt');el.className=L.who?'':'narr';el.textContent='';
  let k=0,n=0;DLG.typing=true;const v=L.who===S.name?'ember':L.who?'none':null;
  DLG.t=setInterval(()=>{k++;el.textContent=L.t.slice(0,k);const ch=L.t[k-1];
    if(v&&SOUND&&/[a-z0-9]/i.test(ch||'')&&(n++%2===0))blip(v);
    if(k>=L.t.length){clearInterval(DLG.t);DLG.typing=false}},26);
}
function dlgTap(){
  if(!DLG)return;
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
  stepEmber(1.3);
  const cell=cellOf(E.x,E.y),off=(cell.r<=5)?Math.max(0,Math.min(1,(E.x-118)/10))*14:0;
  const bob=!E.moving&&Math.sin(t/500)>0?0:(E.moving?0:1);
  L2.push({y:E.y+off,d:()=>{drawChar(c,'smith',E.moving?E.dir:(cell.r<=5&&cell.c>=15?0:E.dir),E.moving?Math.floor(t/110)%6:0,E.x,E.y+off-bob);
    if(S.story&&S.story.carryOre){const oi=WKI.ore_copper;if(imgOk(oi))c.drawImage(oi,Math.round(E.x-8),Math.round(E.y+off-40),16,16)}}});
}
function cobwebs(c){
  const w=STI.cobweb,h=STI.strand;if(!imgOk(w))return;
  c.drawImage(w,6,0,30,27);c.save();c.translate(RW-6,0);c.scale(-1,1);c.drawImage(w,0,0,30,27);c.restore();
  c.globalAlpha=.8;c.drawImage(w,6,48,22,20);c.save();c.translate(RW-8,48);c.scale(-1,1);c.drawImage(w,0,0,22,20);c.restore();c.globalAlpha=1;
  if(imgOk(h)){c.drawImage(h,92,0,12,30);c.drawImage(h,130,0,10,26)}
}
const BACKDOOR={x:170,y:14,w:26,h:34};
function drawBackDoor(c){const i=STI.backdoor;if(imgOk(i))c.drawImage(i,BACKDOOR.x,BACKDOOR.y,BACKDOOR.w,BACKDOOR.h)}

/* ---- taps on the shop canvas ---- */
function scenePoint(e){const R0=$('shopc').getBoundingClientRect();return{X:CAM.x+(e.clientX-R0.left)/R0.width*CAM.vw,Y:(e.clientY-R0.top)/R0.height*180}}
$('shopc').addEventListener('scenetap',e=>{
  tipTapped();if(edit||DLG||!S.intro||!$('sheet').hidden||busy)return;audio();
  let {X,Y}=scenePoint(e);
  if(SC==='street')return streetTap(X,Y);
  X-=ROX;
  if(SC==='work')return workTap(X,Y);
  if(messTap(X,Y))return;
  if(furnTap(X,Y))return;
  if(sess&&!sess.done)return;
  if(X>=84&&X<=132&&Y>=150){walkTo(DOOR.c,DOOR.r,()=>goStreet());return}
  if(X>=BACKDOOR.x-2&&X<=BACKDOOR.x+BACKDOOR.w+2&&Y>=BACKDOOR.y-2&&Y<=56){walkTo(21,0,()=>{E.dir=3;goWork()});return}
  if(X>=126&&X<=200&&Y>=84&&Y<=128){walkTo(HOME.c,HOME.r,()=>{E.dir=0});return}
  const t=cellOf(X,Y);walkTo(t.c,t.r);
});

/* ---- the street (PixelLab art; the street is 480 wide, the camera follows Ember) ---- */
const STW=660,BSC=.75,PSC=.5;
const STI=Object.fromEntries('gild house house1 house2 house4 crown road board sign lamp barrel crates windowbox barrow pots bush trough cat backdoor cobweb strand'.split(' ').map(k=>{const i=new Image();i.src=`assets/street/${k}.png`;return[k,i]}));
const imgOk=i=>i&&i.complete&&i.naturalWidth>0;
/* buildings: left x, bottom y, flip */
const BLD=[{k:'gild',x:4,b:128},{k:'house',x:128,b:128},{k:'house1',x:214,b:128},{k:'crown',x:294,b:128},{k:'house2',x:404,b:128},{k:'house4',x:482,b:128}];
/* props: centre x, base y */
const PROPS=[{k:'windowbox',x:25,b:123},{k:'board',x:96,b:127},{k:'cat',x:82,b:134},{k:'bush',x:122,b:127},
  {k:'pots',x:186,b:131},{k:'lamp',x:211,b:135},{k:'barrow',x:256,b:136},{k:'crates',x:304,b:135},{k:'barrel',x:390,b:133},
  {k:'trough',x:440,b:137},{k:'lamp',x:478,b:135}];
const MINESIGN={k:'sign',x:592,b:124};PROPS.push(MINESIGN);
const QUEUE=[['knight',345,140],['mage',355,150],['rogue',362,161]];
const CLOUDS=[[20,10,1],[130,6,0],[250,14,1],[380,8,0],[500,12,1]];
const SE={x:62,y:138,tx:null,ty:null,dir:0,then:null,moving:false};
let CAMX=0;
const camFor=x=>Math.max(0,Math.min(STW-240,Math.round(x-120)));
const SPOTS={door:{x:62,y:138}};
function goStreet(){sCreak();if(S.phase==='evening'&&sess&&!sess.done)return;SC='street';SE.x=62;SE.y=138;SE.dir=0;SE.tx=null;CAMX=camFor(SE.x);render()}
function goInside(){sCreak();SC='shop';E.x=cx(DOOR.c);E.y=cy(DOOR.r);E.dir=3;E.path=[];walkTo(DOOR.c,DOOR.r-2);render()}
function streetWalk(x,y,then){SE.tx=Math.max(8,Math.min(STW-8,x));SE.ty=Math.max(busy?100:136,Math.min(174,y));SE.then=then||null}
/* the end of Anvil Row: the cobbles give way to a dirt track that climbs to the mine mouth */
function roadEnd(c){
  const X0=578;
  /* hill behind, flat shades with hard steps */
  c.fillStyle='#5d7c3a';c.fillRect(X0-12,74,STW-X0+12,48);c.fillRect(X0+4,62,STW-X0,14);c.fillRect(X0+24,52,STW-X0,12);
  c.fillStyle='#4c6a30';c.fillRect(X0+30,60,STW-X0,62);c.fillRect(X0+44,50,STW-X0,12);
  /* rock face and the timber-framed mine mouth */
  if(caveOk('wall'))c.drawImage(CAVE.wall,0,0,72,88,616,70,36,44);else{c.fillStyle='#7a6a5c';c.fillRect(616,70,36,44)}
  c.fillStyle='#3a2a20';c.fillRect(616,70,36,2);c.fillRect(614,72,2,42);
  /* darker step along each hill edge */
  c.fillStyle='#3f5a27';c.fillRect(X0-12,74,16,2);c.fillRect(X0+4,62,20,2);c.fillRect(X0+24,52,20,2);c.fillRect(X0+30,60,2,14);c.fillRect(X0+44,50,2,10);
  c.fillStyle='#120b08';c.fillRect(624,86,20,28);c.fillRect(626,84,16,2);
  c.fillStyle='#6b3b1f';c.fillRect(621,82,4,32);c.fillRect(643,82,4,32);c.fillRect(619,80,30,4);
  c.fillStyle='#3a2210';c.fillRect(621,84,1,30);c.fillRect(643,84,1,30);c.fillRect(619,83,30,1);
  /* grass replaces the cobbles, with a ragged edge */
  c.fillStyle='#6f8f45';c.fillRect(X0+8,120,STW-X0,60);for(let y=120;y<180;y+=6)c.fillRect(X0+((y*7)%10),y,10,6);
  c.fillStyle='#5d7c3a';for(let x=X0+10;x<STW;x+=9)c.fillRect(x,124+((x*11)%50),3,2);
  /* the dirt track: along, then up to the mouth */
  const D1='#cba37b',D2='#af825d',D3='#56402f';
  c.fillStyle=D2;c.fillRect(X0,134,52,24);c.fillRect(624,112,22,46);
  c.fillStyle=D1;c.fillRect(X0,136,50,20);c.fillRect(626,112,18,44);
  c.fillStyle=D3;for(let i=0;i<14;i++){const x=X0+4+((i*37)%62),y=i<8?138+((i*13)%16):114+((i*17)%40);c.fillRect(x>=626&&i>=8?628+((i*5)%14):x,y,2,1)}
}
function goMines(){
  SE.dir=3;
  if(S.day===1)return say([{who:S.name,t:"Not today. The shop's a state. Clean first, caves tomorrow."}]);
  if(S.mined)return say([{who:S.name,t:"I've been down once today. My arms have filed a complaint."}]);
  if(S.phase!=='morning')return say([{who:S.name,t:"The mines are a morning job. They'll keep till tomorrow."}]);
  busy=true;streetWalk(634,104,()=>{$('fade').classList.add('on');
    setTimeout(()=>{busy=false;SE.y=146;show('mine');enterMine();setTimeout(()=>$('fade').classList.remove('on'),80)},380)});
}
function streetTap(X,Y){
  X+=CAMX;
  if(X>=82&&X<=110&&Y>=100&&Y<=130)return streetWalk(96,140,()=>{SE.dir=3;readPaper()});
  if(X>=576)return streetWalk(626,146,()=>goMines());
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
  if(SE.tx!=null){const dx=SE.tx-SE.x,dy=SE.ty-SE.y,d=Math.hypot(dx,dy);SE.moving=d>1;if(d>1.3){SE.dir=dirOf(dx,dy);SE.x+=dx/d*1.3;SE.y+=dy/d*1.3}else{SE.x=SE.tx;SE.y=SE.ty;SE.tx=null;SE.moving=false;const f=SE.then;SE.then=null;if(f)f()}}
  const want=camFor(SE.x);CAMX+=Math.sign(want-CAMX)*Math.min(Math.abs(want-CAMX),2);
  const cx0=Math.round(CAMX);
  /* sky: flat bands and slow pixel clouds */
  const SKY=ev?['#3b2a52','#6a3d5e','#b8604a','#e08c50']:['#7fb6e0','#93c4e8','#aed3ee','#c9e3f3'];
  SKY.forEach((col,i)=>{c.fillStyle=col;c.fillRect(0,i*12,240,i===3?120:12)});
  c.fillStyle=ev?'#e8b0a0':'#ffffff';
  for(const [x0,y0,big] of CLOUDS){const x=((x0-cx0*.3+t/400)%300+300)%300-40,y=y0;
    c.fillRect(x,y+4,big?34:24,5);c.fillRect(x+5,y+1,big?20:13,4);c.fillRect(x+big*8+9,y-2,10,4)}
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
  items.push({b:SE.y,d:()=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(SE.x-6,SE.y+2,12,2);drawChar(c,'smith',SE.dir,SE.moving?Math.floor(t/110)%6:0,SE.x,SE.y)}});
  items.sort((a,b)=>a.b-b.b).forEach(o=>o.d());
  /* our tarnished shop sign */
  if(imgOk(STI.gild)){pixText(c,'GILDED',64,76.5,'#3a2210','#f2cf6a');pixText(c,'ANVIL',64,81,'#3a2210','#f2cf6a')}
  /* sign text + unread-notice marker */
  pixText(c,'MINES',MINESIGN.x-1.5,MINESIGN.b-22,'#2a1a0e','#c9955c');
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
      {who:N,t:`So this is it. The Gilded Anvil.`},
      {who:N,t:`...Somebody's going to have to re-gild it. Guess that's me.`},
      {who:N,t:`And across the road, the Iron Crown. With a queue. Of course it has a queue.`},
      {who:N,t:`Fine. They've got a head start. I've got stubbornness. Runs in the family.`}
    ],()=>{goInside();setTimeout(()=>say([
      {who:N,t:`Oh, Uncle. When did you last pick up a broom?`},
      {who:N,t:`He used to sit me on that counter while he haggled. Never lost a sale. Never once.`},
      {who:N,t:`Right. Sleeves up.`}
    ],()=>{S.intro=true;save();render();bramVisit1()}),500)});
  };
  render();
}

/* townsfolk who wander along Anvil Row now and then: some pass through, some pop into the Iron Crown or come out of it */
const FOLK={list:[],next:0,kinds:['knight','rogue','mage','hunter']};
const CROWN_DOOR={x:350,y:132};
function streetFolk(t,items,c){
  if(!FOLK.next)FOLK.next=t+1500;
  if(t>FOLK.next&&FOLK.list.length<4){FOLK.next=t+4000+Math.random()*6000;
    const k=FOLK.kinds[Math.floor(Math.random()*FOLK.kinds.length)],y=146+Math.random()*26,left=Math.random()<.5,r=Math.random();
    let w;
    if(r<.2)w={x:CROWN_DOOR.x,y:CROWN_DOOR.y,tx:left?-12:STW+12,ty:y,k};                 /* comes out of the Crown */
    else if(r<.4)w={x:left?-12:STW+12,y,tx:CROWN_DOOR.x,ty:CROWN_DOOR.y,k,into:true};  /* heads into the Crown */
    else w={x:left?-12:STW+12,y,tx:left?STW+12:-12,ty:y,k};                            /* just passing */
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
