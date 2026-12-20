window.Layers=(()=>{
 const $=id=>document.getElementById(id);
 let list=[],active='',hits=[],c,pane,drag,serial=0,model;
 const find=name=>list.find(l=>l.name===name);
 const selected=()=>find(active);
 const layer=name=>({name,x:0,y:0,locked:false,hidden:false});
 const defaults={shadow:false,shadowColor:'#172039',blur:8,x:4,y:5,strength:70,stroke:false,strokeColor:'#ff952c',width:3};
 function effects(l){return {...defaults,...l.fx}}
 function paintEffect(g,l,paint,outline){
  if(!l.fx)return paint();
  const f=effects(l),unit=Math.min(g.canvas.width,g.canvas.height)/1000;
  g.save();
  if(f.shadow){
   g.shadowColor=f.shadowColor+Math.round(f.strength*2.55).toString(16).padStart(2,'0');
   g.shadowBlur=unit*f.blur;g.shadowOffsetX=unit*f.x;g.shadowOffsetY=unit*f.y
  }else if('shadow' in l.fx)g.shadowColor='transparent';
  if(f.stroke){
   const m=g.getTransform();
   g.lineJoin='round';g.lineWidth=2*unit*f.width/(Math.hypot(m.c,m.d)||1);
   g.strokeStyle=f.strokeColor;
   outline();if(!l.photo)g.shadowColor='transparent'
  }
  paint();g.restore()
 }
 function draw(g,jobs,only=false){
  if(!list.length)list=Object.keys(jobs).map(layer);
  const w=g.canvas.width,h=g.canvas.height,preview=g.canvas===c&&!only;
  if(preview)hits=[];
  for(const l of list){
   if(l.hidden||only&&(l.photo||l.name==='Photos'))continue;
   g.save();
   // Offsets stay proportional at preview and export resolutions.
   const m=g.getTransform();
   g.setTransform(m.a,m.b,m.c,m.d,m.e+w*l.x,m.f+h*l.y);
   const fill=g.fillText;
   const wrap=l.name!=='Photos'&&(preview||l.fx);
   if(wrap)g.fillText=function(t,x,y,max){
    if(preview){
    const a=g.getTransform(),b=g.measureText(t);
    // Measure visible ink, including overhangs and canvas maxWidth scaling.
    const scale=max&&b.width>max?max/b.width:1;
    const left=x-b.actualBoundingBoxLeft*scale,tw=(b.actualBoundingBoxLeft+b.actualBoundingBoxRight)*scale;
    const top=y-b.actualBoundingBoxAscent,bottom=y+b.actualBoundingBoxDescent;
    const corners=[[left,top],[left+tw,top],[left,bottom],[left+tw,bottom]].map(([u,v])=>a.transformPoint({x:u,y:v}));
    if(String(t).trim())hits.push({l,x:Math.min(...corners.map(p=>p.x))/w,y:Math.min(...corners.map(p=>p.y))/h,r:Math.max(...corners.map(p=>p.x))/w,b:Math.max(...corners.map(p=>p.y))/h});
    }
    paintEffect(g,l,()=>fill.apply(g,arguments),()=>g.strokeText(...arguments))
   };
   try{
    if(l.custom){
     g.setTransform(1,0,0,1,w*(.5+l.x),h*(.5+l.y));
     g.globalAlpha=l.opacity/100;
     const size=Math.min(w,h)*l.size/100;
     if(l.photo){
      const s=size/Math.max(l.photo.width,l.photo.height),a=l.photo.width*s,b=l.photo.height*s;
      paintEffect(g,l,()=>g.drawImage(l.photo,-a/2,-b/2,a,b),()=>g.strokeRect(-a/2,-b/2,a,b));
      if(preview)hits.push({l,x:.5+l.x-a/2/w,y:.5+l.y-b/2/h,r:.5+l.x+a/2/w,b:.5+l.y+b/2/h})
     }else{
      g.textBaseline='middle';g.textAlign='center';g.fillStyle=l.color;
      g.font='700 '+size+'px '+(l.fixedFont||$('font').value||'ThinJP,sans-serif');
      const lines=l.text.split('\n');lines.forEach((s,i)=>g.fillText(s,0,(i-(lines.length-1)/2)*size*1.2,w*.96))
     }
    }else jobs[l.name]?.()
   }finally{if(wrap)g.fillText=fill;g.restore()}
  }
 }
 function refresh(){model.repaint();window.recordEdit?.()}
 function sync(){
  const l=selected();
  $('stack').replaceChildren();
  if(model.blank){
   $('raise').parentElement.hidden=!l;
   $('layerColor').hidden=!!l?.photo;
   model.selection(l);
   if(!l){
    $('editEffects').hidden=$('extraProps').hidden=$('delLayer').hidden=true;
    $('layerTip').textContent='Add text or an image, then drag it into place.';
    window.syncEffects?.();window.syncPalette?.();return
   }
  }
  if(!l)return;
  for(const s of [...list].reverse()){
   let row=document.createElement('div');row.className='layerRow';
   for(let [label,action,tip] of [
    [s.text?.trim()||s.name,()=>choose(s.name),'Select '+s.name],
    [s.hidden?'Show':'Hide',()=>{s.hidden=!s.hidden;update()},'Toggle visibility'],
    [s.locked?'Unlock':'Lock',()=>{s.locked=!s.locked;
      if(!model.blank&&s.custom&&!s.photo)s.fixedFont=s.locked?($('font').value||'ThinJP,sans-serif'):null;
      update()},'Toggle lock']
   ]){
    const b=document.createElement('button');b.textContent=label;b.title=tip;
    if(!row.children.length){
     b.setAttribute('aria-pressed',s===l);
     row.classList.toggle('is-active',s===l)
    }else{
     const visibility=row.children.length===1;
     b.title=label+' '+s.name;b.setAttribute('aria-label',b.title);
     b.replaceChildren(KomaIcon(visibility?(s.hidden?'off':'eye'):(s.locked?'lock':'unlock')));
     b.classList.toggle('marked',visibility?s.hidden:s.locked)
    }
    if(row.children.length===1)b.disabled=s.locked;
    b.onclick=action;row.append(b)
   }
   $('stack').append(row)
  }
  const i=list.indexOf(l);
  $('raise').disabled=l.locked||i===list.length-1||list[i+1]?.locked;
  $('lower').disabled=l.locked||!i||list[i-1]?.locked;
  $('editEffects').hidden=l.name==='Photos';
  $('origin').disabled=l.locked||l.name==='Photos';
  $('delLayer').hidden=$('extraProps').hidden=!l.custom;
  $('delLayer').disabled=$('extraProps').disabled=l.locked;
  $('layerWords').parentElement.hidden=!!l.photo;
  $('layerWords').value=l.text||'';$('layerSize').max=l.photo?160:50;$('layerSize').value=l.size||8;
  $('layerOpacity').value=l.opacity??100;
  $('layerTip').textContent=l.locked?'Locked. Unlock this layer to change it.':l.name==='Photos'?'Use Photos to reframe your images.':'Drag on the preview to move the selected layer. Top layers appear in front.';
  if(model.blank&&!l.locked)$('layerTip').textContent='Drag a layer on the canvas to move it.';
  protect();window.syncEffects?.();window.syncPalette?.()
 }
 function choose(name){active=name;sync()}
 function update(){sync();refresh()}
 function add(props){
  const name=(props.photo?'Image ':'Text ')+(++serial);
  let color='#ffffff';
  if(!props.photo){
   const [r,g,b,a]=c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data;
   if(a<100||.299*r+.587*g+.114*b>150)color='#1d1d22'
  }
  if(model.blank&&!props.photo)props.fixedFont=$('font').value;
  list.push({...layer(name),custom:true,color,size:8,opacity:100,...props});
  active=name;update()
 }
 function protect(){
  if(!pane)return;
  const locked=name=>find(name)?.locked;
  const names=model.targets();
  for(const [selector,name] of names){
   for(const e of document.querySelectorAll(selector)){
    if(locked(name)&&!e.disabled){e.disabled=true;e.dataset.locked='yes'}
    else if(!locked(name)&&e.dataset.locked){e.disabled=false;delete e.dataset.locked}
   }
  }
  const photo=locked('Photos');
  document.querySelectorAll('#pane0 input,#pane0 button,#pane0 select').forEach(e=>{
   if(photo&&!e.disabled){e.disabled=true;e.dataset.photoLock='yes'}
   else if(!photo&&e.dataset.photoLock){e.disabled=false;delete e.dataset.photoLock}
  });
 }
 function init(canvas,container,api,alignment,edited){
  c=canvas;pane=container;model=api;model.repaint();
  active=list.find(l=>l.name!=='Photos')?.name||list[0]?.name;
  pane.innerHTML='<div class="line"><button id="addText">Add text</button><button id="addImage">Add image</button></div><input hidden id="layerFile" type="file" accept="image/*"><small id="layerTip" role="status"></small><div id="stack"></div><div class="line"><button id="raise">Move up</button><button id="lower">Move down</button><button id="origin">Reset position</button></div><fieldset id="extraProps"><label>Text<textarea id="layerWords" rows="2"></textarea></label><label>Size (%)<input id="layerSize" type="range" min="1" max="160"></label><label>Opacity<input type="range" id="layerOpacity" min="5" max="100"></label><button id="layerColor">Choose text color</button></fieldset><button id="delLayer">Delete layer</button>';
  $('addText').onclick=()=>{add({text:'New text'});$('layerWords').select()};
  $('addImage').onclick=()=>$('layerFile').click();
  $('layerFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;e.target.value='';
   let url=URL.createObjectURL(file),img=new Image();img.src=url;
   try{await img.decode();add({photo:img,size:50})}catch{$('layerTip').textContent='Try a JPG or PNG.'}finally{URL.revokeObjectURL(url)}
  };
  $('delLayer').onclick=()=>{list.splice(list.indexOf(selected()),1);active=list.at(-1)?.name;update()};
  for(const [id,d] of [['raise',1],['lower',-1]])$(id).onclick=()=>{
   let i=list.indexOf(selected());[list[i],list[i+d]]=[list[i+d],list[i]];update()
  };
  $('origin').onclick=()=>{selected().x=selected().y=0;update()};
  $('layerWords').oninput=e=>{selected().text=e.target.value;$('stack').querySelector('[aria-pressed=true]').textContent=e.target.value.trim()||active;model.repaint()};
  $('layerSize').oninput=e=>{selected().size=+e.target.value;model.repaint()};
  $('layerOpacity').oninput=e=>{selected().opacity=+e.target.value;model.repaint()};
  $('layerColor').onclick=()=>{document.querySelector('#pane2').hidden&&document.querySelector('[aria-controls=pane2]').click();$('idol').open=true;window.syncPalette?.(true);$('idol').scrollIntoView({block:'nearest'})};
  const fx=document.createElement('button');fx.textContent='Shadow & stroke';fx.id='editEffects';
  $('extraProps').before(fx);
  fx.onclick=()=>{
   document.querySelector('[aria-controls=pane2]').click();
   $('effects').open=true;$('effects').scrollIntoView({block:'nearest'})
  };
  const coords=(e,r)=>[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  c.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const [x,y]=coords(e,c.getBoundingClientRect()),pad=7/c.clientWidth;
   const hit=hits.slice().reverse().find(a=>x>=a.x-pad&&x<=a.r+pad&&y>=a.y-pad&&y<=a.b+pad);
   const l=model.blank?hit?.l:!pane.hidden?selected():hit?.l;
   if(!l||l.name==='Photos'){
    if(find('Photos')?.locked||find('Photos')?.hidden)e.stopImmediatePropagation();
    return
   }
   e.stopImmediatePropagation();if(l.locked||l.hidden)return;
   if(l.name!==active)choose(l.name);
   c.setPointerCapture(e.pointerId);
   drag={l,x:x-l.x,y:y-l.y,id:e.pointerId,snap:alignment.begin(hits,l),startX:e.clientX,startY:e.clientY}
  },true);
  c.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   e.stopImmediatePropagation();
   const {l,snap}=drag;
   if(l.locked||l.hidden||!list.includes(l)){finish();return}
   if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<2)return;
   drag.moved=true;
   const r=c.getBoundingClientRect(),[x,y]=coords(e,r),limit=l.custom?.49:.96;
   const clamp=n=>Math.min(limit,Math.max(-limit,n));
   const dx=clamp(x-drag.x),dy=clamp(y-drag.y);
   if(snap&&!e.altKey)[l.x,l.y]=snap(dx,dy,limit,r);
   else{alignment.reset();l.x=dx;l.y=dy}
   model.repaint()
  },true);
  function finish(e){
   if(!drag||(e&&e.pointerId!==drag.id))return;
   const moved=drag.moved;
   drag=null;alignment.reset();
   if(moved)edited()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,finish,true);
  window.addEventListener('blur',()=>finish());
  document.addEventListener('click',()=>{protect();window.syncPalette?.()});
  c.addEventListener('pointerdown',()=>protect());
  sync()
 }
 return {paintEffect,draw,init,selected,choose,effects,refresh,protect,locked:name=>!!find(name)?.locked,read:()=>list,restore:s=>{list=s;if(!selected())active=list.at(-1)?.name;sync();model.repaint()}}
})();

