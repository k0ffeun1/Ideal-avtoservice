/* Route handoff: request location only on an explicit click. */
(function(){
 if(location.protocol==='file:')return;
 const destination='54.200902,45.176976';
 const base='https://yandex.ru/maps/?mode=routes&rtt=auto';
 function routeUrl(origin){return base+'&rtext='+encodeURIComponent((origin||'')+'~'+destination);}
 let pending=false;
 document.querySelectorAll('#map [data-yandex-route]').forEach(bind);
 function bind(link){
  link.addEventListener('click',function(e){
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(pending)return;
   pending=true;
   const label=link.querySelector('.map-route-label')||link;
   const initial=label.textContent;
   label.textContent='Определяем местоположение…';
   link.setAttribute('aria-busy','true');
   let finished=false;
   function finish(origin){
    if(finished)return;finished=true;pending=false;
    label.textContent=initial;link.removeAttribute('aria-busy');
    window.location.assign(routeUrl(origin));
   }
   if(!navigator.geolocation||!window.isSecureContext){finish('');return;}
   try{
    navigator.geolocation.getCurrentPosition(
     p=>{const lat=p.coords.latitude,lon=p.coords.longitude;finish(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?lat.toFixed(6)+','+lon.toFixed(6):'');},
     ()=>finish(''),{enableHighAccuracy:false,timeout:8000,maximumAge:60000}
    );
   }catch(e){finish('');}
  });
 }
 document.getElementById('map').addEventListener('ideal-route-link',e=>bind(e.detail));
})();

/* Load the map only near the location section. The Yandex route works independently. */
(function(){
 const root=document.getElementById('idealMap'),status=document.getElementById('idealMapStatus'),centerButton=document.getElementById('idealMapCenter');
 if(!root||!status||!centerButton)return;
 if(location.protocol==='file:'){
  document.getElementById('map').classList.add('is-offline');
  document.querySelector('#map .map-offline-address').hidden=false;
  root.setAttribute('aria-hidden','true');
  return;
 }
 const center=[45.176976,54.200902],zoom=16;
 const cdn='https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/';
 const route=document.querySelector('#map .map-link').href;
 let started=false,loaded=false,map=null,timer;
 function fail(){if(loaded)return;clearTimeout(timer);status.hidden=false;status.querySelector('span').textContent='Карта временно недоступна.';}

 function contrastStyle(map){
  const layers=map.getStyle().layers||[];
  const paint=(id,key,value)=>{try{map.setPaintProperty(id,key,value);}catch(e){/* optional layer property */}};
  for(const l of layers){
   const id=l.id.toLowerCase(),src=l['source-layer']||'',t=l.type;
   if(t==='background'){paint(l.id,'background-color','#151B23');continue;}
   if(src==='building'||/building/.test(id)){
    if(t==='fill'){paint(l.id,'fill-color','#303A45');paint(l.id,'fill-opacity',.85);paint(l.id,'fill-outline-color','#46515E');}
    if(t==='line'){paint(l.id,'line-color','#46515E');paint(l.id,'line-opacity',.85);}
    if(t==='fill-extrusion'){paint(l.id,'fill-extrusion-color','#303A45');}
    continue;
   }
   if(t==='fill'){
    if(src==='water'||/water/.test(id))paint(l.id,'fill-color','#233B4B');
    else if(/park|grass|wood|forest|green/.test(id))paint(l.id,'fill-color','#1D302B');
    else if(src==='landcover'||src==='landuse'||/landcover|landuse|land_use/.test(id))paint(l.id,'fill-color','#1C242C');
   }
   if(t==='line'){
    if(src==='transportation'||/road|street|highway|motorway|bridge|tunnel/.test(id)){
     const casing=/casing|outline|case/.test(id);
     const small=/path|track|service|minor|pedestrian/.test(id);
     const main=/motorway|trunk|primary|secondary|major/.test(id);
     paint(l.id,'line-color',casing?'#27313D':main?'#788594':small?'#485664':'#596572');
     paint(l.id,'line-opacity',casing?0.95:0.9);
    }else if(src==='waterway'){paint(l.id,'line-color','#36586A');}
    else if(src==='boundary'){paint(l.id,'line-color','#46525F');}
   }
   if(t==='symbol'&&l.layout&&l.layout['text-field']){
    const road=src==='transportation_name'||/road|street|highway/.test(id);
    // Prefer Russian and original local names over transliteration.
    // Leave route-number shields and other non-name labels untouched.
    if(src==='transportation_name'&&JSON.stringify(l.layout['text-field']).includes('name')){
     const localName=['case',
      ['!=',['coalesce',['get','name:ru'],''],''],['get','name:ru'],
      ['!=',['coalesce',['get','name:nonlatin'],''],''],['get','name:nonlatin'],
      ['!=',['coalesce',['get','name'],''],''],['get','name'],
      ['coalesce',['get','name:latin'],['get','name_en'],'']];
     map.setLayoutProperty(l.id,'text-field',localName);
     map.setLayoutProperty(l.id,'text-transform','none');
    }
    paint(l.id,'text-color',road?'#D1D8DF':'#A9B5C2');
    paint(l.id,'text-halo-color','#151B23');paint(l.id,'text-halo-width',1.2);
    paint(l.id,'text-opacity',1);
   }
  }
 }

 // Render this important street using the actual vector road geometry and a
 // browser font, independently of the basemap's glyph server and label collisions.
 function addProletarskayaLabel(map,origin){
  const sourceLayer='transportation_name';
  const layer=(map.getStyle().layers||[]).find(l=>l['source-layer']===sourceLayer&&l.source);
  if(!layer)return;
  const isStreet=p=>Object.entries(p||{}).some(([k,v])=>/^name(?:[:_]|$)/.test(k)&&typeof v==='string'&&/пролетарск|proletarsk|proletarian/i.test(v));
  let marker=null;
  function refresh(){
   if(marker)return;
   let features;
   try{features=map.querySourceFeatures(layer.source,{sourceLayer});}catch(e){return;}
   const target=map.project(origin);
   let best=null;
   for(const feature of features){
    if(!isStreet(feature.properties))continue;
    const g=feature.geometry;
    if(!g)continue;
    const lines=g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];
    for(const line of lines){
     for(let i=1;i<line.length;i++){
      const a=map.project(line[i-1]),b=map.project(line[i]);
      const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
      if(len<.01)continue;
      const t=Math.max(0,Math.min(1,((target.x-a.x)*dx+(target.y-a.y)*dy)/len));
      const x=a.x+t*dx,y=a.y+t*dy,d=(x-target.x)**2+(y-target.y)**2;
      if(!best||d<best.d){
       let angle=Math.atan2(dy,dx)*180/Math.PI;
       if(angle>90)angle-=180;if(angle< -90)angle+=180;
       best={d,point:[x,y],angle};
      }
     }
    }
   }
   if(!best)return;
   const node=document.createElement('span');
   node.className='ideal-street-label';node.textContent='Пролетарская улица';
   marker=new window.maplibregl.Marker({element:node,anchor:'center',rotation:best.angle,rotationAlignment:'map',pitchAlignment:'map'}).setLngLat(map.unproject(best.point)).addTo(map);
   function visibility(){node.style.visibility=map.getZoom()>=14?'visible':'hidden';}
   map.on('zoom',visibility);visibility();
   map.off('idle',refresh);
  }
  map.on('idle',refresh);refresh();
 }
 function init(){
  try{
   if(!window.maplibregl)throw Error('MapLibre unavailable');
   map=new window.maplibregl.Map({container:root,style:'https://tiles.openfreemap.org/styles/dark',center,zoom,bearing:0,pitch:0,maxZoom:20,scrollZoom:true,dragRotate:false,pitchWithRotate:false,attributionControl:true});
   map.addControl(new window.maplibregl.NavigationControl({showCompass:false}),'top-right');
   const marker=document.createElement('button');marker.type='button';marker.className='ideal-map-marker';marker.setAttribute('aria-label','Автосервис Идеал');
   const info=document.createElement('div'),title=document.createElement('strong'),address=document.createElement('div'),link=document.createElement('a');
   title.textContent='Автосервис Идеал';address.textContent='ул. Пролетарская, 130В';link.href=route;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Построить маршрут';document.getElementById('map').dispatchEvent(new CustomEvent('ideal-route-link',{detail:link}));
   info.append(title,address,link);
   new window.maplibregl.Marker({element:marker,anchor:'center'}).setLngLat(center).setPopup(new window.maplibregl.Popup({offset:18}).setDOMContent(info)).addTo(map);
   map.once('load',()=>{contrastStyle(map);map.resize();map.jumpTo({center,zoom,bearing:0,pitch:0,padding:{top:0,right:0,bottom:0,left:0}});addProletarskayaLabel(map,center);loaded=true;clearTimeout(timer);status.hidden=true;centerButton.hidden=false;});
   map.on('error',()=>{if(!loaded)status.querySelector('span').textContent='Загрузка карты…';});
   centerButton.addEventListener('click',()=>{map.resize();map.jumpTo({center,zoom,bearing:0,pitch:0,padding:{top:0,right:0,bottom:0,left:0}});});
   if('ResizeObserver' in window)new ResizeObserver(()=>map.resize()).observe(root);
  }catch(e){fail();}
 }
 function start(){
  if(started)return;started=true;status.hidden=false;timer=setTimeout(fail,20000);
  const css=document.createElement('link');css.rel='stylesheet';css.href=cdn+'maplibre-gl.css';
  css.onerror=fail;
  css.onload=()=>{const js=document.createElement('script');js.src=cdn+'maplibre-gl.js';js.onload=init;js.onerror=fail;document.head.append(js);};
  document.head.append(css);
 }
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();start();}},{rootMargin:'250px'});obs.observe(root);}else start();
})();

