function isWWComposite(cat,method){return /^Wastewater (influent|effluent)$/.test(cat)&&method==='Composite sampling'}
function wwDuration(a,b){
 const valid=x=>Number.isFinite(x)&&x>0;
 if(!valid(a)||!valid(b))return ['Enter positive composite durations for both records.','review'];
 return [a+' h vs '+b+' h'+(a===b?'':' — review different sampling windows.'),a===b?'pass':'review'];
}
