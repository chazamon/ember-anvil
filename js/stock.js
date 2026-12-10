/* 3 stock spaces per table; only repaired tables can hold stock */
/* slots 12-14 are the weapon rack: blades only, once the rack is cleaned up */
const isBlade=r=>(KIND_OF[r]??0)===0&&!/arrow|shield|hammer|ring|circlet|staff/.test(r);
const stOpen=k=>k<4?S.fx['t'+k]>0:!!(S.decor.rack&&S.fx.rack>0);
const freeSlot=r=>S.shelves.findIndex((x,i)=>x===null&&stOpen(Math.floor(i/3))&&(i<12||(r?isBlade(r):S.items.some(it=>isBlade(it.r)))));
/* each table has a kind of goods; a piece goes to its own table first and only spills over when that's full */
const TABLE_KIND=['Blades','Arrows','Shields & hammers','Rings & staffs','Blades'];
const KIND_OF={dagger:0,knife:0,shortsword:0,sword:0,rapier:0,arrows_cu:1,arrows:1,shield_cu:2,shield:2,warhammer:2,hammer:2,ring:3,scirclet:3,circlet:3,staff:3};
function freeSlotFor(r){const t=KIND_OF[r]??0;
  const open=k=>S.fx['t'+k]>0,slots=k=>[0,1,2].map(j=>k*3+j);
  if(open(t))for(const i of slots(t))if(S.shelves[i]===null)return i;
  /* blades go up on the weapon rack next */
  if(isBlade(r)&&stOpen(4))for(const i of slots(4))if(S.shelves[i]===null)return i;
  /* spill over: a table already holding the same kind, then an empty one (last tables first), then anywhere */
  for(const k of [0,1,2,3])if(k!==t&&open(k)&&slots(k).some(i=>S.shelves[i]&&(KIND_OF[S.shelves[i].r]??0)===t)){const i=slots(k).find(i=>S.shelves[i]===null);if(i!==undefined)return i}
  for(const k of [3,2,1,0])if(k!==t&&open(k)&&slots(k).every(i=>S.shelves[i]===null))return k*3;
  return S.shelves.findIndex((x,i)=>x===null&&i<12&&stOpen(Math.floor(i/3)))}
/* ---------- STOCK ---------- */
function rStock(){
  const SN=t=>t===4?'Weapon rack':`Table ${t+1}`;
  $('shelves').innerHTML=[0,1,2,3].concat(S.decor.rack?[4]:[]).map(t=>t===4&&!stOpen(4)?`<div class="slot"><span>Weapon rack (blades): worn. Fix it up in the shop to display swords on it.</span></div>`:t<4&&!S.fx['t'+t]?`<div class="slot"><span>Table ${t+1} (${TABLE_KIND[t]}): broken. Repair it in the shop to put stock out.</span></div>`:[0,1,2].map(j=>{const i=t*3+j,it=S.shelves[i];return it?`<div class="slot full"><small class="tk">${SN(t)} · ${TABLE_KIND[t]}</small>${ic(it.r)}<b>${iname(it)}</b><div class="pset"><button data-pd="${i}" aria-label="Lower price">−</button><b>${priceOf(it)}g</b><button data-pu="${i}" aria-label="Raise price">+</button></div><span>worth about ${val(it)}g</span><button data-take="${i}">Take back</button></div>`:`<div class="slot" data-empty="1"><span>${SN(t)} · ${TABLE_KIND[t]}${S.items.length?'<br><i>Tap to put something out</i>':''}</span></div>`}).join('')).join('');
  const free=freeSlot();
  if(S.items.length&&free>-1&&!S.shelves.some(Boolean))$('shelves').insertAdjacentHTML('afterbegin','<p class="ftip" style="grid-column:1/-1"><b>Nothing out yet.</b> Customers can only buy what\'s on the tables. Go to <i>Your goods</i> and tap <i>Put out</i>.</p>');
  $('items').innerHTML=(S.items.length&&free>-1?'<p class="ftip"><b>Tap <i>Put out</i></b> to place a piece on a table. Customers can only buy what\'s on the tables.</p>':'')+(S.items.length?S.items.map((it,i)=>`<div class="it">${ic(it.r)}<div class="t"><b>${iname(it)}</b><span>${val(it)}g · ${R[it.r].tag==="knight"?"warrior":R[it.r].tag}s like it</span></div><div style="display:grid;gap:6px">${free>-1?`<button data-sh="${i}">Put out</button>`:''}${R[it.r].pow?`<button data-wd="${i}">Wield</button>`:''}</div></div>`).join(''):'<p class="sub">Nothing in the back room. Forge something.</p>');
  const w=S.weapon;
  $('weapon').innerHTML=`<div class="it">${w?ic(w.r):''}<div class="t"><b>${w?iname(w):'Bare fists'}</b><span>Hits for ${dmg()} in the mines${w?'':'. Wield a blade to hit harder'}</span></div>${w?'<button id="unw">Unwield</button>':''}</div>`;
  const pk=S.pick<3?(S.pick===1?{g:60,o:'iron',n:5}:{g:220,o:'silver',n:4}):null,stG=50*((S.maxSta-30)/10+1);
  $('ups').innerHTML=`<div class="it"><img class="ic" src="${PICK_URL}" alt=""><div class="t"><b>Pickaxe level ${S.pick}${pk?` → ${S.pick+1}`:''}</b><span>${pk?`${pk.g}g + ${pk.n} ${pk.o} · breaks rock faster`:'Maxed out'}</span></div>${pk?`<button id="upk" ${S.gold>=pk.g&&S.inv[pk.o]>=pk.n?'':'disabled'}>Buy</button>`:''}</div>
  <div class="it"><div class="t"><b>Stamina ${S.maxSta}${S.maxSta<70?` → ${S.maxSta+10}`:''}</b><span>${S.maxSta<70?`${stG}g · longer mine trips`:'Maxed out'}</span></div>${S.maxSta<70?`<button id="ust" ${S.gold>=stG?'':'disabled'}>Buy</button>`:''}</div>`;
  paintIcons($('p-stock'));
  /* price steps of 5% of what it's worth, between half and double */
  const step=(i,d)=>{const it=S.shelves[i],v=val(it),st=Math.max(1,Math.round(v*.05));it.price=Math.min(v*2,Math.max(Math.round(v*.5),priceOf(it)+d*st));save();rStock()};
  $('p-stock').querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>step(+b.dataset.pd,-1));
  $('p-stock').querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>step(+b.dataset.pu,1));
  $('p-stock').querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{const i=+b.dataset.take;S.items.push(S.shelves[i]);S.shelves[i]=null;save();rStock()});
  $('p-stock').querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const it=S.items[+b.dataset.sh],f=freeSlotFor(it.r);if(f<0)return toast('No space: repair a table first');S.shelves[f]=S.items.splice(+b.dataset.sh,1)[0];save();toast(Math.floor(f/3)===4?'Up on the weapon rack':Math.floor(f/3)===(KIND_OF[it.r]??0)?`On the ${TABLE_KIND[Math.floor(f/3)].toLowerCase()} table`:'Its own table is full, so it went on another one');rStock()});
  $('p-stock').querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{const it=S.items.splice(+b.dataset.wd,1)[0];if(S.weapon)S.items.push(S.weapon);S.weapon=it;save();toast(`Wielding ${iname(it).toLowerCase()}`);rStock()});
  $('p-stock').querySelectorAll('[data-empty]').forEach(d=>d.onclick=()=>{if(S.items.length){const t=document.querySelector('#p-stock [data-wt="goods"]');if(t)t.click()}});
  if(w)$('unw').onclick=()=>{S.items.push(S.weapon);S.weapon=null;save();rStock()};
  if(pk&&$('upk'))$('upk').onclick=()=>{S.gold-=pk.g;S.inv[pk.o]-=pk.n;S.pick++;save();toast('Pickaxe upgraded');render()};
  if($('ust'))$('ust').onclick=()=>{S.gold-=stG;S.maxSta+=10;save();toast('Stamina up');render()};
}
let wipe=0;
$('reset').onclick=()=>{if(!wipe){wipe=1;$('reset').textContent='Tap again to wipe your save';setTimeout(()=>{wipe=0;$('reset').textContent='Start over'},3000);return}
  S=fresh();save();location.reload()};

/* opening Stock with goods waiting and space on the tables goes straight to Your goods */
const showBase=show;show=function(t){showBase(t);if(t==='stock'&&S.items.length&&freeSlot()>-1){const b=document.querySelector('#p-stock [data-wt="goods"]');if(b)b.click()}};
