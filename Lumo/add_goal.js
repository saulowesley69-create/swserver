// coloca o receptor no fim do caminho da luz: a fase so passa se a luz fechar o circuito
global.window=global;require('./js/data.js');const LV=require('./js/levels.js');const {simulate,initialM,solutionM}=LV;
const setc=(L,x,y,ch)=>{L.cells[y]=L.cells[y].slice(0,x)+ch+L.cells[y].slice(x+1);};
const out=[];let fail=0;
for(let i=0;i<LV.TOTAL;i++){const L=JSON.parse(JSON.stringify(LV.getLevel(i)));let done=L.cells.join('').indexOf('G')>=0;
 const r=simulate(L,solutionM(L));const m=solutionM(L);
 for(const pts of r.beams){if(done)break;
  const cells=[];for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k];const n=Math.round(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))*2);for(let j=1;j<=n;j++){const cx=Math.floor(a[0]+(b[0]-a[0])*j/n),cy=Math.floor(a[1]+(b[1]-a[1])*j/n);const l=cells[cells.length-1];if(cx>=0&&cy>=0&&cx<L.w&&cy<L.h&&(!l||l[0]!==cx||l[1]!==cy))cells.push([cx,cy]);}}
  {const a=pts[pts.length-2],b=pts[pts.length-1];if(a&&b){const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);const wx=Math.floor(b[0]+dx*0.5),wy=Math.floor(b[1]+dy*0.5);
   if(wx>=0&&wy>=0&&wx<L.w&&wy<L.h&&L.cells[wy][wx]==='#'){const L2=JSON.parse(JSON.stringify(L));setc(L2,wx,wy,'G');if(simulate(L2,solutionM(L2)).win&&!simulate(L2,initialM(L2)).win){Object.assign(L,L2);done=true;}}}}
  for(let k=cells.length-1;k>=Math.max(1,cells.length-10)&&!done;k--){const [x,y]=cells[k];if(L.cells[y][x]!==' '||m[y][x]||(x===L.src.x&&y===L.src.y))continue;
   const L2=JSON.parse(JSON.stringify(L));setc(L2,x,y,'G');if(simulate(L2,solutionM(L2)).win&&!simulate(L2,initialM(L2)).win){Object.assign(L,L2);done=true;}}}
 if(!done){for(const pts of r.beams){if(done)break;const p=pts[pts.length-1],q=pts[pts.length-2];if(!q)continue;const dx=Math.sign(p[0]-q[0]),dy=Math.sign(p[1]-q[1]);
   for(let back=0;back<10&&!done;back++){const x=Math.floor(p[0]-dx*(0.5+back)),y=Math.floor(p[1]-dy*(0.5+back));if(x<0||y<0||x>=L.w||y>=L.h)continue;if(L.cells[y][x]!=='c'||(L.cells.join('').split('c').length-1)<2)continue;
    const L2=JSON.parse(JSON.stringify(L));setc(L2,x,y,'G');if(simulate(L2,solutionM(L2)).win&&!simulate(L2,initialM(L2)).win){Object.assign(L,L2);done=true;}}}}
 if(!done){const m2=solutionM(L);for(let y=0;y<L.h&&!done;y++)for(let x=0;x<L.w&&!done;x++){if(!(L.cells[y][x]===' '||L.cells[y][x]==='#')||m2[y][x]||(x===L.src.x&&y===L.src.y))continue;const L2=JSON.parse(JSON.stringify(L));setc(L2,x,y,'G');if(simulate(L2,solutionM(L2)).win&&!simulate(L2,initialM(L2)).win){Object.assign(L,L2);done=true;}}}
 if(!done)fail++;out.push(LV.encode(L,''));}
require('fs').writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(out)+';\n');console.log('fases',out.length,'sem receptor',fail);
