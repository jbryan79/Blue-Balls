// Paste into DevTools on index.html?debug. Plain ES2020; prints PASS/FAIL lines and a summary.
(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms)),bb=window.blueballs;let fails=0;
 const log=(ok,msg)=>{if(!ok)fails++;console.log((ok?'%cPASS ':'%cFAIL ')+msg,ok?'color:#3a3':'color:#d33');};
 if(!bb||!bb.debug){console.log('%cFAIL needs the page opened with ?debug (or window.__BB_DEBUG__=true) before load','color:#d33');return;}
 const scene=document.getElementById('scene'),box=document.getElementById('arena').getBoundingClientRect(),budget=matchMedia('(pointer:coarse)').matches?33:16;
 log(bb.ready,'game ready');if(!bb.ready)return;
 if(bb.state.mode!=='playing'){document.getElementById('start-run').click();await sleep(100);}
 log(bb.state.mode==='playing','run started (mode '+bb.state.mode+')');
 await sleep(2000);
 const fireAt=async t=>{const x=box.left+t.x,y=box.top+t.y;
  scene.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,bubbles:true,pointerId:1}));await sleep(30);
  scene.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));await sleep(90);
  scene.dispatchEvent(new KeyboardEvent('keyup',{key:' ',bubbles:true,cancelable:true}));await sleep(30);};
 const targets=bb.targets.filter(t=>!t.resolved&&t.x>0&&t.y>0&&t.x<box.width&&t.y<box.height);
 log(targets.length>0,targets.length+' on-screen target(s) found');
 for(const t of targets){if(bb.state.mode!=='playing')break;await fireAt(t);}
 log(bb.state.shots>0&&bb.state.hits>0,'hits '+bb.state.hits+' of '+bb.state.shots+' shots');
 const before=bb.state.shield;bb.debug.damage();await sleep(120);
 log(bb.state.shield===before-1,'debug.damage() dropped shield '+before+' -> '+bb.state.shield);
 const p=bb.perf;log(p.frames>0&&p.avgMs<budget,'perf avg '+p.avgMs.toFixed(2)+' ms (budget '+budget+' ms), worst '+p.worstMs.toFixed(1)+' ms, '+p.drawCalls+' draw calls');
 document.getElementById('pause').click();await sleep(100);
 log(bb.state.mode==='paused','paused (mode '+bb.state.mode+')');
 console.log(fails?'%cSUMMARY: '+fails+' FAIL':'%cSUMMARY: all PASS',fails?'color:#d33;font-weight:bold':'color:#3a3;font-weight:bold');
})();
