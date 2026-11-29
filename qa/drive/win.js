// Driver script: finish the campaign at once so the victory screen and the Hall of Fame name box can be looked at.
// Usage: npm run drive -- --mobile "start beginner" "script qa/drive/win.js" "wait 1500" "shot victory"
// In plain words: skips to the last level and pops its last two balls, so the "you won" screen shows without playing 40 levels.
(async()=>{
 const b=blueballs,d=b.debug;d.setLevel(40,2);
 for(let n=0;n<400&&b.state.mode==='playing';n++){const ts=b.targets;for(let i=ts.length-1;i>=0;i--)if(!ts[i].resolved)d.kill(i);await new Promise(r=>setTimeout(r,25));}
 return {mode:b.state.mode,won:b.state.won,score:b.state.score};
})()
