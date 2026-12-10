// Driver script (node .claude/skills/run-blue-balls/driver.mjs "start beginner" "script qa/drive/closeup.js" "wait 400" "shot closeup"):
// a lineup of every ball type parked close to the camera, so a screenshot shows the ball surface (shading, rim light, detail).
// In plain words: the balls are spawned near the player and almost stopped, then the screenshot is a still life.
(()=>{
 const d=blueballs.debug;d.setLevel(20,999);d.setShield(99);
 d.hook('onSpawn',e=>{e.speed=e.vz=.0001;});
 const row=[['beta',-9,2.6],['hairy',-3,2.8],['splitter',3,2.8],['swollen',9,2.6],['stinky',-9,-3.6],['shitty',-3,-3.6],['beta',3,-3.4],['big',10,-4]];
 for(const [type,x,y] of row)d.spawn(type,x,y,-22);
 return blueballs.targets.length;
})()
