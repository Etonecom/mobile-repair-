/* Search tab */

let calCursor='',searchTimer=null,searchOutsideBound=false;
const calMonthLabel=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('am-ET',{month:'long',year:'numeric'})};
function closeCalendar(){const c=$('#calpop'),t=$('#fdpick');if(c&&!c.hidden){c.hidden=true;if(t)t.setAttribute('aria-expanded','false');if(history.state&&history.state.calendar)history.replaceState({amApp:true,tab,day},'',location.href)}}
function drawCalendar(){
  const box=$('#calpop');if(!box)return;
  const[y,m]=calCursor.split('-').map(Number),first=new Date(y,m-1,1),start=first.getDay(),days=new Date(y,m,0).getDate(),picked=V('#fd');
  let cells='';for(let i=0;i<start;i++)cells+='<span class="cal-empty" aria-hidden="true"></span>';
  for(let d=1;d<=days;d++){const s=`${y}-${pad(m)}-${pad(d)}`;cells+=`<button type="button" class="cal-day${s===picked?' selected':''}" aria-label="${eth(s)} · ${s}" aria-pressed="${s===picked}" data-date="${s}">${d}</button>`}
  box.innerHTML=`<div class="cal-head"><button type="button" class="x" id="calprev" aria-label="ቀዳሚ ወር">${ic('l',16)}</button><b id="calmonth">${calMonthLabel(calCursor)}</b><button type="button" class="x" id="calnext" aria-label="ቀጣይ ወር">${ic('r',16)}</button></div><div class="cal-week" aria-hidden="true">${WD.map(x=>`<span>${x.slice(0,1)}</span>`).join('')}</div><div class="cal-grid" role="grid" aria-labelledby="calmonth">${cells}</div>`;
  box.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{const s=b.dataset.date;$('#fd').value=s;$('#fdpick').textContent=eth(s)+' · '+s;closeCalendar();findRes()});
  $('#calprev').onclick=e=>{e.preventDefault();e.stopPropagation();calCursor=shift(calCursor+'-01',-1).slice(0,7);drawCalendar()};
  $('#calnext').onclick=e=>{e.preventDefault();e.stopPropagation();calCursor=shift(calCursor+'-28',4).slice(0,7);drawCalendar()};
}
function findView(){
  if(!$('#fd')){
    $('#body').innerHTML=`<div class="card"><h2>የሁለታችሁም መዝገቦች</h2><label for="fdpick">በቀን</label><div class="datepick-wrap"><input id="fd" type="hidden"><button id="fdpick" type="button" class="datepick" aria-haspopup="dialog" aria-controls="calpop" aria-expanded="false">ቀን ምረጥ… ${ic('cal',16)}</button><div id="calpop" class="calendar-pop" role="dialog" aria-modal="false" aria-label="ቀን ምረጥ" hidden></div></div>
    <label for="fq">በማስታወሻ፣ በስም ወይም በመጠን</label><input id="fq" placeholder="ለምሳሌ፦ ስክሪን" autocomplete="off">
    <div class="row"><button id="fg" class="g">ወደ ቀኑ ሂድ</button><button id="fc" class="g">አጽዳ</button></div></div><div class="card"><div id="sres" aria-live="polite"></div></div>`;
    $('#fdpick').onclick=e=>{e.stopPropagation();if(!calCursor)calCursor=(V('#fd')||today()).slice(0,7);const open=$('#calpop').hidden;if(!open){closeCalendar();return}$('#calpop').hidden=false;$('#fdpick').setAttribute('aria-expanded','true');history.pushState({amApp:true,tab,day,calendar:true},'',location.href);drawCalendar()};
    $('#fq').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(findRes,120)};
    $('#fg').onclick=()=>{const d=V('#fd');if(d)navTo('today',d)};
    $('#fc').onclick=()=>{$('#fd').value='';$('#fdpick').innerHTML='ቀን ምረጥ… '+ic('cal',16);$('#fdpick').setAttribute('aria-expanded','false');$('#fq').value='';findRes()};
    if(!searchOutsideBound){document.addEventListener('click',e=>{if(!e.target.closest('.datepick-wrap'))closeCalendar()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCalendar()});searchOutsideBound=true}
  }
  findRes();
}
function findRes(){
  const out=$('#sres');if(!out)return;
  const d=V('#fd'),q=V('#fq').toLowerCase();let l=entries;
  if(d)l=l.filter(e=>e.date===d);
  if(q)l=l.filter(e=>((e.note||'')+' '+(e.by||'')+' '+e.amount).toLowerCase().includes(q));
  l=l.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.ts-a.ts);
  const head=(d||q)?`<p class="mu">${l.length} ውጤት · ገቢ <b class="in">${birr(sum(l,'in'))}</b> · ወጪ <b class="out">${birr(sum(l,'out'))}</b></p>`:'<p class="mu">ቀን ወይም ቃል ምረጥ። የቅርብ ጊዜዎቹ፦</p>';
  if(!d&&!q)l=l.slice(0,20);
  out.innerHTML=head+(l.slice(0,60).map(e=>`<div class="it hit" data-d="${esc(e.date)}" tabindex="0" role="button" aria-label="${esc(e.note||TY[e.type]||'መዝገብ')} ${birr(e.amount)}"><i class="dot ${e.type}"></i><div><div class="l1"><b class="amt ${e.type}">${e.type==='in'?'+':'−'}${birr(e.amount)}</b><span class="tag">${TY[e.type]}</span></div><small>${esc(e.note||'—')} · ${PAY[e.pay||'cash']} · ${esc(e.by||'')} · ${e.date}</small></div>${e.uid===uid||!e.uid?`<div class="acts"><button class="x${delId===e.id?' confirm':''}" data-id="${esc(e.id)}" aria-label="ሰርዝ">${delId===e.id?'እርግጠኛ?':ic('trash',16)}</button></div>`:''}</div>`).join('')||empty('search','ምንም አልተገኘም','ሌላ ቃል ወይም ቀን ሞክር'));
  document.querySelectorAll('.hit').forEach(r=>{const go=()=>navTo('today',r.dataset.d);r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  document.querySelectorAll('#sres [data-id]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();delEntry(b.dataset.id)});
}
