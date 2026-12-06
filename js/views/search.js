/* Search tab */

let calCursor='';
const calMonthLabel=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('am-ET',{month:'long',year:'numeric'})};
function drawCalendar(){
  const box=$('#calpop');if(!box)return;
  const[y,m]=calCursor.split('-').map(Number),first=new Date(y,m-1,1),start=first.getDay(),days=new Date(y,m,0).getDate(),picked=V('#fd');
  let cells='';for(let i=0;i<start;i++)cells+='<span class="cal-empty"></span>';
  for(let d=1;d<=days;d++){const s=`${y}-${pad(m)}-${pad(d)}`;cells+=`<button type="button" class="cal-day${s===picked?' selected':''}" data-date="${s}">${d}</button>`}
  box.innerHTML=`<div class="cal-head"><button type="button" class="x" id="calprev">${ic('l',16)}</button><b>${calMonthLabel(calCursor)}</b><button type="button" class="x" id="calnext">${ic('r',16)}</button></div><div class="cal-week">${WD.map(x=>`<span>${x.slice(0,1)}</span>`).join('')}</div><div class="cal-grid">${cells}</div>`;
  box.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{const s=b.dataset.date;$('#fd').value=s;$('#fdpick').textContent=eth(s)+' · '+s;box.hidden=true;findRes()});
  $('#calprev').onclick=e=>{e.preventDefault();e.stopPropagation();calCursor=shift(calCursor+'-01',-1).slice(0,7);drawCalendar()};
  $('#calnext').onclick=e=>{e.preventDefault();e.stopPropagation();calCursor=shift(calCursor+'-28',4).slice(0,7);drawCalendar()};
}
function findView(){
  if(!$('#fd')){
    $('#body').innerHTML=`<div class="card"><h2>የሁለታችሁም መዝገቦች</h2><label>በቀን</label><div class="datepick-wrap"><input id="fd" type="hidden"><button id="fdpick" type="button" class="datepick">ቀን ምረጥ… ${ic('cal',16)}</button><div id="calpop" class="calendar-pop" hidden></div></div>
    <label>በማስታወሻ፣ በስም ወይም በመጠን</label><input id="fq" placeholder="ለምሳሌ፦ ስክሪን">
    <div class="row"><button id="fg" class="g">ወደ ቀኑ ሂድ</button><button id="fc" class="g">አጽዳ</button></div></div><div class="card"><div id="sres"></div></div>`;
    $('#fdpick').onclick=e=>{e.stopPropagation();if(!calCursor)calCursor=(V('#fd')||today()).slice(0,7);$('#calpop').hidden=!$('#calpop').hidden;drawCalendar()};
    $('#fq').oninput=findRes;
    $('#fg').onclick=()=>{const d=V('#fd');if(d)navTo('today',d)};
    $('#fc').onclick=()=>{$('#fd').value='';$('#fdpick').innerHTML='ቀን ምረጥ… '+ic('cal',16);$('#fq').value='';findRes()};
    document.addEventListener('click',e=>{if(!e.target.closest('.datepick-wrap')){const c=$('#calpop');if(c)c.hidden=true}});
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
  document.querySelectorAll('.hit').forEach(r=>r.onclick=()=>navTo('today',r.dataset.d));
  document.querySelectorAll('#sres [data-id]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();delEntry(b.dataset.id)});
}
