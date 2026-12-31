// The page side of the engine: it draws the shapes that the game lists, hands over keys, mouse and touch, and plays sounds.
// The packer puts GAME (the wasm file) and TAPES (the sounds) in front of this. You should not need to change it.
'use strict';
const W=720,H=440,canvas=document.getElementById('game'),pencil=canvas.getContext('2d');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const store={get(k,d){try{return JSON.parse(localStorage['kit.'+k])??d}catch{return d}},set(k,v){try{localStorage['kit.'+k]=JSON.stringify(v)}catch{}}};
/*CODES*/

/*DRAWING*/

/*SOUND*/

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
