/* Sign in / sign up / sign out */

function authView(){
  const up=mode==='up';
  app.innerHTML=`<div class="auth"><aside class="auth-side"><div class="brand">${mark()}<div><b>A and M</b><span>Mobile Repair</span></div></div>
  <div class="pitch"><h1>የሁለታችን የሱቅ ሒሳብ፣<br>በአንድ ቦታ።</h1><ul><li>${ic('chart',18)} ዕለታዊ፣ ሳምንታዊና ወርሃዊ ሪፖርት</li><li>${ic('user',18)} ለእያንዳንዳችን የራሳችን account</li><li>${ic('bell',18)} ማታ 3 ሰዓት የመዝጊያ ማስታወሻ (app ሲከፈት)</li></ul></div><div></div></aside>
  <main class="auth-main" aria-labelledby="authTitle"><div class="auth-kicker"><span class="status-dot"></span> የሱቅ መዝገብ ስርዓት</div><h1 class="at" id="authTitle">${up?'Account ክፈት':'እንኳን ደህና መጡ'}</h1><p class="as">${up?'ለራስህ user name እና passcode ምረጥ።':'ለመግባት user name እና passcode ሙላ።'}</p>
  <div class="seg" role="group" aria-label="የመግቢያ አይነት"><button id="m1" class="${up?'':'on'}" aria-pressed="${!up}">ግባ</button><button id="m2" class="${up?'on':''}" aria-pressed="${up}">ተመዝገብ</button></div>
  <label for="nm">User name</label><input id="nm" autocomplete="username" value="${esc(up?'':ls('sh_last')||'')}">
  <label for="p1">Passcode${up?' (ቢያንስ 4 ቁጥር)':''}</label><div class="pwrap"><input id="p1" type="password" inputmode="numeric" autocomplete="${up?'new-password':'current-password'}"><button type="button" class="x eye" aria-label="አሳይ / ደብቅ">${ic('eye',18)}</button></div>
  ${up?'<label for="p2">Passcode እንደገና</label><div class="pwrap"><input id="p2" type="password" inputmode="numeric"><button type="button" class="x eye" aria-label="አሳይ / ደብቅ">'+ic('eye',18)+'</button></div>':''}
  <div class="err" id="err" aria-live="polite"></div><button class="w auth-submit" id="go">${up?'Account ክፈት':'ግባ'}</button><p class="auth-note">የሁለታችሁም የሱቅ መዝገብ በአንድ የጋራ ውሂብ ይቀመጣል።</p>${credit()}</main></div>`;
  $('#m1').onclick=()=>{mode='in';authView()};$('#m2').onclick=()=>{mode='up';authView()};
  $('#go').onclick=async()=>{setAuthBusy(true);try{await(up?signup():signin())}finally{setAuthBusy(false)}};
  app.querySelectorAll('.eye').forEach(b=>b.onclick=()=>{const i=b.parentNode.querySelector('input');i.type=i.type==='password'?'text':'password'});
  app.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')$('#go').click()});
}
function setAuthBusy(b){const btn=$('#go');if(!btn)return;btn.disabled=b;btn.classList.toggle('is-busy',b);if(b)btn.innerHTML='<span class="button-spinner"></span> በመግባት ላይ…';else btn.textContent=mode==='up'?'Account ክፈት':'ግባ'}
async function signup(){
  const name=V('#nm'),p=V('#p1');
  if(name.length<2)return say('User name ቢያንስ 2 ፊደል መሆን አለበት');
  if(p.length<4)return say('Passcode ቢያንስ 4 ቁጥር መሆን አለበት');
  if(p!==V('#p2'))return say('ሁለቱ passcode አይመሳሰሉም');
  try{
    const all=await db.collection('users').get(),k=ukey(name);
    if(all.docs.some(d=>d.id===k))return say('ይህ user name ተይዟል፤ ሌላ ምረጥ');
    if(all.size>=2)return say('ሁለት account አስቀድሞ ተከፍቷል');
    const h=await hash(p);await db.doc('users/'+k).set({name,hash:h,created:Date.now()});
    uid=k;me=name;ls('sh_uid',k);ls('sh_hash',h);ls('sh_last',name);enter();
  }catch(e){say('አልተመዘገበም፤ እንደገና ሞክር')}
}
async function signin(){
  const name=V('#nm'),p=V('#p1');if(!name)return say('User name ሙላ');
  try{
    const k=ukey(name),s=await db.doc('users/'+k).get();
    if(!s.exists)return say('ይህ user name አልተገኘም');
    const h=await hash(p);if(h!==s.data().hash)return say('Passcode ትክክል አይደለም');
    uid=k;me=s.data().name;ls('sh_uid',k);ls('sh_hash',h);ls('sh_last',me);enter();
  }catch(e){say('መግባት አልተቻለም፤ ኢንተርኔት አረጋግጥ')}
}
function leave(){unsubs.forEach(f=>f());unsubs=[];uid=null;me=null;loaded=false;dataError='';dataPartial=false;shown='';editId=null}
function logout(){ls('sh_hash',null);ls('sh_uid',null);leave();mode='in';authView()}
