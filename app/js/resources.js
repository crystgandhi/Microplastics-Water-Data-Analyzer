drinkingTab.addEventListener('click',()=>showSection('drinking'));
const resourceCards=[...document.querySelectorAll('.resource-grid article')];
const resourceGroups=[
 ['Sampling & Measurement Methods',['Methods & measurement']],
 ['Environmental Sustainability',['Materials & sustainability']],
 ['Treatment & Removal Technologies',['Treatment & engineering']],
 ['Human Health & Risk Assessment',['Research & science communication']],
 ['Research Studies & Datasets',['Monitoring & datasets','Drinking water']],
 ['Policy & Regulations',['Policy & regulation']]
];
const resourceGrid=document.querySelector('.resource-grid');
const resourceGroupsUI=resourceGroups.map(([name,categories],i)=>{const el=document.createElement('details');el.className='resource-group';el.open=i===0;const summary=document.createElement('summary');const title=document.createElement('span');title.textContent=name;const count=document.createElement('span');count.className='resource-group-count';summary.append(title,count);const body=document.createElement('div');body.className='resource-group-body';const cards=resourceCards.filter(c=>categories.includes(c.dataset.category));cards.forEach(c=>body.append(c));el.append(summary,body);resourceGrid.append(el);return {name,el,count,cards};});
for(const g of resourceGroupsUI)g.count.textContent=`${g.cards.length} resources`;
const categoryFilter=document.getElementById('resourceCategoryFilter');
resourceGroupsUI.forEach((g,i)=>categoryFilter.add(new Option(g.name,String(i))));
categoryFilter.append(categoryFilter.querySelector('option[value="all"]'));
categoryFilter.value="0";
const queryBox=document.getElementById('headingQuery');
queryBox.oninput=filterResourceGroups;
document.getElementById('resourceAll').onclick=()=>{categoryFilter.value='all';filterResourceGroups();queryBox.focus()};
document.getElementById('resourceReset').onclick=()=>{categoryFilter.value='0';queryBox.value='';resourceGroupsUI.forEach((g,i)=>g.el.open=i===0);filterResourceGroups();queryBox.focus()};
function filterResourceGroups(){
const q=queryBox.value.trim().toLowerCase(),selected=categoryFilter.value;
let total=0;
resourceGroupsUI.forEach((g,i)=>{
let n=0;
for(const c of g.cards){
const title=Array.from(c.querySelectorAll('h2,h3,h4,h5,h6'),h=>h.textContent).join(' ');
c.hidden=!(selected==='all'||selected===String(i))||!title.toLowerCase().includes(q);
if(!c.hidden)n++;
}
g.count.textContent=n+(n===1?' resource':' resources');g.el.hidden=!n;
if(n&&(q||selected!=='all'))g.el.open=true;
total+=n;
});
document.getElementById('resourceCount').textContent='Showing '+total+' of '+resourceCards.length+' resources'+(total?'':' — no matching headings. Try Search all categories or Reset resources.');
}
categoryFilter.addEventListener('change',filterResourceGroups);filterResourceGroups();
