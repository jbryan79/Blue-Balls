// Runs a node script with extra environment variables, the same way on every shell.
// Usage: node qa/with-env.cjs NAME=value [NAME=value ...] <script.js> [args ...]
// In plain words: some checks need a setting switched on first (for example "pretend the player asked for less motion").
// This tiny helper switches the settings on and then starts the check, so the same command works on Windows, Mac and Linux.
'use strict';
const path=require('path');
const args=process.argv.slice(2);
while(args.length&&/^[A-Z_][A-Z0-9_]*=/.test(args[0])){const a=args.shift(),i=a.indexOf('=');process.env[a.slice(0,i)]=a.slice(i+1);}
if(!args.length){console.error('with-env: no script given');process.exit(1);}
const script=path.resolve(args.shift());
process.argv=[process.argv[0],script,...args];
require(script);
