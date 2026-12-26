'use strict';
// MapLibre 5.24.2 exposes fadeDuration at construction only. Isolate the
// runtime field here and fall back to constructor settings on other builds.
function atlasFade(map,mode,clock=()=>performance.now(),duration=80,quick=true){
 if(typeof map._fadeDuration!=='number'||typeof maplibregl==='undefined'||maplibregl.getVersion?.()!=='5.24.2')return null;
 let last=-Infinity,active;
 const resetEvent=quick?'render':'idle';
 function set(ms){if(map._fadeDuration!==ms)map._fadeDuration=ms}
 function move(e){
  if(e.atlasJump){last=-Infinity;reset();return}
  const time=clock();
  set(map.isMoving()||time-last<80?duration:0);
  last=time;
 }
 function reset(){set(0)}
 function change(next){
  if(active==='auto'){map.off('move',move);map.off(resetEvent,reset)}
  active=next;
  last=-Infinity;
  set(({motion:40,original:300,brief:80})[next]??0);
  if(active==='auto'){map.on('move',move);map.on(resetEvent,reset)}
 }
 change(mode);
 return change;
}
if(typeof module!=='undefined')module.exports=atlasFade;
