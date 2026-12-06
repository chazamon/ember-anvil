/* state */
let S;
const fresh=()=>({day:1,gold:40,rep:0,inv:{copper:0,iron:0,silver:0,gold:0,crystal:0},items:[],shelves:Array(15).fill(null),dirt:{t0:3,t1:3,t2:3,t3:3,books:3,rack:3},decor:{plant:true,rack:true,books:true},fx:{t0:0,t1:0,t2:0,t3:0,books:0,rack:0,plant:0},pick:1,maxSta:30,mined:false,weapon:null,regs:{knight:{},rogue:{},mage:{},hunter:{}},news:[],last:null,phase:'morning',clock:16*60,name:'Ember',intro:false,paper:null,bars:{copper:0,iron:0,silver:0,gold:0,crystal:0},furnace:null,seen:{copper:true},journal:false,licence:false,mess:null,webs:true,lit:false,story:{}});
/* bump SAVE_V to give everyone one fresh start after a big change */
const SAVE_V=4;
try{const j=localStorage.getItem(KEY),o=j&&JSON.parse(j);S=o&&o.v>=SAVE_V?Object.assign(fresh(),o):fresh()}catch(e){S=fresh()}
S.v=SAVE_V;
/* slots 12-14 are the weapon rack */
while(S.shelves.length<15)S.shelves.push(null);
/* older saves skip the day-1 story */
if(S.day>1&&!S.story.migrated){S.story={migrated:1,bram1:1,bram2:1,bramCust:1};S.journal=true;S.licence=true;S.lit=true;S.webs=false;S.mess=[];for(const k in S.inv)if(S.inv[k]>0||(S.bars&&S.bars[k]>0))S.seen[k]=true}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const val=it=>Math.round(R[it.r].v*Q[it.q].m);
const iname=it=>`${Q[it.q].n} ${R[it.r].n.toLowerCase()}`;
const wornCount=()=>['t0','t1','t2','t3'].filter(k=>!(S.fx&&S.fx[k])).length;
const priceMult=()=>1-wornCount()*.03+(S.decor.rug?.05:0)+(S.fx&&S.fx.plant?.05:0)+(S.decor.fire?.15:0)+(S.decor.crates?.05:0)+(S.decor.goods?.05:0)+(S.decor.banners?.05:0)+(S.decor.skull?.1:0);
const custCount=()=>Math.max(2,3+Math.min(3,Math.floor(S.rep/3))+(S.decor.sign?1:0)+(S.decor.fire?1:0)+(S.decor.barrel?1:0)+(paperFx().extra||0)-(paperFx().less||0));
const needTxt=n=>Object.entries(n).map(([k,v])=>`${v} ${k} bar${v>1?'s':''}`).join(' + ');
const has=n=>Object.entries(n).every(([k,v])=>(S.bars||{})[k]>=v);
let tab='shop',sess=null,trip=null,G=[],fg=null,tt;
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),1900)}
function hud(){$('gold').textContent=S.gold;$('day').textContent=S.day;$('rep').textContent=S.rep;const ph=$('phase');if(ph)ph.textContent=phaseTxt();
  document.querySelectorAll('.goldv').forEach(e=>e.textContent=S.gold);const pi=$('phicon');if(pi)pi.src=`assets/ui/${S.phase==='evening'?'sunset':S.phase==='night'?'moon':'sun'}.png`}
function paintIcons(root){root.querySelectorAll('canvas[data-r]').forEach(cv=>{const c=cv.getContext('2d');c.clearRect(0,0,16,16);icon(c,cv.dataset.r,0,0,2)})}
const ic=r=>`<img class="ic" src="${ITU[r]}" alt="">`;

function show(t){
  if(trip&&t!=='mine'){toast('Climb out of the mine first');return}
  if(fg&&t!=='forge'){toast('Finish the forging first');return}
  if(t==='shop'&&SC==='street'&&S.phase==='evening'){SC='shop'}
  if((POPS.includes(t)||POPS.includes(tab))&&performance.now()-(typeof DOCKTAP!=='undefined'?DOCKTAP:0)>150)sfx('draw');
  tab=t;
  $('p-shop').hidden=t==='mine';$('p-mine').hidden=t!=='mine';
  for(const p of POPS)$('p-'+p).hidden=t!==p;
  $('dim').hidden=!POPS.includes(t);document.querySelector('.dock').hidden=t==='mine';
  document.querySelectorAll('.dock button').forEach(b=>b.setAttribute('aria-current',b.dataset.t===t));
  render();
}
/* pop-up windows that open over the shop */
const POPS=['decor','stock','forge','bag'];
function render(){hud();if(tab!=='mine')rShop();({forge:rForge,stock:rStock,decor:rStock,bag:rBag,mine:rMine})[tab]?.()}
function rBag(){rStock();const m=k=>`<div class="mat"><img src="${k[0]}" alt=""><b>${k[1]}</b>${k[2]}</div>`;
  $('bagmats').innerHTML=`<div class="mhead">Bars</div><div class="mats">${OK.map(o=>m([`assets/work/bar_${o}.png`,S.bars[o],o])).join('')}</div><div class="mhead">Ore</div><div class="mats">${OK.map(o=>m([`assets/work/ore_${o}.png`,S.inv[o],o])).join('')}</div>`}
