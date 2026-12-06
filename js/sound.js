/* ---------- MUSIC + SOUND EFFECTS ----------
   Music: Valley Loop, looping quietly. Effects: short CC0 clips reused from Enscra (draw, play, phase,
   devotion, discard, hover), plus a few made in code for the blacksmith jobs (anvil, pickaxe, door). */
let MUSIC=true;try{MUSIC=localStorage.getItem('ea-music')!=='0'}catch(e){}
const BGM=new Audio('assets/music/valley_loop.mp3');BGM.loop=true;BGM.preload='auto';BGM.volume=0;
let bgmStarted=false,bgmFade=null;
function musicFade(to,ms=1800){clearInterval(bgmFade);const from=BGM.volume,steps=Math.max(1,ms/60);let i=0;
  bgmFade=setInterval(()=>{i++;BGM.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps));if(i>=steps){clearInterval(bgmFade);if(to===0)BGM.pause()}},60)}
function musicOn(){if(!MUSIC)return;BGM.play().then(()=>{bgmStarted=true;musicFade(.2)}).catch(()=>{})}
function musicBtn(){const b=$('mus');if(b)b.textContent=MUSIC?'Music on':'Music off'}
/* phones only allow sound after the first tap */
addEventListener('pointerdown',()=>{if(!bgmStarted)musicOn();loadSfx()},{once:false,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){BGM.pause()}else if(MUSIC&&bgmStarted){BGM.play().catch(()=>{})}});

const SFX_FILES={draw:'draw.mp3',play:'play.mp3',phase:'phase.wav',devotion:'devotion.mp3',discard:'discard.wav',hover:'hover.mp3',tap:'tap.mp3',chime:'chime.mp3',pick:'pick.mp3',crack:'crack.mp3'};
const SFXB={};let sfxLoading=false;
function loadSfx(){if(sfxLoading)return;const a=audio();if(!a)return;sfxLoading=true;
  for(const [k,f] of Object.entries(SFX_FILES))fetch('assets/sfx/'+f).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buf=>{SFXB[k]=buf}).catch(()=>{})}
const SFXVOL={draw:.55,play:.45,phase:.5,devotion:.6,discard:.5,hover:.35,tap:.4,chime:.5,pick:.55,crack:.5};
let lastSfx={},DOCKTAP=0;
function sfx(k){const a=audio();if(!a||!SFXB[k])return;const now=performance.now();if(now-(lastSfx[k]||0)<60)return;lastSfx[k]=now;
  try{const s=a.createBufferSource(),g=a.createGain();s.buffer=SFXB[k];g.gain.value=SFXVOL[k]||.5;s.connect(g).connect(a.destination);s.start()}catch(e){}}
/* made in code: short and retro, to match the pixel art */
function tone(f,type,dur,vol,slide){const a=audio();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,vol,hp){const a=audio();if(!a)return;const t=a.currentTime,n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp||1200;g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start(t)}
const sClang=()=>{tone(1240,'square',.28,.07);tone(1870,'triangle',.4,.06);noise(.05,.18,3000)};
const sPick=()=>{noise(.07,.22,900);tone(320,'square',.05,.05,180)};
const sCreak=()=>{tone(150,'sawtooth',.32,.035,95);tone(230,'triangle',.25,.025,170)};
const sCoins=()=>{tone(1560,'square',.08,.045);setTimeout(()=>tone(2080,'square',.12,.04),70)};

/* button taps: tabs tick, close flaps, everything else gives the confirm sound */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.closest('.dock')){DOCKTAP=performance.now();return sfx('tap')}if(b.closest('.wtabs'))return sfx('hover');if(b.matches('[data-close]'))return sfx('draw');sfx('play')},true);

/* ---- small made-in-code sounds for the text boxes ---- */
function note(f,t0,dur,type,vol){const a=audio();if(!a)return;const t=a.currentTime+t0,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
/* "you got something good": two bright notes and a shimmer */
function sDing(){if(SFXB.chime)sfx('chime');else{note(1319,0,.35,'triangle',.16);note(1976,.09,.5,'triangle',.13);note(2637,.09,.4,'sine',.05)}}
/* a soft tick for tapping to the next line */
function sTick(){note(1700,0,.03,'square',.025)}
/* knuckles on a wooden door */
function sKnock(n){for(let i=0;i<(n||3);i++){note(150,i*.16,.09,'triangle',.3);note(90,i*.16,.12,'sine',.25)}}
/* a very short buzz on phones that support it */
function haptic(ms){try{if(SOUND&&navigator.vibrate)navigator.vibrate(ms||8)}catch(e){}}
