/* 3 stock spaces per table; only repaired tables can hold stock */
const freeSlot=()=>S.shelves.findIndex((x,i)=>x===null&&S.fx['t'+Math.floor(i/3)]>0);
/* ---------- STOCK ---------- */
function rStock(){
  $('shelves').innerHTML=[0,1,2,3].map(t=>!S.fx['t'+t]?`<div class="slot"><span>Table ${t+1}: broken. Repair it in the shop to put stock out.</span></div>`:[0,1,2].map(j=>{const i=t*3+j,it=S.shelves[i];return it?`<div class="slot full">${ic(it.r)}<b>${iname(it)}</b><span>${val(it)}g</span><button data-take="${i}">Take back</button></div>`:`<div class="slot" data-empty="1"><span>Table ${t+1}: empty space${S.items.length?'<br><i>Tap to put something here</i>':''}</span></div>`}).join('')).join('');
  const free=freeSlot();
  if(S.items.length&&free>-1&&!S.shelves.some(Boolean))$('shelves').insertAdjacentHTML('afterbegin','<p class="ftip" style="grid-column:1/-1"><b>Nothing out yet.</b> Customers can only buy what\'s on the tables. Go to <i>Your goods</i> and tap <i>Put out</i>.</p>');
  $('items').innerHTML=(S.items.length&&free>-1?'<p class="ftip"><b>Tap <i>Put out</i></b> to place a piece on a table. Customers can only buy what\'s on the tables.</p>':'')+(S.items.length?S.items.map((it,i)=>`<div class="it">${ic(it.r)}<div class="t"><b>${iname(it)}</b><span>${val(it)}g · ${R[it.r].tag==="knight"?"warrior":R[it.r].tag}s like it</span></div><div style="display:grid;gap:6px">${free>-1?`<button data-sh="${i}">Put out</button>`:''}${R[it.r].pow?`<button data-wd="${i}">Wield</button>`:''}</div></div>`).join(''):'<p class="sub">Nothing in the back room. Forge something.</p>');
  const w=S.weapon;
  $('weapon').innerHTML=`<div class="it">${w?ic(w.r):''}<div class="t"><b>${w?iname(w):'Bare fists'}</b><span>Hits for ${dmg()} in the mines${w?'':'. Wield a blade to hit harder'}</span></div>${w?'<button id="unw">Unwield</button>':''}</div>`;
  const pk=S.pick<3?(S.pick===1?{g:60,o:'iron',n:5}:{g:220,o:'silver',n:4}):null,stG=50*((S.maxSta-30)/10+1);
  $('ups').innerHTML=`<div class="it"><img class="ic" src="${PICK_URL}" alt=""><div class="t"><b>Pickaxe level ${S.pick}${pk?` → ${S.pick+1}`:''}</b><span>${pk?`${pk.g}g + ${pk.n} ${pk.o} · breaks rock faster`:'Maxed out'}</span></div>${pk?`<button id="upk" ${S.gold>=pk.g&&S.inv[pk.o]>=pk.n?'':'disabled'}>Buy</button>`:''}</div>
  <div class="it"><div class="t"><b>Stamina ${S.maxSta}${S.maxSta<70?` → ${S.maxSta+10}`:''}</b><span>${S.maxSta<70?`${stG}g · longer mine trips`:'Maxed out'}</span></div>${S.maxSta<70?`<button id="ust" ${S.gold>=stG?'':'disabled'}>Buy</button>`:''}</div>`;
  paintIcons($('p-stock'));
  $('p-stock').querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{const i=+b.dataset.take;S.items.push(S.shelves[i]);S.shelves[i]=null;save();rStock()});
  $('p-stock').querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const f=freeSlot();if(f<0)return toast('No space: repair a table first');S.shelves[f]=S.items.splice(+b.dataset.sh,1)[0];save();toast('On the table');rStock()});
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
