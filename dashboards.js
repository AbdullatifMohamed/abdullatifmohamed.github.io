/* Four self-contained portfolio models. Every displayed metric derives from the model records. */
const DashboardModels=(()=>{
const C={blue:"#35559e",navy:"#173b63",gold:"#caa44d",teal:"#1b887d",pale:"#87b8ac",red:"#bc5960",gray:"#d3dae5"};
const count=n=>Math.round(n).toLocaleString("en-US");
function cash(n){const sign=n<0?"−":"";n=Math.abs(n);return sign+(n>=1e6?(n/1e6).toFixed(n>=1e7?1:2).replace(/\.?0+$/,"")+"M":n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"K":count(n))}
const rate=n=>(Number.isFinite(n)?n:0).toFixed(1)+"%";
const signed=n=>(n>0?"+":n<0?"−":"")+rate(Math.abs(n));
const sum=(arr,key)=>arr.reduce((a,x)=>a+(typeof key==="function"?key(x):x[key]),0);
const weight=(arr,v,w)=>sum(arr,x=>x[v]*x[w])/Math.max(1,sum(arr,w));
const matches=(row,s,k)=>!s[k]||s[k]==="All"||row[k]===s[k];
const group=(arr,k)=>[...new Set(arr.map(r=>r[k]))].map(label=>[label,arr.filter(r=>r[k]===label)]);
const filter=(key,label,options)=>({key,label,options:["All",...options]});
const kpi=(label,value,foot="",color=C.blue)=>({label,value,foot,color});
const projectNames=["Project A","Project B","Project C"];
const maintenance=[
{project:"Project A",total:120,done:96,work:18,fresh:6,overdue:7,days:3.2,warranty:82,out:28,structural:10},
{project:"Project B",total:110,done:86,work:18,fresh:6,overdue:6,days:4.1,warranty:70,out:28,structural:12},
{project:"Project C",total:90,done:70,work:12,fresh:8,overdue:5,days:2.8,warranty:54,out:28,structural:8}
];
const pricing=[
{project:"Project A",type:"Villas",units:18,above:4,ask:1250000,market:1180000,ready:14},{project:"Project A",type:"Apartments",units:14,above:3,ask:690000,market:650000,ready:10},{project:"Project A",type:"Townhouses",units:16,above:5,ask:930000,market:850000,ready:11},
{project:"Project B",type:"Villas",units:20,above:5,ask:1400000,market:1280000,ready:15},{project:"Project B",type:"Apartments",units:16,above:4,ask:710000,market:670000,ready:11},{project:"Project B",type:"Townhouses",units:18,above:4,ask:950000,market:870000,ready:12},
{project:"Project C",type:"Villas",units:15,above:3,ask:1300000,market:1230000,ready:12},{project:"Project C",type:"Apartments",units:14,above:3,ask:735000,market:675000,ready:9},{project:"Project C",type:"Townhouses",units:15,above:1,ask:970000,market:875000,ready:10}
];
const sales=[
{team:"Team A",target:900000,actual:760000,collected:560000,deals:3},
{team:"Team B",target:800000,actual:608000,collected:450000,deals:3},
{team:"Team C",target:700000,actual:432000,collected:335000,deals:2}
];
const districts=["District A","District B","District C","District D","District E","District F","District G","District H"];
const segments=["Retail","Office"];
const market= districts.flatMap((district,i)=>segments.flatMap((segment,j)=>[0,1,2,3].map(q=>{
  const bases=[760,950,880,670,810,1040,725,910],rateBase=bases[i]+(j===1?115:0);
  const delta=[-20,15,8,35][q]+((i+j+q)%3-1)*10;
  const transactions=[86,120,101,65,83,70,48,92][i]+(j===1?-24:3)+q*5+((i+q)%3)*4;
  return {district,segment,quarter:"Q"+(q+1),rent:rateBase+delta,transactions}
})));
function maintenanceModel(s){
 const rows=maintenance.filter(x=>matches(x,s,"project"));
 const total=sum(rows,"total"),done=sum(rows,"done"),open=total-done,late=sum(rows,"overdue"),avg=weight(rows,"days","done");
 return {title:"MAINTENANCE SERVICE PERFORMANCE",subtitle:"Work orders, warranty and service delivery",filters:[filter("project","Project",projectNames)],kpis:[
 kpi("Total requests",count(total),"All work orders"),kpi("Completed",count(done),rate(done/total*100),C.teal),kpi("Open requests",count(open),"New + in progress",C.gold),kpi("Overdue",count(late),rate(late/Math.max(open,1)*100)+" of open",C.red),kpi("Avg. completion",avg.toFixed(1)+"d","Completed only",C.navy)],
 charts:[
 {kind:"bars",title:"Open requests by project",legend:[["Open",C.blue],["Overdue",C.red]],rows:rows.map(r=>[r.project,[r.total-r.done,r.overdue]]),format:count},
 {kind:"ring",title:"Request status",center:count(total),caption:"Total requests",items:[["Completed",done,C.teal],["In progress",sum(rows,"work"),C.blue],["New",sum(rows,"fresh"),C.gold]]},
 {kind:"simple",title:"Warranty classification",rows:[["Within warranty",sum(rows,"warranty"),C.teal],["Out of warranty",sum(rows,"out"),C.blue],["Structural issue",sum(rows,"structural"),C.gold]],format:count}
 ],tableTitle:"Project performance",headers:["Project","Requests","Completed","Open","Overdue","Avg. days"],rows:rows.map(r=>[r.project,count(r.total),count(r.done),count(r.total-r.done),count(r.overdue),r.days.toFixed(1)]),total:["Total",count(total),count(done),count(open),count(late),avg.toFixed(1)]}
}
function pricingModel(s){
 const rows=pricing.filter(x=>matches(x,s,"project")&&matches(x,s,"type"));
 const units=sum(rows,"units"),above=sum(rows,"above"),ready=sum(rows,"ready"),ask=weight(rows,"ask","units"),benchmark=weight(rows,"market","units");
 const variance=(a,m)=>m?(a/m-1)*100:0;
 const byType=group(rows,"type"),byProject=group(rows,"project");
 return {title:"REAL ESTATE PORTFOLIO & PRICING",subtitle:"Available inventory, price benchmarks and variance",filters:[filter("project","Project",projectNames),filter("type","Unit type",["Villas","Apartments","Townhouses"])],kpis:[
 kpi("Available units",count(units),"Available only"),kpi("Ready inventory",count(ready),rate(ready/Math.max(units,1)*100),C.teal),kpi("Above market",count(above),rate(above/Math.max(units,1)*100)+" of units",C.gold),kpi("Avg. asking price",cash(ask),"SAR / unit"),kpi("Price gap",signed(variance(ask,benchmark)),"vs. market",C.red)],
 charts:[
 {kind:"bars",title:"Asking vs market price (SAR)",legend:[["Asking",C.blue],["Market",C.gold]],rows:byType.map(([t,rs])=>[t,[weight(rs,"ask","units"),weight(rs,"market","units")]]),format:cash},
 {kind:"ring",title:"Inventory readiness",center:count(units),caption:"Available units",items:[["Ready",ready,C.teal],["Future",units-ready,C.gold]]},
 {kind:"simple",title:"Available units by type",rows:byType.map(([t,rs],i)=>[t,sum(rs,"units"),[C.blue,C.teal,C.gold][i%3]]),format:count}
 ],tableTitle:"Portfolio pricing by project",headers:["Project","Units","Above market","Avg. asking","Market ref.","Variance"],rows:byProject.map(([p,rs])=>[p,count(sum(rs,"units")),count(sum(rs,"above")),cash(weight(rs,"ask","units")),cash(weight(rs,"market","units")),signed(variance(weight(rs,"ask","units"),weight(rs,"market","units")))]),total:["Total",count(units),count(above),cash(ask),cash(benchmark),signed(variance(ask,benchmark))]}
}
function salesModel(s){
 const rows=sales.filter(x=>matches(x,s,"team")),target=sum(rows,"target"),actual=sum(rows,"actual"),gap=Math.max(0,target-actual),received=sum(rows,"collected"),deals=sum(rows,"deals"),achievement=actual/Math.max(1,target)*100;
 return {title:"SALES TARGET & ACHIEVEMENT",subtitle:"Target attainment, collected revenue and team gaps",filters:[filter("team","Sales team",sales.map(r=>r.team))],kpis:[kpi("Sales target",cash(target),"SAR"),kpi("Actual sales",cash(actual),"SAR",C.teal),kpi("Achievement",rate(achievement),"Target attainment",C.blue),kpi("Remaining gap",cash(gap),"SAR",C.gold),kpi("Received amount",cash(received),count(deals)+" deals",C.navy)],charts:[
 {kind:"bars",title:"Target vs actual (SAR)",legend:[["Target",C.gray],["Actual",C.blue]],rows:rows.map(r=>[r.team,[r.target,r.actual]]),format:cash},
 {kind:"ring",title:"Overall attainment",center:rate(achievement),caption:"Achievement",items:[["Achieved",Math.min(target,actual),C.teal],["Remaining",gap,C.gold]],format:cash},
 {kind:"simple",title:"Team achievement",rows:rows.map(r=>[r.team,r.actual/r.target*100,r.actual/r.target>=.8?C.teal:C.gold]),format:rate,max:100}
 ],tableTitle:"Team scorecard",headers:["Team","Target","Actual","Achievement","Gap","Received"],rows:rows.map(r=>[r.team,cash(r.target),cash(r.actual),rate(r.actual/r.target*100),cash(r.target-r.actual),cash(r.collected)]),total:["Total",cash(target),cash(actual),rate(achievement),cash(gap),cash(received)]}
}
function marketModel(s){
 const rows=market.filter(x=>matches(x,s,"district")&&matches(x,s,"segment"));
 const current=rows.filter(r=>r.quarter==="Q4"),prev=rows.filter(r=>r.quarter==="Q3"),tx=sum(rows,"transactions"),r4=weight(current,"rent","transactions"),r3=weight(prev,"rent","transactions"),q4=r3?(r4/r3-1)*100:0;
 const grouped=group(rows,"district").sort((a,b)=>sum(b[1],"transactions")-sum(a[1],"transactions")),top=grouped.slice(0,4);
 const trend=group(rows,"quarter").sort((a,b)=>a[0].localeCompare(b[0]));
 const segGroups=group(rows,"segment");
 const avg=weight(rows,"rent","transactions");
 return {title:"COMMERCIAL RENTAL MARKET ANALYSIS",subtitle:"Quarterly rental rates and activity by district",filters:[filter("district","District",districts),filter("segment","Property type",segments)],kpis:[
 kpi("Districts",count(grouped.length),"Selected market"),kpi("Rental contracts",count(tx),"Across four quarters",C.teal),kpi("Avg. rent / m²",count(avg),"SAR / year"),kpi("Q4 avg. rent",count(r4),"SAR / m²",C.blue),kpi("QoQ rental change",signed(q4),"Q4 vs Q3",q4>=0?C.teal:C.red)],
 charts:[
 {kind:"columns",title:"Quarterly avg. rent (SAR/m²)",rows:trend.map(([q,rs])=>[q,weight(rs,"rent","transactions")]),format:count},
 {kind:"ring",title:"Contract mix",center:count(tx),caption:"Contracts",items:segGroups.map(([n,rs],i)=>[n,sum(rs,"transactions"),n==="Retail"?C.blue:C.gold])},
 {kind:"simple",title:"Top 4 districts by contracts",rows:top.map(([d,rs],i)=>[d,sum(rs,"transactions"),i===0?C.teal:C.blue]),format:count}
 ],tableTitle:"Rental activity – top districts",headers:["District","Contracts","Avg. SAR/m²","Retail rate","Office rate","Q4 vs Q3"],rows:top.map(([d,rs])=>{const retail=rs.filter(r=>r.segment==="Retail"),office=rs.filter(r=>r.segment==="Office"),a=weight(rs.filter(r=>r.quarter==="Q4"),"rent","transactions"),b=weight(rs.filter(r=>r.quarter==="Q3"),"rent","transactions");return[d,count(sum(rs,"transactions")),count(weight(rs,"rent","transactions")),retail.length?count(weight(retail,"rent","transactions")):"–",office.length?count(weight(office,"rent","transactions")):"–",signed(b?(a/b-1)*100:0)]}),total:["All selected",count(tx),count(avg),rows.some(r=>r.segment==="Retail")?count(weight(rows.filter(r=>r.segment==="Retail"),"rent","transactions")):"–",rows.some(r=>r.segment==="Office")?count(weight(rows.filter(r=>r.segment==="Office"),"rent","transactions")):"–",signed(q4)]}
}
const builders={maintenance:maintenanceModel,pricing:pricingModel,targets:salesModel,market:marketModel};
function calc(id,state={}){return builders[id](state)}
function legendMarkup(items){return '<div class="db-legend">'+items.map(([name,color])=>'<span><i style="background:'+color+'"></i>'+name+'</span>').join("")+'</div>'}
function chartMarkup(ch){
 let content="";
 if(ch.kind==="ring"){
  const total=sum(ch.items,r=>r[1]);let start=0;const gradient=ch.items.map(([name,v,color])=>{const end=start+v/Math.max(total,1)*100;const out=color+" "+start+"% "+end+"%";start=end;return out}).join(",");
  content=`<div class="db-ring-body"><div class="db-ring" style="background:conic-gradient(${gradient})"><div><strong>${ch.center}</strong><span>${ch.caption}</span></div></div><div class="db-ring-legend">${ch.items.map(([name,v,color])=>`<div><span><i style="background:${color}"></i>${name}</span><b>${rate(v/Math.max(total,1)*100)}</b></div>`).join("")}</div></div>`;
 }else if(ch.kind==="bars"){
  const max=Math.max(1,...ch.rows.flatMap(r=>r[1]));
  content=legendMarkup(ch.legend)+`<div class="db-pairs">${ch.rows.map(([label,values])=>`<div class="db-pair"><span class="db-row-label">${label}</span><div>${values.map((v,i)=>`<div class="db-barline"><div class="db-rail"><i style="width:${v/max*100}%;background:${ch.legend[i][1]}"></i></div><b>${ch.format(v)}</b></div>`).join("")}</div></div>`).join("")}</div>`;
 }else if(ch.kind==="columns"){
  const max=Math.max(1,...ch.rows.map(r=>r[1]))*1.14;
  content=`<div class="db-columns">${ch.rows.map(([label,v],i)=>`<div><div class="db-col-field"><i style="height:${v/max*100}%;background:${i===ch.rows.length-1?C.teal:C.blue}"><b>${ch.format(v)}</b></i></div><span>${label}</span></div>`).join("")}</div>`;
 }else{
  const max=ch.max??Math.max(1,...ch.rows.map(r=>r[1]));
  content=`<div class="db-simple-rows">${ch.rows.map(([label,v,color])=>`<div><span class="db-row-label">${label}</span><div class="db-barline"><div class="db-rail"><i style="width:${Math.min(100,v/Math.max(1,max)*100)}%;background:${color}"></i></div><b>${ch.format(v)}</b></div></div>`).join("")}</div>`;
 }
 return `<section class="db-chart"><h4>${ch.title}</h4>${content}</section>`;
}
function render(id,state={},mode="preview"){
 const model=calc(id,state),detail=mode==="detail";
 return `<div class="db-frame ${detail?"db-detail":"db-preview"}" dir="ltr"><div class="db-board" role="region" aria-label="${model.title}"><div class="db-heading"><div><strong>${model.title}</strong><span>${model.subtitle}</span></div><span class="db-model">MODEL</span></div><div class="db-filters">${model.filters.map(f=>`<div class="db-filter"><span>${f.label}</span>${detail?`<select data-dash-filter="${f.key}" aria-label="${f.label}">${f.options.map(opt=>`<option value="${opt}" ${opt===(state[f.key]||"All")?"selected":""}>${opt}</option>`).join("")}</select>`:`<span class="db-select-visual">${state[f.key]||"All"}</span>`}</div>`).join("")}${detail?'<button class="db-reset" type="button" data-dash-reset>Reset filters</button>':""}</div><div class="db-kpis">${model.kpis.map(k=>`<article style="--kpi-color:${k.color}"><span>${k.label}</span><strong>${k.value}</strong><small>${k.foot}</small></article>`).join("")}</div><div class="db-charts">${model.charts.map(chartMarkup).join("")}</div><div class="db-table"><h4>${model.tableTitle}</h4><table><thead><tr>${model.headers.map(c=>`<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${model.rows.map(r=>`<tr>${r.map((c,i)=>i===0?`<th scope="row">${c}</th>`:`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody><tfoot><tr>${model.total.map((c,i)=>i===0?`<th scope="row">${c}</th>`:`<td>${c}</td>`).join("")}</tr></tfoot></table></div></div></div>`;
}
function bind(container,id,initial={}){
 if(!container)return;
 let state={...initial};
 function attach(){
 container.querySelectorAll("[data-dash-filter]").forEach(el=>el.addEventListener("change",()=>{state[el.dataset.dashFilter]=el.value;const key=el.dataset.dashFilter;paint();container.querySelector('[data-dash-filter="'+key+'"]')?.focus()}));
 container.querySelector("[data-dash-reset]")?.addEventListener("click",()=>{state={};paint();container.querySelector("[data-dash-reset]")?.focus()});
 }
 function paint(){container.innerHTML=render(id,state,"detail");attach()}
 attach();return {getState:()=>({...state})}
}
return {render,bind,calc};
})();
