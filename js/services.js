/* Preview sources: original photos from autoservice-ideal.ru. */
(function(){
  const section=document.getElementById('services');
  const layers=Array.from(section.querySelectorAll('.services-bg-layer'));
  const controls=section.querySelector('.services-bg-controls');
  const button=section.querySelector('.services-bg-toggle');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=window.matchMedia('(max-width:760px), (min-width:761px) and (max-width:1366px) and (orientation:portrait)');
  const sources=['assets/gallery-01.webp','assets/gallery-02.webp','assets/gallery-06.webp','assets/gallery-04.webp'];
  let images=[],index=0,active=0,timer=null,paused=false,visible=false,loading=false,nextSource=0;
  const interval=7000;
  function load(url){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(url);img.onerror=()=>resolve(null);img.src=url;});}
  function renderFirst(url){layers[0].style.backgroundImage='url("'+url+'")';layers[0].classList.add('active');section.classList.add('has-services-photo');}
  function stop(){if(timer!==null){clearTimeout(timer);timer=null;}}
  function schedule(){stop();if(mobile.matches||paused||motion.matches||!visible||document.hidden||images.length<2)return;timer=setTimeout(advance,interval);}
  function advance(){timer=null;if(mobile.matches||paused||motion.matches||!visible||document.hidden)return;index=(index+1)%images.length;const next=1-active;layers[next].style.backgroundImage='url("'+images[index]+'")';layers[next].classList.add('active');layers[active].classList.remove('active');active=next;start();schedule();}
  function sync(){button.hidden=mobile.matches||images.length<2||motion.matches;button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Возобновить смену фона':'Приостановить смену фона');button.querySelector('span').textContent=paused?'Продолжить':'Пауза';schedule();}
  async function start(){if(loading||mobile.matches||!visible||nextSource>=sources.length)return;loading=true;try{while(!mobile.matches&&visible&&images.length<Math.min(2+index,sources.length)&&nextSource<sources.length){const url=await load(sources[nextSource++]);if(!url)continue;if(!images.length)renderFirst(url);images.push(url);sync();}}finally{loading=false;}}
  button.addEventListener('click',()=>{paused=!paused;sync();});
  document.addEventListener('visibilitychange',schedule);
  function onViewportChange(){if(!mobile.matches&&visible)start();sync();}
  if(mobile.addEventListener)mobile.addEventListener('change',onViewportChange);else if(mobile.addListener)mobile.addListener(onViewportChange);
  if(motion.addEventListener)motion.addEventListener('change',sync);else if(motion.addListener)motion.addListener(sync);
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();schedule();},{threshold:.08});observer.observe(section);}else{visible=true;start();}
})();




