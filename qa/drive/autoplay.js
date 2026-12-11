// Driver script: a naive real-time player for a pacing and stall check (not a balance verdict).
// Usage: npm run drive -- "start intermediate" "script qa/drive/autoplay.js"
// It aims at the nearest ball every frame with fire held, never dodges an ordinary ball, takes the first upgrade offered and fires an RPG
// when ten or more balls are live. Against a boss it does the one thing the boss asks: it crosses to the other side while the boss winds
// up and charges. It stops after 150 s of real time (window.autoLimit, in seconds, changes that) or when the run ends, and reports how
// far it got, what the director sent, and how long each boss fight took.
// In plain words: a simple robot plays the real game for a couple of minutes. It cannot tell us if the game is fun, but it shows that
// levels keep moving, that rests and rushes happen, and that nothing gets stuck.
(async()=>{
 const A=blueballs,d=A.debug,E=id=>document.getElementById(id),raf=()=>new Promise(r=>requestAnimationFrame(r));
 const t0=performance.now(),limit=(window.autoLimit||150)*1000,out={hitsTaken:0,held:0,rpgs:0,levelTimes:[],longestQuiet:0,bosses:[]};
 d.hook('onDamage',()=>out.hitsTaken++);let lvl=A.level,lvlStart=t0,quietFrom=null,fight=null,step='';
 // Boss fights are timed in game seconds (d.elapsed) as well as real ones: a software-rendered headless page can run well under real
 // time, and game seconds are what a player on a real GPU would feel.
 d.hook('onBoss',e=>{fight={name:e.kind,level:A.level,hp:e.maxHp,from:performance.now(),gameFrom:d.elapsed,hitsAtStart:out.hitsTaken};});
 d.hook('onKill',e=>{if(e.boss&&fight){out.bosses.push({name:fight.name,level:fight.level,hp:fight.hp,gameSeconds:+(d.elapsed-fight.gameFrom).toFixed(1),realSeconds:+((performance.now()-fight.from)/1000).toFixed(1),hitsTaken:out.hitsTaken-fight.hitsAtStart});fight=null;}});
 const lean=k=>{if(k===step)return;if(step)d.key(step,false);step=k;if(k)d.key(k,true);};
 d.key(' ',true);
 while(performance.now()-t0<limit){
  await raf();const mode=A.state.mode;
  if(mode==='upgrade'&&!document.getElementById('shop').hidden){document.getElementById('shop-continue').click();d.key(' ',true);continue;} // Pit Stop: buy nothing, continue
  if(mode==='upgrade'){const b=document.querySelector('.upgrade-card');if(b)b.click();d.key(' ',true);continue;}
  if(mode==='paused'){E('resume-run').click();d.key(' ',true);continue;}
  if(mode!=='playing')break;
  if(A.level!==lvl){out.levelTimes.push(+((performance.now()-lvlStart)/1000).toFixed(1));lvl=A.level;lvlStart=performance.now();}
  const ts=A.targets.filter(t=>!t.resolved&&t.z<-4);
  if(!ts.length&&A.warp===0){if(quietFrom===null)quietFrom=performance.now();}else if(quietFrom!==null){out.longestQuiet=Math.max(out.longestQuiet,+((performance.now()-quietFrom)/1000).toFixed(1));quietFrom=null;}
  if(ts.length){ts.sort((a,b)=>b.z-a.z);const t=ts[0],ar=E('arena').getBoundingClientRect();E('scene').dispatchEvent(new PointerEvent('pointermove',{clientX:ar.left+t.x,clientY:ar.top+t.y,bubbles:true}));}
  if(ts.length>=10&&A.state.pulses>0){d.key('e',true);d.key('e',false);out.rpgs++;}
  const b=d.boss.state;lean(b.alive&&(b.mode==='windup'||b.mode==='charge')?(b.side>0?'a':'d'):'');
 }
 lean('');d.key(' ',false);if(fight)out.bossUnbeaten={name:fight.name,level:fight.level,gameSeconds:+(d.elapsed-fight.gameFrom).toFixed(1),realSeconds:+((performance.now()-fight.from)/1000).toFixed(1),left:d.boss.state.hp+'/'+d.boss.state.maxHp};
 const kinds={};for(const b of d.encounter.log)kinds[b.kind]=(kinds[b.kind]||0)+1;
 return {...out,seconds:Math.round((performance.now()-t0)/1000),mode:A.state.mode,level:A.level,score:A.state.score,kills:A.state.kills,shield:A.state.shield+'/'+A.state.maxShield,weapon:A.weapon,difficulty:A.difficulty,beatsSeen:kinds};
})()
