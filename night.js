// The page around the games. All rules, moves and pictures come from night.wasm (Blood); this file draws the shapes it lists,
// hands over keys and clicks, and makes the sounds.
'use strict';
const $=id=>document.getElementById(id), W=720, H=440, body=document.body;
const LIST=['ages','siege','square','jelly'];
const GAMES={
  ages:{name:'Cave to Chrome',what:'From clubs to mechs in one war. Kill, learn, evolve.',fn:'night_ages',keys:'<b>1</b><b>2</b><b>3</b> train &nbsp; <b>4</b> gun &nbsp; <b>Q</b> strike from above &nbsp; <b>E</b> evolve &nbsp; <b>←</b><b>→</b> look around',pads:[[['◀',1],['▶',2]]]},
  siege:{name:'Stick Siege',what:'Dig gold. Train stickmen. Break the red statue.',fn:'night_war',keys:'<b>1</b><b>2</b><b>3</b><b>4</b> train &nbsp; <b>Q</b> retreat <b>S</b> defend <b>E</b> attack &nbsp; <b>←</b><b>→</b> look around',pads:[[['◀',1],['▶',2]]]},
  square:{name:"Square's Bad Day",what:'Ten levels of dots that never stop. It counts your deaths.',fn:'night_square',keys:'<b>←</b><b>↑</b><b>↓</b><b>→</b> or <b>W</b><b>A</b><b>S</b><b>D</b>',pads:[[null,['▲',4],null,['◀',1],['▼',8],['▶',2]]]},
  jelly:{name:'Jelly Volley',what:'Two jellies, one net, one keyboard. Grab a friend.',fn:'night_jelly',keys:'red <b>A</b><b>W</b><b>D</b> &nbsp; green <b>←</b><b>↑</b><b>→</b> &nbsp; alone: either',pads:[[['◀',16],['▲',64],['▶',32]],[['◀',1],['▲',4],['▶',2]]]},
};
const CODES={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyA:16,KeyD:32,KeyW:64,KeyS:128,Space:256,Enter:256,Digit1:512,Digit2:1024,Digit3:2048,Digit4:4096,Numpad1:512,Numpad2:1024,Numpad3:2048,Numpad4:4096,KeyQ:8192,KeyE:16384};
const store={get(k,d){try{return JSON.parse(localStorage['night.'+k])??d}catch{return d}},set(k,v){try{localStorage['night.'+k]=JSON.stringify(v)}catch{}}};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---- Drawing ----
const css=c=>'#'+c.toString(16).padStart(6,'0');
const FONT='Verdana,Geneva,"DejaVu Sans",sans-serif', BIG='Anton,Impact,Haettenschweiler,sans-serif';
const letters=new TextDecoder();
function paint(g,v,n,text,quiet){
  let i=0; g.lineCap='round';
  const disc=(x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(r,0),0,7);g.fill()};
  while(i<n)switch(v[i]){
    case 1:g.fillStyle=g.strokeStyle=css(v[i+1]);g.globalAlpha=Math.min(Math.max(v[i+2],0),1);i+=3;break;
    case 2:g.lineWidth=v[i+5];g.beginPath();g.moveTo(v[i+1],v[i+2]);g.lineTo(v[i+3],v[i+4]);g.stroke();i+=6;break;
    case 3:disc(v[i+1],v[i+2],v[i+3]);i+=4;break;
    case 4:g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=5;break;
    case 5:g.lineWidth=v[i+4];g.beginPath();g.arc(v[i+1],v[i+2],v[i+3],0,7);g.stroke();i+=5;break;
    case 6:g.beginPath();g.moveTo(v[i+1],v[i+2]);g.lineTo(v[i+3],v[i+4]);g.lineTo(v[i+5],v[i+6]);g.fill();i+=7;break;
    case 7:{const s=v[i+3];g.font=s>=40?`${s}px ${BIG}`:`bold ${s}px ${FONT}`;g.textAlign=['left','center','right'][v[i+4]];g.fillText(letters.decode(text.subarray(v[i+5],v[i+5]+v[i+6])),v[i+1],v[i+2],700);i+=7;break}
    case 8:if(!quiet)sound(v[i+1]);i+=2;break;
    case 9:{const f=g.createLinearGradient(0,v[i+2],0,v[i+2]+v[i+4]);f.addColorStop(0,css(v[i+5]));f.addColorStop(1,css(v[i+6]));g.globalAlpha=1;g.fillStyle=f;g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=7;break}
    case 10:g.beginPath();g.arc(v[i+1],v[i+2],v[i+3],Math.PI,0);g.fill();i+=4;break;
    case 11:g.save();g.translate(v[i+1],v[i+2]);g.rotate(v[i+3]);g.translate(-v[i+1],-v[i+2]);i+=4;break;
    case 12:g.restore();i+=1;break;
    case 13:g.beginPath();g.roundRect(v[i+1],v[i+2],v[i+3],v[i+4],v[i+5]);g.fill();i+=6;break;
    case 14:{const m=v[i+1];g.beginPath();for(let k=0;k<m;k++)g.lineTo(v[i+2+k*2],v[i+3+k*2]);g.fill();i+=2+m*2;break}
    default:throw Error('unknown shape '+v[i]);
  }
}

// ---- Sound ----
let ear=null,quiet=store.get('quiet',false);const heard={};
function tone(f,to,len,kind='square',loud=.05,wait=0){
  const t=ear.currentTime+wait,o=ear.createOscillator(),a=ear.createGain();
  o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(to,20),t+len);
  a.gain.setValueAtTime(loud,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a).connect(ear.destination);o.start(t);o.stop(t+len);
}
let hiss=null;
function noise(len,freq,loud=.08,wait=0){
  if(!hiss){hiss=ear.createBuffer(1,ear.sampleRate,ear.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=ear.currentTime+wait,s=ear.createBufferSource(),f=ear.createBiquadFilter(),a=ear.createGain();
  s.buffer=hiss;f.type='bandpass';f.frequency.value=freq;a.gain.setValueAtTime(loud,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(a).connect(ear.destination);s.start(t,Math.random()*.4,len);
}
const SOUNDS={
  1:()=>tone(700,500,.05),2:()=>noise(.12,2600,.05),3:()=>{tone(990,990,.06);tone(1320,1320,.14,'square',.05,.06)},4:()=>noise(.08,4200,.07),
  5:()=>tone(300,60,.25,'sawtooth',.05),6:()=>{noise(.18,320,.2);tone(120,40,.18,'triangle',.14)},7:()=>tone(440,660,.09),8:()=>tone(240,520,.13,'sine',.16),
  9:()=>noise(.05,1900,.04),10:()=>tone(160,120,.14),11:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.18,'square',.05,i*.11)),12:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.26,'square',.05,i*.18)),
  13:()=>{tone(196,196,.16,'sawtooth',.07);tone(294,294,.4,'sawtooth',.07,.15)},14:()=>{tone(880,440,.2);noise(.2,900,.05)},15:()=>{noise(.7,500+Math.random()*500,.16);noise(.5,2600,.03,.12)},16:()=>tone(80,900,.5,'sawtooth',.05),
  17:()=>noise(.09,1300,.1),18:()=>tone(1500,300,.1,'square',.035),
};
function wakeEar(){if(!ear)try{ear=new(window.AudioContext||webkitAudioContext)()}catch{}if(ear?.state==='suspended')ear.resume()}
function sound(id){if(quiet||!ear||ear.state!=='running')return;const t=performance.now();if(t-(heard[id]||-99)<45)return;heard[id]=t;SOUNDS[id]?.()}

// ---- Music ----
// The march of CAVE TO CHROME, our own tune. 69 is the A of 440 Hz; every age adds an instrument.
const ROOTS=[38,34,41,36,43,38,34,33],MINOR=[1,0,0,0,1,1,0,0];
const TUNE=['74 . 77 76 74 . 69 .','70 . 74 72 70 . 65 .','69 . 72 74 77 . 76 74','76 . 72 . 67 72 76 79','82 . 79 77 74 . 79 .','77 . 76 74 69 . 74 .','74 77 82 81 77 . 74 .','76 . 73 . 69 73 76 81'].map(x=>x.split(' '));
const score={at:0,when:0,on:false},hz=n=>440*2**((n-69)/12);
function music(age){
  if(age<0||quiet||!ear||ear.state!=='running'){score.on=false;return}
  const t=ear.currentTime;if(!score.on){score.on=true;score.at=0;score.when=t+.08}
  if(score.when<t-.2)score.when=t+.03;
  while(score.when<t+.14){sixteenth(score.at++,Math.max(score.when-t,0),age);score.when+=.1}
}
function sixteenth(n,w,age){
  const s=n%16,bar=(n>>4)%8,round=(n>>7)%4,root=ROOTS[bar],third=MINOR[bar]?3:4;
  // Skins first, a real drum kit from gunpowder on.
  if(s%8===0||s===6||(s===14&&bar%2))tone(age<2?115:150,42,.17,'sine',.24,w);
  if(s%8===4)age<2?tone(210,120,.13,'triangle',.13,w):noise(.13,1900,.12,w);
  if(age>0&&s%2===0)noise(.03,8000,s%4===2?.04:.02,w);
  if(bar===7&&s>11)age<2?tone(190-(s-12)*22,90,.12,'triangle',.14,w):noise(.09,1500,.1,w);
  if([0,3,4,6,8,11,12,14].includes(s))tone(hz(root),hz(root),.13,age<1?'triangle':age<4?'square':'sawtooth',age<1?.13:.042,w);
  if(age>1){const c=[0,third,7,12,7,third,12,7][s%8]+root+24;tone(hz(c),hz(c),.08,age>3?'sawtooth':'square',.013,w)}
  const v=s%2?'.':TUNE[bar][s>>1];if(v==='.'||round===3)return;
  const f=hz(+v),long=TUNE[bar][(s>>1)+1]==='.'?.34:.17;tone(f,f,long,age<1?'triangle':'square',age<1?.12:.034,w);
  if(age>2)tone(f*1.006,f*1.006,long,'sawtooth',.02,w);if(age>0&&round===2)tone(f/2,f/2,long,'triangle',.07,w);
}

// ---- The games ----
let e,pen,inp,party=0;const room=n=>{const p=e.blood_alloc(n,16)>>>0;if(!p)throw Error('no memory');new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
const u32=(p,n)=>new Uint32Array(e.memory.buffer,p,n),f32=(p,n)=>new Float32Array(e.memory.buffer,p,n),luck=()=>Math.random()*2**31|0;
function fresh(id,p,demo){
  if(id==='ages')e.night_ages_new(p,luck(),1);
  if(id==='siege')e.night_war_new(p,luck(),demo?0:store.get('battle',0));
  if(id==='square')e.night_square_new(p,luck(),demo?2:store.get('level',0),demo?0:store.get('deaths',0));
  if(id==='jelly')e.night_jelly_new(p,luck());
}
function turn(g,id,p,o,wide){
  const u=u32(inp,8),f=f32(inp,8);u[0]=o.keys||0;u[1]=o.hit||0;f[2]=o.mx??-1;f[3]=o.my??-1;u[4]=o.click?1:0;f[5]=o.dt;u[6]=party;u[7]=o.demo?1:0;
  e[GAMES[id].fn](p,pen,inp);
  const n=u32(pen,2),k=wide/W;g.setTransform(k,0,0,k,0,0);
  paint(g,f32(pen+8,n[0]),n[0],new Uint8Array(e.memory.buffer,pen+8+240000,n[1]),o.demo);
}
let now=null,last=0,shown=0,keys=0,hit=0,mouse={x:-1,y:-1,down:0,click:0},snow=0;
const screen=$('screen'),pencil=screen.getContext('2d'),back=$('back'),brush=back.getContext('2d'),demos={};
function sharpen(c){const w=Math.round(Math.min(c.clientWidth*(devicePixelRatio||1),1800))||W;if(Math.abs(c.width-w)>1){c.width=w;c.height=Math.round(w*H/W)}}
function loop(t){
  requestAnimationFrame(loop);if(!e||t-last<5)return;const dt=Math.min((t-last)/1000,.05);last=t;
  if(now){
    if(!now.ready)return;sharpen(screen);
    turn(pencil,now.id,now.p,{keys:keys|(mouse.down?65536:0),hit,mx:mouse.x,my:mouse.y,click:mouse.click,dt},screen.width);hit=0;mouse.click=0;
    const s=u32(now.p,3);
    music(now.id==='ages'&&s[0]<2?s[1]:-1);
    if(now.id==='siege'&&s[1]!==now.kept){now.kept=s[1];store.set('battle',s[1])}
    if(now.id==='square'){const mark=s[1]+'/'+s[2];if(mark!==now.kept){now.kept=mark;store.set('level',s[1]);store.set('deaths',s[2])}}
  }else{
    music(-1);
    const alive=!body.classList.contains('dead')&&!still,cover=Math.max(innerWidth,innerHeight*W/H);
    if(Math.abs(back.clientWidth-cover)>1){back.style.width=cover+'px';back.style.height=cover*H/W+'px'}sharpen(back);
    const id=LIST[shown];turn(brush,id,demos[id],{dt:alive?dt:0,demo:1},back.width);
    if(t<snow)hiss2(brush);
  }
}
// The snow between two channels.
function hiss2(g){g.setTransform(1,0,0,1,0,0);const s=Math.max(back.width/240,2);for(let i=0;i<5200;i++){g.fillStyle=Math.random()<.5?'#000':Math.random()<.12?'#d7142a':'#ddd';g.fillRect((Math.random()*240|0)*s,(Math.random()*147|0)*s,s*3,s)}}
async function load(){
  const r=await fetch('night.wasm');if(!r.ok)throw Error('night.wasm: '+r.status);const b=await r.arrayBuffer();
  e=(await WebAssembly.instantiate(b,{env:{}})).instance.exports;e.__wasm_call_ctors?.();pen=room(e.night_pen_size());inp=room(32);
  for(const id of LIST){const p=demos[id]=room(e[GAMES[id].fn+'_size']());fresh(id,p,true);
    // Let each one play for a while, so that something is going on when it is first seen.
    if(id==='siege')u32(p,2)[1]=1;const n={ages:1500,siege:1290,jelly:50}[id]||0;for(let i=0;i<n;i++){const u=u32(inp,8),f=f32(inp,8);u.fill(0);f[5]=.05;u[7]=1;e[GAMES[id].fn](p,pen,inp)}}
  try{const z=await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();$('weight').textContent=Math.ceil(z.byteLength/1024)+' KB'}catch{$('weight').textContent=Math.ceil(b.byteLength/1024)+' KB'}
}
const ready=load();ready.catch(x=>{console.error(x);$('wake').hidden=true;$('sad').textContent='This browser is missing something the games need. Try a newer one.'});

// ---- The blood ----
// The name is the loading bar: it fills from the bottom, with a wave on top.
function pour(k,t){const pts=['0% 101%'];for(let i=0;i<=24;i++){const x=i/24*100,y=100-k*112+Math.sin(i*.9+t*.006)*2.2+Math.sin(i*.37-t*.004)*2.6;pts.push(x+'% '+Math.min(Math.max(y,-1),101)+'%')}pts.push('100% 101%');$('fill').style.clipPath='polygon('+pts.join()+')'}
$('wake').onclick=async()=>{
  wakeEar();$('wake').hidden=true;try{await ready}catch{return}
  const ms=still?1:2300,a=performance.now();let beat=0;
  for(;;){const t=performance.now(),k=Math.min((t-a)/ms,1);pour(k,t);$('sad').textContent='FLASH '+Math.floor(k*100)+'%';if(k*5>beat){beat++;heartbeat()}if(k>=1)break;await wait(16)}
  $('fill').style.clipPath='none';sound(16);snow=performance.now()+350;body.classList.remove('dead');sound(11);go();
};
function heartbeat(){if(quiet||!ear||ear.state!=='running')return;tone(70,38,.16,'sine',.5);tone(58,34,.2,'sine',.4,.17)}

// ---- Channels and games ----
function channel(n,silent){shown=(n+LIST.length)%LIST.length;const g=GAMES[LIST[shown]];$('no').textContent='CH 0'+(shown+1);$('game').textContent=g.name;$('what').textContent=g.what;for(const b of document.querySelectorAll('[data-ch]'))b.setAttribute('aria-pressed',b.dataset.ch==shown);if(!silent){snow=still?0:performance.now()+220;if(!quiet&&ear?.state==='running')noise(.22,2400,.12)}}
for(const b of document.querySelectorAll('[data-ch]'))b.onclick=()=>channel(+b.dataset.ch);
$('play').onclick=()=>{location.hash=LIST[shown]};
async function go(){
  const id=location.hash.slice(1),game=GAMES[id];keys=hit=0;now=null;if(body.classList.contains('dead'))return;
  body.classList.toggle('in',!!game);if(!game)return;channel(LIST.indexOf(id),true);
  const mine=now={id,ready:false};$('keys').innerHTML=game.keys;pads(game);await ready;if(now!==mine)return;
  GAMES[id].p??=room(e[game.fn+'_size']());mine.p=GAMES[id].p;fresh(id,mine.p,false);mine.ready=true;screen.focus({preventScroll:true});
}
const home=()=>{if(location.hash)history.pushState(null,'',location.pathname+location.search);go()};
addEventListener('hashchange',go);addEventListener('popstate',go);$('leave').onclick=home;

// ---- Keys, mouse, fingers ----
addEventListener('keydown',x=>{
  if(x.ctrlKey||x.metaKey||x.altKey)return;wakeEar();const on=document.activeElement?.tagName==='BUTTON';
  if(body.classList.contains('dead'))return;
  if(!now){const n={ArrowLeft:shown-1,ArrowRight:shown+1,Digit1:0,Digit2:1,Digit3:2,Digit4:3}[x.code];if(n!==undefined)channel(n);else if((x.code==='Enter'||x.code==='Space')&&!on){x.preventDefault();$('play').click()}return}
  if(x.code==='Escape'){home();return}
  const k=CODES[x.code];if(!k||(on&&k===256))return;
  x.preventDefault();if(!x.repeat)hit|=k;keys|=k;
});
addEventListener('keyup',x=>{const k=CODES[x.code];if(k)keys&=~k});
addEventListener('blur',()=>{keys=0;mouse.down=0});
const at=x=>{const r=screen.getBoundingClientRect();mouse.x=(x.clientX-r.left)/r.width*W;mouse.y=(x.clientY-r.top)/r.height*H};
screen.addEventListener('pointerdown',x=>{wakeEar();at(x);mouse.down=1;mouse.click=1;screen.focus({preventScroll:true})});
screen.addEventListener('pointermove',at);
addEventListener('pointerup',x=>{mouse.down=0;if(x.pointerType==='touch')mouse.x=mouse.y=-1});
screen.addEventListener('pointerleave',()=>{if(!mouse.down)mouse.x=mouse.y=-1});
function pads(game){
  $('pads').replaceChildren(...game.pads.filter(side=>side.length).map(side=>{const d=document.createElement('div');for(const b of side){if(!b){d.append(document.createElement('span'));continue}
    const q=document.createElement('button');q.textContent=b[0];q.setAttribute('aria-label',{'◀':'left','▶':'right','▲':'up','▼':'down'}[b[0]]);
    const on=v=>x=>{x.preventDefault();wakeEar();q.classList.toggle('down',v);if(v){keys|=b[1];hit|=b[1]}else keys&=~b[1]};
    q.addEventListener('pointerdown',on(true));for(const n of['pointerup','pointercancel','pointerleave'])q.addEventListener(n,on(false));q.addEventListener('contextmenu',x=>x.preventDefault());d.append(q)}return d}));
}
function showMute(){$('mute').textContent='Sound: '+(quiet?'off':'on');$('mute').setAttribute('aria-pressed',quiet)}
$('mute').onclick=()=>{quiet=!quiet;store.set('quiet',quiet);showMute();wakeEar();sound(1)};showMute();

// ---- Midnight, by the visitor's own clock. ?midnight=10 brings it ten seconds away, to try or to film. ----
const trial=Number(new URLSearchParams(location.search).get('midnight'));
const day=new Date(),next=trial>0?Date.now()+trial*1000:+new Date(day.getFullYear()+1,0,1),year=trial>0?(day.getMonth()?day.getFullYear()+1:day.getFullYear()):day.getFullYear()+1;
const newYear=!trial&&day.getMonth()===0&&day.getDate()<=7;let rang=false;
function tick(){
  const left=Math.max(0,Math.ceil((next-Date.now())/1000)),two=n=>String(n).padStart(2,'0');
  if(newYear||rang){$('clocklabel').textContent='it is';$('digits').textContent=rang?year:day.getFullYear();$('again').hidden=false;return}
  const days=Math.floor(left/86400);$('clocklabel').textContent=days?'New Year in':'midnight in';$('digits').textContent=days?days+' days':[left/3600,left/60%60,left%60].map(n=>two(Math.floor(n))).join(':');
  if(left===0){rang=true;celebrate(year);tick()}
}
setInterval(tick,250);tick();
$('again').onclick=()=>{wakeEar();celebrate(rang?year:day.getFullYear())};

const sky=$('sky'),air=sky.getContext('2d');let sparks=[],until=0,flying=false,nextRocket=0;
function celebrate(y){
  party=1;until=performance.now()+24000;$('year').textContent=y;sky.classList.add('on');sound(11);setTimeout(()=>$('year').textContent='',5000);
  if(!flying&&!still){flying=true;requestAnimationFrame(burst)}else if(still)setTimeout(()=>{party=0;sky.classList.remove('on')},24000);
}
let seen=0;
function burst(t){
  const dt=Math.min((t-seen)/1000,.05);seen=t;if(sky.width!==innerWidth||sky.height!==innerHeight){sky.width=innerWidth;sky.height=innerHeight}
  air.clearRect(0,0,sky.width,sky.height);
  if(t<until-2500&&t>nextRocket){nextRocket=t+180+Math.random()*420;sound(15);const x=sky.width*(.1+Math.random()*.8),y=sky.height*(.1+Math.random()*.45),c=['#ffd23d','#ff3b47','#7fd66c','#62b8ff','#fff','#ff8ad8'][Math.random()*6|0],n=60;for(let i=0;i<n;i++){const a=i/n*6.283,v=120+Math.random()*200;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.1+Math.random()*.6,c})}}
  air.lineWidth=3;air.lineCap='round';
  for(const s of sparks){s.l-=dt;s.vy+=150*dt;s.vx*=1-dt*1.1;s.vy*=1-dt*1.1;s.x+=s.vx*dt;s.y+=s.vy*dt;air.globalAlpha=Math.max(Math.min(s.l,1),0);air.strokeStyle=s.c;air.beginPath();air.moveTo(s.x,s.y);air.lineTo(s.x-s.vx*.05,s.y-s.vy*.05);air.stroke()}
  sparks=sparks.filter(s=>s.l>0);
  if(t<until||sparks.length)requestAnimationFrame(burst);else{flying=false;party=0;sky.classList.remove('on')}
}
pour(0,0);channel(0,true);requestAnimationFrame(loop);
