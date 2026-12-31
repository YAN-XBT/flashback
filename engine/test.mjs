// node test.mjs   Plays the built game with random keys, clicks and pauses, and reports if it breaks. Needs Node, nothing else.
import {readFileSync} from 'node:fs';
const FRAMES=200000,ROOM=150000;
const e=(await WebAssembly.instantiate(readFileSync(new URL('out/game.wasm',import.meta.url)),{env:{}})).instance.exports;e.__wasm_call_ctors?.();
const room=n=>{const p=e.blood_alloc(n,16)>>>0;new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
const pen=room(e.kit_pen_size()),inp=room(32),size=e.game_size(),game=room(size);
let seed=1;const luck=()=>(seed=Math.imul(seed,1103515245)+12345&0x7fffffff)/0x7fffffff;
let most=0,keys=0,odd=0,at=0,broken=null;const start=performance.now();
try{
  for(;at<FRAMES;at++){
    if(at%20000===0){new Uint8Array(e.memory.buffer,game,size).fill(0);e.game_new(game,luck()*2**31|0)}
    if(at%9===0)keys=luck()*131072&luck()*131072;
    const u=new Uint32Array(e.memory.buffer,inp,8),f=new Float32Array(e.memory.buffer,inp,8);
    u[0]=keys;u[1]=luck()<.1?luck()*131072:0;f[2]=luck()*720;f[3]=luck()*440;u[4]=luck()<.15?1:0;f[5]=luck()<.02?.05:luck()*.03;u[6]=u[7]=0;
    e.game(game,pen,inp);
    const n=new Uint32Array(e.memory.buffer,pen,1)[0];most=Math.max(most,n);
    if(at%50===0&&new Float32Array(e.memory.buffer,pen+8,n).some(v=>!Number.isFinite(v)))odd++;
  }
}catch(x){broken=x}
const say=(text,bad)=>{console.log(text);if(bad)process.exitCode=1};
if(broken)say(`BROKEN in frame ${at}: ${broken.message}\nLook for an index outside a list, a u32 below zero or a division by zero.`,true);
else say(`${FRAMES} random frames without a crash, ${((performance.now()-start)/FRAMES*1000).toFixed(1)} microseconds each. Longest list of shapes: ${most} of ${ROOM}.`);
if(most>=ROOM)say('PROBLEM: the list of shapes is full, so part of the picture is missing.',true);
if(odd)say(`PROBLEM: ${odd} pictures had a number that is not a number (NaN or infinite).`,true);
