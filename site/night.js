// The page around the games. All rules, moves and pictures come from night.wasm (Blood); this file draws the shapes it lists,
// hands over keys and clicks, and makes the sounds.
'use strict';
const $=id=>document.getElementById(id), W=720, H=440;
const GAMES={
  siege:{name:'Stick Siege',fn:'night_war',keys:'<b>1</b> miner <b>2</b> sword <b>3</b> archer <b>4</b> giant &nbsp; <b>Q</b> retreat <b>S</b> defend <b>E</b> attack &nbsp; <b>←</b> <b>→</b> look around',pads:[[['◀',1],['▶',2]],[]]},
  square:{name:"Square's Bad Day",fn:'night_square',keys:'<b>←</b> <b>↑</b> <b>↓</b> <b>→</b> or <b>W</b> <b>A</b> <b>S</b> <b>D</b>',pads:[[],[null,['▲',4],null,['◀',1],['▼',8],['▶',2]]]},
  jelly:{name:'Jelly Volley',fn:'night_jelly',keys:'Red: <b>A</b> <b>W</b> <b>D</b> &nbsp; Green: <b>←</b> <b>↑</b> <b>→</b> &nbsp; Alone: either',pads:[[['◀',16],['▲',64],['▶',32]],[['◀',1],['▲',4],['▶',2]]]},
};
const CODES={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyA:16,KeyD:32,KeyW:64,KeyS:128,Space:256,Enter:256,Digit1:512,Digit2:1024,Digit3:2048,Digit4:4096,Numpad1:512,Numpad2:1024,Numpad3:2048,Numpad4:4096,KeyQ:8192,KeyE:16384};
const store={get(k,d){try{return JSON.parse(localStorage['night.'+k])??d}catch{return d}},set(k,v){try{localStorage['night.'+k]=JSON.stringify(v)}catch{}}};

// ---- Drawing ----
const css=c=>'#'+c.toString(16).padStart(6,'0');
const FONT='Verdana,Geneva,"DejaVu Sans",sans-serif', BIG='Impact,Haettenschweiler,"Arial Narrow",sans-serif';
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
};
function wakeEar(){if(!ear)try{ear=new(window.AudioContext||webkitAudioContext)()}catch{}if(ear?.state==='suspended')ear.resume()}
function sound(id){if(quiet||!ear||ear.state!=='running')return;const t=performance.now();if(t-(heard[id]||-99)<45)return;heard[id]=t;SOUNDS[id]?.()}

// ---- The games ----
let e,pen,inp,party=0;const room=n=>{const p=e.blood_alloc(n,16)>>>0;if(!p)throw Error('no memory');new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
const u32=(p,n)=>new Uint32Array(e.memory.buffer,p,n),f32=(p,n)=>new Float32Array(e.memory.buffer,p,n),luck=()=>Math.random()*2**31|0;
function fresh(id,p,demo){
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
let now=null,last=0,thumbs=[],keys=0,hit=0,mouse={x:-1,y:-1,down:0,click:0};
const screen=$('screen'),pencil=screen.getContext('2d');
function sharpen(){const w=Math.round(Math.min(screen.clientWidth*(devicePixelRatio||1),1800))||W;if(Math.abs(screen.width-w)>1){screen.width=w;screen.height=Math.round(w*H/W)}}
function loop(t){
  requestAnimationFrame(loop);if(!e)return;
  const dt=Math.min((t-last)/1000,.05);
  if(now&&now.ready){
    if(t-last<5)return;last=t;sharpen();
    turn(pencil,now.id,now.p,{keys:keys|(mouse.down?65536:0),hit,mx:mouse.x,my:mouse.y,click:mouse.click,dt},screen.width);hit=0;mouse.click=0;
    const s=u32(now.p,3);
    if(now.id==='siege'&&s[1]!==now.kept){now.kept=s[1];store.set('battle',s[1])}
    if(now.id==='square'){const mark=s[1]+'/'+s[2];if(mark!==now.kept){now.kept=mark;store.set('level',s[1]);store.set('deaths',s[2])}}
  }else if(!now&&!document.body.classList.contains('dead')&&t-last>48){
    const d=still?0:Math.min((t-last)/1000,.05);last=t;
    for(const c of thumbs)turn(c.g,c.id,c.p,{dt:d,demo:1},c.wide);
  }
}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function load(){
  const r=await fetch('night.wasm');if(!r.ok)throw Error('night.wasm: '+r.status);const b=await r.arrayBuffer();
  e=(await WebAssembly.instantiate(b,{env:{}})).instance.exports;e.__wasm_call_ctors?.();pen=room(e.night_pen_size());inp=room(32);
  for(const c of document.querySelectorAll('[data-game]')){const id=c.dataset.game,p=room(e[GAMES[id].fn+'_size']());fresh(id,p,true);const o={g:c.getContext('2d'),id,p,wide:c.width};
    if(id==='siege'){o.g.setTransform(1,0,0,1,0,0);for(let i=0;i<900;i++){const u=u32(inp,8),f=f32(inp,8);u.fill(0);f[5]=.05;u[7]=1;e.night_war(p,pen,inp)}}thumbs.push(o)}
  try{const z=await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();$('weight').textContent=Math.ceil(z.byteLength/1024)+' KB'}catch{$('weight').textContent=Math.ceil(b.byteLength/1024)+' KB'}
}
const ready=load().catch(x=>{console.error(x);$('plugtext').textContent='It would not wake up: this browser is missing something. Try a newer one.';throw x});ready.catch(()=>{});

// ---- Moving between the wall and a game ----
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function fill(bar,label,ms){const a=performance.now();for(;;){const k=Math.min((performance.now()-a)/ms,1);bar.style.width=k*100+'%';if(label)label.textContent=Math.floor(k*100)+'%';if(k>=1)return;await wait(30)}}
async function go(){
  const id=location.hash.slice(1),game=GAMES[id];keys=hit=0;now=null;
  for(const a of document.querySelectorAll('[data-tab]')){const on=a.dataset.tab===(game?id:'');a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('wall').hidden=!!game;$('room').hidden=!game;if(!game||document.body.classList.contains('dead'))return;
  const mine=now={id,ready:false};$('title').textContent=game.name;$('keys').innerHTML=game.keys;pads(game);$('loading').hidden=false;$('room').scrollIntoView({block:'start'});
  await ready;await fill(document.querySelector('#loading i'),document.querySelector('#loading b'),still?100:700);if(now!==mine)return;
  GAMES[id].p??=room(e[game.fn+'_size']());mine.p=GAMES[id].p;fresh(id,mine.p,false);mine.ready=true;$('loading').hidden=true;screen.focus({preventScroll:true});
}
addEventListener('hashchange',go);
$('wake').onclick=async()=>{
  wakeEar();$('wake').hidden=true;$('plug').classList.add('on');sound(6);sound(16);$('plugtext').textContent='ONE MORE NIGHT';$('bar').hidden=false;
  try{await ready}catch{return}
  await fill(document.querySelector('#bar i'),null,still?100:1500);document.body.classList.remove('dead');sound(11);go();
};
for(const a of document.querySelectorAll('a[href="#"]'))a.addEventListener('click',x=>{x.preventDefault();history.pushState(null,'',location.pathname+location.search);go()});
addEventListener('popstate',go);

// ---- Keys, mouse, fingers ----
addEventListener('keydown',x=>{
  if(x.ctrlKey||x.metaKey||x.altKey)return;wakeEar();if(!now)return;
  if(x.code==='Escape'){history.pushState(null,'',location.pathname+location.search);go();return}
  const k=CODES[x.code];if(!k||(document.activeElement!==screen&&/^(A|BUTTON)$/.test(document.activeElement?.tagName||'')&&k===256))return;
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
  if(newYear||rang){$('clocklabel').textContent='it is';$('digits').textContent=rang?year:day.getFullYear();$('tonight').textContent='You made it. Go on, one more game.';$('again').hidden=false;return}
  const days=Math.floor(left/86400);$('clocklabel').textContent=days?'New Year in':'your midnight in';$('digits').textContent=days?days+' days':[left/3600,left/60%60,left%60].map(n=>two(Math.floor(n))).join(':');
  if(days)$('tonight').textContent='Come back on December 31. At 00:00 even the stickmen stop fighting.';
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
requestAnimationFrame(loop);
