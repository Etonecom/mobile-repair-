/* App shell: start-up, live subscriptions, layout, tab router */

async function init(){
  app.innerHTML='<div class="splash"><div class="mk" style="width:48px;height:48px;font-size:17px">AM</div><div class="spin"></div></div>';
  db=await connectDb();
  if(!db){app.innerHTML=hero('')+'<div class="card"><h2>Firebase አልተገናኘም</h2><p class="mu">js/firebase-config.js ውስጥ የFirebase project configuration ሙላ፣ ከዚያም Firestore አንቃ።</p></div>';return}
  const k=ls('sh_uid'),h=ls('sh_hash');
  if(k&&h){try{const s=await db.doc('users/'+k).get();if(s.exists&&s.data().hash===h){uid=k;me=s.data().name;return enter()}}catch(e){}}
  authView();
}
function enter(){
  buildMain();const u=uid;
  unsubs.push(db.collection('entries').orderBy('ts','desc').limit(10000).onSnapshot(s=>{entries=s.docs.map(d=>Object.assign({id:d.id},d.data())).map(e=>e.type==='draw'?Object.assign(e,{type:'out'}):e);loaded=true;applyRec();update()},()=>say('ዳታ መጫን አልተቻለም')));
  unsubs.push(db.doc('shop/recurring').onSnapshot(s=>{const x=s.exists?s.data():{};recs=x.items||[];applied=x.applied||{};applyRec();update()}));
  unsubs.push(db.doc('users/'+u).onSnapshot(s=>{if(!s.exists||s.data().hash!==ls('sh_hash'))logout()}));
}
function buildMain(){
  const ini=esc(([...me][0]||'?').toUpperCase());
  app.innerHTML=`<div class="shell"><aside class="side"><div class="brand"><div class="mk">AM</div><div><b>A and M</b><span>Mobile Repair</span></div></div>
  <nav class="nav" id="tabs"><button data-t="today">${ic('cal',20)}<span>ዛሬ</span></button><button data-t="rep">${ic('chart',20)}<span>ሪፖርት</span></button><button data-t="find">${ic('search',20)}<span>ፍለጋ</span></button><button data-t="set">${ic('set',20)}<span>ቅንብር</span></button></nav>
  <div class="who"><div class="av">${ini}</div><div class="wn"><b>${esc(me)}</b><span>የእኔ account</span></div><button class="x js-out" aria-label="ውጣ">${ic('out',18)}</button></div></aside>
  <main class="main"><header class="top"><div class="brand"><div class="mk">AM</div><div><b>A and M</b><span>Mobile Repair</span></div></div><div class="row2"><span class="avs">${esc(me)}</span><button class="x js-out" aria-label="ውጣ">${ic('out',18)}</button></div></header>
  <div class="ph"><h1 id="pt"></h1></div>
  <div class="datebar" id="nav"><button id="pv" aria-label="ቀዳሚ ቀን">${ic('l')}</button><div id="dl"></div><button id="nx" aria-label="ቀጣይ ቀን">${ic('r')}</button></div>
  <div id="rem"></div><div id="body"></div></main><div id="bar"></div></div>`;
  document.querySelectorAll('.js-out').forEach(b=>b.onclick=logout);
  $('#pv').onclick=()=>{day=shift(day,-1);update()};
  $('#nx').onclick=()=>{day=shift(day,1);update()};
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;update()});
}
function update(){
  if(!uid||!$('#body'))return;
  const d=new Date(day+'T12:00:00'),isT=day===today();
  $('#pt').textContent=tab==='today'&&!isT?'የቀን መዝገብ':TT[tab];
  $('#dl').innerHTML=`<div class="dl1">${WD[d.getDay()]} · ${day}</div><div class="dl2">${eth(day)}${isT?'':' · <a id="tdy" role="button" tabindex="0">ወደ ዛሬ ተመለስ</a>'}</div>`;
  const td=$('#tdy');if(td)td.onclick=()=>{day=today();update()};
  document.querySelectorAll('#tabs button').forEach(b=>b.className=b.dataset.t===tab?'on':'');
  $('#nav').style.display=(tab==='today'||tab==='rep')?'':'none';
  const h=new Date().getHours(),rem=$('#rem');rem.innerHTML='';
  if(isT&&h>=21&&(tab==='today'||tab==='rep')){
    rem.innerHTML=h>=22?'<div class="warn">'+ic('moon',18)+'<div>4 ሰዓት ሆኗል፤ የዛሬ ሪፖርት ዝግጁ ነው። <a id="gr" role="button" tabindex="0" style="text-decoration:underline;cursor:pointer">ሪፖርቱን ተመልከት</a></div></div>':'<div class="warn">'+ic('bell',18)+'<div>3 ሰዓት ሆኗል፤ የዛሬውን ሁሉንም ገቢና ወጪ መዝግበሃል?</div></div>';
    const g=$('#gr');if(g)g.onclick=()=>{tab='rep';update()};
  }
  if(shown!==tab){const bd=$('#body');bd.innerHTML='';shown=tab;bd.dataset.tab=tab;bd.classList.remove('enter');void bd.offsetWidth;bd.classList.add('enter')}
  ({today:todayView,rep:repView,find:findView,set:setView})[tab]();
}
