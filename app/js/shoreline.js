(()=>{
const rows=[["SC", "Cooper River / Daniel Island", "Intertidal sediment", "Range", "0–652", "particles/m²", "63–149, 150–499, ≥500", "Leads & Weinstein (2019)"], ["SC", "Charleston Harbor", "Intertidal sediment", "Mean", "413.8 ± 76.7", "particles/m²", "63–149, 150–499, ≥500", "Gray et al. (2018)"], ["SC", "Winyah Bay", "Intertidal sediment", "Mean", "221.0 ± 25.6", "particles/m²", "63–149, 150–499, ≥500", "Gray et al. (2018)"], ["NC", "Cape Hatteras", "Intertidal sediment", "Mean", "1351", "particles/kg dry sediment", "500–5000", "Dodson et al. (2020)"], ["NC", "Outer Banks", "Intertidal sediment", "Mean", "2225", "particles/kg dry sediment", "500–5000", "Dodson et al. (2020)"], ["SC", "Wando and Ashley Rivers", "Subtidal sediment", "Range", "3–4,375", "particles/kg wet sediment", "63–149, 150–499, ≥500", "Leads & Weinstein (2019)"], ["SC", "Cooper River / Daniel Island", "Sea surface microlayer", "Range", "3–36", "particles/L", "63–149, 150–499, ≥500", "Leads & Weinstein (2019)"], ["SC", "Charleston Harbor", "Sea surface microlayer", "Mean", "6.6 ± 1.3", "particles/L", "63–149, 150–499, ≥500", "Gray et al. (2018)"], ["SC", "Winyah Bay", "Sea surface microlayer", "Mean", "30.8 ± 12.1", "particles/L", "63–149, 150–499, ≥500", "Gray et al. (2018)"], ["GA", "Darien and Brunswick", "River water", "Range", "0–419", "particles/4 L", "63–105, 106–249, ≥250", "Llarena (2021)"], ["NC", "Neuse River Basin", "Sediment", "Range", "0–808", "particles/kg (basis unspecified)", "64–334, ≥335", "Doll et al. (2024)"], ["NC", "Neuse River Basin", "Stream water", "Range", "20–130", "particles/m³", "64–334, ≥335", "Doll et al. (2024)"], ["SC", "Charleston", "Street-adjacent salt marsh sediment", "Composition", "20–40", "% of observed microplastics identified as tire and road wear particles", "N/A", "Norton et al. (2024)"], ["SC", "Charleston", "Tidal floodwater", "Mean", "342 ± 60", "particles/L", "63–500, ≥500", "Ertel et al. (2023)"], ["SC", "South Carolina coast", "Tidal creek sediment", "Reported estimate", "220.1 ± 20.6", "particles/kg dry sediment", "63–499", "Tierney (2024)"], ["SC", "South Carolina coast", "Open water sediment", "Reported estimate", "144.9 ± 10.1", "particles/kg dry sediment", "63–499", "Tierney (2024)"]], d=document.getElementById('coastView'), state=d.querySelector('#coastState'),type=d.querySelector('#coastType'),save=d.querySelector('#coastSave'),body=d.querySelector('tbody');
const headers=['State','Location','Sample','Statistic','Value','Unit','Size (µm)','Study'];
for(const h of headers){const th=document.createElement('th');th.scope='col';th.textContent=h;d.querySelector('thead tr').append(th)}
let visible=[];
function render(){
visible=rows.filter(r=>(!state.value||r[0]===state.value)&&(!type.value||type.value===(r[3]==='Composition'?'Composition':r[2].includes('sediment')||r[2]==='Sediment'?'Sediment':'Water')));
body.replaceChildren();
for(const row of visible){const tr=body.insertRow();for(const val of row)tr.insertCell().textContent=val}
d.querySelector('#coastCount').textContent=visible.length+' of '+rows.length+' results';
save.disabled=!visible.length;body.parentElement.parentElement.scrollTop=0;
}
state.onchange=type.onchange=render;
document.querySelectorAll('[data-coastal-open]').forEach(b=>b.onclick=()=>{state.value=type.value='';render();d.showModal();d.scrollTop=0});
save.onclick=()=>{
const lines=[[...headers,'Report'],...visible.map(r=>[...r,'NOAA (2026), Table 1, pp. 8–10, https://doi.org/10.25923/vg9v-9b37'])];
const csv=lines.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='NOAA-coastal-'+(state.value||'all')+'-'+(type.value||'results')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
})();
