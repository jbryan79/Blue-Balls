// BLUE BALLS headless frame-time sample for the Blue Ball variants (task variants). Not part of the gate: run it by hand and copy the table
// into qa/perf.md. Usage: node qa/perf-variants.js [seconds]   (CHROME=<path> overrides the browser; BB_MUTE=1 turns sound off;
// BB_ORDER=hive,recycler,... picks the weapons and their order, repeats allowed)
// It serves the repo over http, opens index.html?debug&perf=1 in headless Chrome on SwiftShader (software rendering, no virtual time, so
// performance.now() is real), and drives each weapon at rank 5 on FX high with 4 TRAITORS kept live and the fire key held. Per weapon it
// reports the game's own CPU cost per frame (blueballs.perf, last 120 frames), the measured frame rate, and the 95th-percentile frame gap.
// In plain words: this is a stopwatch for the special blue balls. It opens the game in a hidden browser that draws without a graphics card,
// holds the fire button with each blue ball for a few seconds while four TRAITORS fly around, and writes down how long each picture took.
// The numbers are slow because there is no graphics card. They are only for comparing the blue balls with each other, not for real players.
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os'),{spawn}=require('child_process');
const root=path.resolve(__dirname,'..'),seconds=Math.max(1,Number(process.argv[2])||5);
const chrome=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>fs.existsSync(p));
if(!chrome){console.error('Chrome not found (set CHROME=<path>)');process.exit(1);}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,url==='/'?'index.html':url);
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// Runs inside the page. Returns one row per weapon.
const pageScript=secs=>`(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>requestAnimationFrame(r));
 for(let i=0;i<600&&!(window.blueballs&&blueballs.ready);i++)await sleep(50);
 const A=blueballs,V=A.debug.variants,E=id=>document.getElementById(id),rows=[];
 A.debug.setQuality('high');
 // SwiftShader is slow enough that the adaptive pixel ratio steps down mid-sample (each step resizes the render targets: a one-off long
 // frame). Feed it slow fake frames first so every weapon is measured at the same settled ratio.
 for(let i=0;i<4;i++)A.debug.step(50,40);${process.env.BB_MUTE?"if(E('sound').getAttribute('aria-pressed')==='true')E('sound').click();":''}
 const field=()=>{for(let r=0;r<2;r++)for(let c=0;c<5;c++)A.debug.spawn(c%2?'hairy':'beta',(c-2)*6,(r-.5)*6,-40,{custom:true,uncounted:true});};
 for(const id of ${JSON.stringify((process.env.BB_ORDER||'recycler,fivespread,orbiter,hive,sweaty').split(','))}){
  if(A.state.mode==='playing')A.debug.setMode('over');
  A.debug.setOwned({fivespread:1,orbiter:1,hive:1,sweaty:1});A.debug.equip(id);A.setDifficulty('beginner');E('start-run').click();await sleep(100);
  V.arena();A.debug.setRank(5);field();A.debug.key(' ',true);
  let minT=9,maxH=0,frames=0;const gaps=[];
  const keep=()=>{const ts=A.targets;let tr=0;for(const t of ts)if(t.kind==='TRAITOR'&&!t.resolved)tr++;for(let k=tr;k<4;k++)A.debug.spawn('TRAITOR',-12+k*8,7,-50);
   const others=ts.filter(t=>!t.resolved&&t.kind!=='TRAITOR');if(others.length<3)field();else{const ar=E('arena').getBoundingClientRect(),t=others[0];E('scene').dispatchEvent(new PointerEvent('pointermove',{clientX:ar.left+t.x,clientY:ar.top+t.y,bubbles:true}));}
   A.debug.setShield(99);};
  const warm=performance.now()+1000;while(performance.now()<warm){keep();await raf();}
  A.resetPerf();let last=performance.now();const end=last+${secs}*1000;
  while(performance.now()<end){keep();await raf();const now=performance.now();gaps.push(now-last);last=now;frames++;
   let tr=0;for(const t of A.targets)if(t.kind==='TRAITOR'&&!t.resolved)tr++;minT=Math.min(minT,tr);maxH=Math.max(maxH,V.state.hives);}
  A.debug.key(' ',false);gaps.sort((a,b)=>a-b);const p=A.perf;
  rows.push({id,cpuAvg:p.avgMs,cpuWorst:p.worstMs,fps:frames/${secs},p95:gaps[Math.floor(gaps.length*.95)]||0,minTraitors:minT,maxHives:maxH,px:A.state.pixelRatio,calls:p.drawCalls,shots:A.state.shots,failed:V.state.failed.join(',')});
 }
 A.debug.setMode('over');A.debug.setOwned({});A.debug.setQuality('off');
 return rows;
})()`;
server.listen(0,'127.0.0.1',async()=>{
 const port=server.address().port,profile=fs.mkdtempSync(path.join(os.tmpdir(),'bb-perf-'));
 const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',
  `--user-data-dir=${profile}`,'--remote-debugging-port=0','--force-device-scale-factor=1.5','--window-size=1300,760',`http://127.0.0.1:${port}/index.html?debug&perf=1`],{stdio:'ignore'});
 const done=code=>{try{child.kill();}catch{}server.close();setTimeout(()=>{try{fs.rmSync(profile,{recursive:true,force:true});}catch{}process.exit(code);},500);};
 try{
  let devPort=null;for(let i=0;i<200&&!devPort;i++){await sleep(100);try{devPort=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];}catch{}}
  if(!devPort)throw new Error('Chrome never opened its DevTools port');
  let page=null;for(let i=0;i<100&&!page;i++){await sleep(100);const list=await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();page=list.find(t=>t.type==='page'&&t.url.includes('index.html'));}
  if(!page)throw new Error('game page not found');
  const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  const reply=new Promise((r,j)=>{ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id!==1)return;if(d.result&&d.result.exceptionDetails)j(new Error(d.result.exceptionDetails.text+' '+JSON.stringify(d.result.exceptionDetails.exception||{})));else r(d.result.result.value);};});
  ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:pageScript(seconds),awaitPromise:true,returnByValue:true}}));
  const rows=await Promise.race([reply,sleep(120000+seconds*12000).then(()=>{throw new Error('timed out');})]);
  console.log(`Headless Chrome, SwiftShader (software GL), FX high, ?debug&perf=1, window 1300x760 at device scale 1.5, ${seconds} s per weapon after 1 s warm-up.`);
  console.log('| weapon | CPU avg ms | CPU worst ms | fps | frame gap p95 ms | TRAITORS live (min) | hives (max) | pixel ratio | draw calls |');
  console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for(const r of rows)console.log(`| ${r.id} | ${r.cpuAvg.toFixed(2)} | ${r.cpuWorst.toFixed(1)} | ${r.fps.toFixed(1)} | ${r.p95.toFixed(1)} | ${r.minTraitors} | ${r.maxHives} | ${r.px} | ${r.calls} |${r.failed?' failed: '+r.failed:''}`);
  ws.close();done(0);
 }catch(e){console.error('perf-variants: '+(e&&e.message||e));done(1);}
});
