/* ---------- talking: lip-synced portraits + voice blips ---------- */
const MOUTH_SRC={};const MOUTH={};
for(const [k,src] of Object.entries(MOUTH_SRC)){const im=new Image();im.onload=()=>{try{MOUTH[k]=[...Array(7)].map((_,i)=>{const c=document.createElement('canvas');c.width=128;c.height=128;c.getContext('2d').drawImage(im,i*128,0,128,128,0,0,128,128);return c.toDataURL()})}catch(e){}};im.src=src}
const vis=ch=>{ch=ch.toLowerCase();if('mbp'.includes(ch))return 1;if('ouw'.includes(ch))return 5;if(ch==='a')return 4;if(ch==='e')return 3;if('iyfvsz'.includes(ch))return 6;if(/[a-z0-9]/.test(ch))return 2;return 1};
let AC=null,SOUND=true;try{SOUND=localStorage.getItem('ea-sound')!=='0'}catch(e){}
function audio(){if(!SOUND)return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
const VOICE={knight:{f:105,w:'square',v:.05},rogue:{f:300,w:'triangle',v:.09},mage:{f:560,w:'sine',v:.1},hunter:{f:430,w:'square',v:.045},none:{f:250,w:'triangle',v:.08}};
function blip(type){const a=audio();if(!a)return;const v=VOICE[type]||VOICE.none,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=v.w;o.frequency.value=v.f*(.9+Math.random()*.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v.v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.07)}
let talkT=null;
function talk(type,text,done){clearInterval(talkT);const el=$('pline'),img=$('pimg'),M=MOUTH[type];if(!el)return;let i=0;el.textContent='';
  talkT=setInterval(()=>{if(!el.isConnected){clearInterval(talkT);return}
    if(i>=text.length){clearInterval(talkT);if(M&&img)img.src=M[1];done&&done();return}
    const ch=text[i++];el.textContent=text.slice(0,i);if(M&&img)img.src=M[vis(ch)];if(/[a-z0-9]/i.test(ch)&&i%2)blip(type)},45)}
function sndBtn(){const b=$('snd');if(b)b.textContent=SOUND?'Sound on':'Sound off'}
