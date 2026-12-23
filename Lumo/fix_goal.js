global.window=global;require('./js/data.js');const G=require('./gen_mega.js');const LV=G.LV;const fs=require('fs');
const D=window.LUMO_DATA.slice();const ag=fs.readFileSync('add_goal.js','utf8');
for(let i=0;i<D.length;i++){if(LV.decode(D[i]).L.cells.join('').includes('G'))continue;
 for(let salt=50;salt<120;salt++){const b=G.base(i,salt);if(!b)continue;const L=JSON.parse(JSON.stringify(b.L));G.feats(L,i);if(!G.ok(L))continue;
  // tenta receptor
  window.LUMO_DATA=[LV.encode(L,'')];delete require.cache[require.resolve('./js/levels.js')];
  const tmp='/tmp/one.js';fs.writeFileSync(tmp,'window.LUMO_DATA='+JSON.stringify(window.LUMO_DATA)+';');
  const {execSync}=require('child_process');fs.writeFileSync('/tmp/ag.js',ag.replace("require('./js/data.js')","require('/tmp/one.js')").replace("require('./js/levels.js')","require('/home/claude/lumo/js/levels.js')").replace("'js/data.js'","'/tmp/one_out.js'"));
  const o=execSync('node /tmp/ag.js').toString();if(o.includes('sem receptor 0')){const s=fs.readFileSync('/tmp/one_out.js','utf8');D[i]=JSON.parse(s.slice(s.indexOf('['),s.lastIndexOf(']')+1))[0];console.log('arrumada',i+1,'salt',salt);break;}}}
fs.writeFileSync('js/data.js','window.LUMO_DATA='+JSON.stringify(D)+';\n');
