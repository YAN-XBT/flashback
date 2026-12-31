// Every sound is made here from what makes it in life: struck steel rings in many uneven tones that die at their own speed,
// strings are plucked, gunpowder is a burst of air. No recordings. One seed gives one take, so no two blows are alike.
const FOLEY=(()=>{
  const R=44100;
  function studio(seed){
    let s=seed*2654435761>>>0||1;
    const rnd=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296},rng=(a,b)=>a+(b-a)*rnd(),
    tape=len=>new Float32Array(Math.ceil(len*R)),
    // Noise through a filter that moves: f(t) is its pitch, a(t) how loud. kind 0 low, 1 band, 2 high.
    air=(o,at,len,f,q,a,kind=1)=>{let lo=0,ba=0;const n=Math.min(o.length,(at+len)*R|0);for(let i=at*R|0;i<n;i++){const t=i/R-at,g=2*Math.sin(Math.PI*Math.min(f(t),7200)/R);let v=0;for(let k=0;k<2;k++){const hi=rnd()*2-1-lo-q*ba;ba+=g*hi;lo+=g*ba;v=kind===0?lo:kind===1?ba*q:hi}o[i]+=v*a(t)}},
    // A body that was struck: [pitch, strength, seconds until it is silent].
    ring=(o,at,list)=>{const b=at*R|0;for(const [f,a,d] of list){if(f>17000)continue;const w=6.28318*f/R,p=rnd()*6.283,n=Math.min(o.length,b+d*1.2*R|0),k=6.9/(d*R),r=Math.min(40,R/f)|0;for(let i=b;i<n;i++){const j=i-b;o[i]+=Math.sin(p+w*j)*a*Math.exp(-k*j)*Math.min(1,j/r)}}},
    // A low push of air whose pitch falls.
    thump=(o,at,f,to,len,a)=>{let p=0;const b=at*R|0,n=Math.min(o.length,b+len*R|0);for(let i=b;i<n;i++){const t=(i-b)/R;p+=6.28318*(to+(f-to)*Math.exp(-t*26))/R;o[i]+=Math.sin(p)*a*Math.exp(-5*t/len)*Math.min(1,t*700)*Math.min(1,(n-i)/300)}},
    pluck=(o,at,f,len,a,soft)=>{const m=R/f|0,l=new Float32Array(m);let z=0;for(let i=0;i<m;i++)l[i]=z+=((rnd()*2-1)-z)*soft;let j=0;const b=at*R|0,n=Math.min(o.length,b+len*R|0);for(let i=b;i<n;i++){const v=l[j],w=l[(j+1)%m];l[j]=(v+w)*.4965;j=(j+1)%m;o[i]+=v*a*Math.exp(-(i-b)/R*21)*Math.min(1,(n-i)/400)}},
    // Small pieces that fall and roll.
    bits=(o,at,len,n,lo,hi,a,d=.03)=>{for(let i=0;i<n;i++){const t=at+len*rnd()**1.6,f=rng(lo,hi),v=a*(1-(t-at)/len*.8)*rng(.3,1);ring(o,t,[[f,v,d],[f*1.83,v*.5,d*.6],[f*2.7,v*.3,d*.4]])}},
    hard=(o,k)=>{const m=Math.tanh(k);for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*k)/m},
    // Walls and ground around: a few early echoes and a short dark tail.
    room=(o,much,size=1)=>{const d=[.0131,.0197,.0291,.0373,.0479].map(x=>x*size*R|0),c=o.slice();for(const [k,n] of d.entries()){let z=0;for(let i=n;i<o.length;i++){z+=(c[i-n]+o[i-n]*.32-z)*.4;o[i]+=z*much*(.6-k*.08)}}};
    return{rnd,rng,tape,air,ring,thump,pluck,bits,hard,room};
  }
  const die=k=>t=>Math.exp(-t*k),hump=(len,peak=.5)=>t=>t<0||t>len?0:t<len*peak?(t/len/peak)**2:((len-t)/len/(1-peak))**1.6;
  const steel=(k,f,a,d)=>[1,1.47,2.09,2.56,3.39,4.08,5.23,6.61,8.12].flatMap((m,i)=>{const p=f*m*k.rng(.975,1.025),v=a*k.rng(.45,1)/(1+i*.22),s=d*k.rng(.7,1.2)/(1+i*.42);return[[p,v,s],[p*k.rng(1.002,1.007),v*.6,s*.85]]});
  const flesh=(k,o,at,a=1)=>{k.thump(o,at,150,58,.13,.75*a);k.air(o,at,.07,t=>900-t*7000,.8,t=>1.5*a*Math.exp(-t*50),0);for(let i=0;i<5;i++)k.air(o,at+.008+i*k.rng(.008,.014),.02,()=>k.rng(700,2100),.5,t=>.55*a*Math.exp(-t*170))};
  const blow=(k,o,at,size,crack)=>{ // gunpowder: crack, body, rumble
    k.air(o,at,.03,()=>5200,1.2,t=>crack*Math.exp(-t*190),2);
    k.air(o,at,.9*size,t=>90+2600*Math.exp(-t*13/size),.9,t=>3.2*Math.exp(-t*7/size)*Math.min(1,t*900),0);
    k.air(o,at+.03,1.3*size,t=>70+260*Math.exp(-t*4/size),.8,t=>3.4*Math.min(1,t*18)*Math.exp(-t*4.2/size),0);
    k.thump(o,at,110,34,.5*size,1.3)};
  const horn=(k,o,at,f,len,a)=>{ // several men, none quite in tune
    for(let v=0;v<3;v++){const h=f*k.rng(.994,1.006),w=k.rng(4.4,5.4),ph=Array.from({length:14},()=>k.rnd()*6.28),b=(at+v*.013)*R|0,n=Math.min(o.length,b+len*R|0);let p=0,z=0;
      for(let i=b;i<n;i++){const t=(i-b)/R,e=Math.min(1,t/.07)*Math.min(1,(len-t)/.13),br=e*(.55+.45*Math.min(1,t/.2));p+=6.28318*h*(1+.0045*Math.sin(w*6.28*t)*Math.min(1,t*3)-.03*Math.exp(-t*30))/R;let x=0;for(let m=1;m<14;m++)if(h*m<7000)x+=Math.sin(p*m+ph[m])/m**(2.5-1.5*br);z+=((k.rnd()*2-1)-z)*.2;o[i]+=(x+z*.12)*e*a/3}}};
  const drum=(k,o,at,f,a)=>{k.thump(o,at,f*1.9,f,.42,a);k.ring(o,at,[[f*1.59,a*.3,.25],[f*2.14,a*.22,.18],[f*2.65,a*.14,.13],[f*3.6,a*.1,.08]]);k.air(o,at,.03,()=>1500,.8,t=>a*.8*Math.exp(-t*130),0)};
  const wood=(k,o,at,f,a)=>k.ring(o,at,[[f,a,.09],[f*2.57,a*.6,.055],[f*4.3,a*.35,.035],[f*6.2,a*.2,.02]]);
  // name: [seconds, takes, loudness, how it is made]
  const MADE={
    click:[.05,2,.16,(k,o)=>{k.ring(o,0,[[2300,.5,.012],[4100,.4,.008]]);k.ring(o,.017,[[1700,.3,.012],[3500,.3,.008]])}],
    no:[.3,2,.32,(k,o)=>{wood(k,o,0,190,1);wood(k,o,.1,150,.9);k.room(o,.2)}],
    sword:[.95,8,.46,(k,o)=>{const w=k.rng(.05,.08);k.air(o,0,w+.05,t=>700+2600*Math.min(1,t/w),.5,t=>.5*hump(w+.05,.75)(t));
      const f=k.rng(620,1050);k.ring(o,w,steel(k,f,.42,k.rng(.45,.85)));k.air(o,w,.03,()=>6400,.7,t=>1.1*Math.exp(-t*160),2);
      if(k.rnd()<.6)k.air(o,w+.012,.16,t=>3000+t*17000,.18,t=>.5*hump(.16,.3)(t));   // one edge slides along the other
      if(k.rnd()<.5)k.ring(o,w+k.rng(.045,.09),steel(k,f*k.rng(1.1,1.4),.13,.3));
      flesh(k,o,w+.004,.55);k.hard(o,1.5);k.room(o,.22)}],
    club:[.5,5,.6,(k,o)=>{k.air(o,0,.1,t=>300+t*6000,.6,t=>.55*hump(.1,.8)(t));wood(k,o,.075,k.rng(210,290),.55);flesh(k,o,.075,1.1);k.hard(o,1.6);k.room(o,.2)}],
    stone:[.7,5,.6,(k,o)=>{k.ring(o,0,steel(k,k.rng(1200,1700),.11,.16));k.air(o,0,.09,()=>2300,.6,t=>1.6*Math.exp(-t*60));k.thump(o,0,170,70,.16,.9);k.ring(o,0,[[k.rng(380,460),.5,.07],[790,.35,.05],[1320,.25,.04]]);k.bits(o,.04,.45,16,900,3400,.16,.02);k.hard(o,1.6);k.room(o,.25)}],
    bow:[.5,5,.42,(k,o)=>{k.pluck(o,0,k.rng(105,140),.3,2.2,.3);wood(k,o,0,k.rng(420,520),.3);k.air(o,.012,.3,t=>3400-t*6500,.35,t=>.75*hump(.3,.16)(t));k.room(o,.15)}],
    sling:[.4,4,.38,(k,o)=>{for(const a of [0,.13])k.air(o,a,.15,t=>500+1500*hump(.15)(t),.4,t=>(a?1.1:.6)*hump(.15)(t))}],
    arrow:[.32,5,.42,(k,o)=>{k.thump(o,0,210,95,.07,.9);wood(k,o,0,k.rng(300,420),.5);k.air(o,0,.04,()=>1900,.7,t=>.8*Math.exp(-t*110));const f=k.rng(70,95);for(let i=0;i<.22*R;i++){const t=i/R;o[i]+=Math.sin(6.283*f*t)*.28*Math.exp(-t*20)*(1+Math.sin(6.283*27*t))}k.room(o,.15)}],
    fall:[.75,6,.5,(k,o)=>{flesh(k,o,0,.5);k.thump(o,.17,105,46,.2,1);k.air(o,.16,.2,t=>800-t*2600,.8,t=>1.1*Math.exp(-t*22),0);k.bits(o,.18,.3,7,1300,3900,.13,.07);k.room(o,.22)}],
    squash:[.45,6,.4,(k,o)=>{flesh(k,o,0,.9);for(let i=0;i<9;i++)k.air(o,.03+i*.017+k.rng(0,.01),.03,t=>k.rng(350,900)+t*14000,.25,t=>.55*Math.exp(-t*95)*(1-i/11));k.room(o,.14)}],
    boom:[1.5,5,.72,(k,o)=>{blow(k,o,0,.9,1);k.bits(o,.16,1,26,500,2600,.13,.03);k.hard(o,1.8);k.room(o,.32,1.7)}],
    bigboom:[2.8,4,.82,(k,o)=>{blow(k,o,0,1.7,.9);blow(k,o,k.rng(.1,.17),1.2,.5);k.bits(o,.3,2,60,300,2300,.14,.04);k.hard(o,2);k.room(o,.4,2.3)}],
    cannon:[1.3,4,.7,(k,o)=>{blow(k,o,0,.75,1.5);k.ring(o,0,[[96,.7,.4],[173,.35,.25],[262,.2,.18]]);k.hard(o,2.4);k.room(o,.4,2.1)}],
    musket:[.9,5,.55,(k,o)=>{k.air(o,0,.02,()=>4200,.7,t=>.35*Math.exp(-t*200));blow(k,o,.028,.42,2.2);k.hard(o,2.2);k.room(o,.38,2)}],
    rifle:[.6,5,.5,(k,o)=>{k.air(o,0,.02,()=>6500,1,t=>2.4*Math.exp(-t*280),2);blow(k,o,0,.25,2.4);k.ring(o,.06,[[3100,.07,.06],[4700,.05,.05]]);k.hard(o,2.6);k.room(o,.34,2.2)}],
    laser:[.4,5,.36,(k,o)=>{let p=0,m=0;const f=k.rng(900,1200);for(let i=0;i<.3*R;i++){const t=i/R,h=130+f*Math.exp(-t*24);p+=6.283*h/R;m+=6.283*h*1.41/R;o[i]+=Math.sin(p+2.6*Math.exp(-t*12)*Math.sin(m))*Math.exp(-t*13)*.8}k.air(o,0,.12,t=>5200-t*30000,.4,t=>.9*Math.exp(-t*38));k.thump(o,0,160,60,.12,.7);k.hard(o,1.5);k.room(o,.3,1.6)}],
    heavy:[.9,4,.6,(k,o)=>{let p=0,m=0;for(let i=0;i<.7*R;i++){const t=i/R,h=46+420*Math.exp(-t*15);p+=6.283*h/R;m+=6.283*h*1.503/R;o[i]+=Math.sin(p+4*Math.exp(-t*5)*Math.sin(m))*Math.exp(-t*6)}k.air(o,0,.5,t=>300+4200*Math.exp(-t*14),.6,t=>1.5*Math.exp(-t*9),0);k.hard(o,1.9);k.room(o,.36,2)}],
    glow:[.6,5,.42,(k,o)=>{const f=k.rng(84,104);for(let i=0;i<.5*R;i++){const t=i/R,e=Math.min(1,t*40)*Math.exp(-t*8),b=1+.35*Math.sin(6.283*(9+30*hump(.25)(t))*t);let x=0;for(let m=1;m<16;m++)x+=Math.sin(6.283*f*m*(1+.35*hump(.22)(t))*t)/m;o[i]+=x*e*b*.5}for(let i=0;i<10;i++)k.air(o,.07+k.rng(0,.16),.013,()=>k.rng(3000,7000),.5,t=>1.3*Math.exp(-t*280));k.hard(o,1.6);k.room(o,.22)}],
    magic:[1,5,.34,(k,o)=>{k.air(o,0,.6,t=>500+3800*hump(.6,.3)(t),.16,t=>.55*hump(.6,.22)(t));const f=k.rng(520,680);for(const [i,m] of [1,1.498,2.01,2.76,3.52,4.71].entries())k.ring(o,i*.022,[[f*m,.24/(1+i*.3),.7],[f*m*1.008,.18/(1+i*.3),.6]]);k.thump(o,0,140,60,.16,.5);k.room(o,.4,2.2)}],
    fire:[1.6,3,.55,(k,o)=>{let w=0;const flick=[];for(let i=0;i<200;i++)flick.push(w=w*.8+k.rng(-.3,.3));k.air(o,0,1.6,t=>260+900*hump(1.6,.25)(t),.7,t=>2.2*hump(1.6,.2)(t)*(1+(flick[t*110|0]||0)),0);k.air(o,0,1.5,t=>1300+1500*hump(1.5,.25)(t),.4,t=>.5*hump(1.5,.2)(t));for(let i=0;i<26;i++)k.air(o,k.rng(.1,1.4),.012,()=>k.rng(1800,5200),.5,t=>k.rng(.4,1.2)*Math.exp(-t*330));k.room(o,.2,1.6)}],
    rocks:[1.1,4,.68,(k,o)=>{k.thump(o,0,95,38,.35,1.4);k.air(o,0,.3,t=>120+900*Math.exp(-t*20),.8,t=>2.4*Math.exp(-t*13),0);k.bits(o,.03,.9,34,240,1500,.24,.045);k.hard(o,1.7);k.room(o,.3,1.6)}],
    pick:[.45,6,.3,(k,o)=>{k.ring(o,0,steel(k,k.rng(1900,2500),.22,.22));k.air(o,0,.03,()=>3600,.6,t=>1.2*Math.exp(-t*130));k.ring(o,0,[[k.rng(480,620),.4,.05]]);k.bits(o,.04,.25,7,1100,3600,.12,.02);k.hard(o,3);k.room(o,.3,1.5)}],
    coin:[.7,5,.3,(k,o)=>{for(const [i,a] of [0,.055,.09,.17].entries()){const f=k.rng(3100,4300),v=.5/(1+i*.35);k.ring(o,a+k.rng(0,.014),[[f,v,.3],[f*1.004,v*.7,.26],[f*1.71,v*.6,.18],[f*2.38,v*.45,.12],[f*3.1,v*.3,.08]]);k.air(o,a,.008,()=>6000,1,t=>.35*Math.exp(-t*500),2)}k.room(o,.14)}],
    build:[.75,3,.5,(k,o)=>{for(const [a,v] of [[0,.8],[.19,1],[.37,.9]]){wood(k,o,a,k.rng(260,330),v);k.ring(o,a,steel(k,2300,.05,.09));k.thump(o,a,150,85,.07,.6*v)}k.hard(o,1.4);k.room(o,.26,1.3)}],
    ready:[.7,4,.36,(k,o)=>{for(const a of [0,.15]){k.thump(o,a,120,62,.1,.9);k.air(o,a,.05,()=>900,.8,t=>.9*Math.exp(-t*75),0);k.bits(o,a+.01,.13,9,2300,5600,.13,.06)}k.air(o,.27,.3,t=>2600+t*14000,.2,t=>.6*hump(.3,.6)(t));k.ring(o,.5,steel(k,1500,.1,.2));k.room(o,.2)}],
    horn:[2.1,2,.5,(k,o)=>{horn(k,o,0,116.5,.42,.9);horn(k,o,.4,174.6,1.25,1);k.room(o,.42,2.6)}],
    win:[2.9,1,.5,(k,o)=>{for(const [a,f,l] of [[0,233,.2],[.2,233,.12],[.33,233,.12],[.46,349,1.7]]){horn(k,o,a,f,l,.7);horn(k,o,a,f*(a>.4?1.26:.749),l,.45);horn(k,o,a,f/2,l,.5)}for(const a of [0,.2,.33,.46,.95,1.2])drum(k,o,a,66,a===.46?1.1:.6);k.ring(o,.46,steel(k,410,.05,1.6));k.room(o,.45,2.7)}],
    lose:[3,1,.55,(k,o)=>{horn(k,o,.1,146.8,.6,.7);horn(k,o,.68,138.6,.6,.7);horn(k,o,1.26,110,1.3,.8);horn(k,o,1.26,130.8,1.3,.4);for(const a of [0,.6,1.2,1.32])drum(k,o,a,50,1.1);k.room(o,.45,2.7)}],
    rise:[1.9,1,.5,(k,o)=>{k.air(o,0,1.15,t=>200+4600*(t/1.15)**3,.25,t=>1*(t/1.15)**2.4);for(const f of [58.3,87.3,116.5])for(let i=0;i<1.15*R;i++){const t=i/R;o[i]+=Math.sin(6.283*f*t+1.5*Math.sin(6.283*f*2*t))*.16*(t/1.15)**2}drum(k,o,1.15,52,1.4);k.ring(o,1.15,steel(k,330,.07,.7));k.room(o,.42,2.5)}],
    bell:[2,2,.42,(k,o)=>{k.ring(o,0,[[131,.4,1.9],[262,.6,1.6],[312,.5,1.3],[393,.3,1.1],[524,.5,.9],[789,.25,.6],[1070,.2,.4],[1420,.14,.3],[2210,.1,.16]].flatMap(([f,a,d])=>[[f,a,d],[f*1.003,a*.6,d]]));k.air(o,0,.03,()=>2400,.7,t=>.7*Math.exp(-t*140));k.room(o,.25,2)}],
    slap:[.25,5,.5,(k,o)=>{k.thump(o,0,k.rng(230,290),105,.12,1);k.air(o,0,.03,()=>1500,.7,t=>1*Math.exp(-t*120));k.ring(o,0,[[k.rng(410,470),.25,.06]]);k.room(o,.14)}],
    whistle:[.6,2,.26,(k,o)=>{let p=0;for(let i=0;i<.42*R;i++){const t=i/R,e=Math.min(1,t*50)*Math.min(1,(.42-t)*18),w=Math.sin(6.283*31*t);p+=6.283*(2750+110*w)/R;o[i]+=(Math.sin(p)+.3*Math.sin(p*1.31))*e*(.65+.35*w)*.7}k.air(o,0,.42,()=>3000,.3,t=>.4*Math.min(1,t*50)*Math.min(1,Math.max(0,.42-t)*18));k.room(o,.3,2)}],
    plane:[2.7,2,.45,(k,o)=>{let p=0,q=0;for(let i=0;i<2.7*R;i++){const t=i/R,s=1.13-.2/(1+Math.exp(-(t-1.3)*5)),e=hump(2.7,.48)(t);p+=6.283*78*s/R;q+=6.283*79.3*s/R;let x=0;for(let m=1;m<13;m++)x+=(Math.sin(p*m)+Math.sin(q*m))/m**.9*(m%3?1:1.5);o[i]+=x*.2*e}k.air(o,0,2.7,()=>520,.6,t=>.8*hump(2.7,.48)(t),0);k.hard(o,1.3)}],
    drum:[.5,4,.6,(k,o)=>{drum(k,o,0,k.rng(68,72),1);k.room(o,.2,1.3)}],
    tom:[.35,4,.42,(k,o)=>{drum(k,o,0,k.rng(112,122),1);k.room(o,.2)}],
    snare:[.35,4,.34,(k,o)=>{k.thump(o,0,240,175,.1,.6);k.air(o,0,.22,()=>3400,1,t=>.8*Math.exp(-t*24),2);k.air(o,0,.16,()=>1700,.6,t=>.6*Math.exp(-t*30));k.room(o,.18)}],
    hat:[.09,4,.12,(k,o)=>{k.air(o,0,.08,()=>7100,1,t=>Math.exp(-t*75),2)}],
  };
  // One take, evened out so that the loudest point is exactly what the table says and both ends are silent.
  function take(name,n){const [len,,loud,f]=MADE[name],k=studio(n*977+name.length*131+name.charCodeAt(0)*7+name.charCodeAt(1)),o=k.tape(len);f(k,o);let z=0,y=0,m=0;for(let i=0;i<o.length;i++){const x=o[i];y=x-z+.9965*y;z=x;o[i]=y*Math.min(1,i/24);m=Math.max(m,Math.abs(o[i]))}const g=loud/(m||1),e=Math.min(1500,o.length>>2);for(let i=0;i<o.length;i++)o[i]*=g*Math.min(1,(o.length-i)/e);return o}
  // Blows, shots and blasts are real recordings, sounds/<name><take>.mp3 (tools/foley.py). What is made above stands in until they are loaded.
  const REC={sword:11,fall:5,stone:4,rocks:4,bow:4,arrow:4,pick:4,coin:4,ready:4,build:4,club:4,slap:4,squash:4,boom:4,bigboom:2,cannon:3,musket:4,rifle:4,heavy:3,fire:4,magic:4,laser:3,sling:4,horn:3};
  return{R,MADE,REC,take};
})();
if(typeof module!=='undefined')module.exports=FOLEY;
