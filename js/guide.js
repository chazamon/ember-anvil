/* ---------- CAMERA + GUIDE ----------
   The scenes are drawn to an offscreen 240x180 frame, then shown filling the whole scene box: full height,
   cropped side to side, with the camera following whatever matters (Ember, a customer, Bram).
   On top go the guide marks: a gold arrow over the one next thing to do, sparkles over anything else you
   can tap right now, and one-line tips that each show once. */
const OFF=document.createElement('canvas');OFF.width=480;OFF.height=360;
let GLOCK=null;
const CAM={x:0,k:2,vw:240,W:480,H:360,sc:'',pan:0,edge:null};

function camFocus(){
  if(SC==='street')return (CAMLOOK??SE.x)-CAMX;
  if(SC==='work'||SC==='bed')return WE.x+ROX;
  const k=sess&&!sess.done&&sess.cust&&sess.cust.pos;
  if(k)return k.x+ROX;
  if(BRAM.on)return (BRAM.x+E.x)/2+ROX;
  return E.x+ROX;
}
function present(t){
  const V=$('shopc'),r=V.getBoundingClientRect();if(!r.width||!r.height)return;
  const d=Math.min(2,window.devicePixelRatio||1),W=Math.round(r.width*d),H=Math.round(r.height*d);
  if(V.width!==W||V.height!==H){V.width=W;V.height=H}
  const vh=(SC==='work'||SC==='bed')?WVH:180,k=H/vh,vw=W/k,room=SC!=='street',lo=room?ROX:0,hi=room?ROX+RW:240;
  let tx;
  if(vw>=hi-lo)tx=(lo+hi)/2-vw/2;
  else{tx=Math.max(lo,Math.min(hi-vw,camFocus()-vw/2+CAM.pan));if(CAM.dragging)CAM.pan=tx-(camFocus()-vw/2)}
  /* snap when the scene or the screen size changes, glide otherwise */
  if(CAM.sc!==SC||Math.abs(CAM.vw-vw)>.5)CAM.x=tx;else CAM.x+=(tx-CAM.x)*(1-Math.pow(.88,FDT));
  Object.assign(CAM,{k,vw,vh,W,H,sc:SC});
  const c=V.getContext('2d');c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
  c.fillStyle='#120b08';c.fillRect(0,0,W,H);
  c.drawImage(OFF,0,0,480,vh*2,Math.round(-CAM.x*k),0,Math.round(240*k),H);
  drawGuide(c,t);autoTips();dockPulse();
}

/* ---- what to point at ---- */
const R2F=(x,y)=>({x:x+ROX,y});                       /* room coords to frame coords */
const topOf=b=>R2F(b[0]+b[2]/2,b[1]);
const brokenTables=()=>['t0','t1','t2','t3'].filter(k=>!S.fx[k]&&!(S.dirt[k]>0));
const brokenAll=()=>['t0','t1','t2','t3','rack','books'].filter(k=>!S.fx[k]&&!(S.dirt[k]>0));
const canForge=()=>RECIPES.some(r=>known(r)&&has(r.need));
const hasOre=()=>OK.some(m=>S.inv[m]>=ORE_PER_BAR);
let GQ=0;
/* plain words for the job the arrow is on, shown under the job count */
function jobName(){
  const live=k=>k&&(k[0]==='d'?S.dirt[k.slice(1)]>0:k[0]==='w'?webList().includes(k.slice(1)):k[0]==='m'&&S.mess.some(x=>String(x)===k.slice(1)));
  let key=live(GLOCK)?GLOCK:null;
  if(!key){const d=DIRTY.find(k=>S.dirt[k]>0),w=webList()[0],stash=S.mess.find(id=>messOf(id).find==='stash'),m=S.mess.find(x=>x!==stash)??stash;
    key=d?'d'+d:w?'w'+w:m!==undefined?'m'+m:null}
  if(!key)return '';const t=key[0],id=key.slice(1);
  if(t==='d')return `Scrub the ${id[0]==='t'?'table':id==='books'?'bookshelf':'weapon rack'}`;
  if(t==='w')return 'Knock down a cobweb';
  if(t==='m'){const m=messOf(id);return m?`Clear the ${{dust:'dust pile',crate:'broken crate',strawcrate:'straw crate',stool:'fallen stool',shelf:'broken shelf'}[m.k]||'mess'}`:''}
  return ''}
function guideMarks(){
  const M={arrow:null,spark:[]};
  /* nothing while someone's talking, a scene is playing out, or one is about to start; then a short pause */
  const now=performance.now();if(DLG||busy||PEND>0||(typeof BRAM!=='undefined'&&BRAM.on)||CAMLOOK!==null)GQ=now;
  if(!S.intro||now-GQ<900||!$('sheet').hidden||edit)return M;
  if(SC==='shop'){
    if(sess&&!sess.done)return M;
    const plantNeeds=!S.fx.plant&&!S.story.watered;
    if(plantNeeds)M.spark.push(topOf(bbox('plant')));
    if(S.day===1){
      const jobs=[...S.mess.map(id=>({k:'m'+id,...topOf(messBox(messOf(id)))})),...webList().map(id=>{const W=webOf(id);return{k:'w'+id,...R2F(W.x+W.w/2,W.y+W.h*.55)}}),
        ...DIRTY.filter(k=>S.dirt[k]>0).map(k=>({k:'d'+k,...topOf(bbox(k))}))];
      M.spark.push(...jobs);
      /* stick with one job until it's done, so the arrow doesn't hop about as Ember walks past things */
      if(jobs.length){let a=jobs.find(j=>j.k===GLOCK);
        /* order: scrub the furniture, then the cobwebs, then the clutter (the straw crate with the stash comes last) */
        if(!a){const ex=E.x+ROX,ey=E.y,stash=S.mess.find(id=>messOf(id).find==='stash'),grp=[jobs.filter(j=>j.k[0]==='d'),jobs.filter(j=>j.k[0]==='w'),jobs.filter(j=>j.k[0]==='m'&&j.k!=='m'+stash),jobs.filter(j=>j.k==='m'+stash)].find(g=>g.length)||jobs;
          a=grp.reduce((p,q)=>Math.hypot(q.x-ex,q.y-ey)<Math.hypot(p.x-ex,p.y-ey)?q:p);GLOCK=a.k}
        M.arrow=a}
      else if(S.story.carryOre)M.arrow=topOf([HATCH.x,HATCH.y,HATCH.w,HATCH.h]);
      return M;
    }
    if(S.phase==='morning'&&!S.mined){M.arrow=R2F(108,150);return M}
    const bt=brokenAll();
    if(bt.length&&S.bars.copper>=1){M.arrow=topOf(bbox(bt[0]));M.arrow.y-=12;bt.slice(1).forEach(k=>M.spark.push(topOf(bbox(k))));return M}
    if(!S.items.length&&!S.shelves.some(Boolean)&&(hasOre()||canForge()||furnDone()))M.arrow=topOf([HATCH.x,HATCH.y,HATCH.w,HATCH.h]);
    return M;
  }
  if(SC==='street'){
    const unread=S.phase==='morning'&&!(S.paper&&S.paper.day===S.day&&S.paper.read);
    const mines={x:MINESIGN.x-CAMX,y:MINESIGN.b-28};
    const board={x:96-CAMX,y:98},door={x:SPOTS.door.x-CAMX,y:106};
    if(unread)M.spark.push(board);
    if(S.phase==='morning'&&!S.mined&&S.day>1){M.arrow=mines;if(unread)M.spark.push(board)}
    else if(unread)M.arrow=board;
    else M.arrow=door;
    return M;
  }
  if(SC==='work'){
    const at=k=>topOf(wBox(k)),door=R2F(LADDER.x,LADDER.b-24);
    if(S.story.carryOre){M.arrow=at('orepile');return M}
    if(WE.carry||furnDone()){M.arrow=at('furnace');return M}
    if(!S.lit&&(hasOre()||S.day===1)){M.arrow=at('furnace');return M}
    if(hasOre()&&!S.furnace){M.arrow=at('orepile');if(canForge())M.spark.push(at('anvil'));return M}
    if(!S.story.forged1&&brokenAll().length&&S.bars.copper>=1){M.arrow=door;return M}
    if(canForge()){M.arrow=at('anvil');return M}
    if(S.furnace)M.spark.push(at('furnace'));
    if(S.day===1||S.items.length)M.arrow=door;
    return M;
  }
  return M;
}

/* ---- drawing the marks in screen pixels, so they stay crisp at any zoom ---- */
const ARROW=['..###..','..###..','..###..','#######','.#####.','..###..','...#...'];
function pix(c,map,x,y,u,col){c.fillStyle=col;map.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')c.fillRect(x+i*u,y+j*u,u,u)})}
function drawArrow(c,sx,sy,u,t,side){
  const bob=Math.floor(t/280)%2*u;
  if(side){/* off screen: a sideways arrow on the edge */
    const map=ARROW.map((_,j)=>ARROW.map(r=>r[j]).join(''));const m=side<0?map.map(r=>r.split('').reverse().join('')):map;
    const x=side<0?u+bob:CAM.W-8*u-bob,y=Math.max(60,Math.min(CAM.H-60,sy))-3.5*u;CAM.edge={x:x-2*u,y:y-3*u,w:11*u,h:13*u};
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])pix(c,m,x+dx*u,y+dy*u,u,'#120b08');pix(c,m,x,y,u,'#ffcf3f');return}
  const x=sx-3.5*u,y=sy-9*u-bob;
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])pix(c,ARROW,x+dx*u,y+dy*u,u,'#120b08');
  pix(c,ARROW,x,y,u,'#ffcf3f');c.fillStyle='#fff2b0';c.fillRect(x+2*u,y,u,3*u);
}
function drawSpark(c,sx,sy,u,t,i){
  const ph=(Math.floor(t/220)+i*2)%6;if(ph>2)return;
  const s=ph===1?2:1,x=sx,y=sy-4*u;c.fillStyle='#fff2b0';
  c.fillRect(x-u/2,y-s*u-u/2,u,(2*s+1)*u);c.fillRect(x-s*u-u/2,y-u/2,(2*s+1)*u,u);
  c.fillStyle='#ffcf3f';c.fillRect(x-u/2,y-u/2,u,u);
}
function drawNudge(c){CAM.nudge=null;if(!edit||!sel||EDRAG.on)return;
  const [x,y,w,h]=bbox(sel),k=CAM.k,u=Math.max(3,Math.round(k*.9)),S2=(X,Y)=>({x:(X+ROX-CAM.x)*k,y:Y*k});
  const cx=x+w/2,cy=y+h/2,pts=[[0,-1,cx,y-8],[0,1,cx,y+h+8],[-1,0,x-8,cy],[1,0,x+w+8,cy]];CAM.nudge=[];
  const AR={'0,-1':['..#..','.###.','#####','.###.','.###.'],'0,1':['.###.','.###.','#####','.###.','..#..'],
    '-1,0':['..#..','.####','#####','.####','..#..'],'1,0':['..#..','####.','#####','####.','..#..']};
  for(const [dc,dr,X,Y] of pts){const p=S2(X,Y),R=8*u;
    c.fillStyle='rgba(18,11,8,.75)';c.fillRect(p.x-R/2,p.y-R/2,R,R);
    pix(c,AR[dc+','+dr],p.x-2.5*u,p.y-2.5*u,u,'#ffcf3f');CAM.nudge.push({dc,dr,x:p.x-R/2,y:p.y-R/2,w:R,h:R})}}
function drawGuide(c,t){
  drawNudge(c);
  const M=guideMarks(),k=CAM.k,u=Math.max(2,Math.round(k*.8)),S2=p=>({x:(p.x-CAM.x)*k,y:p.y*k});
  M.spark.forEach((p,i)=>{if(M.arrow&&p.x===M.arrow.x&&p.y===M.arrow.y)return;const s=S2(p);if(s.x>0&&s.x<CAM.W)drawSpark(c,s.x,s.y,u,t,i)});
  CAM.edge=null;CAM.target=M.arrow;
  if(M.arrow){const s=S2(M.arrow);drawArrow(c,s.x,s.y,u,t,s.x<4*u?-1:s.x>CAM.W-4*u?1:0)}
}

/* ---- dock button glow when the next step lives in a window ---- */
let lastPulse='';
function dockPulse(){
  let p='';
  if(S.intro&&!sess&&S.phase!=='night'&&S.items.length&&freeSlot()>=0&&SC==='shop')p='stock';
  if(p===lastPulse)return;lastPulse=p;
  document.querySelectorAll('.dock button').forEach(b=>b.classList.toggle('pulse',b.dataset.t===p));
}

/* ---- one-line tips, each shown once ---- */
let tipT=null,tipAt=0;
function tip(key,text){
  S.tips=S.tips||{};if(S.tips[key])return;S.tips[key]=1;save();
  const el=$('tip'),host=tab==='mine'?$('minescene'):$('shopscene');if(el.parentNode!==host)host.appendChild(el);
  el.textContent=text;el.hidden=false;tipAt=performance.now();clearTimeout(tipT);tipT=setTimeout(()=>el.hidden=true,7000);
}
function tipTapped(){if(!$('tip').hidden&&performance.now()-tipAt>1500)$('tip').hidden=true}
function autoTips(){
  if(!S.intro||DLG||!$('sheet').hidden||tab!=='shop')return;
  if(SC==='shop'){
    if(S.day===1&&S.story.bram1&&jobsLeft()>1)return tip('clean','Tap anything that sparkles to clean it up.');
    if(S.story.carryOre&&jobsLeft()===1)return tip('carry','Last job: carry the ore down the hatch behind the counter.');
    if(S.day>1&&S.phase==='morning'&&!S.mined)return tip('go','Out the front door, then follow the road to the mines.');
    if(S.items.length&&freeSlot()>=0)return tip('stock','Put your new piece out on a table: tap Stock.');
    if(S.day>1&&brokenAll().length&&S.bars.copper>=1)return tip('fix','Tap anything with a hammer over it to fix it. One copper bar each.');
  }
  if(SC==='street'&&S.phase==='morning'&&!(S.paper&&S.paper.day===S.day&&S.paper.read))return tip('board',"The noticeboard has today's news.");
  if(SC==='street'&&S.day>1&&S.phase==='morning'&&!S.mined)return tip('road','The mines are down the road on the right.');
  if(SC==='work'&&S.day>1&&!S.story.forged1&&brokenAll().length&&S.bars.copper>=1&&!hasOre()&&!S.furnace)return tip('fixfirst','Bars ready! Fix up the shop first, then forge.');
  if(SC==='work'&&S.day>1&&hasOre())return tip('smelt','Ore pile, then furnace, then anvil.');
}

/* ---- touch on the scene: a tap acts, a sideways drag looks around ----
   Taps are handed to the scene handlers as a 'scenetap' event. Tapping the edge arrow acts on what it points at. */
(()=>{const V=$('shopc');let st=null;
  const room=e=>{const p=scenePoint(e);return{X:p.X-ROX,Y:p.Y}};
  const nudgeHit=e=>{if(!CAM.nudge)return null;const r=V.getBoundingClientRect(),d=CAM.W/r.width,px=(e.clientX-r.left)*d,py=(e.clientY-r.top)*d;
    return CAM.nudge.find(n=>px>=n.x-6&&px<=n.x+n.w+6&&py>=n.y-6&&py<=n.y+n.h+6)};
  V.addEventListener('pointerdown',e=>{st={x:e.clientX,y:e.clientY,cam:CAM.pan,drag:false,ed:false};V.setPointerCapture(e.pointerId);
    if(edit&&SC==='shop'&&!nudgeHit(e)){const p=room(e);st.ed=editDown(p.X,p.Y)}});
  V.addEventListener('pointermove',e=>{if(!st)return;if(st.ed){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>6){const p=room(e);editMove(p.X,p.Y)}return}const dx=e.clientX-st.x;
    if(!st.drag&&Math.abs(dx)>22&&Math.abs(dx)>Math.abs(e.clientY-st.y)*1.5)st.drag=true;
    if(st.drag){CAM.dragging=true;const r=V.getBoundingClientRect();CAM.pan=st.cam-dx/r.width*CAM.vw}});
  V.addEventListener('pointerup',e=>{if(!st)return;const s0=st;st=null;CAM.dragging=false;if(s0.drag)return;
    if(s0.ed&&editUp())return;
    const nh=edit&&nudgeHit(e);if(nh){nudge(nh.dc,nh.dr);return}
    let x=e.clientX,y=e.clientY;const r=V.getBoundingClientRect(),d=CAM.W/r.width,ed=CAM.edge;
    if(ed&&CAM.target){const px=(x-r.left)*d,py=(y-r.top)*d;
      if(px>=ed.x&&px<=ed.x+ed.w&&py>=ed.y&&py<=ed.y+ed.h){x=r.left+(CAM.target.x+0-CAM.x)/CAM.vw*r.width;y=r.top+(CAM.target.y+6)/(CAM.vh||180)*r.height}}
    CAM.pan=0;V.dispatchEvent(Object.assign(new Event('scenetap'),{clientX:x,clientY:y}))});
  V.addEventListener('pointercancel',()=>{st=null;CAM.dragging=false;if(EDRAG.on){EDRAG.on=false;S.layout[EDRAG.id]={...S.layout[EDRAG.id],c:EDRAG.c0,r:EDRAG.r0}}});
})();
