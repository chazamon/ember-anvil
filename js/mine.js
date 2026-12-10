/* ---------- MINE ---------- */
const dmg=()=>1+(S.weapon?(R[S.weapon.r].pow+(S.weapon.q===2?1:0)):0);
const mobAt=(x,y)=>trip&&trip.mobs.find(m=>m.x===x&&m.y===y);
const pass=(x,y)=>{const t=G[y]&&G[y][x];return!!t&&(t.t==='floor'||t.t==='ladder')&&!mobAt(x,y)};
function rMine(){
  $('min').hidden=!trip;$('mout').hidden=!!trip;
  if(trip){mHud();return}
  const L=S.last;
  /* the entrance: pick a cave. Each one is carved fresh every trip */
  const caves=CAVES.map(cv=>{const ok=cv.open();return `<button class="cavebtn${ok?'':' locked'}" data-cave="${cv.id}" ${ok&&!S.mined?'':'disabled'}><b>${cv.name}</b><small>${ok?cv.blurb:cv.lock}</small></button>`}).join('');
  $('mout').innerHTML=`<div class="card"><p class="lead">${S.mined?'You’ve been down today.':'The mines'}</p><p class="sub">${L?L.msg+' '+(OK.filter(k=>L.haul[k]).map(k=>`${L.haul[k]} ${k}`).join(', ')||'Nothing to show for it.'):S.mined?'Your legs are done. Forge, sell, then sleep.':`Pick a cave. Stamina ${S.maxSta} · pickaxe level ${S.pick} · hitting for ${dmg()}. Every trip the tunnels are different.`}</p>${S.mined?'<button class="big" id="toshop">Back to the shop</button>':`<div class="caves">${caves}</div>`}</div>`;
  if(S.mined)$('toshop').onclick=()=>show('shop');else document.querySelectorAll('.cavebtn').forEach(b=>b.onclick=()=>{if(!b.disabled)enterMine(b.dataset.cave)});
}
function mHud(){
  $('floor').textContent=trip.floor;const p=trip.sta/S.maxSta;
  $('stabar').style.width=(p*100)+'%';$('stabar').style.background=p>.5?'var(--ok)':p>.2?'var(--gold)':'var(--bad)';
  $('stanum').textContent=`${trip.sta}/${S.maxSta}`;
  $('haul').innerHTML=OK.filter(k=>trip.haul[k]).map(k=>`<span class="chip"><img class="oi" src="${ORU[k]}" alt="">${trip.haul[k]} ${k}</span>`).join('')||'<span class="sub">Haul: nothing yet</span>';
}
function enterMine(cave){cave=cave||'copper';if(S.day===1){toast('Not today. The shop needs cleaning first. Mines tomorrow.');return}if(S.phase!=='morning'){toast('The mines are a morning job. Go after you sleep.');return}trip={cave,floor:1,sta:S.maxSta,haul:{},p:{x:4,y:9},mobs:[],fx:[],shake:0,seed:Math.random()*1e9|0};genFloor();S.mined=true;save();rMine();toast(caveOf().name);setTimeout(()=>tip('mine','Tap rocks to break them. One hides the ladder down.'),900)}
/* ---------- CAVES: pick one at the entrance; every trip carves a fresh layout ---------- */
const CAVES=[
  {id:'copper',name:'Copper Hollow',zone:0,pool:[['copper',1]],mob:'slime',open:()=>true,lock:'',blurb:'Shallow, warm earth. Copper all through it.'},
  {id:'iron',name:'Iron Deep',zone:1,pool:[['iron',5],['copper',2]],mob:'slime',open:()=>!!S.licence,lock:'Needs a mining licence',blurb:'Dark stone with iron in the seams, and some copper.'},
  {id:'silver',name:'Silver Vein',zone:2,pool:[['silver',4],['iron',2],['copper',1]],mob:'bat',open:()=>!!(S.lics&&S.lics.silver),lock:'Needs a silver licence',blurb:'Cold, pale rock. Silver, with iron mixed in.'},
  {id:'gold',name:'Gold Seam',zone:3,pool:[['gold',3],['silver',1.5],['crystal',.6]],mob:'golem',open:()=>!!(S.lics&&S.lics.gold),lock:'Needs a gold licence',blurb:'Deep and hot. Gold, silver and the odd crystal.'}];
const caveOf=()=>CAVES.find(c=>c.id===(trip&&trip.cave))||CAVES[0];
const zoneOf=()=>caveOf().zone;
function genFloor(){
  const f=trip.floor,cv=caveOf();
  /* the cave gets a little bigger as you go down */
  COLS=15+Math.min(f-1,3)*2;ROWS=19+Math.min(f-1,3)*2;
  let start=null,open=null;
  for(let tries=0;tries<20;tries++){
    /* 1) random fill, 2) smooth it into rounded caverns (cellular automata), 3) keep only what you can reach */
    let W=Array.from({length:ROWS},(_,y)=>Array.from({length:COLS},(_,x)=>!x||!y||x===COLS-1||y===ROWS-1||Math.random()<.44));
    const n8=(x,y)=>{let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const r=W[y+dy];n+=(!r||r[x+dx]===undefined||r[x+dx])?1:0}return n};
    for(let it=0;it<5;it++)W=W.map((row,y)=>row.map((w,x)=>(!x||!y||x===COLS-1||y===ROWS-1)?true:(n8(x,y)>=5||(it<2&&n8(x,y)<=1))));
    start={x:COLS>>1,y:ROWS-3};
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)W[start.y+dy][start.x+dx]=false;
    const D=Array.from({length:ROWS},()=>Array(COLS).fill(-1));D[start.y][start.x]=0;const q=[start];let reach=1;
    while(q.length){const c=q.shift();for(const [dx,dy] of DIRS){const x=c.x+dx,y=c.y+dy;if(W[y]&&W[y][x]===false&&D[y][x]<0){D[y][x]=D[c.y][c.x]+1;q.push({x,y});reach++}}}
    open={W,D};if(reach>=(COLS-2)*(ROWS-2)*.38)break;
  }
  const {W,D}=open;
  /* ore comes in veins: a few seams per floor, ore is likelier near them */
  const veins=Array.from({length:3+Math.min(f,4)},()=>{for(;;){const x=1+ri(COLS-2),y=1+ri(ROWS-2);if(D[y][x]>3)return{x,y}}});
  G=[];
  for(let y=0;y<ROWS;y++){G[y]=[];for(let x=0;x<COLS;x++){
    if(D[y][x]<0){G[y][x]={t:'wall'};continue}
    if(D[y][x]<=2||Math.random()>.55){G[y][x]={t:'floor'};continue}
    const nearV=Math.min(...veins.map(v=>Math.hypot(v.x-x,v.y-y)));
    const pOre=.1+f*.015+.55*Math.exp(-(nearV*nearV)/3);
    const o=Math.random()<pOre?wpick(cv.pool):'stone';G[y][x]={t:'rock',ore:o,hp:ORES[o].h,max:ORES[o].h}}}
  /* the ladder down hides under the rock furthest from where you came in */
  let far=null;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(G[y][x].t==='rock'&&(!far||D[y][x]>D[far.y][far.x]))far={x,y};
  if(far)G[far.y][far.x].ladder=true;else{const c=[...Array(ROWS).keys()].flatMap(y=>[...Array(COLS).keys()].map(x=>({x,y}))).filter(p=>D[p.y][p.x]>0).sort((a,b)=>D[b.y][b.x]-D[a.y][a.x])[0];G[c.y][c.x]={t:'ladder'}}
  /* the first trip: Uncle's journal lies under rubble in the copper cave */
  if(cv.id==='copper'&&f===1&&!S.journal){
    const spot=[...Array(ROWS).keys()].flatMap(y=>[...Array(COLS).keys()].map(x=>({x,y}))).filter(p=>D[p.y][p.x]>=5&&D[p.y][p.x]<=8&&!(G[p.y][p.x].ladder))[0]||{x:start.x,y:start.y-4};
    G[spot.y][spot.x]={t:'floor',book:1,rubble:1};
    for(const [dx,dy] of DIRS){const x=spot.x+dx,y=spot.y+dy;if(G[y]&&G[y][x]&&G[y][x].t!=='wall'&&!G[y][x].ladder&&D[y][x]>D[spot.y][spot.x])G[y][x]={t:'rock',ore:'stone',hp:3,max:3,rubble:1}}
    setTimeout(()=>toast('Something leather is lying by an old rockfall...'),600)}
  trip.p={...start};trip.vp=null;
  trip.mobs=[];trip.fx=[];
  const nMob=f>=2?(Math.random()<.5?2:1):(cv.id!=='copper'&&Math.random()<.5?1:0);
  const spots=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(G[y][x].t==='floor'&&D[y][x]>=7)spots.push({x,y});
  for(let i=0;i<nMob&&spots.length;i++){const s=spots.splice(ri(spots.length),1)[0];const type=cv.mob;trip.mobs.push({type,x:s.x,y:s.y,hp:MOB[type].hp,tick:0,flash:0})}
  if(trip.mobs.length)setTimeout(()=>toast(`Something moves in the dark... a ${MOBN[cv.mob]}!`),300);
}
function fx(x,y,txt,col){trip.fx.push({x:x*16+8,y:y*16+4,txt,col,life:40})}
function cost(n){trip.sta=Math.max(0,trip.sta-n);mHud();if(trip.sta<=0&&!trip.out){trip.out=1;setTimeout(faint,350)}}
function gain(o,n){trip.haul[o]=(trip.haul[o]||0)+n;mHud()}
function hit(x,y){
  if(!trip||trip.sta<=0)return;trip.dir=dirOf(x-trip.p.x,y-trip.p.y);const t=G[y][x];if(t.t!=='rock')return;
  t.hp-=S.pick;if(t.hp>0){if(SFXB.pick)sfx('pick');else sPick()}else{if(SFXB.crack)sfx('crack');else sPick()}fx(x,y,'*','#ffd66b');
  if(t.hp<=0){
    if(t.ore!=='stone'){const n=Math.random()<.2?2:1;gain(t.ore,n);fx(x,y,`+${n} ${t.ore}`,ORES[t.ore].c)}
    G[y][x]={t:t.ladder?'ladder':'floor',book:t.book};if(t.ladder)toast('The ladder down! Step on it to go deeper.');if(t.book)toast('Something leather under the rubble...');
  }
  cost(1);
}
function attack(m){
  trip.dir=dirOf(m.x-trip.p.x,m.y-trip.p.y);cost(1);m.hp-=dmg();m.flash=6;fx(m.x,m.y,`-${dmg()}`,'#fff');
  if(m.hp<=0){trip.mobs=trip.mobs.filter(x=>x!==m);const o=wpick(caveOf().pool);gain(o,1);fx(m.x,m.y,`+1 ${o}`,ORES[o].c);toast(`Beat the ${MOBN[m.type]}`)}
}
function bfs(s,goal){
  const seen=new Set([s.x+','+s.y]),q=[[s,[]]];
  while(q.length){const [n,path]=q.shift();if(goal(n.x,n.y))return path;
    for(const [dx,dy] of DIRS){const x=n.x+dx,y=n.y+dy,k=x+','+y;if(seen.has(k)||!pass(x,y))continue;seen.add(k);q.push([{x,y},[...path,{x,y}]])}}
  return null;
}
/* walking is time-based (same speed on 60Hz and 120Hz phones) and can be re-aimed mid-walk:
   the path is a queue of tiles; the drawn Ember (trip.vp) glides to the next tile, then the next step is taken */
const MSPD=3.4; // tiles per second: same pace as walking the street (.45px per 120Hz frame = 54px/s, a tile is 16px)
function walk(path,then){
  if(!path)return toast('Can’t reach that');trip.path=path;trip.then=then||null;trip.walking=true;
  if(trip.vp&&trip.vp.x===trip.p.x&&trip.vp.y===trip.p.y)mStep();
}
function mStep(){
  const path=trip.path||[];if(!path.length){trip.walking=false;const f=trip.then;trip.then=null;f&&f();return}
  const n=path.shift();if(!pass(n.x,n.y)){trip.walking=false;trip.path=[];trip.then=null;return}
  trip.dir=dirOf(n.x-trip.p.x,n.y-trip.p.y);trip.p=n;
  if(G[n.y][n.x].book){G[n.y][n.x].book=0;trip.walking=false;trip.path=[];trip.then=null;findJournal();return}
  if(G[n.y][n.x].t==='ladder'&&!path.length){trip.walking=false;trip.then=null;askDown();return}
}
function act(x,y){
  const p=trip.p,t=G[y]&&G[y][x];if(!t||t.t==='wall')return;
  const adj=Math.abs(p.x-x)+Math.abs(p.y-y)===1,m=mobAt(x,y),w=trip.walking;
  const near=(a,b)=>Math.abs(a-x)+Math.abs(b-y)===1;
  if(m){adj?(w?walk([],()=>attack(m)):attack(m)):walk(bfs(p,near),()=>{const mm=mobAt(x,y);if(mm&&Math.abs(trip.p.x-x)+Math.abs(trip.p.y-y)===1)attack(mm)});return}
  if(t.t==='rock'){adj?(w?walk([],()=>hit(x,y)):hit(x,y)):walk(bfs(p,near),()=>hit(x,y));return}
  if(x===p.x&&y===p.y){if(w){trip.path=[];trip.then=null}return}
  walk(bfs(p,(a,b)=>a===x&&b===y));
}
$('minec').addEventListener('pointerdown',e=>{if(!trip||trip.out)return;const V=e.currentTarget,r=V.getBoundingClientRect();
  const k=Math.min(r.width/V.width,r.height/V.height),ox=(r.width-V.width*k)/2,oy=(r.height-V.height*k)/2;
  const cm=trip.cam||{x:0,y:0},x=Math.floor(((e.clientX-r.left-ox)/(V.width*k)*144+cm.x)/16),y=Math.floor(((e.clientY-r.top-oy)/(V.height*k)*176+cm.y)/16);
  if(x<0||y<0||x>=COLS||y>=ROWS)return;act(x,y)});
function descend(){trip.path=[];trip.then=null;trip.walking=false;trip.floor++;trip.seed=Math.random()*1e9|0;genFloor();toast(`Floor ${trip.floor}`);mHud()}
function endTrip(msg){for(const k in trip.haul)S.inv[k]+=trip.haul[k];const haul={...trip.haul};const firstIron=haul.iron>0&&!S.seen.iron;for(const k in haul)if(haul[k]>0)S.seen[k]=true;if(firstIron)S.story.ironLine=1;S.last={msg,haul};trip=null;if(S.phase==='morning')S.phase='afternoon';save();mineSummary(haul,msg)}
function faint(){if(!trip)return;for(const k in trip.haul)trip.haul[k]=Math.floor(trip.haul[k]/2);endTrip('You blacked out and woke at the entrance, half your haul gone.')}
$('climb').onclick=()=>{if(!trip||trip.out)return;const go=()=>endTrip(`You climbed out from floor ${trip.floor}.`);
  if(!S.journal)return mineAsk(trip.floor===1?"Something leather is glinting by the rockfall. Leave it for now?":"You never checked that rockfall on floor 1. Leave anyway?","Climb out","Stay",go);go()};
function askDown(){mineAsk(`A ladder down to floor ${trip.floor+1}. Go deeper?`,'Go down','Not yet',descend)}
/* a small yes/no card over the mine */
function mineAsk(text,yes,no,onYes){
  const h=$('minescene');let el=$('mask');if(!el){el=document.createElement('div');el.id='mask';el.className='mask';h.appendChild(el)}
  el.innerHTML=`<div class="paper"><p>${text}</p><div class="bbtns"><button class="big" id="mkY">${yes}</button><button id="mkN">${no}</button></div></div>`;el.hidden=false;
  $('mkY').onclick=()=>{el.hidden=true;onYes()};$('mkN').onclick=()=>{el.hidden=true};
}
const mobTimer=setInterval(()=>{
  if(!trip||tab!=='mine'||trip.out)return;
  for(const m of trip.mobs){m.tick++;if(m.type!=='bat'&&m.tick%2)continue;
    const p=trip.p,d=Math.abs(m.x-p.x)+Math.abs(m.y-p.y);
    if(d===1){trip.shake=8;fx(p.x,p.y,`-${MOB[m.type].dmg}`,'#ff6b5a');cost(MOB[m.type].dmg)}
    else if(d<=7){let best=null,bd=d;for(const [dx,dy] of DIRS){const x=m.x+dx,y=m.y+dy;if(!pass(x,y)||(x===p.x&&y===p.y))continue;const nd=Math.abs(x-p.x)+Math.abs(y-p.y);if(nd<bd){bd=nd;best={x,y}}}if(best){m.dir=dirOf(best.x-m.x,best.y-m.y);m.x=best.x;m.y=best.y}}}
},600);
/* PixelLab cave art: one floor texture, a stone wall texture, straight-on rocks; ore uses the workshop ore piles */
const CAVE=Object.fromEntries('floor wall stone0 stone1 stone2 stone3 ladder'.split(' ').map(k=>{const i=new Image();i.src=`assets/cave/${k}.png`;return[k,i]}));
const caveOk=k=>CAVE[k].complete&&CAVE[k].naturalWidth>0;
/* cave ground: one interlocking (Wang) tileset per depth zone. Each tile is picked by which terrain sits at
   its four corners, so the patches of gravel join up seamlessly, and every floor rolls a new layout. */
const WANG=[0,1,2,3].map(z=>{const i=new Image();i.src=`assets/cave/wang${z}.png`;return i});
const WSIG=['0010','0101','1011','0011','1001','0111','1111','1110','0100','1100','1101','1010','0000','0001','0110','1000'];
const PEB=[0,1,2].map(n=>{const i=new Image();i.src=`assets/cave/peb${n}.png`;return i});
let WV=null,WVkey='';
function wangGrid(){const key=S.day+':'+trip.floor+':'+trip.cave+':'+COLS+'x'+ROWS+':'+(trip.seed||0);if(WVkey===key)return WV;WVkey=key;
  let r=((S.day*7919)^(trip.floor*104729)^(trip.seed||0))>>>0;const rnd=()=>{r=(r*1664525+1013904223)>>>0;return r/4294967296};
  let V=Array.from({length:ROWS+1},()=>Array.from({length:COLS+1},()=>rnd()<.6?1:0));
  /* one smoothing pass so gravel forms patches rather than speckle */
  V=V.map((row,y)=>row.map((v,x)=>{let n=0,c=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const q=V[y+dy]&&V[y+dy][x+dx];if(q!==undefined){n+=q;c++}}return n/c>=.5?1:0}));
  return WV=V}
function floorPass(c){const z=zoneOf(),im=WANG[z];if(!im.complete||!im.naturalWidth){c.fillStyle='#2a1a10';c.fillRect(0,0,COLS*16,ROWS*16);return}
  const V=wangGrid();for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const k=''+V[y][x]+V[y][x+1]+V[y+1][x]+V[y+1][x+1],i=WSIG.indexOf(k);
    c.drawImage(im,(i%4)*32,Math.floor(i/4)*32,32,32,x*16,y*16,16,16)}}
function tile(c,t,x,y){
  const X=x*16,Y=y*16,v=(x*3+y*5)%3;
  if(t.t==='wall'){if(caveOk('wall'))c.drawImage(CAVE.wall,(x*32)%256,(y*32)%128,32,32,X,Y,16,16);else c.drawImage(WALL_T[v],X,Y,16,16);
    c.fillStyle='rgba(10,6,4,.35)';c.fillRect(X,Y,16,16);return}
  if(t.t==='ladder')return c.drawImage(caveOk('ladder')?CAVE.ladder:LADDER_T,X,Y,16,16);
  if(t.t==='floor'&&!t.book){const h=((x*92821)^(y*68917)^(trip.floor*31337)^(S.day*7177))>>>0;if(h%9===0){const pb=PEB[(h>>5)%3];if(pb.complete&&pb.naturalWidth)c.drawImage(pb,X,Y,16,16)}}
  if(t.book&&t.t==='floor'&&imgOk(CLI.journal)){c.drawImage(CLI.journal,X+2,Y+3,12,12);
    if(t.rubble){for(const [sx,sy,s] of [[-2,-3,9],[7,-4,10],[9,6,8]]){const im=CAVE['stone'+((sx+9)%4)];if(caveOk('stone'+((sx+9)%4)))c.drawImage(im,X+sx,Y+sy,s,s)}}}
  if(t.rubble&&t.t==='floor'&&!t.book){c.fillStyle='rgba(40,28,20,.5)';c.fillRect(X+3,Y+11,10,2)}
  if(t.rubble&&t.t==='rock'){c.fillStyle='#5a3a1e';c.save();c.translate(X+8,Y+8);c.rotate((x+y)%2?Math.PI/2:0);c.fillRect(-9,-1.5,18,3);c.fillStyle='#3a2210';c.fillRect(-9,1,18,.8);c.restore()}
  if(t.t==='rock'){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(X+2,Y+12.5,12,2);const ri2=t.ore==='stone'?CAVE['stone'+((x*7+y*13)%4)]:WKI['ore_'+t.ore];c.drawImage(ri2&&ri2.complete&&ri2.naturalWidth?ri2:ROCK_I[t.ore],X,Y,16,16);
    if(t.hp<t.max){const k=1-t.hp/t.max;c.fillStyle='#120d0a';c.fillRect(X+7.5,Y+3,.5,4);c.fillRect(X+8,Y+6.5,.5,3.5);c.fillRect(X+8,Y+9.5,2,.5);c.fillRect(X+5.5,Y+9.5,2.5,.5);
      if(k>=.5){c.fillRect(X+4,Y+7,.5,3);c.fillRect(X+10.5,Y+6,.5,4);c.fillRect(X+10.5,Y+10,2,.5)}}}
}
function drawMine(t){
  const c=$('minec').getContext('2d');c.save();c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false;
  if(trip.shake>0){c.translate(ri(3)-1,ri(3)-1);trip.shake--}
  /* camera: the screen shows 9x11 tiles and follows Ember around the bigger cave */
  const v0=trip.vp||trip.p,camX=Math.max(0,Math.min(COLS*16-144,v0.x*16+8-72)),camY=Math.max(0,Math.min(ROWS*16-176,v0.y*16+8-96));trip.cam={x:camX,y:camY};
  c.translate(-Math.round(camX*2)/2,-Math.round(camY*2)/2);
  floorPass(c);
  for(let y=Math.max(0,Math.floor(camY/16)-1);y<Math.min(ROWS,Math.ceil((camY+176)/16)+1);y++)for(let x=Math.max(0,Math.floor(camX/16)-1);x<Math.min(COLS,Math.ceil((camX+144)/16)+1);x++)tile(c,G[y][x],x,y);
  for(const m of trip.mobs){if(m.flash>0&&m.flash--%2)continue;const im=SLI[m.type];if(imgOk(im))c.drawImage(im,(Math.floor(t/110+m.x)%8)*48,0,48,48,m.x*16-4,m.y*16+15-SLB[m.type]/2,24,24)}
  if(!trip.vp||trip.vp.f!==trip.floor)trip.vp={x:trip.p.x,y:trip.p.y,f:trip.floor};
  {const v=trip.vp,dt=Math.min(.05,Math.max(0,(t-(trip.lt||t))/1000));trip.lt=t;let left=MSPD*dt;
   for(let i=0;i<4&&left>0;i++){const dx=trip.p.x-v.x,dy=trip.p.y-v.y,d=Math.hypot(dx,dy);if(d<=left){v.x=trip.p.x;v.y=trip.p.y;left-=d;if(trip.walking&&!(trip.out))mStep();if(!trip||trip.vp!==v||(trip.p.x===v.x&&trip.p.y===v.y))break}else{v.x+=dx/d*left;v.y+=dy/d*left;left=0}}
   if(!trip)return;trip.moving=!(trip.p.x===v.x&&trip.p.y===v.y)}
  cShad(c,'smith',trip.vp.x*16+8,trip.vp.y*16+15,.25);drawChar(c,'smith',trip.dir||0,trip.moving||trip.walking?Math.floor(t/170)%6:0,trip.vp.x*16+8,trip.vp.y*16+15);
  const px=trip.vp.x*16+8,py=trip.vp.y*16+6;
  /* torchlight in hard steps, no smooth gradient */
  for(const [r,a] of [[44,.18],[64,.2],[86,.22],[110,.2]]){c.fillStyle=`rgba(8,5,3,${a})`;c.beginPath();c.rect(camX-4,camY-4,152,184);c.arc(px,py,r,0,Math.PI*2,true);c.fill('evenodd')}
  c.font='bold 8px "Pixelify Sans",monospace';c.textAlign='center';
  trip.fx=trip.fx.filter(f=>{f.life--;f.y-=.4;c.globalAlpha=Math.min(1,f.life/15);c.fillStyle='#0008';c.fillText(f.txt,f.x+1,f.y+1);c.fillStyle=f.col;c.fillText(f.txt,f.x,f.y);c.globalAlpha=1;return f.life>0});
  c.restore();
}

function findJournal(){S.journal=true;save();
  say([{who:S.name,t:"...That's leather. Under the rubble."},
       {who:S.name,t:"Uncle's journal. He never went anywhere without it."},
       {who:S.name,t:"So this is the cave. This is where it happened."},
       {who:S.name,t:"His designs, his notes, his terrible handwriting... and half the pages still empty."},
       {who:S.name,t:"I'll fill them for you. Promise."},
       {who:'',t:"You found Uncle's journal. New recipes are unlocked. The rest show as shadows until you find their metals."}],()=>rMine());
}
