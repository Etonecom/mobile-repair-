/* Small shared UI pieces: error line, brand hero, empty state, undo snackbar */

const say=m=>{const e=$('#err');if(e)e.textContent=m||''};
const mark=()=>'<div class="mk repair-mark"><img src="assets/mobile-repair-character.png" alt="A and M Mobile Repair"></div>';
const credit=()=>'<div class="credit">Developed by <b>One Tech</b></div>';
const hero=t=>`<div class="hero"><div class="brand">${mark()}<div><b>A and M</b><span>Mobile Repair</span></div></div><p class="mu">${t}</p></div>`;
const empty=(i,t,u)=>`<div class="empty">${ic(i,26)}<b>${t}</b><span>${u}</span></div>`;
function bar(msg,fn){
  const b=$('#bar');if(!b)return;
  b.innerHTML=`<div class="snack"><span>${msg}</span><button id="un">${ic('undo',16)} ቀልብስ</button></div>`;
  $('#un').onclick=async()=>{b.innerHTML='';clearTimeout(tm);try{await fn()}catch(e){say('አልተቀለበሰም')}};
  clearTimeout(tm);tm=setTimeout(()=>{b.innerHTML=''},10000);
}
