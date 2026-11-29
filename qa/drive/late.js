// Driver script: a real late-campaign level with the real encounter director (fixed seed), strong guns and a pinned shield.
// Usage: npm run drive -- "start hard" "script qa/drive/late.js" "wait 4000" "fire 1200" "shot late"
// In plain words: jumps to level 22 so a screenshot shows what a busy late fight really looks like, with the same balls every time.
(()=>{
 const d=blueballs.debug;d.encounter.setSeed(2026);d.setLevel(22);d.setRank(4);d.setShield(99);
 return {level:blueballs.level,quota:blueballs.quota,seed:d.encounter.seed};
})()
