// Real-GPU, headed, real-time auto-played run of BLUE BALLS. Logs per-level frame timing, time scale, pixel ratio and growth counters.
// Usage: node bb-longrun.js <url> <tier> <maxLevel> <maxSeconds>
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
// Usage: node qa/play-campaign.cjs [url] [FX tier] [max level] [seconds]
// BB_DIFF=expert BB_PIN=1: performance run; omit BB_PIN for an unassisted difficulty run.
// BB_OWNED=1 buys every permanent combat upgrade in the isolated browser profile.
const [url='http://127.0.0.1:8766/index.html?debug&perf=1',tier='high',maxLevel='40',maxSeconds='900']=process.argv.slice(2);
const chrome=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find(p=>fs.existsSync(p));
if(!chrome){console.error('Chrome not found');process.exit(1);}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pageScript=`(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms)),raf=()=>new Promise(r=>requestAnimationFrame(r));
 for(let i=0;i<600&&!(window.blueballs&&blueballs.ready);i++)await sleep(50);
 const A=blueballs,E=id=>document.getElementById(id),out={tier:'${tier}',levels:[],events:[],long:[]};
 A.debug.setQuality('${tier}');out.tierApplied=A.fxTier;out.dpr=devicePixelRatio;out.win=[innerWidth,innerHeight];
 for(let i=0;i<200&&A.state.mode!=='playing';i++)await sleep(50);
 try{const probe=new AudioContext();await sleep(300);out.probeAudio=probe.state+' @'+probe.currentTime.toFixed(2);out.soundBtn=E('sound')&&E('sound').getAttribute('aria-pressed');out.boxAtStart=E('perf').textContent.split('\\n')[2];probe.close();}catch(e){out.probeAudio='err '+e.message;}
 const t0=performance.now(),end=t0+${Number(maxSeconds)}*1000;
 let last=performance.now(),lvl=A.level,px=A.state.pixelRatio,fxT=A.fxTier,f=0;
 let cur=null;const open=()=>{A.resetPerf();cur={level:A.level,stage:A.stage.name,gaps:[],slow:0,maxEnemies:0,t:Math.round((performance.now()-t0)/1000)};};
 const close=()=>{const g=cur.gaps.slice().sort((a,b)=>a-b),n=g.length,p=A.perf,box=E('perf').textContent.replace(/\\n/g,' | ');
  out.levels.push({level:cur.level,stage:cur.stage,atSec:cur.t,frames:n,p50:+(g[n>>1]||0).toFixed(1),p95:+(g[Math.floor(n*.95)]||0).toFixed(1),p99:+(g[Math.floor(n*.99)]||0).toFixed(1),max:+(g[n-1]||0).toFixed(1),
   over25:g.filter(v=>v>25).length,over40:g.filter(v=>v>40).length,slowPct:+(100*cur.slow/Math.max(1,n)).toFixed(1),cpuAvg:+p.avgMs.toFixed(2),cpuWorst:+p.worstMs.toFixed(1),maxEnemies:cur.maxEnemies,
   px:A.state.pixelRatio,fx:A.fxTier,dom:document.querySelectorAll('*').length,heapMB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,box});};
 open();A.debug.key(' ',true);
 while(performance.now()<end&&A.level<=${Number(maxLevel)}){
  await raf();const now=performance.now(),gap=now-last;last=now;f++;
  const mode=A.state.mode;
  if(mode==='upgrade'&&!document.getElementById('shop').hidden){document.getElementById('shop-continue').click();A.debug.key(' ',true);continue;} // Pit Stop: buy nothing, continue
  if(mode==='upgrade'){const order=['shield','rate','damage','bore','pierce','pulse','combo'],pick=order.map(id=>A.offers.indexOf(id)).find(i=>i>=0);const b=document.querySelectorAll('.upgrade-card')[pick??0];if(b)b.click();A.debug.key(' ',true);continue;}
  if(mode==='paused'){out.invalidFocus=true;out.events.push({t:Math.round(now-t0),level:lvl,ev:'paused (focus='+document.hasFocus()+', hidden='+document.hidden+'), resuming'});A.debug.setMode('playing');A.debug.key(' ',true);await raf();last=performance.now();continue;}
  if(mode!=='playing'){out.events.push({t:Math.round(now-t0),ev:'mode '+mode});break;}
  if(A.level!==lvl){close();lvl=A.level;open();}
  const ts=A.timeScale,n=A.debug.enemies;cur.gaps.push(gap);if(ts<1)cur.slow++;if(n>cur.maxEnemies)cur.maxEnemies=n;
  if(gap>40)out.long.push({t:Math.round(now-t0),level:lvl,gap:Math.round(gap),enemies:n,ts:+ts.toFixed(2),warp:+A.warp.toFixed(2),px:A.state.pixelRatio});
  if(A.state.pixelRatio!==px){out.events.push({t:Math.round(now-t0),level:lvl,ev:'px '+px+' -> '+A.state.pixelRatio});px=A.state.pixelRatio;}
  if(A.fxTier!==fxT){out.events.push({t:Math.round(now-t0),level:lvl,ev:'fx '+fxT+' -> '+A.fxTier});fxT=A.fxTier;}
  if(f%4===0){${process.env.BB_PIN?'A.debug.setShield(99);':''}const ts2=A.targets.filter(t=>!t.resolved&&t.z<-4);
   if(ts2.length){ts2.sort((a,b)=>b.z-a.z);const t=ts2[0],ar=E('arena').getBoundingClientRect();E('scene').dispatchEvent(new PointerEvent('pointermove',{clientX:ar.left+t.x,clientY:ar.top+t.y,bubbles:true}));}}
 }
 close();A.debug.key(' ',false);out.seconds=Math.round((performance.now()-t0)/1000);out.kills=A.state.kills;out.weapon=A.weapon;out.won=!!A.state.won;out.level=A.level;out.difficulty=A.difficulty;out.pinned=${!!process.env.BB_PIN};out.validFocus=!out.invalidFocus;
 return out;
})()`;
(async()=>{
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'bb-long-'));
 const child=spawn(chrome,['--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling',
  `--user-data-dir=${profile}`,'--remote-debugging-port=0','--start-maximized','--new-window',url],{stdio:'ignore'});
 const done=code=>{try{child.kill();}catch{}setTimeout(()=>{try{fs.rmSync(profile,{recursive:true,force:true});}catch{}process.exit(code);},800);};
 try{
  let devPort=null;for(let i=0;i<200&&!devPort;i++){await sleep(100);try{devPort=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0];}catch{}}
  if(!devPort)throw new Error('Chrome never opened its DevTools port');
  let page=null;for(let i=0;i<100&&!page;i++){await sleep(100);const list=await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();page=list.find(t=>t.type==='page'&&t.url.includes('index.html'));}
  if(!page)throw new Error('game page not found');
  const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  const errors=[];
  const waiters={};const call=(id,method,params)=>new Promise(r=>{waiters[id]=r;ws.send(JSON.stringify({id,method,params}));});
  const reply=new Promise((r,j)=>{ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&waiters[d.id]){waiters[d.id](d.result||{exceptionDetails:d.error,result:{value:null}});delete waiters[d.id];return;}
   if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.text);
   if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'||d.params.type==='warning'))errors.push(d.params.type+': '+d.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,300));
   if(d.id!==1)return;if(d.result&&d.result.exceptionDetails)j(new Error(d.result.exceptionDetails.text+' '+JSON.stringify(d.result.exceptionDetails.exception||{})));else r(d.result.result.value);};});
  ws.send(JSON.stringify({id:2,method:'Runtime.enable'}));
  // Real (trusted) mouse click on Start so the audio context runs, as it does for a player.
  let initial;for(let attempt=0;attempt<20;attempt++){initial=(await call(100+attempt,'Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{for(let i=0;i<600&&!(window.blueballs&&blueballs.ready);i++)await new Promise(r=>setTimeout(r,50));blueballs.setDifficulty('${process.env.BB_DIFF||'intermediate'}');${process.env.BB_OWNED?"blueballs.debug.setOwned({trigger:3,promotion:2,dense:3,seeker:1,plating:3,pulsecell:1});":''}const b=document.getElementById('start-run');b.scrollIntoView();const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`}));if(!initial.exceptionDetails&&initial.result?.value)break;await sleep(150);}if(initial.exceptionDetails)throw new Error(JSON.stringify(initial.exceptionDetails));const rect=initial.result.value;
  for(const type of ['mousePressed','mouseReleased'])await call(type==='mousePressed'?4:5,'Input.dispatchMouseEvent',{type,x:rect.x,y:rect.y,button:'left',clickCount:1});
  ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:pageScript,awaitPromise:true,returnByValue:true}}));
  const out=await Promise.race([reply,sleep((Number(maxSeconds)+90)*1000).then(()=>{throw new Error('timed out');})]);
  out.consoleErrors=errors;
  console.log(JSON.stringify(out));
  ws.close();done(0);
 }catch(e){console.error('bb-longrun: '+(e&&e.message||e));done(1);}
})();
