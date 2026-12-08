/* Today tab: balance, entry form, my entries */

function todayView(){
  if(!$('#frm')){
    $('#body').innerHTML=`<div id="miss"></div><div class="cols"><div class="col">
    <section class="card stat balance-card"><div class="section-head"><div><span class="eyebrow">${esc(me)} · ዛሬ</span><h2>የቀኑ ቀሪ</h2></div><span class="live-dot" title="የጋራ ውሂብ ሁኔታ"></span></div><div id="tsum"></div></section>
    <section class="card entry-card" id="frm"><div class="section-head"><div><span class="eyebrow">ፈጣን መዝገብ</span><h2>አዲስ መዝገብ</h2></div><span class="entry-state" id="entryState">ዝግጁ</span></div><div id="chips"></div>
    <div class="typeseg" role="group" aria-label="የመዝገብ ዓይነት"><button id="bi" class="in" aria-pressed="false">${ic('plus',16)} ገቢ</button><button id="bo" class="out" aria-pressed="false">${ic('minus',16)} ወጪ</button></div>
    <div class="amtwrap"><input id="amt" type="number" inputmode="decimal" placeholder="0" aria-label="መጠን"><span>ብር</span></div>
    <input id="note" placeholder="አጭር ማስታወሻ (አማራጭ) ለምሳሌ፦ ስክሪን ቀየርኩ" aria-label="ማስታወሻ">
    <div class="lab" id="payLabel">የክፍያ ዓይነት</div><div class="pays" role="group" aria-labelledby="payLabel">${Object.keys(PAY).map(k=>`<button data-p="${k}" aria-pressed="false">${PAY[k]}</button>`).join('')}</div>
    <div class="err" id="err" aria-live="polite"></div><div class="row"><button class="w" id="add">መዝግብ</button><button class="g" id="cx" style="display:none">ተው</button></div></section>
    </div><div class="col"><section class="card records-card"><div class="section-head"><div><span class="eyebrow">የዛሬ እንቅስቃሴ</span><h2>የእኔ መዝገብ</h2></div><span class="record-count" id="recordCount"></span></div><div id="tl"></div><p class="hint">የሁለታችሁም ጠቅላላ በ "ሪፖርት" ይታያል።</p></section></div></div>`;
    $('#bi').onclick=()=>{type='in';tg()};$('#bo').onclick=()=>{type='out';tg()};
    document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pay=b.dataset.p;tg()});
    $('#add').onclick=add;$('#cx').onclick=()=>{editId=null;$('#amt').value='';$('#note').value='';tg()};tg();
  }
  const mine=entries.filter(e=>e.uid===uid),list=mine.filter(e=>e.date===day).sort((a,b)=>b.ts-a.ts),n=net(list);
  $('#tsum').innerHTML=`<div class="big${n<0?' neg':''}">${birr(n)}</div><div class="mini"><div><span><i class="dot in"></i>ገቢ</span><b>${birr(sum(list,'in'))}</b></div><div><span><i class="dot out"></i>ወጪ</span><b>${birr(sum(list,'out'))}</b></div></div>`;
  const rc=$('#recordCount');if(rc)rc.textContent=list.length?`${list.length} መዝገብ`:'ባዶ';
  const f={},last={};mine.slice(0,300).forEach(e=>{if(!e.note)return;const k=[e.type,e.pay||'cash',e.note].join('|');f[k]=(f[k]||0)+1;if(!last[k])last[k]=e.amount});
  chipL=Object.keys(f).sort((a,b)=>f[b]-f[a]).slice(0,8).map(k=>{const[t,p,...n]=k.split('|');return{t,p,a:last[k],n:n.join('|')}});
  $('#chips').innerHTML=chipL.length?'<div class="lab" style="margin-bottom:8px">ተደጋጋሚ · መጠንና ማስታወሻ ብቻ ለመሙላት</div><div class="chips">'+chipL.map((c,i)=>`<button class="g chip" data-i="${i}">${esc(c.n)} · ${Math.round(c.a)} <span class="chip-kind ${c.t}">${TY[c.t]}</span></button>`).join('')+'</div>':'<div class="quick-empty">ተደጋጋሚ መዝገቦች ሲከማቹ እዚህ ይታያሉ።</div>';
  document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const c=chipL[b.dataset.i];$('#amt').value=c.a;$('#note').value=c.n;tg();$('#amt').focus()});
  $('#tl').innerHTML=list.length?list.map(e=>`<div class="it"><i class="dot ${e.type}"></i><div><div class="l1"><b class="amt ${e.type}">${e.type==='in'?'+':'−'}${birr(e.amount)}</b><span class="tag">${TY[e.type]}</span></div><small>${esc(e.note||'—')} · ${PAY[e.pay||'cash']} · ${pad(new Date(e.ts).getHours())}:${pad(new Date(e.ts).getMinutes())}</small></div><div class="acts"><button class="x" data-e="${esc(e.id)}" aria-label="ቀይር">${ic('edit',16)}</button><button class="x${delId===e.id?' confirm':''}" data-id="${esc(e.id)}" aria-label="ሰርዝ">${delId===e.id?'እርግጠኛ?':ic('trash',16)}</button></div></div>`).join(''):empty('cal','ገና ምንም አልተመዘገበም','የመጀመሪያውን መዝገብ ከቅጹ ጨምር');
  document.querySelectorAll('#tl [data-id]').forEach(b=>b.onclick=()=>delEntry(b.dataset.id));
  document.querySelectorAll('#tl [data-e]').forEach(b=>b.onclick=()=>{const e=entries.find(x=>x.id===b.dataset.e);if(!e)return;editId=e.id;type=e.type;pay=e.pay||'cash';$('#amt').value=e.amount;$('#note').value=e.note||'';tg();$('#frm').scrollIntoView({behavior:'smooth'})});
  const m=$('#miss');m.innerHTML='';
  if(day===today()&&entries.length){
    const first=entries.reduce((a,e)=>e.date<a?e.date:a,'9999'),have=new Set(entries.map(e=>e.date)),gaps=[];
    for(let k=1;k<=7;k++){const s=shift(day,-k);if(s>=first&&!have.has(s))gaps.push('<span style="white-space:nowrap">'+WD[new Date(s+'T12:00:00').getDay()]+' '+s.slice(5)+'</span>')}
    if(gaps.length)m.innerHTML='<div class="warn">'+ic('cal',18)+'<div>ባለፉት 7 ቀን ምንም ያልተመዘገበባቸው፦ '+gaps.join('፣ ')+'</div></div>';
  }
}
function tg(){
  ['in','out'].forEach(t=>{const b=$('#b'+t[0]);b.classList.toggle('on',type===t);b.setAttribute('aria-pressed',String(type===t))});
  document.querySelectorAll('[data-p]').forEach(b=>{const on=b.dataset.p===pay;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  $('#add').textContent=editId?'አስተካክል':'መዝግብ';$('#cx').style.display=editId?'':'none';
}
async function add(){
  const a=parseFloat($('#amt').value);if(!(a>0))return say('መጠን ሙላ');
  const note=V('#note');say('');
  setAddBusy(true);
  if(editId){
    const id=editId,old=entries.find(e=>e.id===id);if(!old||!canEdit(old)){setAddBusy(false);return}
    const o=Object.assign({},old);delete o.id;
    try{await db.collection('entries').doc(id).set(Object.assign({},o,{type,pay,amount:a,note}));editId=null;$('#amt').value='';$('#note').value='';tg();bar('ተስተካከሏል',()=>db.collection('entries').doc(id).set(o))}catch(e){say('አልተስተካከለም፤ ውሂቡ እንዳለ ተቀምጧል')}finally{setAddBusy(false)}
    return;
  }
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  try{await db.collection('entries').doc(id).set({type,pay,amount:a,note,by:me,uid,date:day,ts:Date.now()});$('#amt').value='';$('#note').value='';bar('ተመዘገበ',()=>db.collection('entries').doc(id).delete())}catch(e){say('አልተቀመጠም፤ መረጃው እንዳይጠፋ እንደገና ሞክር')}finally{setAddBusy(false)}
}
function setAddBusy(b){const btn=$('#add'),state=$('#entryState');if(!btn)return;btn.disabled=b;btn.classList.toggle('is-busy',b);btn.innerHTML=b?'<span class="button-spinner"></span> በማስቀመጥ ላይ…':(editId?'አስተካክል':'መዝግብ');if(state)state.textContent=b?'በማስቀመጥ ላይ…':'ዝግጁ'}
