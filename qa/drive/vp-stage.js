// Driver script for the visual pass: shows one stage with the same four parked balls every time, so stage screenshots can be compared.
// Usage: npm run drive -- "start beginner" "eval window.vpStage=3" "script qa/drive/vp-stage.js" "wait 700" "shot stage3"
//        (run it again with another window.vpStage for the next stage; the balls are parked only once)
// In plain words: jumps the scenery to the stage you ask for and leaves a few balls hanging still at different distances, so a picture
// of each stage shows the tunnel, the balls and your hands the same way each time.
(()=>{
 const d=blueballs.debug;
 if(!window.vpParked){window.vpParked=true;d.setLevel(1,999);let own=4;d.hook('onSpawn',e=>{if(own-->0)e.speed=e.vz=.0001;});
  for(const [type,x,y,z] of [['beta',-5,2,-30],['beta',6,-1,-55],['hairy',-9,-3,-80],['beta',2,4,-110]])d.spawn(type,x,y,z);}
 d.setShield(99);
 return d.setStage(window.vpStage||0);
})()
