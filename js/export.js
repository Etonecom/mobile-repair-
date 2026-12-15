/* Excel export: shared daily/monthly summary, kept separate from Firebase and ledger rules */

function exportModel(source){
  const groups={};
  (source||[]).forEach(e=>{
    if(!e||!e.date)return;
    const ym=e.date.slice(0,7),day=e.date;
    const g=groups[ym]||(groups[ym]={});
    const d=g[day]||(g[day]={income:0,expense:0});
    const amount=Number(e.amount)||0;
    if(e.type==='in')d.income+=amount;else d.expense+=amount;
  });
  const months=Object.keys(groups).sort();
  return {months,groups};
}

async function loadAllEntriesForExport(){
  if(!db)return entries||[];
  const pageSize=1000;
  const all=[];
  let last=null;
  try{
    while(true){
      let q=db.collection('entries').orderBy('ts','desc').limit(pageSize);
      if(last)q=q.startAfter(last);
      const snap=await q.get();
      if(!snap.size)break;
      snap.docs.forEach(d=>{
        const e=Object.assign({id:d.id},d.data());
        all.push(e.type==='draw'?Object.assign(e,{type:'out'}):e);
      });
      last=snap.docs[snap.docs.length-1];
      if(snap.size<pageSize)break;
    }
    return all;
  }catch(err){
    /* Some older records may not have ts or the compound query may be unavailable. */
    const snap=await db.collection('entries').get();
    return snap.docs.map(d=>{
      const e=Object.assign({id:d.id},d.data());
      return e.type==='draw'?Object.assign(e,{type:'out'}):e;
    });
  }
}

function downloadXlsx(wb,filename){
  const bytes=XLSX.write(wb,{bookType:'xlsx',type:'array',compression:true,cellStyles:true});
  const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=filename;a.rel='noopener';a.style.display='none';
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},1000);
}

async function exportExcel(){
  if(typeof XLSX==='undefined'){say('Excel export ለጊዜው አልተጫነም፤ ኢንተርኔትን አረጋግጥ');return}
  const button=$('#exportXlsx');
  if(button){button.disabled=true;button.setAttribute('aria-busy','true');}
  try{
    say('ሙሉ የሱቅ መዝገብ በExcel ላይ በመዘጋጀት ላይ…');
    const source=await loadAllEntriesForExport();
    const model=exportModel(source),wb=XLSX.utils.book_new();
    const title='A and M Mobile Repair · የጋራ የሱቅ ሪፖርት';
    const note='ማስታወሻ፦ ከFirestore የተጫኑ ሁሉም የጋራ መዝገቦች ተካተዋል፤ ዜሮ ገቢና ወጪ ያላቸው ቀናት ከዝርዝሩ ተወግደዋል።';
    const summary=[[title],['የተወሰደበት ቀን',today()],['መረጃ',note],[],['ወር','ገቢ','ወጪ','ጠቅላላ ቀሪ']];
    let totalI=0,totalO=0;
    model.months.forEach(ym=>{
      let income=0,expense=0;
      Object.values(model.groups[ym]).forEach(d=>{income+=d.income;expense+=d.expense});
      totalI+=income;totalO+=expense;
      summary.push([eth(ym+'-01')+' · '+ym,income,expense,income-expense]);
    });
    summary.push([],['ጠቅላላ / Total',totalI,totalO,totalI-totalO]);
    if(!model.months.length)summary.push(['ምንም መዝገብ አልተገኘም',0,0,0]);
    const sws=XLSX.utils.aoa_to_sheet(summary);
    sws['!cols']=[{wch:30},{wch:18},{wch:18},{wch:20}];
    sws['!freeze']={xSplit:0,ySplit:5};
    sws['!autofilter']={ref:`A5:D${Math.max(5,summary.length-2)}`};
    sws['A1'].s={font:{bold:true,color:'FFFFFF',sz:16},fill:{fgColor:{rgb:'17324D'}}};
    ['A5','B5','C5','D5'].forEach(a=>{if(sws[a])sws[a].s={font:{bold:true,color:'FFFFFF'},fill:{fgColor:{rgb:'2B6CB0'}}}});
    XLSX.utils.book_append_sheet(wb,sws,'Summary');
    model.months.forEach(ym=>{
      const rows=[[title+' · '+ym],[note],[],['ቀን','ገቢ','ወጪ','ጠቅላላ ቀሪ']];
      let income=0,expense=0;
      Object.keys(model.groups[ym]).sort().forEach(dt=>{
        const d=model.groups[ym][dt];income+=d.income;expense+=d.expense;
        rows.push([eth(dt)+' · '+dt,d.income,d.expense,d.income-d.expense]);
      });
      rows.push([],['የወሩ ጠቅላላ',income,expense,income-expense]);
      const ws=XLSX.utils.aoa_to_sheet(rows);
      ws['!cols']=[{wch:28},{wch:18},{wch:18},{wch:20}];
      ws['!freeze']={xSplit:0,ySplit:4};
      ws['!autofilter']={ref:`A4:D${rows.length-2}`};
      ws['A1'].s={font:{bold:true,color:'FFFFFF',sz:15},fill:{fgColor:{rgb:'17324D'}}};
      ['A4','B4','C4','D4'].forEach(a=>{if(ws[a])ws[a].s={font:{bold:true,color:'FFFFFF'},fill:{fgColor:{rgb:'2B6CB0'}}}});
      XLSX.utils.book_append_sheet(wb,ws,ym);
    });
    const filename=`a-and-m-mobile-repair-${today()}.xlsx`;
    downloadXlsx(wb,filename);
    say(`Excel ተዘጋጅቷል፦ ${filename}`);
  }catch(err){
    console.error('Excel export failed',err);
    say('Excel ማውጣት አልተቻለም፤ ኢንተርኔትን እና Firestoreን አረጋግጥ');
  }finally{
    if(button){button.disabled=false;button.removeAttribute('aria-busy');}
  }
}
