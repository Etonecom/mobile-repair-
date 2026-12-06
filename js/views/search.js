/* Search tab */

function findView(){
  if(!$('#fd')){
    $('#body').innerHTML=`<div class="card"><h2>የሁለታችሁም መዝገቦች</h2><label>በቀን</label><input id="fd" type="date">
    <label>በማስታወሻ፣ በስም ወይም በመጠን</label><input id="fq" placeholder="ለምሳሌ፦ ስክሪን">
    <div class="row"><button id="fg" class="g">ወደ ቀኑ ሂድ</button><button id="fc" class="g">አጽዳ</button></div></div><div class="card"><div id="sres"></div></div>`;
    $('#fd').oninput=$('#fq').oninput=findRes;
    $('#fg').onclick=()=>{const d=V('#fd');if(d){day=d;tab='today';update()}};
    $('#fc').onclick=()=>{$('#fd').value='';$('#fq').value='';findRes()};
  }
  findRes();
}
function findRes(){
  const d=V('#fd'),q=V('#fq').toLowerCase();let l=entries;
  if(d)l=l.filter(e=>e.date===d);
  if(q)l=l.filter(e=>((e.note||'')+' '+e.by+' '+e.amount).toLowerCase().includes(q));
  l=l.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.ts-a.ts);
  const head=(d||q)?`<p class="mu">${l.length} ውጤት · ገቢ <b class="in">${birr(sum(l,'in'))}</b> · ወጪ <b class="out">${birr(sum(l,'out'))}</b></p>`:'<p class="mu">ቀን ወይም ቃል ምረጥ። የቅርብ ጊዜዎቹ፦</p>';
  if(!d&&!q)l=l.slice(0,20);
  $('#sres').innerHTML=head+(l.slice(0,60).map(e=>`<div class="it hit" data-d="${esc(e.date)}"><i class="dot ${e.type}"></i><div><div class="l1"><b class="amt ${e.type}">${e.type==='in'?'+':'−'}${birr(e.amount)}</b><span class="tag">${TY[e.type]}</span></div><small>${esc(e.note||'—')} · ${PAY[e.pay||'cash']} · ${esc(e.by)} · ${e.date}</small></div>${e.uid===uid||!e.uid?`<div class="acts"><button class="x${delId===e.id?' confirm':''}" data-id="${esc(e.id)}" aria-label="ሰርዝ">${delId===e.id?'እርግጠኛ?':ic('trash',16)}</button></div>`:''}</div>`).join('')||empty('search','ምንም አልተገኘም','ሌላ ቃል ወይም ቀን ሞክር'));
  document.querySelectorAll('.hit').forEach(r=>r.onclick=()=>{day=r.dataset.d;tab='today';update()});
  document.querySelectorAll('#sres [data-id]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();delEntry(b.dataset.id)});
}
