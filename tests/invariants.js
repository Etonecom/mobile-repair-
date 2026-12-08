const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context={console,TextEncoder,Uint8Array,Date,Intl,crypto:{subtle:{digest:async()=>new Uint8Array(32).buffer}}};
for(const file of ['js/config.js','js/utils.js','js/ledger.js']){
  vm.runInNewContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
const api=vm.runInNewContext('({shift,sum,net,esc,canEdit})',context);
assert.equal(api.shift('2026-12-31',1),'2027-01-01');
assert.equal(api.shift('2027-01-01',-1),'2026-12-31');
assert.equal(api.sum([{type:'in',amount:120},{type:'out',amount:20},{type:'in',amount:'5'}],'in'),125);
assert.equal(api.net([{type:'in',amount:120},{type:'out',amount:20}]),100);
assert.equal(api.esc('<img a="x">'),'&lt;img a=&quot;x&quot;&gt;');
context.uid='u1';
assert.equal(api.canEdit({uid:'u1'}),true);
assert.equal(api.canEdit({uid:'u2'}),false);
assert.equal(api.canEdit({uid:'rec'}),true);
console.log('invariants: passed');
