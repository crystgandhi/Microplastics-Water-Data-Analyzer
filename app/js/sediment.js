document.getElementById('sedimentTab').addEventListener('click',()=>showSection('sediment'));
function filterSediment(){const lake=el('sedLake').value;let n=0;for(const row of document.querySelectorAll('#sedimentPanel tbody tr')){row.hidden=!!lake&&row.dataset.lake!==lake;if(!row.hidden)n++;}el('sedCount').textContent=`Showing ${n} published sediment summary records`;el('sedEmpty').hidden=n!==0;}
el('sedLake').addEventListener('change',filterSediment);filterSediment();
