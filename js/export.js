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

function exportExcel(){
  if(typeof XLSX==='undefined'){say('Excel export ለጊዜው አልተጫነም፤ ኢንተርኔትን አረጋግጥ');return}
  const model=exportModel(entries),wb=XLSX.utils.book_new();
  const currency=n=>Math.round(n||0).toLocaleString('en-US')+' ብር';
  const title='A and M Mobile Repair · የጋራ የሱቅ ሪፖርት';
  const note=dataPartial?'ማስታወሻ፦ የቅርብ 10,000 መዝገቦች ብቻ ተጭነዋል፤ የድሮ ሪፖርቶች ከፊል ሊሆኑ ይችላሉ።':'ማስታወሻ፦ ይህ ፋይል ከapp ውስጥ የተጫኑ የጋራ መዝገቦችን ያጠቃልላል።';
  const summary=[[title],['የተወሰደበት ቀን',today()],['መረጃ',note],[],['ወር','ገቢ','ወጪ','ጠቅላላ ቀሪ']];
  let totalI=0,totalO=0;
  model.months.forEach(ym=>{
    let income=0,expense=0;
    Object.values(model.groups[ym]).forEach(d=>{income+=d.income;expense+=d.expense});
    totalI+=income;totalO+=expense;
    summary.push([eth(ym+'-01')+' · '+ym,income,expense,income-expense]);
  });
  summary.push([],["ጠቅላላ / Total",totalI,totalO,totalI-totalO]);
  if(!model.months.length)summary.push(['ምንም መዝገብ አልተገኘም',0,0,0]);
  const sws=XLSX.utils.aoa_to_sheet(summary);
  sws['!cols']=[{wch:30},{wch:18},{wch:18},{wch:20}];
  sws['!freeze']={xSplit:0,ySplit:5};
  sws['!autofilter']={ref:`A5:D${Math.max(5,summary.length-2)}`};
  sws['A1'].s={font:{bold:true,color:'FFFFFF',sz:16},fill:{fgColor:{rgb:'17324D'}}};
  ['A5','B5','C5','D5'].forEach(a=>{if(sws[a])sws[a].s={font:{bold:true,color:'FFFFFF'},fill:{fgColor:{rgb:'2B6CB0'}}}});
  XLSX.utils.book_append_sheet(wb,sws,'Summary');
  model.months.forEach(ym=>{
    const rows=[[title+' · '+ym],['ዜሮ ገቢና ወጪ ያላቸው ቀናት ከዝርዝሩ ተወግደዋል።'],[],['ቀን','ገቢ','ወጪ','ጠቅላላ ቀሪ']];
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
  XLSX.writeFile(wb,filename,{compression:true});
}
