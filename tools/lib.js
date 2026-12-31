const fs=require('fs'),path=require('path');
module.exports=async()=>{const {instance:{exports:e}}=await WebAssembly.instantiate(fs.readFileSync(path.join(__dirname,'../site/night.wasm')),{env:{}});
if(e.__wasm_call_ctors)e.__wasm_call_ctors();const A=n=>{const p=e.blood_alloc(n,16)>>>0;new Uint8Array(e.memory.buffer,p,n).fill(0);return p};
const pen=A(e.night_pen_size()),inp=A(32);
return{e,A,pen,input(o={}){const u=new Uint32Array(e.memory.buffer,inp,8),f=new Float32Array(e.memory.buffer,inp,8);u[0]=o.keys||0;u[1]=o.hit||0;f[2]=o.mx??-1;f[3]=o.my??-1;u[4]=o.click||0;f[5]=o.dt??1/60;u[6]=o.party||0;u[7]=o.demo||0;return inp},
u32:(p,n)=>new Uint32Array(e.memory.buffer,p,n),f32:(p,n)=>new Float32Array(e.memory.buffer,p,n),size:()=>new Uint32Array(e.memory.buffer,pen,1)[0]}};
