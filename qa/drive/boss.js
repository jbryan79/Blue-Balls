// Driver script: jump to a boss level and bring its boss in now, with a pinned shield, so a screenshot shows the fight.
// Usage: npm run drive -- "start beginner" "eval window.bossLevel=10" "script qa/drive/boss.js" "wait 2500" "shot boss"
//        (window.bossLevel defaults to 5; window.bossStep, if set, jumps its loop to 'windup', 'charge', 'hold' or 'rest')
// In plain words: skips straight to a boss fight so a picture can be taken of the boss, its health bar and its rule card.
(()=>{
 const d=blueballs.debug,level=window.bossLevel||5;d.setLevel(level,999);d.setRank(level>=10?5:2);d.setShield(99);
 const ok=d.boss.summon();if(window.bossStep)d.boss.go(window.bossStep);
 return {level:blueballs.level,summoned:ok,boss:d.boss.state};
})()
