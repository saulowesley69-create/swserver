// GERADOR ESPECIALIZADO: muitas candidatas por fase, bot mede a dificuldade, ficam so as mais dificeis (todas com solucao)
const fs=require('fs');const LV=require('./js/levels.js');const {DX,DY,reflect,simulate,initialM,solutionM}=LV;
const g0=fs.readFileSync('gen_hard.js','utf8');eval(g0.slice(g0.indexOf('function trace('),g0.indexOf('function make(')));
const af=fs.readFileSync('add_feats.js','utf8');eval(af.slice(af.indexOf('let seed='),af.indexOf('const out=[]')).replace('let seed=','var seed=').replace(/^const /gm,'var ').replace(/;const /g,';var '));
const N=150,K=+(process.env.K||6);
const P=i=>i===0?3:Math.round(5+22*Math.pow((i-1)/(N-2),1.05));
const req=i=>i===0?2:Math.min(P(i),4+Math.floor(i/10));
const size=i=>{const p=P(i);return p<=6?[6,8]:p<=9?[7,9]:p<=12?[8,10]:p<=16?[8,12]:p<=20?[9,13]:[10,14];};
LV.tryGen.P=i=>{const s=size(i),p=P(i),nf=i>=4?Math.min(2,1+Math.floor(i/60)):0,nr=i>=8?Math.min(3,1+Math.floor(i/45)):0;
 return {w:s[0],h:s[1],nm:p+nf+nr,orbs:0,walls:i<3?0.08:0.30,fixed:i>=4,rot:i>=8,crystals:Math.min(9,2+Math.floor(p/3))};};
function base(i,salt){
 const want=P(i);
 for(let t=0;t<40000;t++){
  const L=LV.tryGen(i,i*7919+t*131+salt*104729+17,0);if(!L)continue;
  L.cells=L.cells.map(r=>typeof r==='string'?r:r.join(''));
  if(Math.abs(L.sol.length-want)>1||L.fixed.length>3||L.rot.length>4)continue;
  L.rot=L.rotSol.map(r=>({x:r.x,y:r.y,t:3-r.t}));L.par=L.sol.length;L.cap=L.par;
  const main=trace(L,solutionM(L));let orbs=0,ok=false,lb=0;const R=req(i);
  for(let k=0;k<60;k++){
   if(simulate(L,initialM(L)).win||!simulate(L,solutionM(L)).win)break;
   const r=solveUpTo(L,R+2,1.2e7);                       // o bot procura atalhos ate um pouco acima do minimo exigido
   if(r&&r.budget){lb=r.B;ok=r.B>=Math.min(R,7);break;}
   if(!r){lb=R+3;ok=true;break;}
   if(r.cost>=R){lb=r.cost;ok=true;break;}
   const alt=[...trace(L,r.m)].filter(c=>!main.has(c)&&L.cells[Math.floor(c/L.w)][c%L.w]===' ');
   if(!alt.length)break;
   const c=alt[Math.floor(alt.length*((k*0.618+0.3)%1))],cy=Math.floor(c/L.w),cx=c%L.w;
   const useOrb=i>=6&&orbs<Math.min(8,1+Math.floor(i/12));
   L.cells[cy]=L.cells[cy].slice(0,cx)+(useOrb?'o':'#')+L.cells[cy].slice(cx+1);if(useOrb)orbs++;
  }
  if(ok)return {L,lb};
 }
 return null;
}
function feats(L,i){const w=Math.floor(i/15),f=[];seed=i*977+Math.floor(L.w*31+L.h)+7;
 const want=(wf,p)=>w===wf||(w>wf&&rnd()<(w>=8?.55:p));
 if(w>=1){oneway(L,1+Math.floor(rnd()*(w>=5?3:2)));f.push('mao');}
 if(want(7,.0)){if(splitter(L)&&playerSplit(L))f.push('duploJogador');if(xcrystal(L))f.push('cristal2');}
 if(want(2,.45)){if(splitter(L))f.push('duplo');}
 if(want(3,.4)){if(door(L))f.push('porta');}
 if(want(4,.4)){if(turner(L,1+Math.floor(rnd()*2)))f.push('girador');}
 if(want(5,.4)){if(portal(L))f.push('portal');}
 if(want(6,.4)){if(switcher(L))f.push('interruptor');}
 return f;}
function score(L,lb,f){const s=L.cells.join('');const cnt=ch=>s.split(ch).length-1;
 return lb*1.0+L.par*0.45+L.rot.length*0.35+L.fixed.length*0.15+cnt('c')*0.3+cnt('o')*0.15+f.length*0.6+(L.w*L.h)*0.01;}
module.exports={base,feats,score,ok,LV};
if(require.main===module){
const out=[],t0=Date.now();let tested=0,dropped=0;
for(let i=0;i<N;i++){
 let best=null;
 for(let k=0;k<(i<3?1:K);k++){
  const b=base(i,k);tested++;if(!b){dropped++;continue;}
  const L=JSON.parse(JSON.stringify(b.L));const f=feats(L,i);
  if(!ok(L)){dropped++;continue;}                       // impossivel de verdade: fora
  const r=LV.decode(LV.encode(L,''));if(!r.L){dropped++;continue;}
  const sc=score(L,b.lb,f);if(!best||sc>best.sc)best={L,sc,lb:b.lb,f};
 }
 if(!best)throw new Error('sem fase '+i);
 out.push(best);
 if(i%10==0)console.log('fase',i+1,'espelhos',best.L.par,'jogadas>=',best.lb,best.f.join('+')||'-','nota',best.sc.toFixed(1),((Date.now()-t0)/1000).toFixed(0)+'s');
}
// ordem suave dentro de cada mundo (o mundo define as pecas), mundos em sequencia
const fin=[];for(let w=0;w<N/15;w++){const g=out.slice(w*15,w*15+15);const first=w===0?[g.shift()]:[];g.sort((a,b)=>a.sc-b.sc);fin.push(...first,...g);}
fs.writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(fin.map(p=>LV.encode(p.L,'')))+';\n');
console.log('testadas',tested,'descartadas',dropped,'ok',((Date.now()-t0)/1000).toFixed(0)+'s');

}
