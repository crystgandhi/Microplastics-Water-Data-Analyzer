(()=>{
 const get=id=>document.getElementById(id), rows=get('crRows'), result=get('crResult'), reported=get('crReported');
 const example=[['Stroke patients','230,29,1,1,1,14,0,0,3,0,0','116,117,26'],['Healthy controls','132,17,0,2,1,10,0,0,0,0,0','64,110,17']];
 function sumCounts(s){
  const parts=s.split(',').map(v=>v.trim());
  if(parts.some(v=>!/^\d+$/.test(v)))return null;
  const n=parts.reduce((a,b)=>a+Number(b),0);
  return Number.isSafeInteger(n)?n:null;
 }
 function compareCounts(data,ref){
  if(ref && (ref.includes(',')||sumCounts(ref)===null))return 'Enter one nonnegative whole number for the reported total.';
  let a=0,b=0,mismatch=false;
  const lines=[];
  for(const [i,[name,p,s]] of data.entries()){
   const x=sumCounts(p),y=sumCounts(s);
   if(x===null||y===null)return 'Group '+(i+1)+' — enter whole counts in both fields. Separate categories with commas.';
   a+=x;b+=y;mismatch = mismatch || x!==y;
   lines.push((name.trim()||'Group '+(i+1))+' · Polymer '+x+' | Size '+y+' | Difference '+(y>x?'+':'')+(y-x));
  }
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return 'Totals exceed the supported integer range.';
  const badRef=ref!==''&&(a!==Number(ref)||b!==Number(ref));
  return [mismatch?'Check group differences':badRef?'Check reported total':'Counts agree',...lines,'Overall · Polymer '+a+' | Size '+b+' | Difference '+(b>a?'+':'')+(b-a),...(ref?['Reported total '+ref+(badRef?' differs from at least one sum.':' matches both sums.')]:[])].join('\n');
 }
 function update(){
  result.textContent=compareCounts(Array.from(rows.children,row=>Array.from(row.querySelectorAll('input'),f=>f.value)),reported.value.trim());
 }
 function add(values=['','','']){
  const row=document.createElement('div');row.className='crLine';
  ['Group name','Counts by polymer','Counts by size'].forEach((title,i)=>{
   const label=document.createElement('label'),field=document.createElement('input');
   label.textContent=title;field.value=values[i];field.placeholder=['Sample group','8, 4, 3','5, 10'][i];
   label.append(field);row.append(label);
  });
  const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';
  remove.onclick=()=>{row.remove();if(!rows.children.length)add();update()};row.append(remove);rows.append(row);
 }
 function load(data){rows.replaceChildren();reported.value='';data.forEach(add);update()}
 get('crDemo').onclick=()=>load(example);
 get('crClear').onclick=()=>load([undefined]);
 get('crAdd').onclick=()=>{add();update();rows.lastElementChild.querySelector('input').focus()};
 get('crMethods').onclick=()=>get('categoriesTab').click();
 get('countReview').addEventListener('input',update);add();update();
})();
