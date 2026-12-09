/* Reviews: keep the native disclosure fallback; move collapse to the end when enhanced. */
(function(){
 const details=document.querySelector('#reviews .reviews-more');if(!details)return;
 const summary=details.querySelector('summary'),button=details.querySelector('.reviews-collapse');
 if(!summary||!button)return;
 details.classList.add('is-enhanced');
 function sync(){button.hidden=!details.open;}
 details.addEventListener('toggle',sync);
 button.addEventListener('click',()=>{details.open=false;sync();summary.focus({preventScroll:true});summary.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
 sync();
})();
