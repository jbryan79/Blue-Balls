// Driver script (npm run drive -- "start beginner" "script qa/drive/crowd.js" "fire 1500" "shot crowd"): a crowded mid-campaign fight.
// In plain words: jumps to level 14 with strong guns and drops a mixed crowd of balls in front of the player, so a screenshot shows
// whether a busy fight is still easy to read.
(()=>{
 const d=blueballs.debug;d.setLevel(14,999);d.setRank(4);d.setShield(99);
 const kinds=['beta','stinky','hairy','splitter','shitty','beta','swollen','beta'];
 for(let i=0;i<14;i++)d.spawn(kinds[i%kinds.length],(i%5-2)*5,(i%3-1)*3.5,-26-i*5);
 return blueballs.targets.length;
})()
