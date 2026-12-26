const states = {pennsylvania:'Pennsylvania','new-york':'New York',
    maryland: 'Maryland',
    virginia: 'Virginia',
    'north-carolina': 'North Carolina',
    'washington-dc': 'Washington, D.C.',
    texas: 'Texas'
};
const select=document.getElementById('state'),frame=document.getElementById('stateView'),scope=document.getElementById('scope');
let paReturn=null;
function openBushkill(event){
 paReturn={element:event.currentTarget,section:document.getElementById('sourcesPanel').hidden?'dashboard':'sources'};
 showSection('downloads');
 document.getElementById('paStudy').open=true;
 document.getElementById('paBack').hidden=false;
 const title=document.getElementById('paSummary');title.focus();title.scrollIntoView({block:'center'});
}
document.getElementById('paFromSources').onclick=openBushkill;
document.getElementById('paBack').onclick=()=>{
 if(!paReturn)return;
 showSection(paReturn.section);paReturn.element.focus();paReturn=null;
 document.getElementById('paBack').hidden=true;
};
const filterNames=['waterBody','year','sampleType','site','unit','result','evidence'];
const readKey=()=>Object.hasOwn(states,location.hash.slice(1))?location.hash.slice(1):Object.keys(states).find(k=>states[k]===new URLSearchParams(location.search).get('state'));
const initialStateLink=!!readKey();
function viewURL(key,params,standalone=false){
 const u=new URL(standalone?'water-lookup-'+key+'.html':location.pathname,location.href);
 u.searchParams.set('state',states[key]);
 for(const k of filterNames)if(params.get(k))u.searchParams.set(k,params.get(k));
 if(!standalone)u.hash=key;
 return u;
}
function updateScope(key,params){
 const link=document.createElement('a');link.id='direct';link.href=viewURL(key,params,true).href;link.target='_blank';link.rel='noopener';link.textContent='Open filtered view separately';
 scope.replaceChildren(document.createTextNode(states[key]+' study records. '),link);
}
window.apViewChanged=(sender,source,restore)=>{
 if(sender!==frame.contentWindow)return;
 const key=select.value,u=new URL(source);
 if(u.origin!==location.origin||u.pathname!==viewURL(key,u.searchParams,true).pathname)return;
 const url=viewURL(key,u.searchParams);
 updateScope(key,u.searchParams);
 if(!frame.hidden&&url.href!==location.href)history[restore?'replaceState':'pushState'](null,'',url.href);
 return url.href;
};
function showState(key,params=new URLSearchParams(),restore=false){
 if(!Object.hasOwn(states,key))key='virginia';
 const target=viewURL(key,params,true),url=viewURL(key,params);
 select.value=key;frame.title=states[key]+' microplastic study records';updateScope(key,params);
 if(location.protocol!=='file:'&&url.href!==location.href)history[restore?'replaceState':'pushState'](null,'',url.href);
 if(location.protocol==='file:'){frame.src=target.href;return}
 const win=frame.contentWindow;
 if(win&&win.location.pathname===target.pathname&&win.apRestoreView)win.apRestoreView(target.search);
 else if(win)win.location.replace(target.href);
 else frame.src=target.href;
}
select.addEventListener('change',()=>{showSection('browse');showState(select.value);});
function restoreLocation(){
 const key=readKey();
 if(key){showSection('browse');showState(key,new URLSearchParams(location.search),true);}
 else if(!location.hash)showSection('dashboard');
}
window.addEventListener('popstate',restoreLocation);
window.addEventListener('hashchange',()=>{if(Object.hasOwn(states,location.hash.slice(1))&&select.value!==readKey())restoreLocation();});
const browseTab = document.getElementById('browseTab');
