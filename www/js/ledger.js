/* Data logic: totals, ownership rule, recurring expenses, delete */

const sum=(l,t)=>l.filter(e=>e.type===t).reduce((a,e)=>a+(+e.amount||0),0);
const net=l=>sum(l,'in')-sum(l,'out');
const canEdit=e=>!e.uid||e.uid===uid||e.uid==='rec';
async function applyRec(){
  if(!loaded||!recs.length)return;const t=today(),ym=t.slice(0,7);let ch=false;const todo=[];
  const items=recs.map(r=>{
    const last=r.last||(applied[r.id+'-'+ym]?t:shift(ym+'-01',-1));
    if(last>=t)return Object.assign({},r,{last});
    const from=[shift(last,1),shift(t,-62)].sort().pop(),f=r.freq||'m';
    for(let s=from;s<=t;s=shift(s,1)){
      const w=new Date(s+'T12:00:00').getDay();
      const due=f==='d'?!(r.skip||[]).includes(w):f==='w'?w===+r.day:s.slice(8)===pad(Math.min(+r.day||1,28));
      if(due)todo.push({s,r});
    }
    ch=true;return Object.assign({},r,{last:t});
  });
  if(!ch)return;recs=items;
  for(const x of todo){try{await db.collection('entries').doc('rec-'+x.r.id+'-'+x.s).set({type:'out',pay:'cash',amount:+x.r.amount,note:x.r.note+' (ቋሚ)',by:'ቋሚ ወጪ',uid:'rec',date:x.s,ts:Date.now()})}catch(e){}}
  try{await db.doc('shop/recurring').set({items,applied:{}})}catch(e){}
}
async function delEntry(id){
  if(delId!==id){delId=id;setTimeout(()=>{if(delId===id){delId=null;update()}},4000);return update()}
  delId=null;const row=entries.find(e=>e.id===id);if(!row||!canEdit(row))return;const o=Object.assign({},row);delete o.id;
  try{await db.collection('entries').doc(id).delete();bar('ተሰረዘ',()=>db.collection('entries').doc(id).set(o))}catch(e){say('አልተሰረዘም')}
}
