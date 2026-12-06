/* App shell: start-up, live subscriptions, layout, tab router */

async function init(){
  app.innerHTML=`<div class="splash">${mark()}<div class="spin"></div></div>`;
  installBackNavigation();
  db=await connectDb();
  if(!db){app.innerHTML=hero('')+'<div class="card"><h2>Firebase አልተገናኘም</h2><p class="mu">js/firebase-config.js ውስጥ የFirebase project configuration ሙላ፣ ከዚያም Firestore አንቃ።</p></div>';return}
  const k=ls('sh_uid'),h=ls('sh_hash');
  if(k&&h){try{const s=await db.doc('users/'+k).get();if(s.exists&&s.data().hash===h){uid=k;me=s.data().name;return enter()}}catch(e){}}
  authView();
}
let navHistoryReady=false;
function installBackNavigation(){
  if(navHistoryReady)return;navHistoryReady=true;
  const root={amApp:true,tab:'today',day:today()};
  history.replaceState(root,'',location.href);history.pushState(root,'',location.href);
  window.addEventListener('popstate',e=>{
    const popup=$('#calpop');
    if(popup&&!popup.hidden){popup.hidden=true;history.pushState({amApp:true,tab,day},'',location.href);return}
    if(e.state&&e.state.amApp){tab=e.state.tab||'today';day=e.state.day||today();shown='';update();return}
    history.pushState({amApp:true,tab,day},'',location.href);
    if(tab!=='today'||day!==today()){tab='today';day=today();shown='';update()}
  });
}
function navTo(nextTab=tab,nextDay=day){
  const changed=nextTab!==tab||nextDay!==day;tab=nextTab;day=nextDay;
  if(changed)history.pushState({amApp:true,tab,day},'',location.href);shown='';update();
}
function enter(){
  buildMain();const u=uid;
  unsubs.push(db.collection('entries').orderBy('ts','desc').limit(10000).onSnapshot(s=>{entries=s.docs.map(d=>Object.assign({id:d.id},d.data())).map(e=>e.type==='draw'?Object.assign(e,{type:'out'}):e);loaded=true;applyRec();update()},()=>say('ዳታ መጫን አልተቻለም')));
  unsubs.push(db.doc('shop/recurring').onSnapshot(s=>{const x=s.exists?s.data():{};recs=x.items||[];applied=x.applied||{};applyRec();update()}));
  unsubs.push(db.doc('users/'+u).onSnapshot(s=>{if(!s.exists||s.data().hash!==ls('sh_hash'))logout()}));
}
function buildMain(){
  const ini=esc(([...me][0]||'?').toUpperCase());
  app.innerHTML=`<div class="shell"><aside class="side"><div class="brand">${mark()}<div><b>A and M</b><span>Mobile Repair</span></div></div>
  <nav class="nav" id="tabs"><button data-t="today">${ic('cal',20)}<span>ዛሬ</span></button><button data-t="rep">${ic('chart',20)}<span>ሪፖርት</span></button><button data-t="find">${ic('search',20)}<span>ፍለጋ</span></button><button data-t="set">${ic('set',20)}<span>ቅንብር</span></button></nav>
  <div class="who"><div class="av">${ini}</div><div class="wn"><b>${esc(me)}</b><span>የእኔ account</span></div><button class="x js-out" aria-label="ውጣ">${ic('out',18)}</button></div></aside>
  <main class="main"><header class="top"><div class="brand">${mark()}<div><b>A and M</b><span>Mobile Repair</span></div></div><div class="row2"><span class="avs">${esc(me)}</span><button class="x js-out" aria-label="ውጣ">${ic('out',18)}</button></div></header>
  <div class="ph"><h1 id="pt"></h1></div>
  <div class="datebar" id="nav"><button id="pv" aria-label="ቀዳሚ ቀን">${ic('l')}</button><div id="dl"></div><button id="nx" aria-label="ቀጣይ ቀን">${ic('r')}</button></div>
  <div id="rem"></div><div id="body"></div>${credit()}</main><div id="bar"></div></div>`;
  document.querySelectorAll('.js-out').forEach(b=>b.onclick=logout);
  $('#pv').onclick=()=>navTo(tab,shift(day,-1));
  $('#nx').onclick=()=>navTo(tab,shift(day,1));
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>navTo(b.dataset.t,day));
}
function update(){
  if(!uid||!$('#body'))return;
  const d=new Date(day+'T12:00:00'),isT=day===today();
  $('#pt').textContent=tab==='today'&&!isT?'የቀን መዝገብ':TT[tab];
  $('#dl').innerHTML=`<div class="dl1">${WD[d.getDay()]} · ${day}</div><div class="dl2">${eth(day)}${isT?'':' · <a id="tdy" role="button" tabindex="0">ወደ ዛሬ ተመለስ</a>'}</div>`;
  const td=$('#tdy');if(td)td.onclick=()=>navTo(tab,today());
  document.querySelectorAll('#tabs button').forEach(b=>b.className=b.dataset.t===tab?'on':'');
  $('#nav').style.display=(tab==='today'||tab==='rep')?'':'none';
  const h=new Date().getHours(),rem=$('#rem');rem.innerHTML='';
  if(isT&&h>=21&&(tab==='today'||tab==='rep')){
    rem.innerHTML=h>=22?'<div class="warn">'+ic('moon',18)+'<div>4 ሰዓት ሆኗል፤ የዛሬ ሪፖርት ዝግጁ ነው። <a id="gr" role="button" tabindex="0" style="text-decoration:underline;cursor:pointer">ሪፖርቱን ተመልከት</a></div></div>':'<div class="warn">'+ic('bell',18)+'<div>3 ሰዓት ሆኗል፤ የዛሬውን ሁሉንም ገቢና ወጪ መዝግበሃል?</div></div>';
    const g=$('#gr');if(g)g.onclick=()=>navTo('rep',day);
  }
  if(shown!==tab){const bd=$('#body');bd.innerHTML='';shown=tab;bd.dataset.tab=tab;bd.classList.remove('enter');void bd.offsetWidth;bd.classList.add('enter')}
  ({today:todayView,rep:repView,find:findView,set:setView})[tab]();
}
