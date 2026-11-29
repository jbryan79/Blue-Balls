// Confirms dist/BlueBalls.apk carries the game exactly as it is on disk now.
// Usage: node qa/apk-check.cjs   (npm run apk:check)
// It reads the APK as the zip file it is, takes out assets/index.html and assets/vendor/three.min.js, and compares each with the
// file in the repo byte for byte. Exit code 1 if either differs or is missing.
// In plain words: the phone app is a packed copy of the game. This opens the pack and checks the game inside is the same one that
// was just tested, not an older copy.
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),apkPath=path.join(root,'dist','BlueBalls.apk');
if(!fs.existsSync(apkPath)){console.log('FAIL apk: dist/BlueBalls.apk is missing (run npm run build:android)');process.exit(1);}
const apk=fs.readFileSync(apkPath),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// End of central directory record: signature 0x06054b50, found by scanning back from the end.
let eocd=-1;for(let i=apk.length-22;i>=Math.max(0,apk.length-70000);i--)if(apk.readUInt32LE(i)===0x06054b50){eocd=i;break;}
if(eocd<0){console.log('FAIL apk: not a zip file');process.exit(1);}
const count=apk.readUInt16LE(eocd+10);let at=apk.readUInt32LE(eocd+16);const entries={};
for(let n=0;n<count;n++){
 if(apk.readUInt32LE(at)!==0x02014b50)break;
 const method=apk.readUInt16LE(at+10),size=apk.readUInt32LE(at+20),nameLen=apk.readUInt16LE(at+28),extraLen=apk.readUInt16LE(at+30),commentLen=apk.readUInt16LE(at+32),local=apk.readUInt32LE(at+42);
 entries[apk.toString('utf8',at+46,at+46+nameLen)]={method,size,local};at+=46+nameLen+extraLen+commentLen;
}
function read(name){
 const e=entries[name];if(!e)return null;
 const start=e.local+30+apk.readUInt16LE(e.local+26)+apk.readUInt16LE(e.local+28),raw=apk.subarray(start,start+e.size);
 return e.method===0?raw:zlib.inflateRawSync(raw);
}
let failed=0;
for(const [inApk,onDisk] of [['assets/index.html','index.html'],['assets/vendor/three.min.js','vendor/three.min.js']]){
 const a=read(inApk),b=fs.readFileSync(path.join(root,onDisk)),ok=!!a&&sha(a)===sha(b);if(!ok)failed++;
 console.log((ok?'PASS':'FAIL')+' apk: '+inApk+(a?' ('+a.length+' bytes, sha256 '+sha(a).slice(0,12)+')':' is missing')+(ok?' matches ':' does not match ')+onDisk+' ('+b.length+' bytes, sha256 '+sha(b).slice(0,12)+')');
}
const st=fs.statSync(apkPath);console.log('apk: '+apkPath+'  '+Math.round(st.size/1024)+' KB  built '+st.mtime.toISOString()+'  '+count+' zip entries');
process.exit(failed?1:0);
