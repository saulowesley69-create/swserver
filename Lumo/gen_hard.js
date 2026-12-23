// gera 90 fases dificeis offline: rejeita atalhos com um resolvedor e usa orbes como armadilhas
const LV=require('./js/levels.js');const {DX,DY,reflect,simulate,initialM,solutionM}=LV;
const target=i=>i<3?2+i:i<10?5:i<22?6:i<38?7:i<58?8:i<75?9:10;
LV.tryGen.P=i=>{const size=i<6?[5,6]:i<15?[6,7]:i<30?[6,8]:i<50?[7,9]:[8,10];
 return {w:size[0],h:size[1],nm:Math.min(15,target(i)+2+Math.floor(i/20)),orbs:0,walls:i<10?0.06:0.10,fixed:i>=4,rot:i>=8,crystals:Math.min(7,2+Math.floor(i/10))};};
function trace(L,m){const v=new Set();let x=L.src.x,y=L.src.y,d=L.src.d;const seen={};v.add(y*L.w+x);
 for(let n=0;n<400;n++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=L.w||ny>=L.h)break;const c=L.cells[ny][nx];if(c==='#')break;x=nx;y=ny;v.add(y*L.w+x);if(c==='o')break;const t=m[y][x];if(t){const k=x+','+y+','+d;if(seen[k])break;seen[k]=1;d=reflect(t,d);}}return v;}
// menor numero de toques ate bound; devolve matriz da solucao ou null. budget estourado => trata como "sem solucao ate aqui"
function solveUpTo(L,bound){
 const w=L.w,h=L.h,N=w*h,kind=new Int8Array(N),dec=new Int8Array(N).fill(-1),init=new Int8Array(N),lit=new Int16Array(N),seen=new Uint8Array(N*4);
 let tot=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(L.cells[y][x]==='c')tot++;
 for(const f of L.fixed){kind[f.y*w+f.x]=1;dec[f.y*w+f.x]=f.t;}
 for(const r of L.rot){kind[r.y*w+r.x]=2;init[r.y*w+r.x]=r.t;}
 const si=L.src.y*w+L.src.x;kind[si]=1;dec[si]=0;
 let nodes=0,found=null,B=0;
 function rec(x,y,d,cost,placed,got){
  if(cost>B||found||++nodes>3e6)return;
  const nx=x+DX[d],ny=y+DY[d];
  const end=()=>{if(got===tot&&tot>0){found=new Int8Array(dec);}};
  if(nx<0||ny<0||nx>=w||ny>=h||L.cells[ny][nx]==='#'){end();return;}
  const i=ny*w+nx,c=L.cells[ny][nx];if(c==='o')return;
  const sk=i*4+d;if(seen[sk]){end();return;}seen[sk]=1;
  let g=got;if(c==='c'&&lit[i]++===0)g++;
  if(dec[i]>=0){const v=dec[i];rec(nx,ny,v?reflect(v,d):d,cost,placed,g);}
  else if(kind[i]===2){for(const v of [init[i],3-init[i]]){dec[i]=v;rec(nx,ny,reflect(v,d),cost+(v!==init[i]?1:0),placed,g);dec[i]=-1;if(found)break;}}
  else{for(const v of [0,1,2]){if(v&&placed>=L.cap)continue;dec[i]=v;rec(nx,ny,v?reflect(v,d):d,cost+(v?1:0),placed+(v?1:0),g);dec[i]=-1;if(found)break;}}
  if(c==='c')lit[i]--;seen[sk]=0;
 }
 for(B=0;B<=bound;B++){rec(L.src.x,L.src.y,L.src.d,0,0,0);if(found){const m=initialM(L);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=found[y*w+x];if(v>=0&&!(x===L.src.x&&y===L.src.y))m[y][x]=v;}return {cost:B,m};}if(nodes>3e6)return {budget:true,B};}
 return null;
}
function make(i){
 for(let t=0;t<3000;t++){
  const L=LV.tryGen(i,i*7919+t*131+5,0);if(!L)continue;
  L.cells=L.cells.map(r=>typeof r==='string'?r:r.join(''));
  L.rot=L.rotSol.map(r=>({x:r.x,y:r.y,t:3-r.t}));
  L.par=L.sol.length;L.cap=L.par+(i<15?1:0);
  const T=target(i);if(L.par<T-(L.rot.length?1:0))continue;
  const main=trace(L,solutionM(L));let orbs=0,ok=false;
  for(let k=0;k<40;k++){
   if(simulate(L,initialM(L)).win||!simulate(L,solutionM(L)).win)break;
   const r=solveUpTo(L,T-1);if(r&&r.budget){ok=true;break;}
   if(!r){ok=true;break;}
   const alt=[...trace(L,r.m)].filter(c=>!main.has(c)&&L.cells[Math.floor(c/L.w)][c%L.w]===' ');
   if(!alt.length)break;
   const c=alt[Math.floor(alt.length*((k*0.618)%1))],cy=Math.floor(c/L.w),cx=c%L.w;
   const useOrb=i>=6&&orbs<Math.min(6,1+Math.floor(i/10));
   L.cells[cy]=L.cells[cy].slice(0,cx)+(useOrb?'o':'#')+L.cells[cy].slice(cx+1);if(useOrb)orbs++;
  }
  if(ok&&(i<6||orbs>0||i<12))return {L,T};
 }
 throw new Error('falhou '+i);
}
const out=[];const t0=Date.now();
for(let i=0;i<90;i++){const {L,T}=make(i);out.push(LV.encode(L,''));if(i%10==0)console.log(i,'alvo',T,'espelhos',L.par,'giram',L.rot.length,'orbes',L.cells.join('').split('o').length-1,((Date.now()-t0)/1000).toFixed(1)+'s');}
require('fs').writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(out)+';\n');console.log('ok',((Date.now()-t0)/1000).toFixed(1));
