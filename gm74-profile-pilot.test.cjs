// Run: node gm74-profile-pilot.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'v51.html'),'utf8');
const piece=src.slice(src.indexOf('const gm74Enabled ='),src.indexOf('// Guard against changes during requests'));
const ctx=vm.createContext({URLSearchParams,location:{search:'?profile-pilot=1'},crypto:require('node:crypto').webcrypto,db18:{},role:2,syncAccount71:()=>({role:2}),syncLinked71:()=>({uid:'test-user'}),read11:()=>null});
vm.runInContext(piece+'\nthis.f={gm74Decision,gm74Fields,gm74QueueEntry,gm74Valid,gm74Code};',ctx);
const f=ctx.f,a={name:'C',area:'An Giang'},b={name:'Thùy',area:'An Giang'},r={...b,revision:3},q={id:'one',base:2,payload:b},known={rev:2,payload:a};
const cases=[
 ['first publish',q,null,null,b,'conflict'],
 ['new record',{...q,base:0},null,null,b,'insert'],
 ['matching version',{...q,payload:a},known,r,a,'conflict'],
 ['valid update',{...q,base:3,payload:a},known,r,a,'update'],
 ['retry after ack lost',q,known,r,b,'ack'],
 ['stale edit',{...q,base:1,payload:a},known,r,a,'conflict'],
 ['receive new data',null,known,r,a,'pull'],
 ['initial receive',null,null,r,a,'pull'],
 ['unsent local change',null,known,r,b,'conflict'],
 ['already synced',null,{rev:3,payload:b},r,b,'none'],
 ['no remote',null,null,null,a,'none'],
 ['rollback detected',null,{rev:4,payload:b},r,b,'conflict'],
];
for(const [name,p,k,remote,local,out] of cases)assert.equal(f.gm74Decision(p,k,remote,local),out,name);
assert.deepEqual(JSON.parse(JSON.stringify(f.gm74Fields({...b,pin:'123456',cccd:'secret',salary:999,image:'x'}))),b);
assert.equal(f.gm74Code('SUP01'),true);assert.equal(f.gm74Code('SL001'),false);
assert.equal(f.gm74Valid({name:'',area:'A'}),false);
const entry=f.gm74QueueEntry('SUP01',{...b,pin:'123456',cccd:'secret'});
assert.equal(entry.length,1);assert.deepEqual(JSON.parse(JSON.stringify(entry[0][1].payload)),b);assert.equal(entry[0][1].base,0);
console.log('PASS: 12 sync decisions, whitelist, code validation, empty-name guard, queue payload');
