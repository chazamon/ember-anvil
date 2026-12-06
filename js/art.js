/* ---------- hi-res art: 32x32 items, ores and tiles; props at 2x ---------- */
const S2=Math.SQRT2,HX={};
const rgb=h=>HX[h]||(HX[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const toA=c=>typeof c==='string'?rgb(c):c;
const mix=(c,f)=>{const a=toA(c),t=f>0?255:0,k=Math.min(1,Math.abs(f));return[a[0]+(t-a[0])*k|0,a[1]+(t-a[1])*k|0,a[2]+(t-a[2])*k|0]};
const hs=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const grain=(b,x,y,s,v)=>mix(b,(hs(v?y>>3:x>>3,v?x:y,s)-.5)*.14+Math.sin((v?y:x)*.09+(v?x:y)*1.7+s)*.05);
function paint(w,h,fn,ol='#1a120d'){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h),D=im.data,on=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=fn(x,y);if(v){const a=toA(v),i=(y*w+x)*4;D[i]=a[0];D[i+1]=a[1];D[i+2]=a[2];D[i+3]=255;on[y*w+x]=1}}
  if(ol){const o=rgb(ol);for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(on[y*w+x])continue;const j=y*w+x;if((x>0&&on[j-1])||(x<w-1&&on[j+1])||(y>0&&on[j-w])||(y<h-1&&on[j+w])){const i=j*4;D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2];D[i+3]=255}}}
  c.putImageData(im,0,0);return cv;
}
const band=(p,u)=>u<-.6?p[0]:u<-.2?p[1]:u<.25?p[2]:u<.65?p[3]:p[4];
const PAL={copper:['#ffd2a8','#f2a066','#e07b39','#b05a26','#7a3a16'],iron:['#ffffff','#e3e9ee','#c3ccd4','#9aa4ad','#5f6973'],silver:['#ffffff','#f4f8fb','#dfe7ee','#b6c2cd','#7d8a97'],
  gold:['#fff4c2','#ffe07a','#f2c94c','#c9952f','#8a6420'],crystal:['#ffffff','#c9f6ff','#6fe3ff','#2fa8d8','#1b6b99'],wood:['#c48c58','#a87445','#8a5a34','#6b4325','#4a2c17']};
const LEA=['#8a5a34','#6b4325','#4e2f19'];
const blade=o=>(x,y)=>{const t=(x-y)/S2,d=(x+y-31)/S2,ad=Math.abs(d);
  if(t>=o.G&&t<=o.T){const w=Math.min(o.W,(o.T-t)*(o.tp||.85));if(ad<=w){if(o.ful&&t>o.G+1&&t<o.T-6&&ad<.5)return o.p[3];return band(o.p,d/Math.max(w,.8))}}
  const g0=o.G-(o.gt||2.3);
  if(t>=g0&&t<o.G&&ad<=o.gw){if(o.gem&&ad<1.1&&t>g0+.6)return o.gem;return ad>o.gw-.8?o.gp[4]:t>(g0+o.G)/2?o.gp[1]:o.gp[3]}
  const r0=g0-o.gl;
  if(t>=r0&&t<g0&&ad<=1.15){const s=Math.floor((t+40)*1.3)%2;return d<0?LEA[s?0:1]:LEA[s?1:2]}
  const pr=o.pr||1.9,pc=r0-pr+.3,pd=Math.hypot(t-pc,d);
  if(pd<=pr){if(o.pgem&&pd<.9)return o.pgem;return d-(t-pc)*.3<-.3?o.gp[1]:o.gp[3]}
  return null};
const rapierB=blade({p:PAL.silver,G:-4,T:19.5,W:1.25,tp:.5,gw:3.5,gp:PAL.gold,gl:5,pgem:'#6fe3ff'});
const ART={
  dagger:blade({p:PAL.copper,G:-2,T:15,W:2.8,tp:.7,gw:4.6,gp:PAL.copper,gl:4.5,pr:1.8}),
  sword:blade({p:PAL.iron,G:-4.2,T:18,W:2.2,ful:1,gw:6.2,gp:PAL.gold,gem:'#c0392b',gl:4.9,pgem:'#e2475a'}),
  rapier:(x,y)=>{const r=rapierB(x,y);if(r)return r;const t=(x-y)/S2,d=(x+y-31)/S2,q=Math.hypot(t+8.5,d-2.6);return Math.abs(q-3.3)<.65&&d>.4?PAL.gold[q<3.3?1:3]:null},
  staff:(x,y)=>{const t=(x-y)/S2,d=(x+y-31)/S2,ad=Math.abs(d),k=Math.abs(t-13.5)/7+ad/4;
    if(k<=1){const u=d/4,v=(t-13.5)/7;return v>.3&&u<-.1?PAL.crystal[0]:u<-.3?PAL.crystal[1]:u<.2?PAL.crystal[2]:u<.6?PAL.crystal[3]:PAL.crystal[4]}
    if(t>=6&&t<8.5&&ad<=3.4&&ad>=1.3)return ad>2.3?PAL.gold[3]:PAL.gold[1];
    if(t>=5&&t<6.6&&ad<=2.8)return PAL.gold[2];
    if(t>=-19&&t<5.5&&ad<=1.15)return t<-14?LEA[d<0?0:2]:band(PAL.wood,d/1.15);return null},
  hammer:(x,y)=>{const t=(x-y)/S2,d=(x+y-31)/S2,ad=Math.abs(d);
    if(t>=5&&t<=13&&ad<=7){if(ad>=4.2&&ad<5.2)return PAL.iron[3];return band(PAL.gold,d/7*.7-(t-9)/4*.45)}
    if(t>=-18&&t<5&&ad<=1.1)return t<-12?LEA[(Math.floor(t*1.3)&1)+(d<0?0:1)]:band(PAL.wood,d/1.1);return null},
  shield:(x,y)=>{if(y<3||y>29)return null;const hw=y<=16?11.5:11.5*Math.sqrt(Math.max(0,1-((y-16)/13.5)**2)),dx=x-15.5;if(Math.abs(dx)>hw)return null;
    if(hw-Math.abs(dx)<1.6||y<4.6)return band(PAL.iron,dx/hw*.8-(y<10?.4:0));
    if((Math.abs(dx)<1.6&&y>6&&y<26)||(Math.abs(y-13)<1.6&&Math.abs(dx)<8.5))return mix(PAL.gold[2],-dx/hw*.3);
    const f=dx/hw;return mix('#b8322f',f<-.4?.18:f>.5?-.3:0)},
  ring:(x,y)=>{const ex=(x-15.5)/9,ey=(y-20)/7,r=ex*ex+ey*ey,ix=(x-15.5)/5.6,iy=(y-20)/3.8,ri=ix*ix+iy*iy,gd=Math.hypot(x-15.5,y-8.5);
    if(gd<=4.6){if(gd<1.8&&x<16&&y<9)return'#ffd0d6';return gd<3.3?(x+y<24?'#ff7a8a':'#e2475a'):'#a8263a'}
    if((Math.abs(x-12.5)<1.1||Math.abs(x-18.5)<1.1)&&y>=10&&y<=13.5)return PAL.silver[3];
    if(r<=1&&ri>1)return ri<1.4?PAL.silver[4]:band(PAL.silver,(ex+ey)*.75);return null},
  arrows:(x,y)=>{for(const [ax,ay] of [[5,25],[14,15],[23,25]]){const dx=x-ax,dy=y-ay,a=(dx-dy)/S2,b=(dx+dy)/S2;
    if(a>=0&&a<=8&&Math.abs(b)<=(8-a)*.55)return b<-.3?PAL.iron[1]:b<.5?PAL.iron[2]:PAL.iron[3];
    if(a>=-3.5&&a<0&&Math.abs(b)<=1)return PAL.iron[4];if(a>=-7.5&&a<-3.5&&Math.abs(b)<=.8)return PAL.wood[1]}return null},
  circlet:(x,y)=>{const ex=(x-15.5)/13,ey=(y-21)/5.5,r=ex*ex+ey*ey,gd=Math.hypot(x-15.5,y-12);
    if(gd<=2.6)return gd<1&&x<16?PAL.crystal[0]:PAL.crystal[2];
    if(y>=6&&y<=16&&Math.abs(x-15.5)<=(y-6)*.6+.5)return x<15.5?PAL.gold[1]:PAL.gold[3];
    for(const gx of [6.5,24.5])if(Math.hypot(x-gx,y-24.2)<1.5)return'#e2475a';
    if(Math.abs(r-1)<.24)return ey<0?PAL.gold[3]:band(PAL.gold,ex*.8);return null}
};
const IT=Object.fromEntries(Object.entries(ART).map(([k,f])=>[k,paint(32,32,f)]));
const ITU=Object.fromEntries(Object.entries(IT).map(([k,c])=>[k,c.toDataURL()]));
const icon=(c,r,x,y)=>c.drawImage(IT[r],x,y,16,16);
/* stock lying on a tabletop: long pieces turned to lie along the table (pointing east), round ones laid flat,
   all squashed to match the table's top-down angle and kept small */
const ITB={};
function itBox(r){if(ITB[r])return ITB[r];const s=IT[r];if(!s||!s.width)return null;
  let im=s;if(s instanceof HTMLImageElement){if(!s.complete||!s.naturalWidth)return null;im=document.createElement('canvas');im.width=im.height=32;im.getContext('2d').drawImage(s,0,0,32,32)}
  const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data,W=im.width;let x0=W,y0=W,x1=-1,y1=-1;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;return ITB[r]={im,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,long:(y1-y0+1)>(x1-x0+1)*1.4}}
function tableIcon(c,r,cx,cy){const b=itBox(r);if(!b)return;
  const X=Math.round(cx*2)/2,Y=Math.round(cy*2)/2,k=b.im.width>=32?.5:1;
  c.save();c.translate(X,Y);
  if(b.long){const kk=Math.min(k,13/b.h),L=b.h*kk,T=b.w*kk;c.fillStyle='rgba(20,10,4,.35)';c.fillRect(-L/2+1,T/2-.5,L-1,1);
    c.rotate(Math.PI/2);c.drawImage(b.im,b.x,b.y,b.w,b.h,-T/2,-L/2,T,L)}
  else{const L=9,q=L/Math.max(b.w,b.h);c.fillStyle='rgba(20,10,4,.35)';c.fillRect(-b.w*q/2+.5,0,b.w*q-1,1);c.scale(1,.65);c.drawImage(b.im,b.x,b.y,b.w,b.h,-b.w*q/2,-b.h*q*.9,b.w*q,b.h*q)}
  c.restore()}
/* a blade standing in the weapon rack: three slots across the front, or in a row going back when it's turned */
function rackIcon(c,r,a,b,w,h,j,rot){const B=itBox(r);if(!B)return;const q=Math.min(.6,(h*.66)/B.h),L=B.h*q,T=B.w*q;
  if(rot){const bot=Math.round(b+h*[.58,.72,.86][j]),T2=Math.max(3,T*.7),x=Math.round(a+w/2-T2/2);
    c.fillStyle='rgba(20,10,4,.35)';c.fillRect(x,bot,T2,1);c.drawImage(B.im,B.x,B.y,B.w,B.h,x,bot-L,T2,L)}
  else{const bot=Math.round(b+h*.86),x=Math.round(a+w*[.32,.5,.68][j]-T/2);
    c.fillStyle='rgba(20,10,4,.35)';c.fillRect(x,bot,T,1);c.drawImage(B.im,B.x,B.y,B.w,B.h,x,bot-L,T,L)}}
/* mine tiles */
const ORP={copper:['#ffd2a8','#e58a45','#a8541f'],iron:['#ffffff','#cfd6dc','#7d8790'],silver:['#ffffff','#eef3f8','#a9b6c2'],gold:['#fff4c2','#ffd34d','#b8862b'],crystal:['#ffffff','#6fe3ff','#2a8fbf']};
function rockT(ore,s){const P=ORP[ore],cl=[0,1,2,3,4,5].map(i=>[7+hs(i,1,s)*18,8+hs(i,2,s)*16,2.2+hs(i,3,s)*1.8]);
  return paint(32,32,(x,y)=>{const dx=(x-15.5)/14.5,dy=(y-16.5)/14,k=Math.abs(dx)**3+Math.abs(dy)**3;if(k>1)return null;
    const n=(hs(x>>1,y>>1,s+3)-.5)*.16,top=y<10+Math.abs(dx)*4;let c=top?mix('#a8968a',n):dy>.5?mix('#5e5047',n):mix('#857466',n);
    if(top&&y<4+Math.abs(dx)*5)c=mix(c,.12);if(dx<-.8&&!top)c=mix(c,.08);if(dx>.8)c=mix(c,-.12);
    if(hs(x>>2,y>>2,s+9)>.86&&!P)c=mix(c,-.15);
    if(P)for(const [cx,cy,r] of cl){const d=Math.hypot(x-cx,y-cy);if(d<=r){c=d<r*.4&&x<=cx?P[0]:x+y<cx+cy+1?P[1]:P[2];break}}
    return c},'#120d0a')}
/* mining icons: Free Mining Pixel 32x32 Icons by CraftPix.net (craftpix.net/file-licenses) */
const PKR={stone:'assets/rocks/stone.png',iron:'assets/rocks/iron.png',gold:'assets/rocks/gold.png',crystal:'assets/rocks/crystal.png',silver:'assets/rocks/silver.png',copper:'assets/rocks/copper.png'};
const PKC={iron:'assets/ores_old/iron.png',gold:'assets/ores_old/gold.png',crystal:'assets/ores_old/crystal.png',silver:'assets/ores_old/silver.png',copper:'assets/ores_old/copper.png'};
const PICK_URL='assets/ui/pickaxe.png';
const ROCK_I=Object.fromEntries(Object.entries(PKR).map(([k,v])=>{const i=new Image();i.src=v;return[k,i]}));
const ROCK_T=Object.fromEntries(['stone',...Object.keys(ORP)].map(o=>[o,[1,2,3].map(s=>rockT(o,s*11+o.length))]));
const ORU=PKC;
/* PixelLab item + ore icons */
const NEWIT={dagger:'assets/items/dagger.png',arrows:'assets/items/arrows.png',sword:'assets/items/sword.png',shield:'assets/items/shield.png',ring:'assets/items/ring.png',rapier:'assets/items/rapier.png',circlet:'assets/items/circlet.png',hammer:'assets/items/hammer.png',staff:'assets/items/staff.png'};
Object.assign(NEWIT,{knife:'assets/items/knife.png',warhammer:'assets/items/warhammer.png',scirclet:'assets/items/scirclet.png'});
/* copper versions of the steel icons: greys become copper, outlines and wood stay */
const CUR={arrows_cu:'arrows',shortsword:'sword',shield_cu:'shield'};
for(const [k,s] of Object.entries(CUR))ITU[k]=NEWIT[s];
for(const k of [...Object.keys(NEWIT),...Object.keys(CUR)])if(!IT[k]){const c=document.createElement('canvas');c.width=c.height=32;IT[k]=c}
for(const [k,src] of Object.entries(CUR)){const im=new Image();im.onload=()=>{const c=IT[k],x=c.getContext('2d');x.clearRect(0,0,32,32);x.drawImage(im,0,0);
  const d=x.getImageData(0,0,32,32),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],g=p[i+1],b=p[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(r+g+b)/3;
    if(mx-mn<30&&l>38){const C=l>205?[255,210,168]:l>150?[252,147,90]:l>100?[219,114,61]:[180,93,51];p[i]=C[0];p[i+1]=C[1];p[i+2]=C[2]}}
  x.putImageData(d,0,0);ITU[k]=c.toDataURL()};im.src=NEWIT[src]}
for(const [k,u] of Object.entries(NEWIT)){ITU[k]=u;const im=new Image();im.onload=()=>{const c=IT[k].getContext('2d');c.clearRect(0,0,32,32);c.drawImage(im,0,0)};im.src=u}
const NEWORE={copper:'assets/ores/copper.png',iron:'assets/ores/iron.png',silver:'assets/ores/silver.png',gold:'assets/ores/gold.png',crystal:'assets/ores/crystal.png'};
Object.assign(PKC,NEWORE);

const FLOOR_T=[0,1,2].map(s=>paint(32,32,(x,y)=>{const n=hs(x>>1,y>>1,s+70);let c=mix('#4a3c33',(n-.5)*.18);if(hs(x>>2,y>>2,s+80)>.92&&x%4<2&&y%4<2)c=mix('#5a4a3e',(n-.5)*.2);return c},false));
const WALL_T=[0,1,2].map(s=>paint(32,32,(x,y)=>mix('#1b1512',(hs(x>>2,y>>2,s+90)-.5)*.3+(hs(x,y,s)-.5)*.06),false));
const LADDER_T=paint(32,32,(x,y)=>{if((x>=7&&x<10)||(x>=22&&x<25))return x===7||x===22?'#d09a64':'#9a6436';if(y%7<2&&x>=7&&x<25&&y>2&&y<30)return y%7===0?'#d09a64':'#7a4b2b';return Math.hypot((x-15.5)/14,(y-16)/14)<1?'#0b0806':null},false);
/* shop props (2x resolution) */
const segd=(px,py,[x1,y1,x2,y2])=>{const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-x1-t*dx,py-y1-t*dy)};
const LV=[[-62,24],[-38,32],[-14,36],[8,35],[30,31],[52,27],[74,20],[-84,17]].map(([a,l])=>{const r=a*Math.PI/180;return{dx:Math.sin(r),dy:-Math.cos(r),l}});
const BK=['#8c2f2f','#2f5c8c','#6b8c2f','#c9a227','#5b4aa8','#2f7a6b','#a8452f'];
const AS=[[24,11,14,8],[14,8,6,4],[6,4,2,1],[14,8,12,1],[8,5,8,0],[11,7,5,10]];
const A={
  floor:(()=>{const im=new Image();im.src='assets/shop/floor.png';return im})(),
  wall:paint(480,96,(x,y)=>{if(y<8)return y<6?'#2a1a10':'#3a2414';if(y>=86)return y===86?'#b07a48':y>=94?'#2e1d12':grain('#7a4f30',x,y,3);if(x%24===0)return'#33200f';return grain(mix('#4f3220',(hs(x/24|0,0,5)-.5)*.14),x,y,x/24|0,1)},false),
  win:paint(92,68,(x,y)=>{if(y>=60)return y===60?'#c48c58':grain('#8a5a34',x,y,41);
    if(x<6||x>=86||y<6||y>=56||(x>=44&&x<48)||(y>=29&&y<33))return x<2||y<2?'#3a2414':grain('#5a3a22',x,y,42);
    const t=(y-6)/50,c=[134+110*t|0,189+18*t|0,230-92*t|0];
    if(Math.hypot((x-22)/9,(y-15)/3)<1||Math.hypot((x-29)/7,(y-13)/3)<1||Math.hypot((x-67)/8,(y-21)/2.6)<1)return mix(c,.6);
    if(y>47)return mix('#5f7a4a',-(y-47)*.03);if((x+y)%23===0&&y<40)return mix(c,.25);return c},'#2a1a10'),
  cur:paint(18,78,(x,y)=>y>=50&&y<54?(x<9?'#f2c94c':'#c9952f'):mix('#6a2346',Math.sin(x*.95)*.2+(x<3?.1:0)),'#3a0f22'),
  fire:paint(84,102,(x,y)=>{if(y>=84)return y<94?(y===84?'#a99d92':grain('#8f847a',x,y,31)):grain('#5d534c',x,y,32);
    if(y>=40&&y<48&&x>=2&&x<82)return y===40?'#c48c58':y===47?'#4a2c17':grain('#8a5a34',x,y,33);if(x<8||x>=76)return null;
    const fx=x-41.5;if(y>=52&&Math.abs(fx)<=21&&(y>=60||Math.hypot(fx/21,(y-60)/8)<=1))return y>=80?'#2a1a10':'#120b08';
    const row=Math.floor(y/10),yy=y%10,off=(row%2)*9,xx=(x+off)%18;if(yy===0||xx===0)return'#3d3530';
    const b=mix('#6b6058',(hs((x+off)/18|0,row,35)-.5)*.25);return yy===1?mix(b,.12):yy===9?mix(b,-.15):mix(b,(hs(x,y,36)-.5)*.08)}),
  ant:paint(56,28,(x,y)=>{if(Math.hypot((x-27.5)/6,(y-15)/8)<=1)return x<26?'#8a5a34':'#6b4325';const mx=x<28?x:55-x;for(const s of AS)if(segd(mx,y,s)<1.7)return y<4?'#fff4e0':mix('#e8dcc4',-(y/28)*.25);return null}),
  sign:paint(68,28,(x,y)=>y===0||y===27?'#7a4b2b':y===1?'#e0a862':grain(y%9===0?'#8a5a34':'#c08a4a',x,y,51)),
  mat:paint(64,24,(x,y)=>{const e=Math.min(x,y,63-x,23-y);return e<2?'#5a2414':((x>>2)+(y>>2))%2?'#b35a3a':'#9a4a2e'},false),
  rug:paint(224,112,(x,y)=>{const e=Math.min(x,y,223-x,111-y);if(e<5)return e<1?'#8a6420':e===2?'#9b2f2f':'#d9a441';if(e<7)return'#6e1f1f';
    if(e<14)return((x+y)>>2)%2?'#c9952f':'#9b2f2f';if(e<16)return'#d9a441';const dm=Math.abs(x-111.5)/44+Math.abs(y-55.5)/22;
    if(dm<1){if(dm>.85)return'#d9a441';if(dm<.3)return dm<.12?'#f2c94c':'#2f5c8c';return dm>.5&&dm<.6?'#d9a441':'#7a2424'}return mix('#9b2f2f',(hs(x>>1,y>>1,61)-.5)*.12)},false),
  table:paint(80,48,(x,y)=>{if(y<28){if(y<2)return'#e0a86e';if(y%9===0)return'#7a4b2b';return grain(mix('#b07a48',(hs(0,y/9|0,3)-.5)*.12),x,y,5)}
    if(y<42)return y===28?'#5e3820':grain(y<31?'#8a5a34':'#7a4b2b',x,y,9);if((x>=4&&x<10)||(x>=70&&x<76))return x%6<2?'#6b4325':'#4e2f19';return null}),
  counter:paint(140,52,(x,y)=>{if(y<32){if(y<2)return'#e0a86e';if(y%10===0)return'#8a5a34';return grain('#b07a48',x,y,11)}if(y===32)return'#5e3820';
    const px=(x-6)%34;if(x>=6&&x<134&&px<30&&y>=36&&y<48){if(px===0||y===36)return'#5e3820';if(px===29||y===47)return'#9a6640';return grain('#6b4325',x,y,13)}return grain('#7a4b2b',x,y,12)}),
  anvil:paint(32,20,(x,y)=>((y>=1&&y<=6&&x>=8&&x<=29)||(x>=1&&x<8&&Math.abs(y-3.5)<=.5+(x-1)/7*2.2)||(y>=7&&y<=12&&x>=12&&x<=22)||(y>=13&&y<=19&&x>=7&&x<=26))?(y<=2&&x>=6?'#b9bec8':y<=6?(x<12?'#7a7e88':'#62666f'):y<=14&&y>=13?'#6a6e78':x<14?'#55585f':'#43454d'):null),
  plant:paint(40,64,(x,y)=>{if(y>=40){const hw=13-(y-40)/23*3,dx=x-19.5;if(Math.abs(dx)<=hw){if(y<44)return dx<-hw+3?'#e08a54':'#c96c3a';return dx<-hw+3?'#c46c3c':dx>hw-3?'#8a4422':'#a85a32'}}
    if(y>=37&&y<40&&Math.abs(x-19.5)<=11)return'#3a2414';
    for(let i=LV.length-1;i>=0;i--){const L=LV[i],px=x-19.5,py=y-39,a=px*L.dx+py*L.dy,b=-px*L.dy+py*L.dx;if(a<0||a>L.l)continue;const w=Math.sin(a/L.l*Math.PI)*L.l*.2;
      if(Math.abs(b)<=w)return Math.abs(b)<.6?'#8fcf6a':b<0?mix('#6fb34f',a/L.l*.15):mix('#4f8f3a',-a/L.l*.1)}return null}),
  books:paint(48,104,(x,y)=>{if(y<8)return y<2?'#7a5232':'#5a3a22';if(x<4||x>=44)return x<2||x>=46?'#4a2c17':'#5a3a22';if(y>=102)return'#4a2c17';
    for(const s of [38,70,102])if(y>=s-4&&y<s)return y===s-4?'#7a5232':'#4a2c17';
    const row=y<34?0:y<66?1:2,base=[34,66,98][row];let bx=5,i=0;
    while(bx<43){const w=4+Math.floor(hs(i,row,3)*4),h=17+Math.floor(hs(i,row,4)*9);if(x>=bx&&x<bx+w){if(y>=base-h){const col=BK[(i+row*3)%7],lx=x-bx;if(y===base-h+3||y===base-5)return'#e0c25a';return lx===0?mix(col,.2):lx===w-1?mix(col,-.35):col}return'#2a190e'}bx+=w;i++}
    return'#2a190e'}),
  rack:paint(80,80,(x,y)=>{if(y>=64)return y<72?(y===64?'#c48c58':grain('#8a5a34',x,y,21)):grain('#6b4325',x,y,22);
    if(((x>=4&&x<10)||(x>=70&&x<76))&&y>=26)return x%6<2?'#8a5a34':'#6b4325';if(y>=26&&y<32&&x>=2&&x<78)return y===26?'#a87445':'#6b4325';
    for(const sx of [22,40,58]){const dx=x-sx;if(y>=4&&y<52&&Math.abs(dx)<=2.5-(y<10?(10-y)*.35:0))return dx<-1?PAL.iron[0]:dx<0?PAL.iron[1]:dx<1?PAL.iron[2]:PAL.iron[3];
      if(y>=52&&y<56&&Math.abs(dx)<=7)return y===52?PAL.gold[1]:PAL.gold[3];if(y>=56&&y<64&&Math.abs(dx)<=1.5)return LEA[y%2]}return null})
};
