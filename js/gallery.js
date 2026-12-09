/* Centered cyclic gallery. Side photo selects; center photo opens viewer. */
(function(){
 const root=document.getElementById('gallery'),track=root.querySelector('.gallery-track');
 const links=Array.from(root.querySelectorAll('.gallery-open')),slides=links.map(a=>a.closest('figure'));
 const prev=root.querySelector('.gallery-prev'),next=root.querySelector('.gallery-next');
 const dots=Array.from(root.querySelectorAll('.gallery-dot'));
 const dialog=root.querySelector('.gallery-dialog'),photo=dialog.querySelector('img');
 const n=links.length;if(!n)return;
 let active=0,modalIndex=0,opener=null,start=null,lastSwipe=0,near=false;
 const wrap=x=>((x%n)+n)%n;
 function offset(i,a){let d=wrap(i-a);return d>n/2?d-n:d;}
 function label(i){const link=links[i];return link.querySelector('img').alt+(link.dataset.stock==='true'?' · пример Pexels':'');}
 function select(i,focus){
   active=wrap(i);
   slides.forEach((slide,j)=>{
     const d=offset(j,active),visible=Math.abs(d)<=1,on=d===0;
     slide.style.setProperty('--offset',String(d));
     slide.style.setProperty('--scale',on?'1':'.78');
     slide.style.setProperty('--opacity',visible?'1':'0');
     slide.style.setProperty('--depth',on?'3':visible?'2':'0');
     slide.classList.toggle('is-current',on);slide.classList.toggle('is-visible',visible);
     slide.classList.toggle('is-left',d===-1);slide.classList.toggle('is-right',d===1);
     slide.setAttribute('aria-hidden',String(!visible));links[j].tabIndex=on?0:-1;
     links[j].setAttribute('aria-label',(on?'Увеличить фото: ':'Выбрать фото: ')+label(j));
     if(visible&&near){const img=links[j].querySelector('img');if(!img.hasAttribute('src'))img.src=img.dataset.src;img.loading='eager';}
   });
   dots.forEach((dot,j)=>{dot.classList.toggle('is-active',j===active);dot.setAttribute('aria-current',String(j===active));});
   if(focus)links[active].focus({preventScroll:true});
 }
 function show(i){modalIndex=wrap(i);const link=links[modalIndex];photo.src=link.href;photo.alt=link.querySelector('img').alt;photo.alt=label(modalIndex);}
 track.classList.add('is-coverflow');
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){near=true;observer.disconnect();select(active,false);}},{rootMargin:'400px'});observer.observe(root);}else near=true;
 links.forEach((link,i)=>{
   const img=link.querySelector('img');
   link.addEventListener('click',e=>{
     if(Date.now()-lastSwipe<350){e.preventDefault();return;}
     if(i!==active){e.preventDefault();select(i,false);return;}
     if(typeof dialog.showModal!=='function')return;
     e.preventDefault();opener=link;show(i);if(!dialog.open)dialog.showModal();
   });
   img.addEventListener('error',()=>{img.alt='Фото недоступно: '+img.alt;},{once:true});
 });
 prev.addEventListener('click',()=>select(active-1,false));next.addEventListener('click',()=>select(active+1,false));
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i,false)));
 track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(active+(e.key==='ArrowLeft'?-1:1),document.activeElement!==track);}});
 track.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;start={id:e.pointerId,x:e.clientX,y:e.clientY};});
 track.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){lastSwipe=Date.now();select(active+(dx<0?1:-1),false);}});
 track.addEventListener('pointercancel',()=>{start=null;});
 track.addEventListener('dragstart',e=>e.preventDefault());
 dialog.querySelector('.gallery-close').addEventListener('click',()=>dialog.close());
 dialog.querySelector('.gallery-modal-prev').addEventListener('click',()=>show(modalIndex-1));
 dialog.querySelector('.gallery-modal-next').addEventListener('click',()=>show(modalIndex+1));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(modalIndex+(e.key==='ArrowLeft'?-1:1));}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{photo.removeAttribute('src');select(modalIndex,false);links[active].focus({preventScroll:true});});
 select(0,false);
})();



