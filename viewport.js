// Only the on-screen artboard changes size. All artwork and export coordinates
// remain in canvas space. Two fingers pan and zoom, one edits unless Pan is on.
window.KomaViewport=function(stage,board,canvas){
 const tools=document.createElement('div');tools.className='viewTools';
 tools.innerHTML='<button type="button" aria-label="Zoom out">−</button><button type="button" title="Fit canvas" aria-label="Fit canvas">100%</button><button type="button" aria-label="Zoom in">+</button><button type="button" title="Pan with one finger" aria-label="Pan canvas" aria-pressed="false"><svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4"/></svg></button>';
 stage.append(tools);
 const [minus,fit,plus,hand]=tools.children;
 const pointers=new Map();
 let scale=1,x=0,y=0,panning=false,gesture,consuming=false;
 const clamp=(v,limit)=>Math.min(limit,Math.max(-limit,v));
 function paint(){
  board.style.setProperty('--viewZoom',scale);
  const w=board.offsetWidth,h=board.offsetHeight;
  x=clamp(x,w*(1-1/scale)/2);y=clamp(y,h*(1-1/scale)/2);
  board.style.transform='translate('+x+'px,'+y+'px)';
  fit.textContent=Math.round(scale*100)+'%';
  minus.disabled=hand.disabled=scale<=1;plus.disabled=scale>=8;
  if(scale===1)panning=false;
  hand.setAttribute('aria-pressed',panning);
  stage.classList.toggle('panning',panning);
  Layers.viewChanged?.()
 }
 function point(e){
  const r=stage.getBoundingClientRect();
  return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]
 }
 let resolutionTimer;
 function settle(){
  clearTimeout(resolutionTimer);
  resolutionTimer=setTimeout(()=>{
   if(pointers.size)return;
   resolutionTimer=0;
   if(KomaModel.preview.zoomTo(scale))KomaModel.repaint()
  },180)
 }
 window.addEventListener('resize',settle);
 function zoom(factor,focus=[0,0],move=focus){
  const next=Math.max(1,Math.min(8,scale*factor));
  x=move[0]+(x-focus[0])*next/scale;y=move[1]+(y-focus[1])*next/scale;
  if(scale!==next)settle();
  scale=next;paint()
 }
 minus.onclick=()=>zoom(1/1.4);plus.onclick=()=>zoom(1.4);fit.onclick=()=>zoom(1/scale);
 hand.onclick=()=>{panning=!panning;paint()};
 stage.addEventListener('wheel',e=>{
  if(e.target.closest('.viewTools,.layerToggle'))return;
  e.preventDefault();zoom(Math.exp(-e.deltaY*.002),point(e))
 },{passive:false});
 function pose(){
  const [a,b=a]=pointers.values();
  return {mid:[(a.x+b.x)/2,(a.y+b.y)/2],span:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
 }
 function stopEditing(id,item){
  const target=item.target.closest('[data-grip]')||item.target;
  canceling=true;target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:id,pointerType:'touch',isPrimary:true}));canceling=false;
  if(target.hasPointerCapture(id))target.releasePointerCapture(id)
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.target.closest('.viewTools,.layerToggle')||e.button!==0)return;
  const [x,y]=point(e);
  pointers.set(e.pointerId,{x,y,target:e.target});
  if(!panning&&pointers.size===1&&!consuming)return;
  if(!consuming)for(const [id,p] of pointers)if(id!==e.pointerId)stopEditing(id,p);
  consuming=true;
  for(const id of pointers.keys())try{stage.setPointerCapture(id)}catch{}
  gesture=pose();e.stopImmediatePropagation();e.preventDefault()
 },true);
 stage.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  [p.x,p.y]=point(e);
  if(!consuming)return;
  e.stopImmediatePropagation();e.preventDefault();
  const next=pose();
  if(pointers.size>=2||panning)zoom(next.span/gesture.span,gesture.mid,next.mid);
  gesture=next
 },true);
 function end(e){
  if(!e.isTrusted&&e.type==='pointercancel'&&canceling)return;
  if(!pointers.delete(e.pointerId))return;
  if(!pointers.size&&resolutionTimer)settle();
  if(!consuming)return;
  e.stopImmediatePropagation();if(!pointers.size)consuming=false;else gesture=pose()
 }
 let canceling=false;
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,end,true);
 window.addEventListener('blur',()=>{pointers.clear();consuming=false;if(resolutionTimer)settle()});
 new ResizeObserver(paint).observe(stage);
 new MutationObserver(paint).observe(canvas,{attributes:true,attributeFilter:['width','height']});
 paint()
};
