(() => {
  document.querySelectorAll('[data-service-gallery]').forEach(gallery => {
    const viewport=gallery.querySelector('.detail-visual');
    const photo=gallery.querySelector('.detail-visual-photo');
    const controls=gallery.querySelector('.detail-gallery-controls');
    const dots=gallery.querySelector('.detail-gallery-dots');
    const status=gallery.querySelector('.detail-gallery-status');
    const previous=gallery.querySelector('[data-gallery-prev]');
    const next=gallery.querySelector('[data-gallery-next]');
    const candidates=[...gallery.querySelectorAll('template[data-src]')].map(t=>({src:t.dataset.src,alt:t.dataset.alt,position:t.dataset.position||'center'}));
    let slides=[], current=0, start=null;
    function show(index){
      if(!slides.length)return;
      current=(index+slides.length)%slides.length;
      const slide=slides[current];
      photo.src=slide.src;photo.alt=slide.alt;photo.style.setProperty('--photo-position',slide.position);
      [...dots.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
      status.textContent='Фото '+(current+1)+' из '+slides.length;
    }
    function load(slide){return new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>resolve(slide);
      img.onerror=()=>resolve(null);
      img.src=slide.src;
    });}
    previous.addEventListener('click',()=>show(current-1));
    next.addEventListener('click',()=>show(current+1));
    gallery.addEventListener('keydown',e=>{
      if(slides.length<2||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));
    });
    viewport.addEventListener('touchstart',e=>{
      if(e.touches.length!==1){start=null;return;}
      start={x:e.touches[0].clientX,y:e.touches[0].clientY};
    },{passive:true});
    viewport.addEventListener('touchend',e=>{
      if(!start||!e.changedTouches.length)return;
      const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;
      start=null;
      if(slides.length>1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)show(current+(dx<0?1:-1));
    },{passive:true});
    viewport.addEventListener('touchcancel',()=>{start=null;});
    Promise.all(candidates.map(load)).then(found=>{
      slides=found.filter(Boolean);
      if(!slides.length){gallery.hidden=true;return;}
      slides.forEach((slide,i)=>{
        const b=document.createElement('button');b.type='button';
        b.setAttribute('aria-label','Фото '+(i+1));b.addEventListener('click',()=>show(i));dots.append(b);
      });
      controls.hidden=slides.length<2;show(0);
    });
  });
})();
