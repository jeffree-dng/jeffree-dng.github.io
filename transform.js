// The overlay uses the same local rectangle and pivot as the artwork.
window.KomaTransform=function(canvas,selected,boxes,repaint,commit,remove){
 const root=document.createElement('div');
 root.className='transformBox';root.hidden=true;
 root.innerHTML='<div class="transformBorder"></div><button type="button" data-grip="scale"></button><button type="button" data-grip="side"></button><button type="button" data-grip="bottom"></button><button type="button" data-grip="rotate"><svg width="24" height="14" viewBox="0 0 28 14" aria-hidden="true"><path d="M3 4 Q14 16 25 4" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round"/></svg></button><output hidden></output>';
 canvas.parentElement.append(root);
 const [border,corner,side,bottom,rotate,degrees]=root.children;
 const trash=document.createElement('button');
 trash.type='button';trash.className='deleteSelection';
 trash.innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7"/></svg>';
 root.append(trash);
 let visible=false,gesture,pressed;
 trash.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  pressed={l:selected(),x:e.clientX,y:e.clientY}
 };
 trash.onpointercancel=()=>{pressed=null};
 trash.onclick=e=>{
  if(root.hidden||gesture)return;
  if(e.detail&&(!pressed||pressed.l!==selected()||Math.hypot(pressed.x-e.clientX,pressed.y-e.clientY)>9))return;
  pressed=null;remove()
 };
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const free=l=>l.custom&&!l.photo&&!l.shape;
 const turn=Math.PI/4,rad=Math.PI/180;
 const offset=(node,x,y,angle=0)=>{
  node.style.left=node.style.top='0';
  node.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+angle+'rad)'
 };
 function render(){
  const l=selected(),b=boxes.get(l);
  root.hidden=!visible||!b||l.locked||l.hidden;
  if(root.hidden)return;
  const rect=canvas.getBoundingClientRect(),{width:w,height:h}=rect;
  if(!w||!h)return;
  const stage=canvas.closest('.stage').getBoundingClientRect();
  const x=b.cx*w,y=b.cy*h,cos=Math.cos(b.angle),sin=Math.sin(b.angle);
  const a=b.width*w/2,d=b.height*h/2;
  offset(border,x,y,b.angle);
  border.style.width=2*a+'px';border.style.height=2*d+'px';
  // Trim only the invisible hit area for tiny layers, never move the dot.
  function place(button,u,v,label,angle=0){
   offset(button,x+u*cos-v*sin,y+u*sin+v*cos,b.angle+angle);
   if(button.title!==label){button.title=label;button.setAttribute('aria-label',label)}
  }
  const photo=!!l.photo,vertical=free(l)&&l.vertical;
  root.classList.toggle('imageGrips',photo);
  const inset=t=>Math.max(0,20-t*.68)+'px';
  root.style.setProperty('--cutX',inset(a));
  root.style.setProperty('--cutY',inset(d));
  side.classList.toggle('topGrip',!!vertical);
  place(corner,photo?a:-a,d,'Resize proportionally');
  place(side,vertical?0:a,vertical?-d:0,photo?'Stretch image width':l.shape?'Adjust element width':vertical?'Adjust column height':free(l)?'Adjust text wrap width':'Scale proportionally');
  bottom.hidden=!photo;
  if(photo){
   place(bottom,0,d,'Stretch image height');
   place(rotate,-a-10,d+10,'Rotate layer',Math.PI/4)
  }else place(rotate,0,d+20,'Rotate layer');
  // Follow the local top edge but keep the bin upright. Leave room for
  // the vertical wrapping grip and switch corners when near a stage edge.
  const label=l.multi?'Delete selected layers':l.photo?'Delete image':l.shape?'Delete element':'Delete text';
  if(trash.title!==label){trash.title=label;trash.setAttribute('aria-label',label)}
  const gap=vertical&&a<36?40:23;
  const candidates=[[a,-d-gap],[-a,-d-gap],[a+gap,-d],[-a-gap,-d]];
  if(d>=42&&a>=22)candidates.push([a-18,-d+18],[-a+18,-d+18]);
  const points=candidates.map(([u,v])=>[x+u*cos-v*sin,y+u*sin+v*cos]);
  const [tx,ty]=points.find(([i,j])=>i+rect.left>=stage.left+17&&i+rect.left<=stage.right-17&&
   j+rect.top>=stage.top+17&&j+rect.top<=stage.bottom-17)||points[0];
  offset(trash,tx,ty);
  const sideways=Math.abs(sin)>.707;
  side.style.cursor=!!vertical!==sideways?'ns-resize':'ew-resize';
  bottom.style.cursor=sideways?'ew-resize':'ns-resize';
  corner.style.cursor=photo!==sideways?'nwse-resize':'nesw-resize';
  if(gesture?.mode==='rotate'){
   degrees.hidden=false;degrees.value=Math.round(b.angle/rad)+'°';
   offset(degrees,x,y)
  }
 }
 function show(value=true){visible=value;render()}
 function contains(x,y,pad=0,l=selected()){
  const b=boxes.get(l);
  if(!b||l.hidden||(!l.custom&&root.hidden))return false;
  const dx=(x-b.cx)*canvas.width,dy=(y-b.cy)*canvas.height;
  const co=Math.cos(b.angle),si=Math.sin(b.angle);
  return Math.abs(dx*co+dy*si)<=b.width*canvas.width/2+pad&&
         Math.abs(dy*co-dx*si)<=b.height*canvas.height/2+pad
 }
 function pivot(l,b){
  if(l.custom||l.multi)return;
  l.px=b.px;l.py=b.py;l.x=b.cx-b.px;l.y=b.cy-b.py
 }
 function resize(l,n,anchor=true){
  const b=boxes.get(l);if(b&&anchor)pivot(l,b);
  l.size=clamp(Math.round(n*10)/10,1,500)
 }
 function pose(l,b){
  const r=canvas.getBoundingClientRect();
  return {l,b,r,x:r.left+b.cx*r.width,y:r.top+b.cy*r.height,ox:l.x,oy:l.y,
   w:r.width*b.width,h:r.height*b.height,co:Math.cos(b.angle),si:Math.sin(b.angle),
   size:l.size??100,stretch:l.stretch||1,sx:l.stretchX||1,sy:l.stretchY||1}
 }
 // Translate half the local size change to hold the opposite edge fixed.
 function shift(g,u,v){
  g.l.x=g.ox+(u*g.co-v*g.si)/(2*g.r.width);
  g.l.y=g.oy+(u*g.si+v*g.co)/(2*g.r.height)
 }
 function stretch(g,axis,delta){
  const horiz=axis==='side',start=horiz?g.w:g.h;
  const end=Math.max(Math.min(3,start),start+delta);
  if(horiz)g.l.stretchX=g.sx*end/start;
  else g.l.stretchY=g.sy*end/start;
  shift(g,horiz?end-start:0,horiz?0:end-start)
 }
 function start(e){
  const button=e.target.closest('[data-grip]'),l=selected(),b=boxes.get(l);
  if(!button||gesture||!e.isPrimary||e.button!==0||!b||l.locked||l.hidden)return;
  e.preventDefault();
  button.setPointerCapture(e.pointerId);
  gesture={...pose(l,b),id:e.pointerId,apply:l.begin?.(),mode:button.dataset.grip,startX:e.clientX,startY:e.clientY}
 }
 function change(e){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const {l,b,mode,w,h}=g;
  if(selected()!==l||l.locked||l.hidden){finish();return}
  const dx=e.clientX-g.startX,dy=e.clientY-g.startY;
  if(!g.moved&&Math.hypot(dx,dy)<2)return;
  if(!g.moved)pivot(l,b);
  g.moved=true;
  const u=dx*g.co+dy*g.si,v=dy*g.co-dx*g.si;
  if(mode==='rotate'){
   let angle=b.angle+Math.atan2(e.clientY-g.y,e.clientX-g.x)-Math.atan2(g.startY-g.y,g.startX-g.x);
   const snap=Math.round(angle/turn)*turn;
   if(!e.altKey&&Math.abs(angle-snap)<=4*rad)angle=snap;
   l.angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  }else if(l.photo&&mode!=='scale'){
   stretch(g,mode,mode==='side'?u:v)
  }else if(mode==='side'&&(free(l)||l.shape)){
   const em=Math.min(g.r.width,g.r.height)*g.size/100;
   if(l.shape){
    l.stretch=clamp(g.stretch+u/em,.1,12);
    shift(g,(l.stretch-g.stretch)*em,0)
   }else l.wrapEm=Math.max(.25,(l.vertical?h-2*v:w+2*u)/em)
  }else if(l.custom){
   const dir=l.photo?1:-1;
   resize(l,g.size*(1+(dir*u*w+v*h)/Math.max(1,w*w+h*h)),false);
   const change=l.size/g.size-1;
   shift(g,dir*w*change,h*change)
  }else{
   const ax=g.startX-g.x,ay=g.startY-g.y;
   resize(l,g.size*(1+(dx*ax+dy*ay)/Math.max(1,ax*ax+ay*ay)),false)
  }
  g.apply?.(l.size/100,l.angle);repaint()
 }
 function finish(e){
  if(!gesture||e&&gesture.id!==e.pointerId)return;
  const moved=gesture.moved;gesture=null;degrees.hidden=true;
  if(moved)commit()
 }
 root.addEventListener('pointerdown',start);
 root.addEventListener('pointermove',change);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,finish);
 root.addEventListener('keydown',e=>{
  if(e.target===trash)return;
  const l=selected(),b=boxes.get(l);
  if(!b||l.locked||l.hidden||gesture)return;
  const direction={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(!direction)return;
  e.preventDefault();pivot(l,b);const apply=l.begin?.();
  const step=direction*(e.shiftKey?10:1);
  if(e.target===rotate){
   l.angle=e.shiftKey?direction*(Math.floor(direction*b.angle/turn+1e-7)+1)*turn:b.angle+step*rad
  }else if(l.photo&&(e.target===side||e.target===bottom))stretch(pose(l,b),e.target.dataset.grip,step);
  else if(e.target===side&&l.shape)l.stretch=clamp((l.stretch||1)+step*.05,.1,12);
  else if(e.target===side&&free(l)){
   const size=Math.min(canvas.width,canvas.height)*l.size/100;
   l.wrapEm=Math.max(.25,(l.vertical?b.height*canvas.height:b.width*canvas.width)/size+step*.25)
  }else resize(l,(l.size??100)+step,false);
  apply?.(l.size/100,l.angle);repaint();commit()
 });
 window.addEventListener('blur',()=>finish());
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!gesture&&!document.querySelector('dialog[open]'))show(false)});
 canvas.closest('.stage').addEventListener('pointerdown',e=>{if(e.target===canvas.closest('.stage'))show(false)});
 window.addEventListener('resize',render);
 new ResizeObserver(render).observe(canvas);
 return {render,show,contains,resize}
};
