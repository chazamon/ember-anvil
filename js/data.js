const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a), ri=n=>Math.floor(Math.random()*n);
const wpick=l=>{let t=l.reduce((s,x)=>s+x[1],0),r=Math.random()*t;for(const [k,w] of l){if((r-=w)<0)return k}return l[0][0]};
let COLS=9, ROWS=11;   /* the current cave's size: set per trip */
const KEY='ember-anvil-v1', DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const TYPES=['knight','rogue','mage','hunter'];
const REGS={knight:'Bram',rogue:'Wren',mage:'Isolde',hunter:'Pip'};
const WIN={knight:'held the bridge against an ogre',rogue:'slipped past the vault guards',mage:'won a duel at the tower',hunter:'brought down the marsh wyrm'};
const BREAK={knight:"snapped on a troll's club",rogue:'bent in a lock',mage:'cracked mid-spell',hunter:'shattered on wyrm scales'};

const ORES={stone:{h:1,c:'#7a6a5c'},copper:{h:2,c:'#e58a45',n:'copper'},iron:{h:3,c:'#cfd6dc',n:'iron'},silver:{h:4,c:'#f2f6fa',n:'silver'},gold:{h:4,c:'#ffd34d',n:'gold'},crystal:{h:5,c:'#6fe3ff',n:'crystal'}};
const OK=['copper','iron','silver','gold','crystal'];
const orePool=f=>{const p=[['copper',5]];if(f>=3)p.push(['iron',f>=4?5:3]);if(f>=5)p.push(['silver',f>=6?4:1.5]);if(f>=7)p.push(['gold',2]);if(f>=8)p.push(['crystal',1.2]);return p};

/* recipes cost bars (2 ore smelt into 1 bar).
   lock: none = Ember knows it already; 'journal' = needs Uncle's journal; metals other than copper
   also need that ore seen at least once, and iron needs Bram's mining licence. */
const RECIPES=[
 {id:'dagger',n:'Copper dagger',need:{copper:1},v:22,tag:'rogue',pow:1},
 {id:'knife',n:'Copper knife',need:{copper:1},v:18,tag:'hunter'},
 {id:'arrows_cu',n:'Copper arrowheads',need:{copper:1},v:16,tag:'hunter'},
 {id:'shortsword',n:'Copper shortsword',need:{copper:2},v:40,tag:'knight',pow:1},
 {id:'shield_cu',n:'Copper-rimmed shield',need:{copper:2},v:44,tag:'knight',lock:'journal'},
 {id:'arrows',n:'Iron arrowheads',need:{iron:1},v:34,tag:'hunter',lock:'journal'},
 {id:'sword',n:'Iron sword',need:{iron:2,copper:1},v:58,tag:'knight',pow:2,lock:'journal'},
 {id:'shield',n:'Iron shield',need:{iron:2},v:64,tag:'knight',lock:'journal'},
 {id:'warhammer',n:'Iron warhammer',need:{iron:3},v:80,tag:'knight',pow:3,lock:'journal'},
 {id:'ring',n:'Silver ring',need:{silver:1},v:85,tag:'mage',lock:'journal'},
 {id:'scirclet',n:'Silver circlet',need:{silver:2},v:110,tag:'mage',lock:'journal'},
 {id:'rapier',n:'Silver rapier',need:{silver:2,iron:1},v:125,tag:'rogue',pow:3,lock:'journal'},
 {id:'circlet',n:'Gold circlet',need:{gold:1,silver:1},v:170,tag:'mage',lock:'journal'},
 {id:'hammer',n:'Gold warhammer',need:{gold:2,iron:1},v:190,tag:'knight',pow:4,lock:'journal'},
 {id:'staff',n:'Crystal staff',need:{crystal:1,silver:1},v:280,tag:'mage',pow:4,lock:'journal'}];
/* can Ember make it yet? */
const known=r=>(!r.lock||S.journal)&&Object.keys(r.need).every(k=>k==='copper'||(S.seen&&S.seen[k]))&&(!r.need.iron||S.licence);
const R=Object.fromEntries(RECIPES.map(r=>[r.id,r]));
const Q=[{n:'Common',m:1},{n:'Fine',m:1.5},{n:'Masterwork',m:2.2}];
const DECOR=[
 {id:'rug',n:'Woven rug',cost:30,d:'+5% on every sale'},
 {id:'antlers',n:'Antler mount',cost:60,d:'Draws more hunters'},
 {id:'curtain',n:'Velvet curtains',cost:60,d:'Draws more rogues'},
 {id:'sign',n:'Painted sign',cost:100,d:'+1 customer a day'},
 {id:'fire',n:'Hearth fire',cost:140,d:'+15% on every sale, +1 customer a day'},
 {id:'crates',n:'Crates & barrel',cost:40,d:'+5% on every sale · movable'},
 {id:'goods',n:'Supply shelf',cost:70,d:'+5% on every sale · movable'},
 {id:'armor',n:'Armour stand',cost:80,d:'Draws more warriors · movable'},
 {id:'banners',n:'Guild banners',cost:90,d:'+5% on every sale'},
 {id:'barrel',n:'Ale barrel',cost:90,d:'+1 customer a day · movable'},
 {id:'skull',n:'Dragon skull',cost:220,d:'+10% on every sale'}];
const MOB={slime:{hp:3,dmg:2},bat:{hp:4,dmg:3},golem:{hp:8,dmg:5}};

/* pixel sprites */
const SMITH=["..hhhh..",".hhhhhh.","..ffff..","..fefe..","..ffff..",".ssaass.","fsaaaasf","f.aaaa.f","..aaaa..","..l..l.."];
const SPAL={h:'#6b3b1f',f:'#e0ac7e',e:'#1d1512',s:'#c94f2c',a:'#5a4636',l:'#2f2a26'};
const CUST=["..cccc..",".cccccc.","..ffff..","..fefe..","..ffff..",".bbxxbb.","fbbbbbbf","f.bbbb.f","..bbbb..","..l..l.."];
const CPAL={knight:{c:'#9aa4ad',b:'#6f7a86',x:'#c9a227'},rogue:{c:'#2e3b2e',b:'#3d4b38',x:'#8a6d3b'},mage:{c:'#4a3a8c',b:'#5b4aa8',x:'#e0c25a'},hunter:{c:'#6b4f2a',b:'#4f6b3a',x:'#b33a2e'}};
const MSPR={slime:["...gg...","..gggg..",".gwggwg.",".gkggkg.","gggggggg",".gggggg."],bat:["b..bb..b","bb.bb.bb","bbbrrbbb",".bbbbbb.","..b..b.."],golem:[".rrrrrr.","rrrrrrrr","rryrryrr","rrrrrrrr",".rrrrrr.","rr.rr.rr","rr....rr","rr....rr"]};
const MPAL={slime:{g:'#5fbf5a',w:'#fff',k:'#123'},bat:{b:'#5b4a70',r:'#ff4a3a'},golem:{r:'#7b8088',y:'#ffcf4a'}};
const ITEMS={
 dagger:["........","........","......m.",".....mm.","..d.mm..","...dd...","...hd...","..h....."],
 sword:[".......m","......mm",".....mm.","....mm..",".d.mm...","..dd....","..hd....",".h......"],
 rapier:[".......m","......m.",".....m..","....m...",".g.m....","..gg....","..hg....",".h......"],
 shield:[".dddddd.","dmmmmmmd","dmmggmmd","dmggggmd","dmmggmmd",".dmmmmd.","..dmmd..","...dd..."],
 ring:["...gg...","..gGGg..","..mggm..",".m....m.",".m....m.",".m....m.","..mmmm..","........"],
 arrows:["m.......","mm..m...","m.d.mm..","..d.m.d.","..d...d.","..h...d.","..h...h.","..h...h."],
 circlet:["........","...g....","..mgm...",".m.m.m..","m.....m.","mmmmmmm.","........","........"],
 hammer:["mmmm....","mdmm....","mmmmh...","....h...",".....h..","......h.",".......h","........"],
 staff:["......g.",".....gGg","......g.",".....h..","....h...","...h....","..h.....",".h......"]};
const H='#8a5428',CU={m:'#e58a45',d:'#8a4a22'},FE={m:'#cfd6dc',d:'#6d7780'},AG={m:'#f2f6fa',d:'#9aa6b3'},AU={m:'#ffd34d',d:'#a8781c'};
const IPAL={dagger:{...CU,h:H},arrows:{...FE,h:H},sword:{m:FE.m,d:'#c9a227',h:H},shield:{...FE,g:'#b8322f'},ring:{m:AG.m,g:'#e2475a',G:'#ff9aa8'},rapier:{m:AG.m,g:'#e0b23c',h:H},circlet:{m:AU.m,g:'#6fe3ff'},hammer:{...AU,h:H},staff:{h:H,g:'#6fe3ff',G:'#d6fbff'}};
function spr(c,map,pal,x,y,px){for(let j=0;j<map.length;j++)for(let i=0;i<map[j].length;i++){const k=map[j][i];if(k==='.'||!pal[k])continue;c.fillStyle=pal[k];c.fillRect(x+i*px,y+j*px,px,px)}}
