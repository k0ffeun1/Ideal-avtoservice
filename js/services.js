/* Preview sources: original photos from autoservice-ideal.ru; local files take priority. */
(function(){
  const section=document.getElementById('services');
  const layers=Array.from(section.querySelectorAll('.services-bg-layer'));
  const controls=section.querySelector('.services-bg-controls');
  const button=section.querySelector('.services-bg-toggle');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=window.matchMedia('(max-width:760px), (min-width:761px) and (max-width:1366px) and (orientation:portrait)');
  const sources=[{"local":"assets/services-bg-01.webp","remote":"https://static.tildacdn.com/tild3565-3638-4161-a163-623236613737/IMG_20251009_173303.jpg"},{"local":"assets/services-bg-02.webp","remote":"https://static.tildacdn.com/tild6565-3239-4363-b639-636435643634/DSC00216.jpg"},{"local":"assets/services-bg-03.webp","remote":"https://static.tildacdn.com/tild3839-6232-4263-b865-646134376234/_2.jpg"},{"local":"assets/services-bg-04.webp","remote":"https://static.tildacdn.com/tild3835-6637-4866-b336-646361366236/IMG_20250725_132903.jpg"}];
  let images=[],index=0,active=0,timer=null,paused=false,visible=false,loading=false,nextSource=0;
  const interval=7000;
  function load(url){return new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(url);img.onerror=()=>resolve(null);img.src=url;});}
  async function resolvePhoto(source){return await load(source.local)||await load(source.remote);}
  function renderFirst(url){layers[0].style.backgroundImage='url("'+url+'")';layers[0].classList.add('active');section.classList.add('has-services-photo');}
  function stop(){if(timer!==null){clearTimeout(timer);timer=null;}}
  function schedule(){stop();if(mobile.matches||paused||motion.matches||!visible||document.hidden||images.length<2)return;timer=setTimeout(advance,interval);}
  function advance(){timer=null;if(mobile.matches||paused||motion.matches||!visible||document.hidden)return;index=(index+1)%images.length;const next=1-active;layers[next].style.backgroundImage='url("'+images[index]+'")';layers[next].classList.add('active');layers[active].classList.remove('active');active=next;schedule();}
  function sync(){button.hidden=mobile.matches||images.length<2||motion.matches;button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Возобновить смену фона':'Приостановить смену фона');button.querySelector('span').textContent=paused?'Продолжить':'Пауза';schedule();}
  async function start(){if(loading||mobile.matches||!visible||nextSource>=sources.length)return;loading=true;try{while(!mobile.matches&&nextSource<sources.length){const source=sources[nextSource++];const url=await resolvePhoto(source);if(!url)continue;if(!images.length)renderFirst(url);images.push(url);sync();}}finally{loading=false;}}
  button.addEventListener('click',()=>{paused=!paused;sync();});
  document.addEventListener('visibilitychange',schedule);
  function onViewportChange(){if(!mobile.matches&&visible)start();sync();}
  if(mobile.addEventListener)mobile.addEventListener('change',onViewportChange);else if(mobile.addListener)mobile.addListener(onViewportChange);
  if(motion.addEventListener)motion.addEventListener('change',sync);else if(motion.addListener)motion.addListener(sync);
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();schedule();},{threshold:.08});observer.observe(section);}else{visible=true;start();}
})();




