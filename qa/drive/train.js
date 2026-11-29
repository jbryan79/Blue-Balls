// Driver script: arm the first-run training on a ?debug page (which normally skips it), then press Play.
// Usage: npm run drive -- --mobile "script qa/drive/train.js" "wait 1200" "shot training"
// In plain words: makes the game behave like it does for a brand-new player, so the practice round can be looked at.
(()=>{
 const d=blueballs.debug;d.training.arm(true);document.getElementById('start-run').click();
 return d.training.state;
})()
