// Deterministic logic-only balance probe. Run through driver.mjs "script qa/balance-player.js".
// --baseline serves commit 914bf1b from git without touching the working tree.
// Set window.BB_BALANCE={trials:10,tiers:['expert'],owned:true} with a preceding eval command.
// These accelerated simulations are not real-GPU performance measurements or proof of human difficulty.
(async()=>{
 const A=blueballs,D=document,E=id=>D.getElementById(id),config=window.BB_BALANCE||{},rows=[],realRandom=Math.random;
 const order=['shield','rate','damage','bore','pierce','pulse','combo'];
 for(const tier of config.tiers||['beginner','intermediate','hard','expert']){
  for(let trial=0;trial<(config.trials||10);trial++){
   let seed=1234+trial;
   Math.random=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
   if(A.state.mode==='upgrade'){D.querySelector('.upgrade-card')?.click();if(!E('shop').hidden)E('shop-continue').click();}
   A.debug.setMode('over');A.debug.setQuality('off');
   A.debug.setOwned(config.owned?{trigger:3,promotion:2,dense:3,seeker:1,plating:3,pulsecell:1}:{});
   A.setDifficulty(tier);E('start-run').click();A.debug.key(' ',true);
   let frames=0;
   // Aiming every fourth 180 Hz simulation frame matches the real-time player's sampling.
   for(;frames<270000&&A.level<=40;frames++){
    if(A.state.mode==='over')break;
    if(A.state.mode==='upgrade'&&!E('shop').hidden){E('shop-continue').click();A.debug.key(' ',true);} // Pit Stop: buy nothing, continue
    else if(A.state.mode==='upgrade'){
     const pick=order.map(id=>A.offers.indexOf(id)).find(i=>i>=0);
     D.querySelectorAll('.upgrade-card')[pick??0].click();A.debug.key(' ',true);
    }
    if(A.state.mode==='paused')A.debug.setMode('playing');
    if(frames%4===0){
     const ar=E('arena').getBoundingClientRect(),t=A.targets.filter(t=>!t.resolved&&t.phase!=='red'&&t.phase!=='warn'&&t.z<-4).sort((a,b)=>b.z-a.z)[0];
     if(t)E('scene').dispatchEvent(new PointerEvent('pointermove',{clientX:ar.left+t.x,clientY:ar.top+t.y,bubbles:true}));
    }
    A.debug.tick(1/180);
    // Let Chrome process control messages between levels and keep the test responsive.
    if(frames%1800===0)await new Promise(r=>setTimeout(r,0));
   }
   A.debug.key(' ',false);rows.push({tier,trial,owned:!!config.owned,level:A.level,won:!!A.state.won,kills:A.state.kills,shield:A.state.shield,seconds:Math.round(frames/180),timedOut:frames>=270000});
  }
 }
 Math.random=realRandom;A.debug.setMode('over');
 return {kind:'accelerated-logic-simulation',rows};
})()
