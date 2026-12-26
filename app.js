const $=id=>document.getElementById(id);
let venue='';
const paths={
 hike:'M14 4a1.8 1.8 0 1 1-3.6 0A1.8 1.8 0 1 1 14 4M9 8l-1 6 5 2 1 6M8 14l-2 4-3 3M9 8l3 1 3 4 4-2M19 8l-2 14M6 7l-2 6',
 photo:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 7h.1',
 home:'M2 11l10-8 10 8M5 10v10h5v-6h4v6h5V10',
 beach:'M3 19q2-2 4.5 0t4.5 0 4.5 0 4.5 0M3 14q2-2 4.5 0t4.5 0 4.5 0 4.5 0M5 10a7 7 0 0 1 14 0M12 3v-1M3 5l1 1m16 0 1-1',
 nature:'M2 19l8-15 5 9 2-4 5 10zM7 10l3 2 3-2',
 town:'M3 21V9l6-5 5 5v12M14 11l4-3 3 3v10M1 21h22M7 21v-6h3v6M8 10h1m8 4h1',
 food:'M4 3v6q0 3 4 3t4-3V3M8 3v18M20 21V3c-3 1-5 5-5 11h5',
 music:'M9 17V5l11-2v12M9 9l11-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 tips:'M9 6h8a4 4 0 0 1 0 8H7a3 3 0 1 0 0 6h8M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4',
 saved:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 filter:'M2 7L12 1L22 7L12 13Z M2 12L12 18L22 12 M2 17L12 23L22 17',
 fit:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 close:'M6 6l12 12M6 18 18 6',
 explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 16l2-6 6-2-2 6z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 users:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-5 8-5t8 5M17 5a4 4 0 0 1 0 7m2 3q3 1 3 5'};
function icon(k,s=18){return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
let saved=new Set;try{saved=new Set(JSON.parse(localStorage.getItem('tenerife-saved')||'[]'))}catch{}
let tab='explore',cat='',friend='',selected='',showRoute=false,visible=[],map,gl,groups=[],frame,ready=false;
const desktopPreview=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const phone=()=>!desktopPreview&&innerWidth<=650;
if(desktopPreview){
 document.body.classList.add('desktop-preview');
 const css=[...document.styleSheets].find(sheet=>sheet.href?.split('?')[0].endsWith('/app.css'));
 for(const rule of css?.cssRules||[]){
  if(rule.type!==CSSRule.MEDIA_RULE)continue;
  const query=rule.media.mediaText;
  if(query.includes('max-width: 650px')||query.includes('max-width:650px'))rule.media.mediaText='not all';
  if(query.includes('min-width: 651px')||query.includes('min-width:651px'))rule.media.mediaText='(max-width: 900px)';
 }
}
const normal=s=>s.toLowerCase().replace(/[_’']/g,'').replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const active=()=>events.filter(e=>Date.now()<e.until);
const maps=p=>p.mapsUrl?p.mapsUrl:p.link?'https://maps.app.goo.gl/'+p.link+'?g_st=ipc':p.id==='car'?directions:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.url?(p.area==='Papagayo Tenerife'?'Papagayo Tenerife Avenida Rafael Puig 2':p.area==='Crudo'?'Crudo Calle Clavel 9 Santa Cruz de Tenerife':'Crows Nest club Playa de las Americas Tenerife'):p.pos.slice().reverse().join(','));
const meta=p=>'<div class="meta" style="--c:'+cats[p.cat][2]+'"><strong>'+icon(p.cat,15)+(p.url?p.genre:cats[p.cat][1])+'</strong><i>·</i>'+p.area+'</div>';
const bookmark=p=>'<button data-save="'+p.id+'" aria-label="'+(saved.has(p.id)?'Unsave ':'Save ')+p.name+'" aria-pressed="'+saved.has(p.id)+'" class="save '+(saved.has(p.id)?'on':'')+'">'+icon('saved',20)+'</button>';
function trailMedallion(p){
 const pts=hikeTracks[p.id],xs=pts.map(c=>c[0]),ys=pts.map(c=>c[1]);
 const x=Math.min(...xs),y=Math.max(...ys);
 const w=(Math.max(...xs)-x)*.88,h=y-Math.min(...ys),scale=74/Math.max(w,h);
 const line=pts.map(([a,b])=>[(50+((a-x)*.88-w/2)*scale).toFixed(1),(50+((y-b)-h/2)*scale).toFixed(1)]);
 return '<span class="pic trailpic"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M'+line.join(' L')+'" fill="none" stroke="#ffe0a2" stroke-width="2.7" stroke-linejoin="round"/><circle cx="'+line[0][0]+'" cy="'+line[0][1]+'" r="5.6" fill="#ffb751" stroke="#fff5c3" stroke-width="2"/></svg></span>';
}
const hikeStats=p=>'<div class="trailstats">'+p.km.toFixed(2)+' km · ↑ '+p.gain+' m · Loop</div>';
const who=p=>p.warning?'<div class="access-warning">'+p.warning+'</div>':p.cat==='hike'?hikeStats(p):'<div class="sub">'+(p.url?p.time+' · '+(p.ra?'Resident Advisor':'Club calendar'):icon('users',15)+p.who.join(', '))+'</div>';
const row=p=>'<article data-id="'+p.id+'" class="row '+(selected===p.id?'chosen':'')+'">'+(p.cat==='hike'?trailMedallion(p):p.post?'<div class="pic social">'+icon('photo',30)+'</div>':p===home?'<div class="pic date">'+icon('home',30)+'</div>':p.url?'<div class="pic date">'+p.day+'<small>DEC</small></div>':'<span class="pic portrait"><img loading="lazy" src="photos/'+(p.id==='loop'?'car':p.id)+'.webp" alt=""></span>')+'<div class="copy">'+meta(p)+'<button class="title">'+p.name+'</button>'+(p.cat==='hike'?'<div class="trailcode">'+p.code+'</div>':'')+who(p)+'</div>'+bookmark(p)+'</article>';
const sourceBox='<div class="eventnote"><strong>Electronic music · Tenerife</strong><p>Checked 15 Dec 2026. Times are local. No matching Eventbrite date was confirmed. Check for new listings below.</p><a href="https://ra.co/events/es/canaryislands" target="_blank">Resident Advisor</a><a href="https://papagayotenerife.com/agenda" target="_blank">Papagayo</a><a href="https://www.eventbrite.com/d/spain--santa-cruz-de-tenerife--85682831/house-music/" target="_blank">Eventbrite house</a><a href="https://www.eventbrite.com/d/spain--adeje/techno-music/" target="_blank">Eventbrite techno</a></div>';
function render(reset=true){
 const q=normal($('q').value.trim());let pool=places.concat(active(),posts);
 if(tab==='music'&&!q&&venue)pool=pool.filter(p=>p.area===venue);
 if(tab==='saved'||(q&&normal('home palm-mar palmmar palm mar our base').includes(q)))pool.unshift(home);
 $('venues').hidden=tab!=='music';
 $('venues').innerHTML='<div>'+['','Crow’s Nest Club','Papagayo Tenerife','Crudo'].map((v,i)=>'<button data-venue="'+v+'" class="'+(v===venue?'active':'')+'">'+['All','Crow’s Nest','Papagayo','Crudo'][i]+'</button>').join('')+'</div><button data-chats>Event groups & calendars</button>';
 $('filter').hidden=tab==='music';
 visible=pool.filter(p=>(tab==='explore'||(tab==='music'?p.url:saved.has(p.id)))&&(!cat||cat===p.cat)&&(!friend||p.who.includes(friend))&&normal([p.post?'instagram':p===home?'palmmar palm mar home our base':p.id==='obl'?'crows nest club techno crow’s nest':'',p.name,p.area,p.note,p.genre,p.cat,p.warning,p.code,p.code?.replace(/-/g,' '),p.start,p.cat==='hike'?'hikes hiking trail loop circular camino sendero':'',p.pl,p.ru,...p.who,p.url?'December '+p.day+' electronic music':''].join(' ')).includes(q));
 $('tabs').innerHTML='<i class="crest" aria-hidden="true"></i>'+[['explore','Explore'],['music','Events'],['saved','Saved']].map(([k,t])=>'<button data-tab="'+k+'" class="'+(k===tab?'active':'')+'" aria-pressed="'+(k===tab)+'">'+icon(k)+t+(k==='music'?'<small>'+active().length+'</small>':'')+'</button>').join('');
 $('categories').innerHTML=['','beach','nature','hike','town','food','music','tips'].map(k=>'<button data-cat="'+k+'" class="'+((tab==='music'?k==='music':cat===k)?'active':'')+'" aria-pressed="'+((tab==='music'?k==='music':cat===k))+'" style="--c:'+(cats[k]?.[2]||'')+'">'+(k?icon(k,17)+cats[k][0]:'All')+'</button>').join('');
 $('filter').classList.toggle('active',!!friend);$('filter').title=friend||'Filter by friend';
 let social=visible.filter(p=>p.post),spots=visible.filter(p=>!p.url&&!p.post),ev=visible.filter(p=>p.url),inner='';
 function count(n,label){return '<div class="count">'+n+' '+label+(friend?' · '+friend:'')+((q||cat||friend)?'<button data-reset>Clear filters</button>':'')+'</div>'}
 if(spots.length)inner+=count(spots.length,cat==='hike'?(spots.length===1?'hike':'hikes'):(spots.length===1?'recommendation':'recommendations'))+spots.map(row).join('');
 if(social.length)inner+='<div class="count">Instagram · Unmapped</div>'+social.map(row).join('');
 if(ev.length)inner+=count(ev.length,ev.length===1?'upcoming event':'upcoming events')+ev.map(row).join('');
 if(!visible.length)inner='<div class="empty"><strong>'+(tab==='saved'&&!saved.size?'No saved places yet':tab==='music'&&!active().length?'No upcoming dates on file':'No matches')+'</strong><p>'+(tab==='saved'&&!saved.size?'Use the bookmark on a place or event to save it here.':'Try another search or clear the filters.')+'</p><button data-tab="explore">Explore everything</button></div>';
 if(tab==='music'||cat==='music'||ev.length)inner+=sourceBox;
 $('list').innerHTML=inner;if(reset)$('list').scrollTop=0;updateRoute();draw()
}
function closeCard(){selected='';$('detail').hidden=true;$('detail').innerHTML='';document.querySelectorAll('.chosen').forEach(e=>e.classList.remove('chosen'));draw()}
function show(content){$('detail').innerHTML='<button data-close class="close" aria-label="Close details">'+icon('close',20)+'</button>'+content;$('detail').hidden=false;$('detail').scrollTop=0}
function openPlace(p,move=true){
 closeCard();selected=p.id;
 if(phone()&&document.body.classList.contains('list')){mobile('');requestAnimationFrame(()=>openPlace(p));return}
 let info=p.url?'<div class="sub">'+new Date('2026-12-'+p.day+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'Atlantic/Canary',weekday:'short',day:'numeric',month:'short',year:'numeric'})+' · '+p.time+' – '+p.end.slice(3)+' ('+p.end.slice(0,2)+' Dec)</div>':who(p);
 if(p.area==='Crudo')info+='<p>Crudo · Calle Clavel 9, Santa Cruz. RA labels the venue TBA and names Crudo in the description. Confirm before going.</p>';
 let links=(p.url?'<a class="action" href="'+p.url+'" target="_blank">'+(p.ra?'View on Resident Advisor':'View on Papagayo')+'</a>':'')+(p.pos?'<a class="action" target="_blank" href="'+maps(p)+'">'+(p.id==='car'?'Open drive in Google Maps':'Open in Google Maps')+'</a>':'');
 if(p.pos&&!p.warning&&!['home','car','taborno','lunar','teide','teno','hadas','faro','taganana','bay'].includes(p.id))links+='<a class="fromhome" target="_blank" href="https://www.google.com/maps/dir/?api=1&origin=28.02333,-16.70222&destination='+p.pos.slice().reverse().join(',')+'&travelmode=driving">Directions from Palm-Mar</a>';
 if(p.guide&&p.cat!=='hike')links+='<a class="fromhome" target="_blank" href="'+p.guide+'">'+p.guideName+'</a>';
 if(p.id==='faro')links+='<a class="fromhome" target="_blank" href="https://www.google.com/maps/dir/?api=1&origin=28.02333,-16.70222&destination=28.5685,-16.1580&travelmode=driving">Drive to Chamorga from Palm-Mar</a>';
 if(p.insta)links+='<a class="fromhome" target="_blank" href="'+p.insta+'">See @we__roam on Instagram</a>';
 if(p.post)links='<a class="action" href="'+p.post+'" target="_blank">Open Instagram post</a>';
 if(p.id==='loop')links='<button class="action" data-id="car">See Đurđija’s route</button>';
 if(p.id==='cave')links='<button class="action" data-tab="music">See upcoming events</button>';
 if(p.id==='teide')links+='<a class="action" href="https://www.volcanoteide.com/en" target="_blank">Teide cable car</a>';
 if(p.cat==='hike'){
  if(showRoute){showRoute=false;updateRoute()}
  info='<div class="trailcode">'+p.code+'</div>'+hikeStats(p)+'<p class="trailstart"><strong>Start</strong> · '+p.start+'</p>';
  links='<a class="action" target="_blank" href="'+p.guide+'">Check access on Tenerife ON ↗</a>'+links.replace('class="action"','class="fromhome"').replace('Open in Google Maps','Trailhead in Google Maps');
 }
 if(p.id==='car'){showRoute=true;updateRoute()}
 show((p.cat==='hike'||p.url||p===home||p.post?'':'<img class="cover" alt="" src="photos/'+(p.id==='loop'?'car':p.id)+'.webp">')+'<div class="inside" '+(p.cat==='hike'||p.url||p===home||p.post?'style="padding-top:48px"':'')+'>'+meta(p)+'<h2>'+p.name+'</h2>'+info+'<p>'+p.note+'</p>'+(p.ru?'<details><summary>Original Russian note</summary><p lang="ru">'+p.ru+'</p></details>':'')+(p.pl?'<details><summary>Original Polish note</summary><p lang="pl">'+p.pl+'</p></details>':'')+links+(p.cat==='hike'||p.url||p===home||p.post?'<div class="evsave">'+bookmark(p)+'</div>':bookmark(p))+'</div>');
 document.querySelectorAll('#list [data-id="'+p.id+'"]').forEach(el=>el.classList.add('chosen'));
 if(move&&p.pos){if(p.id==='car')fit(true);else if(p.cat==='hike')fitHike(p);else focusAt(p.pos,Math.max(p.zoom??(p===home?16.4:13.2),zoom()))}draw()
}
function mobile(mode){document.body.className=desktopPreview?'desktop-preview':mode;$('toggle').innerHTML=mode==='full'?icon('list')+'List':mode==='list'?icon('map')+'Split view':icon('map')+'Full map';resize()}
function changeTab(k){venue='';tab=k;friend=cat=$('q').value='';showRoute=false;closeCard();render();if(phone()&&document.body.className==='full')mobile('');fit()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-id]');if(!e.target.closest('#friendbox,#filter'))$('friendbox').hidden=true;
 if(!b)return;const d=b.dataset;
 if('chats'in d){$('about').close();$('chats').showModal()}
 else if('venue'in d){venue=d.venue;$('q').value='';closeCard();render();if(venue&&visible[0]?.pos)focusAt(visible[0].pos,14.4);else fit()}
 else if('tab'in d)changeTab(d.tab);
 else if('cat'in d){const k=d.cat;if(tab==='music')tab='explore';cat=k===cat?'':k;if(cat==='music'&&tab==='explore'){changeTab('music');return;}if(!cat){$('q').value='';friend=''}showRoute=false;closeCard();render();fit()}
 else if('reset'in d){cat=friend=venue=$('q').value='';closeCard();render();fit()}
 else if('save'in d){let k=d.save;if(saved.has(k))saved.delete(k);else saved.add(k);try{localStorage.setItem('tenerife-saved',JSON.stringify([...saved]))}catch{}if(tab==='saved'&&!saved.has(k))closeCard();render(false);document.querySelectorAll('#detail [data-save="'+k+'"]').forEach(el=>el.outerHTML=bookmark(byId[k]))}
 else if('friend'in d){friend=d.friend;$('friendbox').hidden=true;tab='explore';cat=$('q').value='';closeCard();render();fit()}
 else if('close'in d)closeCard();
 else if(b.closest('[data-id]'))openPlace(byId[b.closest('[data-id]').dataset.id])
})
$('filter').onclick=()=>{$('friendbox').innerHTML=['',...new Set(places.flatMap(p=>p.who))].map(w=>'<button data-friend="'+w+'" class="'+(friend===w?'active':'')+'">'+(w||'All friends')+'</button>').join('');$('friendbox').hidden=!$('friendbox').hidden};
$('q').oninput=()=>{venue='';closeCard();render();fit(false,false)};
$('toggle').onclick=()=>{closeCard();mobile(document.body.className==='full'?'list':document.body.className==='list'?'':'full')};
$('home').innerHTML=icon('home',21);$('home').onclick=()=>openPlace(home);$('chatclose').onclick=()=>$('chats').close();
$('info').innerHTML=icon('info',22);$('info').onclick=()=>$('about').showModal();$('done').innerHTML=icon('close');$('done').onclick=()=>$('about').close();
$('filter').innerHTML=icon('filter',20);$('searchbar').insertAdjacentHTML('afterbegin',icon('search',20));
$('fit').innerHTML=icon('fit',22);$('fit').onclick=()=>{closeCard();fit()};
$('plus').onclick=()=>map.zoomIn();$('minus').onclick=()=>map.zoomOut();
$('drive').onclick=()=>{if(showRoute){showRoute=false;closeCard();updateRoute();fit()}else openPlace(byId.car)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCard();$('friendbox').hidden=true}});
function updateRoute(){
 $('drive').innerHTML=icon('tips',19)+(showRoute?'Hide route':'Teide drive');$('drive').classList.toggle('active',showRoute);
 if(!ready)return;
 if(gl){for(const id of ['path','edge'])map.setLayoutProperty(id,'visibility',showRoute?'visible':'none')}
 else if(routeLayer){if(showRoute)routeLayer.addTo(map);else routeLayer.remove()}
}
// The route overlay follows selection, search and saved-place filters.
const walkingRoutes={type:'FeatureCollection',features:hikes.map(p=>({
 type:'Feature',properties:{id:p.id},geometry:{type:'LineString',coordinates:hikeTracks[p.id]}
}))};
function addWalks(style){
 style.sources.walks={type:'geojson',data:walkingRoutes,tolerance:.15};
 for(const [id,color,width] of [['walkRim','#fff1bb',8],['walkLine','#00635d',4]]){
  style.layers.push({id,type:'line',source:'walks',filter:['==','id',''],
   layout:{'line-join':'round','line-cap':'round'},paint:{'line-color':color,'line-width':width}});
 }
}
let walkKey='',walkingLayer;
function updateWalks(){
 if(!ready)return;
 const ids=byId[selected]?.cat==='hike'?[selected]
  :!selected&&cat==='hike'?visible.map(p=>p.id):[];
 const key=ids.join(',');
 if(key===walkKey)return;
 walkKey=key;
 if(gl){
  const filter=ids.length?['in','id',...ids]:['==','id',''];
  for(const id of ['walkRim','walkLine'])map.setFilter(id,filter);
 }else{
  walkingLayer?.remove();
  walkingLayer=L.layerGroup();
  for(const id of ids){
   const path=hikeTracks[id].map(([x,y])=>[y,x]);
   for(const [color,weight] of [['#fff1bb',8],['#00635d',4]]){
    L.polyline(path,{color,weight,interactive:false}).addTo(walkingLayer);
   }
  }
  walkingLayer.addTo(map);
 }
}
function fitHike(p,animate=true){
 if(!map)return;
 const pts=hikeTracks[p.id],xs=pts.map(c=>c[0]),ys=pts.map(c=>c[1]);
 const bounds=[[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]];
 const w=$('plate').clientWidth,h=$('plate').clientHeight;
 const pad={top:52,right:Math.min(w*.16,86),bottom:72,left:Math.min(w*.11,52)};
 if(phone()||innerWidth<=900){
  pad.bottom=Math.min(h*.60,Math.max(58,h-$('detail').getBoundingClientRect().top+$('plate').getBoundingClientRect().top+30));
  if(phone())pad.right=pad.left;
 }else pad.left=Math.min(395,w*.58);
 if(gl){
  const camera=map.cameraForBounds(bounds,{padding:pad,maxZoom:15.5});
  if(camera)map.easeTo({...camera,pitch:in3D?islandPitch:0,bearing:0,duration:animate?530:0});
 }else map.fitBounds(bounds.map(([x,y])=>[y,x]),{paddingTopLeft:[pad.left,pad.top],paddingBottomRight:[pad.right,pad.bottom],animate:false});
}
const terrain={source:'elevation',exaggeration:1.8};
const islandPitch=48;
let in3D=true;
function terrainStyle(style){
 const dem={type:'raster-dem',encoding:'terrarium',tileSize:256,minzoom:4,maxzoom:11,
  bounds:[-17.05077,27.83909,-15.99610,28.61345],
  tiles:[new URL('elevation/',location.href).href+'{z}/{x}/{y}.png']};
 // Water has no tile minzoom. Tilted views use coarse tiles at the far
 // coast, so only the camera zoom controls the fade from the Deco chart.
 const ocean=style.layers.find(l=>l.id==='water').paint['fill-color'];
 $('plate').style.setProperty('--ocean',ocean);
 // Fade from the same RGB at zero alpha to avoid a dark band during zoom.
 const skyTint=color=>['interpolate',['linear'],['zoom'],10,color+'00',10.6,color];
 style.sky={
  'horizon-color':skyTint(ocean),'sky-color':skyTint('#c1c9c3'),
  'sky-horizon-blend':.48,'atmosphere-blend':0,
  'fog-color':skyTint(ocean),'horizon-fog-blend':.9,
  'fog-ground-blend':['interpolate',['linear'],['zoom'],10.6,1,11.2,.82]
 };
 style.sources.elevation=dem;
 style.terrain=terrain;
 // Use a separate source for relief shading as the road map fades in.
 style.sources.shading={...dem};
 style.layers.splice(style.layers.findIndex(l=>l.id==='water'),0,{
  id:'slopes',type:'hillshade',source:'shading',minzoom:10,
  paint:{'hillshade-exaggeration':['interpolate',['linear'],['zoom'],10,0,11.8,.35],
   'hillshade-shadow-color':'#304c56','hillshade-highlight-color':'#fff9e0',
   'hillshade-illumination-anchor':'map','hillshade-illumination-direction':315}
 });
}
function modeButton(){
 const b=$('mode');
 b.hidden=false;
 b.textContent=in3D?'2D':'3D';
 b.title=in3D?'Switch to 2D · Right-drag to tilt or rotate':'Switch to 3D terrain';
 b.setAttribute('aria-label',in3D?'Switch to 2D map':'Switch to 3D terrain');
}
$('mode').onclick=()=>{
 if(!gl||!map)return;
 in3D=!in3D;
 map.stop();
 map.setTerrain(in3D?terrain:null);
 for(const layer of ['slopes','building-3d'])map.setLayoutProperty(layer,'visibility',in3D?'visible':'none');
 if(in3D){map.dragRotate.enable();map.touchZoomRotate.enableRotation();map.touchPitch.enable()}
 else{map.dragRotate.disable();map.touchZoomRotate.disableRotation();map.touchPitch.disable()}
 map.easeTo({pitch:in3D?islandPitch:0,bearing:0,duration:540});
 modeButton();
};
function zoom(){return map.getZoom()-(gl?0:1)}
const project=p=>gl?map.project(p):map.latLngToContainerPoint([p[1],p[0]]);
function focusAt(p,z){
 let w=$('plate').clientWidth,h=$('plate').clientHeight;
 let off=phone()?[0,Math.max(100,Math.min(h*.41,innerHeight*.2))-h/2]:[w>640?143:0,w>640?0:-h*.27];
 if(gl)map.easeTo({center:p,zoom:z,offset:off,duration:480});
 else {let a=map.project([p[1],p[0]],z+1).subtract(off);map.setView(map.unproject(a,z+1),z+1,{animate:false})}
}
function fit(route=false,animate=true){
 if(!map)return;
 let w=$('plate').clientWidth,h=$('plate').clientHeight,compact=w<570||h<540;
 let bounds=route?[[-16.72,28.024],[-16.46,28.436]]:[[-16.93,28.005],[-16.112,28.59]];
 let pad=compact?{top:72,bottom:phone()?83:65,left:31,right:38}:{top:108,bottom:92,left:76,right:76};
 if(route&&!phone()&&w>630)pad.left=360;
 if(route&&phone()&&document.body.className==='full')pad.bottom=Math.max(90,h*.49);
 if(h<260||w<270)return;
 if(gl){const camera=map.cameraForBounds(bounds,{padding:pad,maxZoom:10.7});if(camera){
  if(in3D&&!route){
   camera.center.lat-=.035;
   if(w>h*1.25)camera.zoom+=.1;
  }
  map.easeTo({...camera,bearing:0,pitch:in3D?islandPitch:0,duration:animate?430:0})
 }}
 else map.fitBounds(bounds.map(p=>[p[1],p[0]]),{paddingTopLeft:[pad.left,pad.top],paddingBottomRight:[pad.right,pad.bottom],animate:false})
}
const labels=[['Santa Cruz de Tenerife',28.455,-16.22],['La Laguna',28.487,-16.32],['Güímar',28.314,-16.412],['Candelaria',28.355,-16.364],['Granadilla',28.118,-16.575],['Vilaflor',28.156,-16.635],['Garachico',28.374,-16.765],['La Orotava',28.39,-16.52],['Adeje',28.12,-16.724],['Buenavista',28.37,-16.86],['Arico',28.174,-16.48]];
function draw(){
 if(!map)return;
 updateWalks();
 let w=$('overlay').clientWidth,h=$('overlay').clientHeight,z=zoom(),size=phone()?32:37;
 // Let street-level cartography replace the decorative ocean at close zoom.
 const overview=Math.max(0,Math.min(1,(10.6-z)*1.8));
 $('plate').style.setProperty('--overview',overview);
 let next=[],rects=[],nodes=[];
 for(let p of (byId[selected]?.cat==='hike'?[byId[selected]]:[home,...visible.filter(p=>p!==home)])){
  if(!p.pos)continue;
  const {x,y}=project(p.pos);if(x<-30||x>w+30||y<-30||y>h+30)continue;
  const g=next.find(g=>g.items[0]!==home&&Math.hypot(g.x-x,g.y-y)<size+6);
  if(g)g.items.push(p);else next.push({x,y,items:[p]})
 }
 if(next[0]?.items[0]===home){
 const a=next[0];
 for(const b of next.slice(1)){
  if(Math.hypot(b.x-a.x,b.y-a.y)<size+2){
   const angle=Math.atan2(b.y-a.y,b.x-a.x);
   b.x=a.x+(size+3)*Math.cos(angle);b.y=a.y+(size+3)*Math.sin(angle)
  }
 }
 }
 const hits=r=>rects.some(a=>r[0]<a[2]&&r[2]>a[0]&&r[1]<a[3]&&r[3]>a[1]);
 for(let g of next)rects.push([g.x-size*.54,g.y-size*.54,g.x+size*.54,g.y+size*.54]);
 const prev=new Map([...$('overlay').children].map(el=>[el.dataset.key,el]));
 for(let g of next){
  const k=g.items.map(a=>a.id).join('-'),p=g.items.find(a=>a.id===selected)||g.items[0],n=g.items.length;
  const name=p!==home&&n>1&&g.items.filter(a=>a.url).length>n/2&&g.items.some(a=>a.id==='obl')?'Las Américas':p.area==='Papagayo Tenerife'?(g.items.some(a=>a.id==='obl')?'Las Américas clubs':'Papagayo'):n>1&&g.items.every(a=>a.area==='Crudo')?'Crudo':n>1&&p.id!==selected?(p.id==='hierbita'?'Santa Cruz':p.id==='diego'?'Costa Adeje':p.id==='bol'?'Puerto de la Cruz':p.id==='mex'?'Los Cristianos':short[p.id]||p.name):short[p.id]||p.name;
  let btn=prev.get(k)||document.createElement('button');prev.delete(k);btn.dataset.key=k;btn.dataset.ids=k;
  btn.className='pin'+(p===home?' basepin':'')+(p.id===selected?' hot':'');let tint=g.items.filter(a=>a.url).length>n/2&&n>2?'music':p.cat;btn.style.setProperty('--c',cats[tint][2]);btn.style.transform='translate('+Math.round(g.x-size/2)+'px,'+Math.round(g.y-size/2)+'px)';
  let title=g.items.map(a=>a.name+(a.warning?' · '+a.warning:'')+(a.cat==='hike'?' · '+a.code+' · '+a.km.toFixed(2)+' km':'')+(a.ra?' · '+a.day+' Dec':'')).join(' / ');
  btn.setAttribute('aria-label',title);btn.title=title+' — '+p.note;
  if(btn.dataset.label!==name+p.cat){btn.dataset.label=name+p.cat;btn.innerHTML=icon(tint,20)+(n>1?'<b>'+n+'</b>':'')+'<span>'+name+'</span>'}
  const width=name.length*7.1+12,box=[g.x-width/2,g.y+size/2+4,g.x+width/2,g.y+size/2+23];
  let can=!hits(box)&&box[0]>2&&box[2]<w-2&&box[3]<h-18;
  let l=btn.lastElementChild;
  l.className='';if(!can&&p!==home&&name.length<20){
    for(let d of [-1,1]){
     const cx=g.x+d*(size/2+width/2+5),r=[cx-width/2,g.y-11,cx+width/2,g.y+11];
     if(!hits(r)&&r[0]>3&&r[2]<w-4&&r[1]>58&&r[3]<h-39){l.className=d<0?'left':'right';can=true;rects.push(r);break}
    }
  }else if(can)rects.push(box);
  l.style.display=can?'block':'none';
  btn.onclick=()=>{if(n===1){openPlace(p);return}closeCard();show('<div class="inside stack"><h2>'+n+' nearby picks</h2>'+g.items.map(row).join('')+'</div>');focusAt(g.items[0].pos,Math.max(zoom(),n>3?12.4:11.2))};
  nodes.push(btn)
 }
 if(z<10.35||!gl)for(let [name,lat,lon] of labels){
  const {x,y}=project([lon,lat]),width=name.length*6.8+9;
  let rect=[x-width/2,y-10,x+width/2,y+10];if(hits(rect)||rect[0]<3||rect[2]>w-3||y<68||y>h-35)continue;
  let el=prev.get(name)||document.createElement('span');prev.delete(name);
  el.dataset.key=name;el.textContent=name;el.className='maptext';el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-50%)';nodes.push(el);rects.push(rect)
 }
 prev.forEach(el=>el.remove());for(let el of nodes)if(!el.parentNode)$('overlay').append(el);
}
function highlight(el,on){let id=el.closest('[data-id]')?.dataset.id;if(!id)return;document.querySelectorAll('.pin').forEach(b=>{let ids=b.dataset.ids.split('-');if(ids.includes(id)&&!ids.includes(selected))b.classList.toggle('hot',on)})}
$('list').onmouseover=e=>highlight(e.target,true);$('list').onmouseout=e=>highlight(e.target,false);
let routeLayer;
function resize(){if(!map)return;requestAnimationFrame(()=>{if(gl)map.resize();else map.invalidateSize();if(byId[selected]?.cat==='hike')fitHike(byId[selected],false);else if(selected&&byId[selected].pos&&selected!=='car')focusAt(byId[selected].pos,Math.max(byId[selected].zoom??13.2,zoom()));else fit(showRoute,false);draw()})}
async function init(){
 gl=!!document.createElement('canvas').getContext('webgl2')&&window.maplibregl;
 if(gl){
  try{
   const style=await (await fetch('style.json?v=11')).json();
   style.sources.island.url=new URL('deco/bronze.webp',location.href).href;
   style.sources.drive.data=new URL('drive.json',location.href).href;
   terrainStyle(style);addWalks(style);
   map=new maplibregl.Map({container:'map',style,center:[-16.52,28.3],zoom:9,minZoom:6.5,maxZoom:18,attributionControl:false,fadeDuration:0,pitch:islandPitch,maxPitch:75,dragRotate:true,pitchWithRotate:true,touchPitch:true,renderWorldCopies:false});
   atlasFade(map,'auto');map.on('error',e=>console.warn(e.error?.message));
   map.on('style.load',()=>{modeButton();ready=true;updateRoute();updateWalks()});
   map.on('sourcedata',e=>{
    if(e.sourceId==='elevation'&&e.tile&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
   });
   map.on('idle',draw);
   map.on('load',()=>{ready=true;updateRoute();updateWalks()})
  }catch(e){console.warn(e);gl=false}
 }
 if(!gl){
  await new Promise(resolve=>{let s=document.createElement('script');s.src='vendor/leaflet.js';s.onload=resolve;document.head.appendChild(s)});
  map=L.map('map',{zoomControl:false,attributionControl:false,zoomSnap:.05,minZoom:7,maxZoom:18,zoomAnimation:false}).setView([28.3,-16.52],10);
  L.imageOverlay('deco/bronze.webp',[[27.83907609,-17.05078125],[28.61345942,-15.99609375]]).addTo(map);
  L.tileLayer('https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',{minZoom:12,maxZoom:19}).addTo(map);
  $('credit').innerHTML+='<a href="https://carto.com/attributions" target="_blank"> · CARTO</a>';
  ready=true;updateWalks();
  fetch('drive.json').then(r=>r.json()).then(data=>{routeLayer=L.geoJSON(data,{style:{weight:4,color:'#e76538'}});ready=true;updateRoute();updateWalks()})
 }
 map.on('move',draw);map.on('click',closeCard);
 if(!showLinkedPlace())fit(false,false);
 draw();
 new ResizeObserver(resize).observe($('plate'))
}
function showLinkedPlace(){
 const id=location.hash.slice(1);
 if(!['tancon','caleton'].includes(id))return false;
 cat=venue=friend=$('q').value='';tab='explore';showRoute=false;
 render();openPlace(byId[id]);return true;
}
if(location.hash==='#hikes')cat='hike';
window.addEventListener('hashchange',()=>{
 if(map&&showLinkedPlace())return;
 if(location.hash!=='#hikes')return;
 cat='hike';tab='explore';venue=friend=$('q').value='';showRoute=false;
 closeCard();render();fit();
});
mobile('');render();init();
setInterval(()=>{if(visible.some(e=>e.until&&e.until<=Date.now())){closeCard();render(false)}},60000);

for(const [id,url] of Object.entries({"benijo":"https://cdn.fstoppers.com/styles/full/s3/photos/244817/04/26/1f127c5d353326f560720e3c5f5aab5b.jpg?itok=-1Zol6qH","diego":"https://honest-tenerife.com/wp-content/uploads/2025/02/Playa-Diego-Hernandez-2.webp","teide":"https://wallpapercat.com/w/full/8/d/a/2013694-2000x1335-desktop-hd-teide-national-park-wallpaper.jpg","gigantes":"https://cdn.getyourguide.com/img/location/1ecae749a361519c.jpeg/99.jpg","masca":"https://estaticos-cdn.prensaiberica.es/clip/a24db5e0-38a2-4431-8649-961f66ed485e_16-9-discover-aspect-ratio_default_0.jpg","teresa":"https://doscamellos.com/media/puzbsa4e/doscamellos-canary-island-santa-cruz-tenerife.jpg?height=1000&v=1dceade5640d140&width=1200","bol":"https://www.merian.de/uploads/media/jalag-content-image/06/12376-GettyImages-Jose-Ramiro-Laguna-playa-el-bollullo-teneriffa-schoenste-straende.jpg?v=1-0","med":"https://coachingkitesports.com/wp-content/uploads/2022/01/foto-principal-con-logo-1-4.jpg","cruz":"https://utazom.com/sites/default/files/u15/images/puerto_de_la_cruz.jpg","drago":"https://doyoutenerife.com/wp-content/uploads/2024/06/Icod_drago.jpg","anaga":"https://image.geo.de/34243060/t/at/v8/w1440/r1.5/-/6-anaga-m-2a5fbjk.jpg","tej":"https://granadillaturismo.es/wp-content/uploads/2022/12/tejita1.jpg","par":"https://cf.bstatic.com/xdata/images/hotel/max1024x768/440250381.jpg?k=21885a42c5d1d4e269404b8b5fb36891cf7b1a0e1714d0def028e638861fb5b6&o=","fan":"https://s0.blt.ro/guidetocanaryislands.com/img/t/800x450/media/tenerife/things-to-do/best-sunset/best-places-sunset-tenerife-800-450.1712735966.jpg","mex":"https://cdn.thefork.com/tf-lab/image/upload/restaurant/ffbfa989-226c-4c9b-968f-6c778d596efa/0406b1bf-679a-4015-8663-863309b437c7.jpg","sub":"https://media-cdn.tripadvisor.com/media/photo-s/27/68/98/bc/caption.jpg","coffee":"https://static.wixstatic.com/media/c1722e_ed923702e4874ee98e0caaf36cacc436~mv2.png/v1/fill/w_1000%2Ch_1000%2Cal_c%2Cq_90%2Cusm_0.66_1.00_0.01/c1722e_ed923702e4874ee98e0caaf36cacc436~mv2.png","sam":"https://cdn.getyourguide.com/image/format%3Dauto%2Cfit%3Dcrop%2Cgravity%3Dcenter%2Cquality%3D60%2Cwidth%3D400%2Cheight%3D265%2Cdpr%3D2/tour_img/a928797ac93b8c89b43df8798b6b974668f73730e4ad8d0f75474ac1fe0bba58.jpg","nar":"https://www.sunhikes.com/Sunhikes/Images/c9778d65-7c03-41ad-aae7-dd5cb14b6283/image-thumb__13705__WebGalleryFull/Krater-Narices-Caldera-Teide-Nationalpark.jpg","car":"https://cdn.myportfolio.com/ad20ed49d56f228015d4dd69c0976afa/96eda231-64b4-4110-9867-af8e3ce661b8_rw_3840.jpg?h=e7e685429480e5eda0464854ba39cb75","cal":"https://www.adeje.es/website/contenido/galerias/D933-F13131-playa-de-la-caleta-calleja.jpg","amer":"https://static.tildacdn.com/tild3336-3336-4364-b237-313962656432/Playa-de-las-vistas-.jpg","cave":"https://estaticos-cdn.prensaiberica.es/clip/909d68d8-fdab-4d4e-b8c6-fa0d0b2e1532_16-9-discover-aspect-ratio_default_0.jpg"})){let a=document.createElement('a');a.textContent=byId[id].name;a.href=url;a.target='_blank';$('sources').appendChild(a)}

for(const [id,url] of Object.entries({"roques": "https://d2exd72xrrp1s7.cloudfront.net/www/guide/512468/1NxJaA?crop=false&q=70&width=1200", "taborno": "https://bilderreich.de/images/fotos/2022/11/ob/20221128_76573/roque-de-taborno-anaga.jpg", "steps": "https://www.tenerismo.com/images/attractions/500%20escaleras_2.jpg", "lunar": "https://img.truvvle.com/?src=aHR0cHM6Ly9pbWcudHJhdmVsZmVlZC5pby9mb3I5MWRheXMlMkYyMDIwMTIxNVQxNDQyNDIyNTdaLVBhaXNhamUtTHVuYXItVGVuZXJpZmUtRFNDMDYzOTktMi5qcGc&width=1920", "tajao": "https://cdn-thumbs.ohmyprints.net/1/56107ce8aef278c569a7b0769d710b55/817x600/thumbnail/fit.jpg", "hadas": "https://www.canarianweekly.com/img/media/articles/28132/b98b934d4ac57a9b.jpg", "teno": "https://static-cms.routard.com/web-routard/uploads/large_punta-e-faro-de-teno-tenerife.1606061_4bfd59ed28.jpg"})){let a=document.createElement('a');a.textContent=byId[id].name;a.href=url;a.target='_blank';$('sources').appendChild(a)}

for(const [id,url] of Object.entries({"taganana": "https://www.caldana.it/files/vg/tour/Tenerife_Taganana_01.jpg", "faro": "https://www.moonhoneytravel.com/wp-content/uploads/2020/04/moonhoneytravel_Faro-Punta-de-Anaga_Lighthouse_Tenerife.jpg", "bay": "https://assets.zyrosite.com/yy9UuJRT2DDj9Hou/puerto-cris-X1EDXNq59qMQPozD.webp"})){let a=document.createElement('a');a.textContent=byId[id].name;a.href=url;a.target='_blank';$('sources').appendChild(a)}

for(const place of places.filter(p=>p.photoSource)){
 const a=document.createElement('a');a.textContent=place.name;a.href=place.photoSource;a.target='_blank';$('sources').appendChild(a)
}
