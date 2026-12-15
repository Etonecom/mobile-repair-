const fs=require('fs'),vm=require('vm'),assert=require('assert');
const context={console,TextEncoder,Uint8Array,Date,Intl,crypto:{subtle:{digest:async()=>new Uint8Array(32).buffer}}};
for(const file of ['js/config.js','js/utils.js','js/ledger.js','js/export.js']){
  vm.runInNewContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
const api=vm.runInNewContext('({shift,sum,net,esc,canEdit,exportModel})',context);
assert.equal(api.shift('2026-12-31',1),'2027-01-01');
assert.equal(api.shift('2027-01-01',-1),'2026-12-31');
assert.equal(api.sum([{type:'in',amount:120},{type:'out',amount:20},{type:'in',amount:'5'}],'in'),125);
assert.equal(api.net([{type:'in',amount:120},{type:'out',amount:20}]),100);
assert.equal(api.esc('<img a="x">'),'&lt;img a=&quot;x&quot;&gt;');
context.uid='u1';
assert.equal(api.canEdit({uid:'u1'}),true);
assert.equal(api.canEdit({uid:'u2'}),false);
assert.equal(api.canEdit({uid:'rec'}),true);
const exportData=api.exportModel([{date:'2026-12-01',type:'in',amount:100},{date:'2026-12-01',type:'out',amount:25},{date:'2026-12-03',type:'in',amount:50}]);
assert.deepEqual(exportData.months,['2026-12']);
assert.deepEqual(exportData.groups['2026-12']['2026-12-01'],{income:100,expense:25});
assert.deepEqual(exportData.groups['2026-12']['2026-12-03'],{income:50,expense:0});
console.log('invariants: passed');
