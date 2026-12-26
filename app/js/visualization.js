(()=>{
 const get=id=>document.getElementById(id), view=get('lakeView'), layer=get('lakeLayer');
 const sites=['Tranquilla','Represa','Boquerón','Pequení'];
 const sizes=[[[245,46,71,42],[231,60,59,21],[247,36,55,28],[201,27,77,57]],[[83,16,33,3],[68,10,44,11],[67,4,48,4],[55,5,34,8]]];
 let csv;
 function draw(){
 const size=view.value==='size', season=view.value==='season';
 get('lakeLayerLabel').hidden=!size;
 const rows=size?sizes[layer.selectedIndex].flatMap(([a,b,c,d],i)=>[[sites[i],'63–249 µm',a,b],[sites[i],'>250 µm',c,d]]):season?[['Dry','68–269',165,86],['Transition','Reached 120',null,null],['Rainy','26–39',31,7]]:[['Surface water','MP/L',759,536],['Water column','MP/L',328,140],['Sediment','MP/g',109,87]];
 const head=size?['Site','Size','MP/L']:season?['Season','Reported range or value (MP/g)','Mean (MP/g)']:['Sample type','Unit','Mean'];
 get('lakeNote').textContent=size?'At every site, smaller particles were more abundant. Section 3.5 size counts differ from some site totals in sections 3.1–3.2. Keep them separate.':season?'Sediment concentrations declined from dry to rainy season. Section 3.3 reports only a value reached during transition, so no transition mean is plotted.':'The abstract reports these overall means. Compare each sample type separately. Seasonal differences were significant, while differences among sites were not.';
 get('lakeHead').innerHTML='<tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr>';
 const max=Math.max(...rows.map(r=>r[2]));
 get('lakeRows').innerHTML=rows.map(([a,b,c,d])=>'<tr><th scope="row">'+a+'</th><td>'+b+'</td><td>'+(c===null?'Unavailable':c+' ± '+d+(!size&&!season?'':'<div aria-hidden="true" style="margin-top:5px;border-radius:4px;height:7px;background:'+(b.startsWith('>')?'#47639c':'#087e83')+';width:'+100*c/max+'%"></div>'))+'</td></tr>').join('');
 csv=[['Reservoir','Country','Sampling year','Matrix','Season','Site','Size class or reported range/value','Mean','SD','Unit','Identification','DOI'],...rows.map(([a,b,c,d])=>['Lake Alhajuela','Panama',2025,size?layer.value:season?'Sediment':a,size?'Dry':season?a:'All',size?a:'All',size||season?b:'',c,d,size?'MP/L':season?'MP/g':b,'Visual counts. ATR-FTIR subset only: 20 surface particles >1 mm','10.3390/microplastics5020068'])];
 }
 view.onchange=layer.onchange=draw;draw();
 document.querySelectorAll('[data-lake-view]').forEach(btn=>btn.onclick=()=>{
 get('downloadsTab').click();view.value=btn.dataset.lakeView;draw();get('lakeStudy').open=true;view.focus();get('lakeStudy').scrollIntoView({block:'center'});
 });
 get('lakeCSV').onclick=()=>{
 const a=document.createElement('a');a.download='Alhajuela-2025-'+view.value+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
})();
