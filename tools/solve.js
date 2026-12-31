// Proves that every level of SQUARE'S BAD DAY can be done: spreads through all places the square can be, moment by moment.
// It walks 120 px/s where the game allows 124, and keeps 1 px away from every dot.
require('./lib')().then(({e,A,f32})=>{const S=A(e.night_square_size()),D=A(4096),C=A(1024);const G=4,W=160,H=96,DT=1/30;let bad=0;
const only=process.argv[2];
for(let L=0;L<10;L++){if(only&&L!=only)continue;e.night_square_new(S,1,L,0);const walk=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)walk[y*W+x]=e.night_square_free(S,x*G,y*G);
const nc=e.night_square_coins(L,C,256);let coins=[];for(let i=0;i<nc;i++)coins.push([f32(C,512)[i*2],f32(C,512)[i*2+1]]);
let cur=new Uint8Array(W*H);const sx=f32(S,8)[5],sy=f32(S,8)[6];cur[Math.round(sy/G)*W+Math.round(sx/G)]=1;let done=0,got=0,k=0,why='';
for(;k<120*30&&!done;k++){const t=k*DT;const hit=new Uint8Array(W*H);for(const tt of[t,t-DT/2]){const n=e.night_square_dots(L,tt,D,1024);const d=f32(D,n*2);for(let i=0;i<n;i++){const R=18.5;const dx=d[i*2],dy=d[i*2+1];for(let y=Math.max(0,Math.ceil((dy-R)/G));y<=Math.min(H-1,(dy+R)/G);y++)for(let x=Math.max(0,Math.ceil((dx-R)/G));x<=Math.min(W-1,(dx+R)/G);x++){const ex=Math.max(Math.abs(dx-x*G)-9,0),ey=Math.max(Math.abs(dy-y*G)-9,0);if(ex*ex+ey*ey<81)hit[y*W+x]=1}}}
const nx=new Uint8Array(W*H);let any=0,coin=-1,at=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!cur[y*W+x])continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(nx[q]||!walk[q]||hit[q])continue;nx[q]=1;any++;if(!coins.length&&walk[q]==3)done=1;for(let i=0;i<coins.length;i++)if(Math.abs(coins[i][0]-X*G)<15&&Math.abs(coins[i][1]-Y*G)<15){coin=i;at=q}}}
cur=nx;if(coin>=0){coins.splice(coin,1);got++;cur=new Uint8Array(W*H);cur[at]=1}if(!any){why='nowhere left to stand';break}}
if(!done)bad++;console.log(`level ${L+1}: ${done?'can be done in '+(k*DT).toFixed(1)+' s':'NOT DONE '+why+' at '+(k*DT).toFixed(1)+' s'}, coins ${got}/${nc}`)}
process.exit(bad?1:0)});
