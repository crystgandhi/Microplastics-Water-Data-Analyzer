(()=>{
 const nav=document.querySelector('.app-nav'),header=document.querySelector('header');
 const main=document.querySelector('main');if(main&&!main.id)main.id='main-content';
 const skip=document.createElement('a');skip.className='skip-link';skip.href='#main-content';skip.textContent='Skip to main content';document.body.prepend(skip);
 const scrim=document.createElement('div');scrim.className='nav-scrim';document.body.append(scrim);
 const btn=document.createElement('button');btn.type='button';btn.className='menu-toggle';btn.textContent='\u2630 Menu';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','appNav');
 nav.id='appNav';header.querySelector('div').before(btn);
 const narrow=matchMedia('(max-width:900px)');
 const set=open=>{
   const active=narrow.matches&&open;
   nav.inert=narrow.matches&&!active;
   nav.classList.toggle('open',active);
   scrim.classList.toggle('open',active);
   btn.setAttribute('aria-expanded',String(active));
   main.inert=active;
 };
 set(false);
 narrow.addEventListener('change',()=>{
   const inside=nav.contains(document.activeElement);
   set(false);
   if(inside&&narrow.matches)btn.focus();
 });
 btn.addEventListener('click',()=>{
   set(!nav.classList.contains('open'));
   if(!nav.inert)nav.querySelector('button:not(:disabled)')?.focus();
   else btn.focus();
 });
 function closeMenu(){set(false);btn.focus();}
 scrim.addEventListener('click',closeMenu);
 document.addEventListener('keydown',e=>{
   if(!nav.classList.contains('open'))return;
   if(e.key==='Escape'){e.preventDefault();closeMenu();return;}
   if(e.key==='Tab'){
    const stops=[btn,...Array.from(nav.querySelectorAll('button:not(:disabled),a[href]')).filter(x=>x.getClientRects().length)];
    const pos=stops.indexOf(document.activeElement);
    e.preventDefault();stops[(pos+(e.shiftKey?-1:1)+stops.length)%stops.length].focus();
   }
 });
 skip.addEventListener('click',()=>{set(false);main.focus();});
 nav.addEventListener('click',e=>{if(e.target.closest('button'))main.inert=false;},true);
 nav.addEventListener('click',e=>{
   if(!e.target.closest('button'))return;
   const wasOpen=nav.classList.contains('open');
   set(false);
   if(wasOpen)requestAnimationFrame(()=>{
     if(document.activeElement===document.body||nav.contains(document.activeElement))
       main.focus({preventScroll:true});
   });
   window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
})();
