// Plays STICK SIEGE with a plain plan (4 miners, then a mix, attack with ten) and tells how each battle ends. Then presses keys at random.
require('./lib')().then(({e,A,pen,input,f32,u32,size})=>{const S=A(e.night_war_size());const K={1:512,2:1024,3:2048,4:4096};
const plan=[1,2,1,3,2,3,2,1,3,2,3,4,3,2,3,2,3,4,2,3];
for(const [name,wait,lazy] of [['a plain player',10,1],['a slow player',10,2.5]])for(let b=0;b<5;b++){let line=[];for(let seed=1;seed<7;seed++){e.night_war_new(S,seed*7919,b);e.night_war(S,pen,input({hit:256}));let t=0,n=0,at=0;
while(u32(S,1)[0]==1&&t<900){let hit=0;const gold=f32(S+36,1)[0];const w=u32(S+140,96*14),f=f32(S+140,96*14);let army=0;for(let i=0;i<96;i++)if(w[i*14]>1&&w[i*14+1]==0&&f[i*14+10]==0)army+=w[i*14]==4?3:1;
const press=n++%Math.round(20*lazy)==0;if(press)hit=K[plan[at%plan.length]];if(n%40==11)hit=army>=wait?16384:army<4?128:0;e.night_war(S,pen,input({hit,dt:.05}));if(press&&f32(S+36,1)[0]<gold-50)at++;t+=.05}
line.push((['','timeout','won','LOST','won'][u32(S,1)[0]])+' '+t.toFixed(0)+'s')}console.log(name+', battle',b+1,line.join(', '))}
let most=0;const J=A(e.night_jelly_size()),Q=A(e.night_square_size());e.night_jelly_new(J,5);e.night_square_new(Q,5,0,0);e.night_war_new(S,5,0);
let r=1;const rnd=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;let keys=0;const t0=performance.now();for(let i=0;i<60000;i++){if(i%7==0)keys=rnd()*65536|0;const o={keys:keys|(rnd()<.1?65536:0),hit:rnd()<.05?rnd()*65536|0:0,mx:rnd()*720,my:rnd()*440,click:rnd()<.1?1:0,dt:rnd()*.08,party:i%5000>4700?1:0,demo:i%9000>8000?1:0};
e.night_war(S,pen,input(o));most=Math.max(most,size());e.night_jelly(J,pen,input(o));most=Math.max(most,size());e.night_square(Q,pen,input(o));most=Math.max(most,size())}
console.log('60000 random frames of each game, no trap; longest list',most,'of 150000;',((performance.now()-t0)/180000).toFixed(3),'ms a frame')});
