const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const lg of ['pt','en']){const c=await b.newContext({viewport:{width:312,height:520},screen:{width:312,height:520},deviceScaleFactor:3,isMobile:true,hasTouch:true,locale:lg==='pt'?'pt-BR':'en-US'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/functions/v1/api',r=>r.fulfill({json:{err:'x'},headers:{'access-control-allow-origin':'*'}}));
await p.route('**/js/game.js',r=>{let s=fs.readFileSync('/home/claude/lumo/js/game.js','utf8');const i=s.lastIndexOf('})();');s=s.slice(0,i)+`;window.__s={mapa:()=>buildLevels(),titulo:()=>toTitle(),capa:()=>$('bCapa')?$('bCapa').click():0,editor:n=>{load(n);const code=LV.encode(L);save.custom=[{id:'x1',n:'${lg==='pt'?'Labirinto de luz':'Light maze'}',code,dr:null,ok:0,t:1}];toTitle();edOpen('x1')},prof:()=>$('bProf').click(),win:()=>winScreen()};save.pname='Planeglint';save.nameReg=1;save.lang='${lg}';save.stars=Array.from({length:67},(_,i)=>i%7===3?2:3);save.coins=1240;applyLang();`+s.slice(i);r.fulfill({body:s,contentType:'text/javascript'})});
await p.goto('http://127.0.0.1:8767/index.html');await p.waitForTimeout(1300);await p.addStyleTag({content:'#achPop,#toast,#tutB,#tutH,.toast{display:none!important}'});
const tut=async()=>{for(let k=0;k<8;k++){const v=await p.evaluate(()=>{const b=document.getElementById('tutB');if(b&&getComputedStyle(document.getElementById('tutOk')).display!='none'&&b.style.display==='block'){document.getElementById('tutOk').click();return 1}return 0});if(!v)break;await p.waitForTimeout(80)}};
const S=n=>p.screenshot({path:`/home/claude/loja2/c_${n}_${lg}.png`});
await p.evaluate(()=>__s.titulo());await p.waitForTimeout(400);await S('titulo');

const css=()=>p.addStyleTag({content:'#achPop,#toast,#tutB,#tutH,.toast{display:none!important}'});
const novo=async()=>{await p.evaluate(()=>localStorage.clear());await p.goto('http://127.0.0.1:8767/index.html');await p.waitForTimeout(1300);await css()};
for(const n of [73,88,103,133]){await novo();await p.evaluate(n=>{__lumo.load(n)},n);await p.waitForTimeout(350);await tut();await p.evaluate(()=>__lumo.solve());let q=null;for(let k=0;k<70;k++){const im=await p.screenshot();if(await p.evaluate(()=>document.getElementById('sWin').classList.contains('on')))break;q=im;await p.waitForTimeout(30)}fs.writeFileSync(`/home/claude/loja2/c_f${n+1}_${lg}.png`,q);if(n===73){await p.waitForTimeout(3200);await S('vitoria')}}
await novo();await p.evaluate(()=>__s.mapa());await p.waitForTimeout(700);await S('mapa');
await novo();await p.evaluate(()=>__s.editor(28));await p.waitForTimeout(700);await S('editor');
await novo();await p.evaluate(()=>{__s.titulo();__s.prof()});await p.waitForTimeout(600);await S('perfil');
await c.close()}await b.close()})().catch(e=>{console.log('FALHOU',e.message.slice(0,400))});
