/* Price carousel: native scroll snapping, arrows, dots and touch. */
(function(){
 const root=document.getElementById('prices'),track=root.querySelector('.price-track');
 const cards=Array.from(track.querySelectorAll('.price-card')),dots=root.querySelector('.price-dots'),prev=root.querySelector('.price-prev'),next=root.querySelector('.price-next');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let positions=[],buttons=[],perView=1;
 function sync(){
  if(!positions.length)return;
  const x=track.scrollLeft;let i=0;
  positions.forEach((v,j)=>{if(Math.abs(v-x)<Math.abs(positions[i]-x))i=j;});
  prev.disabled=i===0;next.disabled=i===positions.length-1;
  buttons.forEach((b,j)=>{b.classList.toggle('is-active',j===i);b.setAttribute('aria-current',String(j===i));});
  let first=0;cards.forEach((c,j)=>{if(Math.abs(c.offsetLeft-cards[0].offsetLeft-x)<Math.abs(cards[first].offsetLeft-cards[0].offsetLeft-x))first=j;});
  const featured=Math.min(cards.length-1,first+Math.floor(perView/2));
  cards.forEach((c,j)=>c.classList.toggle('is-accent',j===featured));
 }
 function go(i){track.scrollTo({left:positions[Math.max(0,Math.min(positions.length-1,i))],behavior:reduced.matches?'instant':'smooth'});}
 function move(d){let i=0;positions.forEach((v,j)=>{if(Math.abs(v-track.scrollLeft)<Math.abs(positions[i]-track.scrollLeft))i=j;});go(i+d);}
 function layout(){
  if(!cards.length||!track.clientWidth)return;
  const step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:track.clientWidth;
  perView=Math.max(1,Math.round((track.clientWidth+step-cards[0].offsetWidth)/step));
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  positions=[0];for(let i=1;i<cards.length;i++){const p=Math.min(max,cards[i].offsetLeft-cards[0].offsetLeft);if(p>positions[positions.length-1]+1)positions.push(p);}
  if(max>positions[positions.length-1]+1)positions.push(max);
  dots.replaceChildren();buttons=positions.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='price-dot';b.setAttribute('aria-label','Позиция '+(i+1));b.addEventListener('click',()=>go(i));dots.append(b);return b;});
  sync();
 }
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',sync,{passive:true});
 track.addEventListener('keydown',e=>{if(e.target===track&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
 if('ResizeObserver' in window)new ResizeObserver(layout).observe(track);else window.addEventListener('resize',layout);
 layout();
})();

