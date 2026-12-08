/* Settings tab: recurring expenses and passcode */

let rf='m',rw=1,rskip=[],rdv='',rEdit=null;
const rdesc=r=>{const f=r.freq||'m';return f==='d'?'በየቀኑ'+((r.skip||[]).length?' (ከ '+r.skip.map(i=>WD[i]).join('፣ ')+' በስተቀር)':''):f==='w'?'በየሳምንቱ '+WD[r.day]:'በየወሩ ቀን '+r.day};
function rxDraw(){
  document.querySelectorAll('[data-f]').forEach(b=>{const on=b.dataset.f===rf;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  const x=$('#rx'),sel=i=>rf==='w'?rw===i:rskip.includes(i);
  const days=WD.map((n,i)=>`<button class="g chip" data-w="${i}" aria-pressed="${sel(i)}" style="${sel(i)?'background:var(--ac);color:#fff;border-color:var(--ac)':''}">${n}</button>`).join('');
  x.innerHTML=rf==='d'?`<div class="mu" style="margin-bottom:6px">የማይመዘገብባቸው ቀናት (አማራጭ)</div>${days}<div style="height:6px"></div>`:rf==='w'?`<div class="mu" style="margin-bottom:6px">የሳምንቱ ቀን</div>${days}<div style="height:6px"></div>`:'<input id="rd" type="number" inputmode="numeric" placeholder="የወሩ ቀን (1-28)">';
  x.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const i=+b.dataset.w;if(rf==='w')rw=i;else rskip=rskip.includes(i)?rskip.filter(v=>v!==i):rskip.concat(i);rxDraw()});
  const rd=$('#rd');if(rd){rd.value=rdv;rd.oninput=()=>rdv=rd.value}
}
function setView(){
  if(!$('#rn')){
    $('#body').innerHTML=`<div class="card"><h2>ቋሚ ወጪ (ኪራይ ወዘተ)</h2><p class="mu"> እንደተሞላው በየቀኑ፣ በየሳምንቱ ወይም በየወሩ ራሱ ይመዘገባል </p><div id="rl"></div>
    <label for="rn">የወጪ ስም</label><input id="rn" placeholder="ለምሳሌ፦ ኪራይ"><label for="ra">መጠን (በአንድ ጊዜ)</label><input id="ra" type="number" inputmode="decimal" placeholder="0">
    <div class="seg" role="group" aria-label="የቋሚ ወጪ ድግግሞሽ" style="margin-bottom:12px"><button data-f="d" aria-pressed="false">በየቀኑ</button><button data-f="w" aria-pressed="false">በየሳምንቱ</button><button data-f="m" aria-pressed="false">በየወሩ</button></div>
    <div id="rx"></div><div class="err" id="err" aria-live="polite"></div><div class="row"><button class="w" id="radd">${ic('plus',16)} ጨምር</button><button class="g" id="rcx" style="display:none">ተው</button></div></div>
    <div class="card"><h2>የእኔ Passcode</h2><p class="mu">መጀመሪያ የድሮውን passcode አረጋግጥ፣ ከዚያ አዲስ ምረጥ።</p>
    <input id="op" type="password" inputmode="numeric" placeholder="የድሮው passcode"><input id="np1" type="password" inputmode="numeric" placeholder="አዲስ passcode"><input id="np2" type="password" inputmode="numeric" placeholder="አዲስ passcode እንደገና">
    <div class="err" id="err2" aria-live="polite"></div><button class="w" id="pc">ቀይር</button></div>`;
    $('#body').insertAdjacentHTML('beforeend','<div class="card about-card"><h2>'+ic('wrench',16)+' ስለ A and M Mobile Repair</h2><p class="mu">የስልክ ጥገና ሱቅ የገቢና ወጪ መመዝገቢያ። ውሂቡ Firebase Firestore ላይ ይቀመጣል።</p><p class="credit inline-credit">Developed by <b>One Tech</b></p></div>');
    document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{rf=b.dataset.f;rxDraw()});
    const reset=()=>{rEdit=null;rdv='';rskip=[];$('#rn').value='';$('#ra').value='';$('#radd').textContent='ጨምር';$('#rcx').style.display='none';rxDraw()};
    $('#rcx').onclick=reset;
    $('#radd').onclick=async()=>{
      const n=V('#rn'),a=parseFloat($('#ra').value),dd=parseInt(rdv);
      if(!n||!(a>0))return say('ስምና መጠን ሙላ');
      if(rf==='m'&&!(dd>=1&&dd<=28))return say('የወሩን ቀን (1-28) ሙላ');
      const base={note:n,amount:a,freq:rf,day:rf==='w'?rw:rf==='m'?dd:0,skip:rf==='d'?rskip:[]};
      const items=rEdit?recs.map(r=>r.id===rEdit?Object.assign({},r,base):r):recs.concat([Object.assign({id:Date.now().toString(36),last:shift(today(),-1)},base)]);
      setSetBusy('#radd',true,'በማስቀመጥ ላይ…');try{await db.doc('shop/recurring').set({items,applied:{}});say('');reset()}catch(e){say('አልተመዘገበም፤ እንደገና ሞክር')}finally{setSetBusy('#radd',false,'ጨምር')}
    };
    $('#pc').onclick=async()=>{
      const e2=$('#err2'),oldp=V('#op'),p=V('#np1');
      if(!oldp)return e2.textContent='የድሮው passcode ሙላ';
      if(p.length<4)return e2.textContent='ቢያንስ 4 ቁጥር';
      if(p!==V('#np2'))return e2.textContent='አይመሳሰሉም';
      setSetBusy('#pc',true,'በመቀየር ላይ…');try{const current=await db.doc('users/'+uid).get(),currentHash=current.exists?current.data().hash:ls('sh_hash');
      if(await hash(oldp)!==currentHash)return e2.textContent='የድሮው passcode ትክክል አይደለም';
      const h=await hash(p),old=ls('sh_hash');ls('sh_hash',h);
      try{await db.doc('users/'+uid).update({hash:h});e2.style.color='var(--inc)';e2.textContent='ተቀይሯል';$('#op').value='';$('#np1').value='';$('#np2').value=''}catch(x){ls('sh_hash',old);e2.style.color='';e2.textContent='አልተቀየረም'}}catch(x){e2.textContent='የ passcode ለውጥ አልተሳካም'}finally{setSetBusy('#pc',false,'ቀይር')}
    };
    rxDraw();
  }
  $('#rl').innerHTML=recs.map(r=>`<div class="it"><div><b>${esc(r.note)}</b> · ${birr(r.amount)}<small>${esc(rdesc(r))}</small></div><div class="acts"><button class="x" data-re="${esc(r.id)}">ቀይር</button><button class="x" data-r="${esc(r.id)}">ሰርዝ</button></div></div>`).join('');
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{const label=b.textContent;b.disabled=true;b.classList.add('is-busy');b.textContent='…';try{await db.doc('shop/recurring').set({items:recs.filter(r=>r.id!==b.dataset.r),applied:{}})}catch(e){say('አልተሰረዘም')}finally{b.disabled=false;b.classList.remove('is-busy');b.textContent=label}});
  document.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>{const r=recs.find(x=>x.id===b.dataset.re);if(!r)return;rEdit=r.id;rf=r.freq||'m';rw=rf==='w'?+r.day:1;rskip=(r.skip||[]).slice();rdv=rf==='m'?String(r.day):'';$('#rn').value=r.note;$('#ra').value=r.amount;$('#radd').textContent='አስተካክል';$('#rcx').style.display='';rxDraw();$('#rn').scrollIntoView({behavior:'smooth'})});
}
function setSetBusy(sel,b,label){const btn=$(sel);if(!btn)return;btn.disabled=b;btn.classList.toggle('is-busy',b);btn.innerHTML=b?'<span class="button-spinner"></span> '+label:label}
