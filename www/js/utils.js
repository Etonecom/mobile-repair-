/* Pure helpers: DOM, escaping, dates (incl. Ethiopian calendar), money, storage, hashing */

const $=s=>document.querySelector(s),V=s=>(($(s)||{}).value||'').trim();
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>fmt(new Date());
const shift=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return fmt(d)};
const nf=n=>Math.round(n).toLocaleString('en-US');
const birr=n=>Math.round(n).toLocaleString('en-US')+' ብር';
function eth(s){const[y,m,d]=s.split('-').map(Number),j=Math.floor(Date.UTC(y,m-1,d)/864e5)+2440588,r=(j-1723856)%1461,n=r%365+365*Math.floor(r/1460),Y=4*Math.floor((j-1723856)/1461)+Math.floor(r/365)-Math.floor(r/1460);return EM[Math.floor(n/30)]+' '+(n%30+1)+', '+Y}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
async function hash(p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('am:'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return'p'+p}}
const ukey=n=>'u'+[...new TextEncoder().encode(n.trim().toLowerCase())].map(x=>x.toString(16).padStart(2,'0')).join('');
