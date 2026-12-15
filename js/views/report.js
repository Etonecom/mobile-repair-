/* Report tab: daily report, week/month, chart, monthly table */

function repView(){
  const byDate={};entries.forEach(e=>(byDate[e.date]||(byDate[e.date]=[])).push(e));
  const dl=byDate[day]||[];
  const wk=entries.filter(e=>e.date>shift(day,-7)&&e.date<=day);
  const ym=day.slice(0,7),mo=entries.filter(e=>e.date.slice(0,7)===ym&&e.date<=day);
  const[Y,M]=ym.split('-').map(Number),pym=M===1?(Y-1)+'-12':Y+'-'+pad(M-1);
  const pm=entries.filter(e=>e.date.slice(0,7)===pym&&e.date.slice(8)<=day.slice(8));
  const ci=sum(mo,'in'),pi=sum(pm,'in'),pc=pi>0?Math.round((ci-pi)/pi*100):null;
  const row=(n,l)=>`<tr><td>${n}</td><td style="white-space:nowrap"><span class="in">${nf(sum(l,'in'))}</span> · <span class="out">${nf(sum(l,'out'))}</span> · <b>${nf(net(l))}</b></td></tr>`;
  const by={};dl.forEach(e=>{(by[e.by||'?']=by[e.by||'?']||[]).push(e)});
  const days=[];for(let k=range-1;k>=0;k--){const s=shift(day,-k);days.push({s,v:sum(byDate[s]||[],'in')})}
  const mx=Math.max(1,...days.map(x=>x.v)),avg=days.reduce((a,x)=>a+x.v,0)/days.length;
  const best=days.reduce((a,x)=>x.v>a.v?x:a,days[0]),worst=days.reduce((a,x)=>x.v<a.v?x:a,days[0]);
  const wd={},seen={},cnt={};entries.forEach(e=>{const w=new Date(e.date+'T12:00:00').getDay();seen[e.date]=w;if(e.type==='in')wd[w]=(wd[w]||0)+(+e.amount||0)});
  Object.values(seen).forEach(w=>cnt[w]=(cnt[w]||0)+1);
  let bw=null;Object.keys(wd).forEach(w=>{const a=wd[w]/cnt[w];if(!bw||a>bw.a)bw={w,a}});
  const dm={};entries.filter(e=>e.date.slice(0,7)===ym).forEach(e=>{const o=dm[e.date]=dm[e.date]||{i:0,o:0};if(e.type==='in')o.i+=+e.amount||0;else o.o+=+e.amount||0});
  const cur=today().slice(0,7),lastD=ym>cur?0:ym===cur?+today().slice(8):new Date(Y,M,0).getDate();
  const f0=n=>Math.round(n).toLocaleString('en-US'),sg=n=>n>0?'in':n<0?'out':'';
  let ti=0,to=0,trs='';
  for(let k=lastD;k>=1;k--){const dt=ym+'-'+pad(k),o=dm[dt]||{i:0,o:0},has=dm[dt]!==undefined,n=o.i-o.o;ti+=o.i;to+=o.o;
    trs+=`<tr class="${has?'':'zero'}" data-d="${dt}" tabindex="0" role="button" aria-label="${dt} የቀን ሪፖርት"><td>${k}</td><td>${WD[new Date(dt+'T12:00:00').getDay()]} ${dt.slice(5)}<small>${eth(dt)}</small></td><td class="in">${has?f0(o.i):'—'}</td><td class="out">${has?f0(o.o):'—'}</td><td class="${sg(n)}">${has?f0(n):'—'}</td></tr>`}
  const tbl=`<div class="card"><div class="row sp report-table-head"><h2 style="margin:0">የወር ሰንጠረዥ · ${ym}</h2><button id="exportXlsx" class="g export-btn" type="button" title="Excel አውጣ">${ic('download',16)} Excel አውጣ</button></div><div class="tw"><table class="mt"><caption class="sr-only">የ${ym} ወር ዕለታዊ ገቢና ወጪ</caption><thead><tr><th>#</th><th>ቀን</th><th>ገቢ</th><th>ወጪ</th><th>ጠቅላላ</th></tr></thead><tbody><tr class="tot"><td></td><td>ድምር</td><td class="in">${f0(ti)}</td><td class="out">${f0(to)}</td><td class="${sg(ti-to)}">${f0(ti-to)}</td></tr>${trs||'<tr><td colspan="5">ገና ቀን የለም</td></tr>'}</tbody></table></div><p class="hint">በብር · ጠቅላላ = ገቢ − ወጪ · ዜሮ መዝገብ ያላቸው ቀናት በExcel ዝርዝር ውስጥ አይገቡም</p></div>`;
  $('#body').innerHTML=`<div class="cols"><div class="col"><div class="card"><h2>የቀን ሪፖርት · የሁለታችሁም ጠቅላላ</h2><table>
  <tr><td>ጠቅላላ ገቢ</td><td class="in"><b>${birr(sum(dl,'in'))}</b></td></tr>
  <tr><td>ጠቅላላ ወጪ</td><td class="out"><b>${birr(sum(dl,'out'))}</b></td></tr>
  <tr><td>የዛሬ ቀሪ</td><td><b>${birr(net(dl))}</b></td></tr>
  <tr><td>የተመዘገቡ</td><td>${dl.length}</td></tr>
  ${Object.keys(PAY).filter(k=>dl.some(e=>(e.pay||'cash')===k)).map(k=>`<tr><td>${PAY[k]} ቀሪ</td><td>${birr(net(dl.filter(e=>(e.pay||'cash')===k)))}</td></tr>`).join('')}
  ${Object.keys(by).map(k=>`<tr><td>${esc(k)} ያስገባው</td><td><span class="in">${birr(sum(by[k],'in'))}</span> ገቢ<br><span class="out">${birr(sum(by[k],'out'))}</span> ወጪ</td></tr>`).join('')}</table></div>
  </div><div class="col"><div class="card"><h2>ሳምንትና ወር</h2><table>${row('ያለፉት 7 ቀን',wk)}${row('የዚህ ወር',mo)}</table><p class="mu">ገቢ · ወጪ · ቀሪ (ብር)</p>
  ${pc!==null?`<p><span class="${pc>=0?'in':'out'}">${ic(pc>=0?'up':'down')}</span> ከባለፈው ወር (እስከ ተመሳሳይ ቀን) ገቢ <b class="${pc>=0?'in':'out'}">${pc>=0?'+':''}${pc}%</b></p>`:''}
  ${bw&&Object.keys(seen).length>=7?`<p class="mu">በአማካይ ከፍተኛ ገቢ የሚገኝበት የሳምንት ቀን፦ <b>${WD[bw.w]}</b> (${birr(bw.a)})</p>`:''}</div>
  <div class="card"><div class="row sp"><h2 style="margin:0">የገቢ ቻርት</h2><div class="seg2"><button id="r7" class="${range===7?'on':''}">7 ቀን</button><button id="r30" class="${range===30?'on':''}">30 ቀን</button></div></div>
  <div class="chart" role="img" aria-label="${range} ቀን የገቢ ቻርት"><i class="avgl" style="bottom:${avg/mx*100}%"></i>${days.map(x=>`<div title="${x.s}: ${birr(x.v)}" aria-label="${x.s}: ${birr(x.v)}" style="height:${Math.max(2,x.v/mx*100)}%;background:${x.v>=avg&&x.v>0?'var(--inc)':'var(--dr)'}"></div>`).join('')}</div>
  <div class="lbl">${days.map((x,i)=>`<span>${range===7||i%5===0?+x.s.slice(8):''}</span>`).join('')}</div>
  <p class="mu"><span class="in">■</span> ከአማካይ በላይ · <span class="draw">■</span> ከአማካይ በታች (አማካይ ${birr(avg)})</p>
  ${best.v>0?`<p><span class="in">${ic('up')}</span> ምርጥ ቀን፦ <b>${best.s}</b> (${birr(best.v)})<br><span class="out">${ic('down')}</span> ዝቅተኛ ቀን፦ <b>${worst.s}</b> (${birr(worst.v)})</p>`:'<p class="mu">ገና ገቢ አልተመዘገበም።</p>'}</div>${tbl}</div></div>`;
  document.querySelectorAll('.mt tr[data-d]').forEach(r=>{const go=()=>navTo('today',r.dataset.d);r.onclick=go;r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  const ex=$('#exportXlsx');if(ex)ex.onclick=exportExcel;
  $('#r7').onclick=()=>{range=7;repView()};$('#r30').onclick=()=>{range=30;repView()};
}
