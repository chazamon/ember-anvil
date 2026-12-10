/* ---------- loop + boot ---------- */
/* FDT: frame-time factor so movement is the same real speed on 60/120/165Hz screens (1 = one 120Hz frame) */
let FDT=1,FLAST=0;
function loop(t){FDT=FLAST?Math.min(4,Math.max(0,(t-FLAST)/(1000/120))):1;FLAST=t;try{loopBody(t)}catch(e){if(!loop.warned){loop.warned=1;console.error(e)}}requestAnimationFrame(loop)}
function loopBody(t){const lk=!!DLG||!S.intro||busy;if(document.body.classList.contains('talking')!==lk)document.body.classList.toggle('talking',lk);if(tab==='shop'||POPS.includes(tab)){drawShop(t);present(t)}if(tab==='mine'&&trip)drawMine(t);if(fg)forgeTick(t);}
document.querySelectorAll('.dock button').forEach(b=>b.onclick=()=>{audio&&audio();show(tab===b.dataset.t?'shop':b.dataset.t)});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>show('shop'));
$('dim').onclick=()=>show('shop');
/* tabs inside a window switch its pages */
document.querySelectorAll('.win').forEach(w=>w.querySelectorAll('[data-wt]').forEach(b=>b.onclick=()=>{w.querySelectorAll('[data-wt]').forEach(x=>x.classList.toggle('on',x===b));w.querySelectorAll('.wpage').forEach(p=>p.hidden=p.dataset.page!==b.dataset.wt)}));
$('snd').onclick=()=>{SOUND=!SOUND;try{localStorage.setItem('ea-sound',SOUND?'1':'0')}catch(e){}sndBtn();if(SOUND){audio();blip('hunter')}};sndBtn();
$('mus').onclick=()=>{MUSIC=!MUSIC;try{localStorage.setItem('ea-music',MUSIC?'1':'0')}catch(e){}musicBtn();if(MUSIC){bgmStarted=false;musicOn()}else musicFade(0,500)};musicBtn();
/* the overnight note: tap to read, tap again to put it away */
$('note').onclick=()=>{audio();sfx('draw');const el=$('sheet');
  el.innerHTML=`<div class="paper"><div class="pin"></div><div class="ptitle">While you slept</div><ul>${S.news.map(x=>`<li>${x}</li>`).join('')}</ul><div class="ptap">tap to put it away</div></div>`;
  el.hidden=false;el.onclick=()=>{el.hidden=true;el.onclick=null;S.news=[];save();render()}};
if(!S.phase)S.phase='morning';if(!S.name)S.name='Ember';
render();requestAnimationFrame(loop);
if(!S.intro)startIntro();

/* the options cog, shown while someone is talking (the dock is covered by the text box then) */
$('cog').onclick=e=>{e.stopPropagation();audio();show('bag');const t=document.querySelector('#p-bag [data-wt="opts"]');if(t)t.click()};
