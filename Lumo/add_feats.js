// coloca as pecas novas nas fases ja prontas, por mundo, sem quebrar a solucao
global.window=global;require('./js/data.js');const LV=require('./js/levels.js');const {DX,DY,reflect,simulate,initialM,solutionM}=LV;
let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};const pick=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function walk(L){const m=solutionM(L);const st=[],cnt={};let x=L.src.x,y=L.src.y,d=L.src.d;const seen={};
 for(let n=0;n<600;n++){const nx=x+DX[d],ny=y+DY[d];if(nx<0||ny<0||nx>=L.w||ny>=L.h)break;const c=L.cells[ny][nx];if(c==='#')break;x=nx;y=ny;const k=x+','+y+','+d;if(seen[k])break;seen[k]=1;
  const din=d;if(m[y][x])d=reflect(m[y][x],d);st.push({x,y,din,dout:d,c,m:m[y][x]});cnt[x+','+y]=(cnt[x+','+y]||0)+1;}
 st.forEach(s=>s.n=cnt[s.x+','+s.y]);return st;}
const setc=(L,x,y,ch)=>{L.cells[y]=L.cells[y].slice(0,x)+ch+L.cells[y].slice(x+1);};
const isRot=(L,x,y)=>L.rot.some(r=>r.x===x&&r.y===y);
const ok=L=>simulate(L,solutionM(L)).win&&!simulate(L,initialM(L)).win;
const clone=L=>JSON.parse(JSON.stringify(L));
const straight=(L,st,from,to)=>st.slice(from,to).map((s,i)=>Object.assign({i:i+from},s)).filter(s=>s.c===' '&&!s.m&&s.n===1&&s.din===s.dout&&!(s.x===L.src.x&&s.y===L.src.y));
function oneway(L,k){const st=walk(L);for(const s of shuffle(straight(L,st,1,st.length)).slice(0,k))setc(L,s.x,s.y,'>v<^'[s.din]);}
function turner(L,k){let done=0;for(const s of shuffle(walk(L).filter(s=>s.m&&s.n===1&&s.dout===(s.din+1)%4&&!isRot(L,s.x,s.y)))){if(done>=k)break;
  const L2=clone(L);setc(L2,s.x,s.y,'R');L2.sol=L2.sol.filter(q=>!(q.x===s.x&&q.y===s.y));L2.fixed=L2.fixed.filter(q=>!(q.x===s.x&&q.y===s.y));
  if(ok(L2)&&L2.sol.length>=1){Object.assign(L,L2);done++;}}return done;}
function splitter(L){const st=walk(L);const main=new Set(st.map(s=>s.x+','+s.y));main.add(L.src.x+','+L.src.y);const m=solutionM(L);
 for(const s of shuffle(straight(L,st,1,Math.floor(st.length*.8)))){for(const ch of shuffle(['S','Z'])){const L2=clone(L);setc(L2,s.x,s.y,ch);const r=simulate(L2,solutionM(L2));if(r.hitOrb||r.beams.length<2)continue;
  const br=r.beams[1];const cells=[];for(let k=1;k<br.length;k++){const a=br[k-1],b=br[k];const n=Math.round(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])));for(let j=1;j<=n;j++){const cx=Math.floor(a[0]+(b[0]-a[0])*j/n),cy=Math.floor(a[1]+(b[1]-a[1])*j/n);cells.push([cx,cy]);}}
  const cand=cells.slice(2).filter(([cx,cy])=>cx>=0&&cy>=0&&cx<L.w&&cy<L.h&&L2.cells[cy][cx]===' '&&!m[cy][cx]&&!main.has(cx+','+cy));
  if(!cand.length)continue;const [cx,cy]=pick(cand);setc(L2,cx,cy,'c');if(ok(L2)){Object.assign(L,L2);return true;}}}return false;}
function door(L){const st=walk(L);const sts=straight(L,st,1,st.length);if(sts.length<3)return false;
 for(let t=0;t<30;t++){const a=pick(sts),b=pick(sts);if(b.i-a.i<3)continue;const L2=clone(L);setc(L2,a.x,a.y,'b');setc(L2,b.x,b.y,'D');if(ok(L2)){Object.assign(L,L2);return true;}}return false;}

function portal(L){const st=walk(L);
 for(let t=0;t<40;t++){const a=Math.floor(rnd()*st.length);let c=a;while(c+1<st.length&&st[c+1].din===st[a].din&&st[c+1].dout===st[a].din&&st[c+1].c===' '&&!st[c+1].m&&st[c+1].n===1)c++;
  const A=st[a];if(!(A.c===' '&&!A.m&&A.n===1&&A.din===A.dout))continue;if(c-a<3)continue;const C=st[c];
  const L2=clone(L);setc(L2,A.x,A.y,'P');setc(L2,C.x,C.y,'P');for(let k=a+1;k<c;k++)if(rnd()<.6||k===a+1)setc(L2,st[k].x,st[k].y,'#');
  if(ok(L2)){Object.assign(L,L2);return true;}}return false;}
function switcher(L){const st=walk(L);const sts=straight(L,st,1,st.length);if(sts.length<3)return false;const main=new Set(st.map(s=>s.x+','+s.y));
 for(let t=0;t<30;t++){const a=pick(sts),b=pick(sts);if(b.i-a.i<3)continue;const L2=clone(L);setc(L2,a.x,a.y,'T');setc(L2,b.x,b.y,'F');
  let e=0;for(const s of shuffle(st.slice())){if(e>=2)break;for(const dd of [0,1,2,3]){const x=s.x+DX[dd],y=s.y+DY[dd];if(x<0||y<0||x>=L.w||y>=L.h||main.has(x+','+y)||L2.cells[y][x]!==' ')continue;setc(L2,x,y,'E');e++;break;}}
  if(ok(L2)){Object.assign(L,L2);return true;}}return false;}
function playerSplit(L){for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const ch=L.cells[y][x];if(ch==='S'||ch==='Z'){const L2=clone(L);setc(L2,x,y,' ');L2.sol.push({x,y,t:ch==='S'?3:4});if(ok(L2)){Object.assign(L,L2);return true;}}}return false;}
function xcrystal(L){const m=solutionM(L);const c=[];for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)if(L.cells[y][x]===' '&&!m[y][x]&&!(x===L.src.x&&y===L.src.y))c.push([x,y]);
 for(const [x,y] of shuffle(c)){const L2=clone(L);setc(L2,x,y,'X');if(ok(L2)){Object.assign(L,L2);return true;}}return false;}
const out=[];const stats={};
for(let i=0;i<90;i++){const L=clone(LV.getLevel(i));const w=Math.floor(i/15);const f=[];
 const lv=i%15;
 if(w>=1){oneway(L,w===1?1+(lv>6?1:0):1+Math.floor(rnd()*2));f.push('mao');}
 if(w>=2&&(w===2||rnd()<.7)){if(splitter(L))f.push('duplo');}
 if(w>=3&&(w===3||rnd()<.6)){if(door(L))f.push('porta');}
 if(w>=4&&(w===4||rnd()<.6)){if(turner(L,w===4?1+(lv>7?1:0):1))f.push('girador');}
 if(!ok(L))throw new Error('quebrou '+i);
 stats[i]=f.join('+');out.push(LV.encode(L,''));}
require('fs').writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(out)+';\n');
for(let w=0;w<6;w++)console.log('mundo',w+1,Array.from({length:15},(_,k)=>stats[w*15+k]||'-').join(' | '));
