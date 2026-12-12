// A short tap remains available for opening a place. Drag steers until release.
export function glide(canvas,steer,side=false){
 const controller=new AbortController(),opts={signal:controller.signal};
 let origin=null,moved=false;
 canvas.style.touchAction='none';
 if(!canvas.addEventListener)return ()=>{};
 canvas.addEventListener('pointerdown',e=>{
  if(origin||e.button!==0)return;
  moved=false;origin=e;canvas.setPointerCapture(e.pointerId);
 },opts);
 canvas.addEventListener('pointermove',e=>{
  if(origin?.pointerId!==e.pointerId)return;
  const x=e.clientX-origin.clientX,y=side?0:e.clientY-origin.clientY;
  const distance=Math.hypot(x,y);
  if(distance<7){if(moved)steer(0,0);return}
  moved=true;steer(x/distance,y/distance);
 },opts);
 function stop(e){
  if(origin?.pointerId!==e.pointerId)return;
  origin=null;if(moved)steer(0,0);
 }
 for(const name of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(name,stop,opts);
 canvas.addEventListener('click',e=>{if(moved&&e.detail){e.stopImmediatePropagation();moved=false}},{...opts,capture:true});
 return ()=>controller.abort();
}
