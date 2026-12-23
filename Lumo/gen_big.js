// fases com muitos espelhos: 3 no tutorial, 5 logo depois, ate ~27 no final
const LV=require('./js/levels.js');const {DX,DY,reflect,simulate,initialM,solutionM}=LV;
const src0=require('fs').readFileSync('gen_hard.js','utf8');
eval(src0.slice(src0.indexOf('function trace('),src0.indexOf('function make(')));
const P=i=>i===0?3:Math.round(5+22*Math.pow((i-1)/88,1.1));
const req=i=>i===0?2:Math.min(P(i),4+Math.floor(i/7));        // jogadas minimas provadas
const size=i=>{const p=P(i);return p<=6?[6,8]:p<=9?[7,9]:p<=12?[8,10]:p<=16?[8,12]:p<=20?[9,13]:[10,14];};
LV.tryGen.P=i=>{const s=size(i),p=P(i),nf=i>=4?Math.min(2,1+Math.floor(i/40)):0,nr=i>=8?Math.min(3,1+Math.floor(i/30)):0;
 return {w:s[0],h:s[1],nm:p+nf+nr,orbs:0,walls:i<3?0.08:0.30,fixed:i>=4,rot:i>=8,crystals:Math.min(9,2+Math.floor(p/3))};};
function make(i){
 const want=P(i);let best=null;
 for(let t=0;t<40000;t++){
  const L=LV.tryGen(i,i*7919+t*131+17,0);if(!L)continue;
  L.cells=L.cells.map(r=>typeof r==='string'?r:r.join(''));
  if(Math.abs(L.sol.length-want)>1||L.fixed.length>3||L.rot.length>4)continue;
  L.rot=L.rotSol.map(r=>({x:r.x,y:r.y,t:3-r.t}));L.par=L.sol.length;L.cap=L.par;
  const main=trace(L,solutionM(L));let orbs=0,ok=false,lb=0;const R=req(i);
  for(let k=0;k<60;k++){
   if(simulate(L,initialM(L)).win||!simulate(L,solutionM(L)).win)break;
   const r=solveUpTo(L,R-1,2e7);
   if(r&&r.budget){lb=r.B;ok=r.B>=Math.min(R,7);break;}
   if(!r){lb=R;ok=true;break;}
   const alt=[...trace(L,r.m)].filter(c=>!main.has(c)&&L.cells[Math.floor(c/L.w)][c%L.w]===' ');
   if(!alt.length)break;
   const c=alt[Math.floor(alt.length*((k*0.618+0.3)%1))],cy=Math.floor(c/L.w),cx=c%L.w;
   const useOrb=i>=6&&orbs<Math.min(8,1+Math.floor(i/8));
   L.cells[cy]=L.cells[cy].slice(0,cx)+(useOrb?'o':'#')+L.cells[cy].slice(cx+1);if(useOrb)orbs++;
  }
  if(ok)return {L,lb};
 }
 throw new Error('falhou '+i);
}
const out=[],t0=Date.now();
for(let i=0;i<90;i++){const {L,lb}=make(i);out.push({L,lb});
 if(i%5==0||i>84)console.log(i+1,'espelhos',L.par,'giram',L.rot.length,'fixos',L.fixed.length,'min jogadas >=',lb,L.w+'x'+L.h,((Date.now()-t0)/1000).toFixed(0)+'s');}
out.sort((a,b)=>(a.L.par+0.5*a.L.rot.length)-(b.L.par+0.5*b.L.rot.length));
require('fs').writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(out.map(p=>LV.encode(p.L,'')))+';\n');
console.log('curva',out.filter((p,j)=>j%6==0).map((p,j)=>(j*6+1)+':'+p.L.par+'e').join(' '),'ok');
