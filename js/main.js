
const menu=document.getElementById('nav'),toggle=document.getElementById('menuToggle');
function setMenu(open){menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');}
toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});
const siteRoot=new URL('../',document.currentScript.src);
const siteAsset=path=>new URL(path,siteRoot).href;
const hero=document.querySelector('.hero');
const heroSources=['assets/hero.png'];
function loadHero(i){if(i>=heroSources.length)return;const img=new Image();img.onload=()=>{hero.style.setProperty('--hero-image', 'url('+JSON.stringify(img.src)+')');hero.classList.add('has-photo');};img.onerror=()=>loadHero(i+1);img.src=siteAsset(heroSources[i]);}
if(hero)loadHero(0);
const brandLogo=document.getElementById('brandLogo');
const logoSources=['assets/logo.png','ideal_4.png'];
function loadLogo(i){if(i>=logoSources.length)return;brandLogo.onload=()=>{brandLogo.hidden=false;brandLogo.closest('.logo').classList.add('has-brand-logo');};brandLogo.onerror=()=>loadLogo(i+1);brandLogo.src=siteAsset(logoSources[i]);}
// Static HTML logos load immediately; keep the loader only for older pages.
if(brandLogo&&!brandLogo.getAttribute('src'))loadLogo(0);
document.querySelectorAll('[data-photo]').forEach(figure=>{const img=new Image();img.alt=figure.querySelector('figcaption').textContent;img.loading='lazy';img.onload=()=>figure.querySelector('.placeholder').replaceWith(img);img.src=figure.dataset.photo;});

