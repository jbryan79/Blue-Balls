// Driver script: hold fire on the boss only for about 20 s of real time and log its health, so a slow fight can be explained.
// Usage: npm run drive -- "start hard" "eval window.bossLevel=10" "script qa/drive/boss.js" "script qa/drive/bossdps.js"
// Each entry is seconds:step:health:shots fired:shots that hit. It crosses over during a wind-up and charge, like a player would.
// In plain words: a robot shoots only the boss and writes down its health every second, to show how fast the boss really loses health.
(async()=>{
 const A=blueballs,d=A.debug,E=id=>document.getElementById(id),t0=performance.now(),out=[];let next=0,step='';
 const lean=k=>{if(k===step)return;if(step)d.key(step,false);step=k;if(k)d.key(k,true);};
 d.key(' ',true);
 while(performance.now()-t0<20000&&A.state.mode==='playing'){
  await new Promise(r=>requestAnimationFrame(r));const s=d.boss.state;if(!s.alive)break;d.setShield(99);
  const t=A.targets[s.index],ar=E('arena').getBoundingClientRect();E('scene').dispatchEvent(new PointerEvent('pointermove',{clientX:ar.left+t.x,clientY:ar.top+t.y,bubbles:true}));
  lean(s.mode==='windup'||s.mode==='charge'?(s.side>0?'a':'d'):'');
  const sec=(performance.now()-t0)/1000;if(sec>=next){next+=1;out.push(sec.toFixed(0)+':'+s.mode+':'+Math.round(s.hp)+':'+A.state.shots+':'+A.state.hits);}
 }
 lean('');d.key(' ',false);const s=d.boss.state;
 return {seconds:+((performance.now()-t0)/1000).toFixed(1),left:s.alive?Math.round(s.hp)+'/'+s.maxHp:'beaten',damage:d.weaponStats().damage,cooldown:d.weaponStats().cooldown,log:out.join(' ')};
})()
