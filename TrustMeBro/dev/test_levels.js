const E=require('./js/engine.js'),L=require('./js/levels.js');const TS=16;
// cada solucao: funcao (W, s) -> input. s = estado livre do bot
const cx=W=>(W.player.x+5)/TS, gnd=W=>W.player.ground;
const jumpAt=(list)=>{ // list de [x, holdSecs]
  return (W,s)=>{s.i=s.i||0;const inp={right:true};const j=list[s.i];
    if(s.hold>0){s.hold-=1/60;inp.jump=true;if(s.hold<=0)s.i++;}
    else if(j&&cx(W)>=j[0]&&gnd(W)){s.hold=j[1];inp.jump=true;}
    return inp;};
};
const path=(steps)=>(W,s)=>{ // steps: [xJump, xLand]
  s.k=s.k||0; const x=cx(W); const st=steps[s.k]; const inp={};
  if(!st) return {right:true};
  if(st.go!==undefined){ if(Math.abs(x-st.go)<0.25&&gnd(W)){s.k++;return {};} return {right:x<st.go,left:x>st.go}; }
  if(s.air){ s.h-=1/60; inp.jump=s.h>0; inp.right=x<st[1]; inp.left=x>st[1]+0.6;
    if(gnd(W)&&s.h<0.3){ s.air=false; s.k++; } return inp; }
  const dr=st[1]>st[0]; if(dr){ if(x<st[0]-0.05) return {right:true}; if(x>st[0]+0.4) return {left:true}; } else { if(x>st[0]+0.05) return {left:true}; if(x<st[0]-0.4) return {right:true}; }
  if(gnd(W)){ s.air=true; s.h=.45; return {jump:true,right:dr,left:!dr}; }
  return {};
};
const S={
 1: jumpAt([[13.0,.5]]),
 2: (W,s)=>{ // vai pra direita, porta foge pra 1, volta, foge pra 15, depois 28
   const d=W.door; return {right:d.x/TS>cx(W), left:d.x/TS<cx(W)-0.6}; },
 3: (W,s)=>{ // pula, bate no bloco e cai? sobe no bloco depois
   s.t=(s.t||0)+1/60; const x=cx(W); const inp={right:true};
   if(x>=11.5&&x<11.9&&gnd(W)){inp.jump=true;} if(s.held&&!gnd(W)&&W.player.vy<0) inp.jump=true; s.held=inp.jump;
   return inp;},
 4: (W,s)=>{ const x=cx(W);const inp={right:true}; if(x>=13.3&&x<13.6&&gnd(W)) {inp.jump=true; s.f=3;} else if(s.f>0){s.f--;inp.jump=true;} return inp;},
 5: (W,s)=>{ const x=cx(W); s.t=(s.t||0)+1/60; if(W.pauseBtn.state==='shake'||W.pauseBtn.state==='fall') return {left:true}; return {right:true}; },
 6: (W,s)=>{ const x=cx(W);const inp={right:true};
   if(!s.a&&x>=10.2&&gnd(W)){s.a=1;s.h=.5;} if(s.a===1&&x>=15.5&&gnd(W)){s.a=2;s.h=.5;}
   if(s.h>0){s.h-=1/60;inp.jump=true;} if(s.a===1&&x>=15.8&&!gnd(W)) inp.right=false; return inp;},
 7: (W,s)=>({left:true}),
 8: jumpAt([[9.4,.5],[22.4,.5]]),
 9: (W,s)=>{ // desviar dos numeros: anda e para; pula buraco
   const x=cx(W); s.t=(s.t||0)+1/60; const inp={right:true};
   if(x>=16.0&&gnd(W)&&!s.j){s.j=.5;} if(s.j>0){s.j-=1/60;inp.jump=true;}
   return inp;},
 10:(W,s)=>{ const x=cx(W); const sw=W.swapped; const inp=sw?{left:true}:{right:true};
   if(x>=14.0&&gnd(W)&&!s.j){s.j=.5} if(s.j>0){s.j-=1/60;inp.jump=true} return inp;},
 11:(W,s)=>{ const x=cx(W); if(x<8) return {right:true}; if(W.lockDoor) return {}; return {right:true}; },
 12:(W,s)=>{ // anda devagar: para antes de cada letra, espera cair
   const x=cx(W); s.w=s.w||0; const stops=[6.3,11.3,16.3]; s.k=s.k||0;
   if(s.k<3&&x>=stops[s.k]){ s.w+=1/60; if(s.w<0.05) return {}; if(s.w<0.25) return {right:true}; if(s.w<1.6) return {left:true}; s.k++; s.w=0; }
   return {right:true};},
 13:(W,s)=>{ const x=cx(W);const inp={right:true};
   const saw=W.projs.find(p=>p.kind==='saw'&&p.vx<0); if(saw&&saw.x-W.player.x<40&&saw.x-W.player.x>0&&gnd(W)){inp.jump=true;s.h=.4}
   if(s.h>0){s.h-=1/60;inp.jump=true;} return inp;},
 14: path([[9.3,10.7],[10.8,12.2],[12.4,14.3],[14.3,16.5],[16.5,17.8],[18.2,20.6],[20.8,23.4]]),
 15: path([[17.9,20.6],{go:25.4},[20.8,17.6],[14.7,13.0],[13.4,15.8],[15.4,12.6],{go:14.8},{go:16.5},[17.9,20.6]]),
 16:(W,s)=>({right:true}),
 17:(W,s)=>{ const x=cx(W);const inp={right:true}; const pts=[4.7,8.7,12.7,16.7,20.7]; s.k=s.k||0;
   if(s.h>0){s.h-=1/60;inp.jump=true;} else if(s.k<pts.length&&x>=pts[s.k]&&gnd(W)){s.h=.45;inp.jump=true;s.k++;} return inp;},
 18:(W,s)=>{ const x=cx(W);const inp={right:true}; s.k=s.k||0;
   if(s.h>0){s.h-=1/60;inp.jump=true;}
   else if(s.k===0&&x>=10.2&&gnd(W)){s.h=.5;inp.jump=true;s.k=1;}
   else if(s.k===1&&x>=15.3&&gnd(W)&&W.player.y<190){s.h=.5;inp.jump=true;s.k=2;}
   if(s.k===1&&!gnd(W)&&x>14) inp.right=false;
   return inp;},
 19:(W,s)=>{ const x=cx(W);const inp={right:true};
   if(W.pauseBtn.state==='shake'||(W.pauseBtn.state==='fall')) return {left:true};
   s.k=s.k||0; if(s.h>0){s.h-=1/60;inp.jump=true;}
   else if(s.k===0&&x>=10.5&&gnd(W)){s.h=.45;inp.jump=true;s.k=1;}
   else if(s.k===1&&x>=17.3&&gnd(W)){s.h=.5;inp.jump=true;s.k=2;}
   return inp;},
 20:jumpAt([[18.8,.5]]),
};
let fails=0;
for(let i=0;i<L.length;i++){
  const W=E.create(L[i]); const s={}; let t=0, res='timeout';
  for(;t<40;t+=1/60){E.step(W,1/60,S[i+1]?S[i+1](W,s):{}); if(W.won){res='win';break;} if(W.dead){res='dead('+W.events.filter(e=>e.type==='death').map(e=>e.why)+') x='+cx(W).toFixed(1);break;}}
  if(res!=='win')fails++;
  console.log('fase',i+1,res,t.toFixed(1)+'s');
}
console.log('falhas',fails);
