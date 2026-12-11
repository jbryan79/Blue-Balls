// Driver script for the visual pass: a frozen late-level scene for before-and-after performance numbers that can be compared fairly.
// Usage: npm run drive -- "start hard" "eval window.vpTier='high'" "script qa/drive/vp-perf.js"      (window.vpTier: off, low or high)
// It jumps to level 22 with the fixed seed (as qa/drive/late.js does), parks every ball so the count never changes, adds twenty parked
// balls of every type, pins the quality with debug.measure (no auto-degrade, pixel ratio 1), draws 40 warm-up frames and then times three
// batches of 40 drawn frames (each frame is read back, so the time includes the GPU's work). It reports whole-frame draw calls and triangles (every pass counted), GPU geometry and texture counts, the
// median batch time per frame, and the tier, pixel ratio, degraded flag and live-ball count that a before/after pair must share.
// In plain words: builds the same busy picture every time, freezes it, and counts how much work the computer does to draw it. Run it
// before and after a change to see whether the change made the game heavier.
(()=>{
 const d=blueballs.debug,tier=window.vpTier||'high';
 d.encounter.setSeed(2026);d.setLevel(22,1);d.setRank(4);d.setShield(99);d.hook('onSpawn',e=>{e.speed=e.vz=.0001;});
 const row=[['beta',-9,2.6,-25],['hairy',-3,2.8,-25],['splitter',3,2.8,-25],['swollen',9,2.6,-25],['stinky',-9,-3.6,-25],['shitty',-3,-3.6,-25],['beta',3,-3.4,-25],['big',10,-4,-40],
  ['beta',-12,5,-50],['beta',-4,6,-50],['beta',5,6,-50],['hairy',12,5,-50],['stinky',-12,-6,-60],['shitty',-4,-7,-60],['swollen',5,-7,-60],['splitter',12,-6,-60],
  ['beta',-8,0,-80],['beta',0,1,-80],['hairy',8,0,-80],['beta',0,-2,-100]];
 for(const [type,x,y,z] of row)d.spawn(type,x,y,z);
 d.measure(true);d.setQuality(tier);d.tick(.04,40,true);
 // Each timed frame ends with a one-pixel read-back: without it the browser only queues the drawing and the clock stops before the GPU has done the work.
 const samples=[];for(let s=0;s<3;s++){const t0=performance.now();for(let i=0;i<40;i++){d.tick(.04,1,true);d.samplePixels(.5,.5,.002);}samples.push((performance.now()-t0)/40);}
 samples.sort((a,b)=>a-b);const info=d.frameInfo;d.measure(false);
 return {tier:info.tier,pixelRatio:info.pixelRatio,degraded:info.degraded,enemies:info.enemies,calls:info.calls,triangles:info.triangles,geometries:info.geometries,textures:info.textures,
  medianMs:+samples[1].toFixed(2),samplesMs:samples.map(v=>+v.toFixed(2))};
})()
