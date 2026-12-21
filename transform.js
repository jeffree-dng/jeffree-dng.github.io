// Editor-only controls. All geometry comes from the preview, never the export.
window.KomaTransform=function(canvas,selected,boxes,repaint,commit){
 const root=document.createElement('div');
 root.className='transformBox';root.hidden=true;
 root.innerHTML='<div class="transformBorder"></div><button type="button" data-grip="scale"></button><button type="button" data-grip="side"></button><button type="button" data-grip="rotate"><svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true"><path d="M3 4 Q14 16 25 4" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round"/></svg></button>';
 canvas.parentElement.append(root);
 const [border,corner,side,rotate]=root.children;
 let visible=false,gesture;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const free=l=>l.custom&&!l.photo&&!l.shape;
 const offset=(node,x,y,angle=0)=>{
  node.style.left=x+'px';node.style.top=y+'px';
  node.style.transform='translate(-50%,-50%) rotate('+angle+'rad)'
 };
 function render(){
  const l=selected(),b=boxes.get(l);
  root.hidden=!visible||!b||l.locked||l.hidden;
  if(root.hidden)return;
  const rect=canvas.getBoundingClientRect(),{width:w,height:h}=rect;
  const surface=canvas.closest('.stage'),stage=surface.getBoundingClientRect();
  const zoom=surface.querySelector('.viewTools')?.getBoundingClientRect();
  const x0=Math.max(6,stage.left-rect.left+19),x1=Math.min(w-6,stage.right-rect.left-19);
  const y0=Math.max(6,stage.top-rect.top+19),y1=Math.min(h-6,stage.bottom-rect.top-19);
  if(!w||!h)return;
  const x=b.cx*w,y=b.cy*h,cos=Math.cos(b.angle),sin=Math.sin(b.angle);
  const a=Math.max(25,b.width*w/2+6),d=Math.max(12,b.height*h/2+6);
  offset(border,x,y,b.angle);
  border.style.width=2*a+'px';border.style.height=2*d+'px';
  // A grip can be pinned to the visible edge. The artwork is never clamped.
  const placed=[];
  function place(button,u,v,label){
   let xx=clamp(x+u*cos-v*sin,x0,x1),yy=clamp(y+u*sin+v*cos,y0,y1);
   const clear=(i,j)=>(!zoom||i+rect.left>zoom.right+18||j+rect.top<zoom.top-18)&&placed.every(([x,y])=>Math.hypot(i-x,j-y)>=38);
   if(!clear(xx,yy)||Math.hypot(xx-x,yy-y)<21){
    // Find the nearest available grip position, including the opposite edge
    // when a narrow selection is pressed up against the bottom of the page.
    const candidates=[];
    for(const [du,dv] of [[0,-d-23],[-a,0],[a,d],[-a,-d],[a,-d],[a+22,0],[-a-22,0]]){
     candidates.push([x+du*cos-dv*sin,y+du*sin+dv*cos])
    }
    for(const dist of [40,80])for(const [u,v] of [[1,0],[-1,0],[0,-1],[0,1]])candidates.push([xx+u*dist,yy+v*dist]);
    const options=candidates.filter(([i,j])=>i>=x0&&i<=x1&&j>=y0&&j<=y1&&clear(i,j)&&Math.hypot(i-x,j-y)>=21);
    const dist=([i,j])=>Math.hypot(i-xx,j-yy);
    if(button===rotate&&options.includes(candidates[0]))[xx,yy]=candidates[0];
    else if(options.length)[xx,yy]=options.sort((a,b)=>dist(a)-dist(b))[0]
   }
   placed.push([xx,yy]);
   const above=button===rotate&&(yy-y)*cos-(xx-x)*sin<0;
   offset(button,xx,yy,b.angle+(above?Math.PI:0));
   if(button.title!==label){button.title=label;button.setAttribute('aria-label',label)}
  }
  place(corner,-a,d,'Resize proportionally');
  const vertical=free(l)&&l.vertical;
  place(side,vertical?0:a,vertical?-d:0,l.shape?'Adjust element width':vertical?'Adjust column height':free(l)?'Adjust text wrap width':'Scale proportionally');
  place(rotate,0,d+(a<32?31:23),'Rotate layer');
  side.style.cursor=(vertical?Math.abs(cos):Math.abs(sin))>.707?'ns-resize':'ew-resize'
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
 // Rebase a transformed group if editing its contents changed its ink center.
 function pivot(l,b){
  if(l.custom||l.multi)return;
  l.px=b.px;l.py=b.py;l.x=b.cx-b.px;l.y=b.cy-b.py
 }
 function resize(l,n,anchor=true){
  const b=boxes.get(l);if(b&&anchor)pivot(l,b);
  l.size=clamp(Math.round(n*10)/10,1,500)
 }
 function start(e){
  const button=e.target.closest('[data-grip]'),l=selected(),b=boxes.get(l);
  if(!button||gesture||!e.isPrimary||e.button!==0||!b||l.locked||l.hidden)return;
  e.preventDefault();
  const r=canvas.getBoundingClientRect(),x=r.left+b.cx*r.width,y=r.top+b.cy*r.height;
  const dx=e.clientX-x,dy=e.clientY-y;
  button.setPointerCapture(e.pointerId);
  gesture={id:e.pointerId,l,b,apply:l.begin?.(),mode:button.dataset.grip,startX:e.clientX,startY:e.clientY,
   x,y,dx,dy,size:l.size??100,em:Math.min(r.width,r.height)*(l.size??100)/100,width:l.vertical?r.height*b.height:r.width*b.width,stretch:l.stretch||1};
 }
 function change(e){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const {l,b,mode}=g;
  if(selected()!==l||l.locked||l.hidden){finish();return}
  const dx=e.clientX-g.startX,dy=e.clientY-g.startY;
  if(!g.moved&&Math.hypot(dx,dy)<2)return;
  if(!g.moved)pivot(l,b);
  g.moved=true;
  if(mode==='rotate'){
   let angle=b.angle+Math.atan2(e.clientY-g.y,e.clientX-g.x)-Math.atan2(g.dy,g.dx);
   const snap=Math.round(angle/(Math.PI/2))*Math.PI/2;
   if(!e.altKey&&Math.abs(angle-snap)<.045)angle=snap;
   l.angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  }else if(mode==='side'&&(free(l)||l.shape)){
   const delta=l.vertical?dx*Math.sin(b.angle)-dy*Math.cos(b.angle):dx*Math.cos(b.angle)+dy*Math.sin(b.angle);
   const reach=Math.max(20,Math.abs(l.vertical?g.dx*Math.sin(b.angle)-g.dy*Math.cos(b.angle):g.dx*Math.cos(b.angle)+g.dy*Math.sin(b.angle)));
   if(l.shape)l.stretch=clamp(g.stretch+2*delta/g.em,.1,12);
   else l.wrapEm=Math.max(.25,(g.width+delta*Math.max(2,g.width/reach))/g.em)
  }else{
   // Project onto the initial radius to avoid flipping when crossing the pivot.
   const radius2=Math.max(1,g.dx*g.dx+g.dy*g.dy);
   resize(l,g.size*(1+(dx*g.dx+dy*g.dy)/radius2),false)
  }
  g.apply?.(l.size/100,l.angle);repaint()
 }
 function finish(e){
  if(!gesture||e&&gesture.id!==e.pointerId)return;
  const moved=gesture.moved;gesture=null;
  if(moved)commit()
 }
 root.addEventListener('pointerdown',start);
 root.addEventListener('pointermove',change);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(event,finish);
 root.addEventListener('keydown',e=>{
  const l=selected(),b=boxes.get(l);
  if(!b||l.locked||l.hidden||gesture)return;
  let direction={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(!direction)return;
  e.preventDefault();pivot(l,b);const apply=l.begin?.();
  const step=direction*(e.shiftKey?10:1);
  if(e.target===rotate)l.angle=b.angle+step*Math.PI/180;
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
