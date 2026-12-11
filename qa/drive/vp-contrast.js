// Driver script for the visual pass: a quick copy of the gate's background contrast measurement, for use while changing the scenery.
// Usage: npm run drive -- "start intermediate" "script qa/drive/vp-contrast.js"
// It measures the same 80 numbers as the contrast check in qa/harness.html (same scene, regions, frame count and reference colours),
// reads the floors out of that file, and reports the tightest margins. The gate's own check is the one that counts; this is only faster.
// The driver runs at about the same canvas size as the gate (1284x665 against 1280x680), so numbers differ slightly from the gate's.
// In plain words: after a change to the tunnel, this tells you in half a minute whether the background is still dark enough behind
// the blue balls and red shots, without waiting for the whole test run.
(async()=>{
 const d=blueballs.debug,src=await (await fetch('/qa/harness.html')).text();
 const BASELINE=JSON.parse(src.slice(src.indexOf('const BASELINE=[')+15,src.indexOf(']];',src.indexOf('const BASELINE=['))+2).replace(/\s+/g,''));
 const MIN=BASELINE[0].map((_,i)=>{const v=BASELINE.map(r=>r[i]),lo=Math.min(...v),hi=Math.max(...v);return Math.min(lo-2*(hi-lo),lo*.8);});
 d.measure(true);d.clearField(true);
 const BALL=[0x25,0x8c,0xff],SHOT=[0xff,0x47,0x3e],REGIONS=[['centre',.5,.5],['wall',.72,.5]],SIDE=.12,FRAMES=16,TIERS=['off','high'];
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),got=[],names=[],means=[];
 for(const tier of TIERS){d.setQuality(tier);
  for(let s=0;s<10;s++){d.setStage(s);d.tick(.04,2,true);const sum=REGIONS.map(()=>[0,0,0]);
   for(let k=0;k<FRAMES;k++){d.tick(.04,1,true);REGIONS.forEach((r,i)=>{const c=d.samplePixels(r[1],r[2],SIDE);for(let j=0;j<3;j++)sum[i][j]+=c[j]/FRAMES;});}
   REGIONS.forEach((r,i)=>{got.push(dist(sum[i],BALL),dist(sum[i],SHOT));names.push(tier+'/stage'+s+'/'+r[0]+'/ball',tier+'/stage'+s+'/'+r[0]+'/shot');means.push(sum[i].map(Math.round).join(','),'');});}}
 d.clearField(false);d.measure(false);d.setStage(0);
 const rows=got.map((v,i)=>({name:names[i],got:+v.toFixed(1),floor:+MIN[i].toFixed(1),margin:+(v-MIN[i]).toFixed(1),mean:means[i]||means[i-1]}));
 const bad=rows.filter(r=>r.margin<0),tight=[...rows].sort((a,b)=>a.margin-b.margin).slice(0,6);
 return {count:got.length,failing:bad.length,bad,tight,values:got.map(v=>Math.round(v)).join(' '),stage0:rows.filter(r=>r.name.includes('stage0/'))};
})()
