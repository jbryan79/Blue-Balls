// BLUE BALLS QA gate: syntax check + region-marker check + headless-Chrome gameplay smoke.
// Usage: node qa/check.js [--no-browser]   (CHROME=<path> overrides the browser; BB_WINDOW=390,844 sets the window; BB_CHROME_FLAGS='--force-prefers-reduced-motion' adds flags)
// Exit code 1 on any FAIL. Prints one PASS/FAIL line per check.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),http=require('http'),{spawn}=require('child_process'),os=require('os');
const root=path.resolve(__dirname,'..');
let failed=0;
const report=(ok,msg)=>{console.log((ok?'PASS':'FAIL')+' '+msg);if(!ok)failed++;};

// 1. Syntax: the inline game script must parse.
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const m=html.match(/<script>([\s\S]*?)<\/script>/);
if(!m)report(false,'syntax: inline <script> not found');
else{try{new vm.Script(m[1],{filename:'index.html'});report(true,'syntax: inline script parses');}catch(e){report(false,'syntax: '+e.message);}}

// 2. Region markers: every workstream block exists exactly once with matching start/end. J (store and vault) and K (now the blue ball family) were added by core-seams,
// L (blue ball variants) by the variants task.
// In plain words: the game file is split into labelled parts, one per feature. This check makes sure every part, including the shop, the
// blue ball family part and the new part for the special blue balls, is there once and in order, and that the game still offers its read-only bank info.
// M (comfort settings, threat rings, effect control), N (phone controls), O (encounter director) and P (onboarding, unlock cards, enemy
// intros) were added by the gameplay polish milestone.
// R (pit stop: the shop inside a run) was added by the run-shop task.
for(const L of 'ABCDEFGHIJKLMNOPQR'){
 const pairs=[[`// ==== REGION ${L}:`,`// ==== END ${L} ====`],[`/* ==== CSS ${L} ==== */`,`/* ==== END CSS ${L} ==== */`],[`<!-- ==== HTML ${L} ==== -->`,`<!-- ==== END HTML ${L} ==== -->`]];
 for(const [a,b] of pairs){const na=html.split(a).length-1,nb=html.split(b).length-1,ia=html.indexOf(a),ib=html.indexOf(b);
  if(na!==1||nb!==1||ia>ib)report(false,`regions: ${a} / ${b} must appear once each, in order (found ${na}/${nb})`);}
}
report(true,'regions: all markers present once and ordered');

// 3. Public API shape: the getters tooling depends on must stay present in source.
for(const g of ['ready','state','level','quota','warp','weaponRank','weapon','spawned','perks','offers','targets','perf','timeScale','rig','debug','difficulty','difficulties','spawnIn','stage','fxTier','bank'])
 if(!new RegExp(`get ${g}\\(\\)`).test(html))report(false,`api: getter ${g} missing from gameApi`);
report(true,'api: all expected getters present');

// 3b. Hit-stop constants (perf pass 1): big kill .45/40 ms, shield hit .55/60 ms, pulse .25/80 ms.
for(const [what,re] of [['big kill','hitStop(.45,.04)'],['shield hit','hitStop(.55,.06)'],['pulse','hitStop(.25,.08)']])
 if(!html.includes(re))report(false,`hit-stop: ${what} is not ${re}`);
report(true,'hit-stop: softened constants in place');

if(process.argv.includes('--no-browser')){process.exit(failed?1:0);}

// 4. Headless Chrome smoke via qa/harness.html served over http (file:// iframes are cross-origin in Chrome).
const chrome=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>fs.existsSync(p));
if(!chrome){report(false,'browser: Chrome not found (set CHROME=<path>)');process.exit(1);}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const url=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,url==='/'?'index.html':url);
 if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
server.listen(0,'127.0.0.1',()=>{
 const port=server.address().port,profile=fs.mkdtempSync(path.join(os.tmpdir(),'bb-qa-'));
 const args=['--headless=new','--no-sandbox','--disable-gpu-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required',
  // A 1.5 device scale factor gives the adaptive pixel ratio a notch to step down to (at 1.0 there is nothing below the floor).
  `--user-data-dir=${profile}`,'--enable-logging=stderr','--v=0','--virtual-time-budget=900000','--force-device-scale-factor=1.5',`--window-size=${process.env.BB_WINDOW||'1300,760'}`,...(process.env.BB_CHROME_FLAGS||'').split(' ').filter(Boolean),'--dump-dom',`http://127.0.0.1:${port}/qa/harness.html`];
 // Async spawn: a sync spawn would block this event loop and the http server could never answer Chrome.
 const child=spawn(chrome,args,{stdio:['ignore','pipe','pipe']});const r={stdout:'',stderr:'',error:null};
 child.stdout.on('data',d=>r.stdout+=d);child.stderr.on('data',d=>r.stderr+=d);
 const killer=setTimeout(()=>{r.error=new Error('Chrome timed out after 300 s');child.kill();},300000);
 child.on('error',e=>{r.error=e;});
 child.on('close',()=>{clearTimeout(killer);finish();});
 function finish(){
 server.close();try{fs.rmSync(profile,{recursive:true,force:true});}catch{}
 if(r.error){report(false,'browser: '+r.error.message);process.exit(1);}
 const dom=r.stdout||'',pre=dom.match(/<pre id="results">([\s\S]*?)<\/pre>/);
 const lines=pre?pre[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').split('\n').filter(Boolean):[];
 if(!lines.length)report(false,'browser: harness produced no results (dom bytes '+dom.length+')');
 else if(lines[lines.length-1]!=='DONE')report(false,'browser: harness was cut off before DONE (virtual time budget or a hang)');
 for(const l of lines){if(/^FAIL/.test(l))failed++;console.log(l);}
 const consoleErrors=(r.stderr||'').split('\n').filter(l=>/ERROR:CONSOLE/.test(l)&&!/setPointerCapture|AudioContext|autoplay/i.test(l));
 if(consoleErrors.length){report(false,'console: '+consoleErrors.length+' error(s)');for(const l of consoleErrors.slice(0,8))console.log('  '+l.replace(/^.*ERROR:CONSOLE/,'CONSOLE'));}
 else report(true,'console: no page errors');
 process.exit(failed?1:0);
 }
});
