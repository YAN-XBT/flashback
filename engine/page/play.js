// The page side of the engine: it draws the shapes that the game lists, hands over keys, mouse and touch, and plays sounds.
// The packer puts GAME (the wasm file) and TAPES (the sounds) in front of this. You should not need to change it.
'use strict';
const W=720,H=440,canvas=document.getElementById('game'),pencil=canvas.getContext('2d');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const store={get(k,d){try{return JSON.parse(localStorage['kit.'+k])??d}catch{return d}},set(k,v){try{localStorage['kit.'+k]=JSON.stringify(v)}catch{}}};
const CODES={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyA:16,KeyD:32,KeyW:64,KeyS:128,Space:256,Enter:256,Digit1:512,Digit2:1024,Digit3:2048,Digit4:4096,Numpad1:512,Numpad2:1024,Numpad3:2048,Numpad4:4096,KeyQ:8192,KeyE:16384};

// ---- Drawing ----
const css=c=>'#'+c.toString(16).padStart(6,'0');
const FONT='Verdana,Geneva,"DejaVu Sans",sans-serif', BIG='Anton,Impact,Haettenschweiler,sans-serif';
const letters=new TextDecoder();
// Textures: small tiles of noise that repeat without a seam. Dark and light spots with some transparency, laid over the colours.
const TILES=[];
function tile(kind){
  if(TILES[kind])return TILES[kind];
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);let seed=kind*977+5;
  const rnd=()=>(seed=Math.imul(seed,1103515245)+12345&0x7fffffff)/0x7fffffff;
  const layer=(a,b)=>{const m=Array.from({length:a*b},rnd),s=t=>t*t*(3-2*t);return(x,y)=>{const u=x*a/N,w=y*b/N,i=u|0,j=w|0,p=s(u-i),q=s(w-j),k=(i,j)=>m[(j%b)*a+i%a];return(k(i,j)*(1-p)+k(i+1,j)*p)*(1-q)+(k(i,j+1)*(1-p)+k(i+1,j+1)*p)*q}};
  const L={1:[[64,64,.5],[128,128,.5]],2:[[8,8,.35],[16,16,.25],[40,40,.2],[128,128,.2]],3:[[6,6,.3],[24,32,.3],[64,96,.2],[128,128,.2]],4:[[4,64,.4],[8,128,.35],[12,12,.25]]}[kind].map(l=>[layer(l[0],l[1]),l[2]]);
  const crack=[layer(7,7),layer(13,13)],power=[0,1.1,2.1,1.9,1.5][kind];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let a=0;for(const l of L)a+=l[0](x,y)*l[1];a=(a-.5)*power;
    if(kind===2){const r=Math.abs(crack[0](x,y)-.5),r2=Math.abs(crack[1](x,y)-.5);if(r<.022)a-=(.022-r)*24;if(r2<.02)a-=(.02-r2)*12}
    if(kind===3&&rnd()<.012)a+=rnd()<.5?.5:-.5;
    const i=(y*N+x)*4,o=a>0?255:0;im.data[i]=im.data[i+1]=im.data[i+2]=o;im.data[i+3]=Math.min(Math.abs(a),.6)*255;
  }
  g.putImageData(im,0,0);return TILES[kind]=c;
}
const sheet=document.createElement('canvas'),onSheet=sheet.getContext('2d');
function paint(g,v,n,text,quiet){
  const under=g;let spot=null;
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
    case 15:{const m=v[i+2];g.lineWidth=v[i+1];g.lineJoin='round';g.beginPath();for(let k=0;k<m;k++)g.lineTo(v[i+3+k*2],v[i+4+k*2]);g.closePath();g.fill();g.stroke();i+=3+m*2;break}
    case 16:g.save();g.translate(v[i+1],v[i+2]);g.scale(v[i+3],v[i+4]);g.translate(-v[i+1],-v[i+2]);i+=5;break;
    case 17:{ // a sheet of its own
      const m=g.getTransform(),x=m.a*v[i+1]+m.e,y=m.d*v[i+2]+m.f,x2=x+m.a*v[i+3],y2=y+m.d*v[i+4],turned=m.b!==0;
      const l=turned?0:Math.max(Math.floor(Math.min(x,x2)),0),t=turned?0:Math.max(Math.floor(Math.min(y,y2)),0),w=(turned?under.canvas.width:Math.min(Math.ceil(Math.max(x,x2)),under.canvas.width))-l,h=(turned?under.canvas.height:Math.min(Math.ceil(Math.max(y,y2)),under.canvas.height))-t;
      if(sheet.width<under.canvas.width||sheet.height<under.canvas.height){sheet.width=under.canvas.width;sheet.height=under.canvas.height}
      spot={l,t,w:Math.max(w,1),h:Math.max(h,1),m,depth:0};g=onSheet;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,spot.w+2,spot.h+2);g.beginPath();g.rect(0,0,spot.w,spot.h);g.clip();g.setTransform(m.a,m.b,m.c,m.d,m.e-l,m.f-t);g.lineCap='round';i+=5;break}
    case 18:{
      const {l,t,w,h,m}=spot,light=v[i+2],k=Math.hypot(m.a,m.b);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';
      if(v[i+1]>0){const f=g.createPattern(tile(v[i+1]),'repeat'),z=k*(v[i+1]===1?.4:.7);f.setTransform(new DOMMatrix([z,0,0,z,(m.a*v[i+3]+m.c*v[i+4]+m.e-l)%(256*z),(m.b*v[i+3]+m.d*v[i+4]+m.f-t)%(256*z)]));g.globalAlpha=v[i+1]===1?.3:.6;g.fillStyle=f;g.fillRect(0,0,w,h)}
      const f=light<0?g.createLinearGradient(0,0,0,h):g.createLinearGradient(w*.2,0,w*.72,h),s=Math.abs(light);
      f.addColorStop(0,`rgba(255,246,220,${.34*s})`);f.addColorStop(.42,'rgba(255,246,220,0)');f.addColorStop(.55,'rgba(12,4,24,0)');f.addColorStop(1,`rgba(12,4,24,${.42*s})`);
      g.globalAlpha=1;g.fillStyle=f;g.fillRect(0,0,w,h);g.restore();
      g=under;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(sheet,0,0,w,h,l,t,w,h);g.restore();spot=null;i+=5;break}
    case 19:{const f=g.createLinearGradient(0,v[i+2],0,v[i+2]+v[i+4]),c=v[i+5],q=`${c>>16&255},${c>>8&255},${c&255}`;f.addColorStop(0,`rgba(${q},0)`);f.addColorStop(1,`rgba(${q},${v[i+6]})`);g.globalAlpha=1;g.fillStyle=f;g.fillRect(v[i+1],v[i+2],v[i+3],v[i+4]);i+=7;break}
    case 20:{const r=Math.max(v[i+3],.1),c=v[i+4],q=`${c>>16&255},${c>>8&255},${c&255}`,f=g.createRadialGradient(v[i+1],v[i+2],0,v[i+1],v[i+2],r);f.addColorStop(0,`rgba(${q},1)`);f.addColorStop(.4,`rgba(${q},.42)`);f.addColorStop(1,`rgba(${q},0)`);g.globalAlpha=Math.min(Math.max(v[i+5],0),1);g.fillStyle=f;g.fillRect(v[i+1]-r,v[i+2]-r,r*2,r*2);i+=6;break}
    default:throw Error('unknown shape '+v[i]);
  }
}

// ---- Sound ----
let ear=null,quiet=store.get('quiet',false);
const heard={};
function tone(f,to,len,kind='square',loud=.05,wait=0){
  const t=ear.currentTime+wait,o=ear.createOscillator(),a=ear.createGain();
  o.type=kind;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(to,20),t+len);
  a.gain.setValueAtTime(loud,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a).connect(desk||ear.destination);o.start(t);o.stop(t+len);
}
// What the games call by number. Each has several takes: recordings from sounds/, the rest made by page/sound.js.
const SOUNDS=['','click','bow','coin','sword','fall','boom','ready','build','squash','no','win','lose','horn','whistle','bigboom','rise','cannon','laser','club','stone','musket','rifle','heavy','magic','pick','arrow','rocks','fire','slap','glow','sling','plane','bell'];
const takes={},real={},lastTake={};let desk=null,hall=null,voices=0;
function takeOf(name,n){const key=name+n;if(takes[key])return takes[key];const o=FOLEY.take(name,n),b=ear.createBuffer(1,o.length,FOLEY.R);b.copyToChannel(o,0);return takes[key]=b}
// An mp3 opens with a moment of silence, which would make a blow late.
function trim(b){const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.004)i++;if(i<64||i===d.length)return b;const o=ear.createBuffer(1,d.length-i,b.sampleRate);o.copyToChannel(d.subarray(i),0);return o}
function setUp(){ // everything meets at one desk, which holds back the peaks when a battle gets loud
  desk=ear.createDynamicsCompressor();desk.threshold.value=-14;desk.knee.value=10;desk.ratio.value=5;desk.attack.value=.002;desk.release.value=.16;desk.connect(ear.destination);
  const n=ear.sampleRate*1.6|0,b=ear.createBuffer(2,n,ear.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let z=0;for(let i=0;i<n;i++){z+=((Math.random()*2-1)-z)*(.55-.4*i/n);d[i]=z*Math.exp(-i/n*6)}}
  hall=ear.createConvolver();hall.buffer=b;const wet=ear.createGain();wet.gain.value=.5;hall.connect(wet).connect(desk);
  for(const [name,list] of Object.entries(TAPES))for(const b of list)ear.decodeAudioData(bytes(b).buffer).then(b=>(real[name]??=[]).push(trim(b))).catch(()=>{});
  // The takes are made in quiet moments, a few milliseconds at a time.
  const list=Object.entries(FOLEY.MADE).filter(([k])=>!TAPES[k]).flatMap(([k,m])=>Array.from({length:m[1]},(_,i)=>[k,i+1])).sort((a,b)=>a[1]-b[1]),soon=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:900}):f=>setTimeout(f,40),next=()=>{const x=list.shift();if(!x)return;takeOf(...x);soon(next)};soon(next);
}
function strike(name,{wait=0,loud=1,bend=.06,wide=.35}={}){
  const got=real[name],m=got?got.length:FOLEY.MADE[name][1];let n=1+Math.random()*m|0;if(n===lastTake[name])n=n%m+1;lastTake[name]=n;
  const s=ear.createBufferSource(),g=ear.createGain();s.buffer=got?got[n-1]:takeOf(name,n);s.playbackRate.value=1+(Math.random()*2-1)*bend;g.gain.value=loud;s.connect(g);
  if(ear.createStereoPanner&&wide){const p=ear.createStereoPanner();p.pan.value=(Math.random()*2-1)*wide;g.connect(p).connect(desk)}else g.connect(desk);
  voices++;s.onended=()=>voices--;s.start(ear.currentTime+wait);
}
function wakeEar(){if(!ear)try{ear=new(window.AudioContext||webkitAudioContext)()}catch{}if(ear&&!desk)setUp();if(ear?.state==='suspended')ear.resume()}
function sound(id){
  if(quiet||!ear||!desk||ear.state!=='running')return;const name=SOUNDS[id];if(!name)return;
  const t=performance.now(),gap=t-(heard[id]||-9999);if(gap<55||(voices>22&&FOLEY.MADE[name][0]<1))return;heard[id]=t;
  const alone=/win|lose|horn|rise|click|no|bell/.test(name);strike(name,{loud:alone?1:gap<160?.62:gap<400?.8:1,bend:alone?.01:.07,wide:alone?0:.4});
}

// ---- Keys, mouse and touch ----
let keys=0,hit=0,last=0;const mouse={x:-1,y:-1,down:0,click:0};
addEventListener('keydown',x=>{
  if(x.ctrlKey||x.metaKey||x.altKey)return;wakeEar();
  if(x.code==='KeyM'){quiet=!quiet;store.set('quiet',quiet);return}
  if(x.code==='KeyF'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();return}
  const k=CODES[x.code];if(!k)return;x.preventDefault();if(!x.repeat)hit|=k;keys|=k;
});
addEventListener('keyup',x=>{const k=CODES[x.code];if(k)keys&=~k});
addEventListener('blur',()=>{keys=0;mouse.down=0});
const place=x=>{const r=canvas.getBoundingClientRect();mouse.x=(x.clientX-r.left)*W/r.width;mouse.y=(x.clientY-r.top)*H/r.height};
canvas.addEventListener('pointermove',place);
canvas.addEventListener('pointerdown',x=>{x.preventDefault();wakeEar();place(x);mouse.down=1;mouse.click=1;hit|=65536});
addEventListener('pointerup',()=>{mouse.down=0});
canvas.addEventListener('contextmenu',x=>x.preventDefault());

// ---- The game ----
(async()=>{
  const e=(await WebAssembly.instantiate(bytes(GAME),{env:{}})).instance.exports;e.__wasm_call_ctors?.();
  const room=n=>{const p=e.blood_alloc(n,16)>>>0;if(!p)throw Error('no memory');new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
  const pen=room(e.kit_pen_size()),inp=room(32),game=room(e.game_size());e.game_new(game,Math.random()*2**31|0);
  const loop=t=>{
    requestAnimationFrame(loop);if(t-last<5)return;const dt=Math.min((t-last)/1000,.05);last=t;
    const w=Math.round(Math.min(canvas.clientWidth*(devicePixelRatio||1),1800))||W;if(Math.abs(canvas.width-w)>1){canvas.width=w;canvas.height=Math.round(w*H/W)}
    const u=new Uint32Array(e.memory.buffer,inp,8),f=new Float32Array(e.memory.buffer,inp,8);
    u[0]=keys|(mouse.down?65536:0);u[1]=hit;f[2]=mouse.x;f[3]=mouse.y;u[4]=mouse.click;f[5]=dt;u[6]=0;u[7]=0;hit=0;mouse.click=0;
    e.game(game,pen,inp);
    const n=new Uint32Array(e.memory.buffer,pen,2),k=canvas.width/W;pencil.setTransform(k,0,0,k,0,0);
    paint(pencil,new Float32Array(e.memory.buffer,pen+8,n[0]),n[0],new Uint8Array(e.memory.buffer,pen+8+600000,n[1]));
  };
  requestAnimationFrame(loop);
})().catch(x=>{console.error(x);document.getElementById('sad').textContent='The game could not start: '+x.message});
