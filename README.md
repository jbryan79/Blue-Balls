# BLUE BALLS — Alpha vs Beta

A standalone, endless 3D first-person arcade shooter. Destroy every blue BETA to clear each level. Single balls are labeled `BETA`; blue clusters are labeled `BETAS`, and each cluster member is worth 5× normal points. Red balls are friendly `ALPHAS`; shooting one deducts 150 points. Levels add targets, grow clusters, and send more ALPHAS through the lane. Enemy speed is capped so higher levels remain playable.

Every 50 BETA kills upgrades the gun: Rapid Fire, Heavy Rounds, Overdrive, Impact Core, then the maximum-rank Blue Ball Recycler at 250 kills. At max rank, the weapon launches visible blue BETA balls back at the swarm. Recycler power grows with level to keep pace with the increasing challenge.

Older, tougher `HAIRY BLUE BALLS` begin appearing at Level 5. They are visibly bristled, labeled, and take multiple hits. Their armor increases with each level, up to a cap, while max-rank weapon power also grows. There is no final level or victory screen; play continues until your shield runs out.

Open `index.html` directly or serve this folder with a local static server. The only runtime dependency is the locally bundled Three.js file in `vendor/`; the game uses no graph data, external services, application navigation, or CDN assets. Best score and sound preference save in this browser under `jab-bluefall-v1`.

Controls: mouse + hold or touch-drag to aim and fire; WASD to dodge; arrows to aim; E to pulse; P or Escape to pause. The pulse destroys all active blue targets, including HAIRY BLUE BALLS, and never affects ALPHAS. On mobile, use the Fire, Pulse, and Pause buttons.
