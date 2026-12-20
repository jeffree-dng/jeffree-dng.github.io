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
 // Layout at a constant em so a scale change never changes line breaks.
 const em=256,boxes=new Map();
 const segment=type=>typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:type}):null;
 const words=segment('word'),chars=segment('grapheme');
 let controls;
 function linesFor(g,text,width){
  const lines=text.split('\n');
  if(!width)return lines;
  const out=[];
  const segments=(s,by)=>by?Array.from(by.segment(s),v=>v.segment):Array.from(s);
  const fits=s=>g.measureText(s).width<=width+.001;
  for(const paragraph of lines){
   let line='';
   for(const word of segments(paragraph,words)){
    if(fits(line+word)){line+=word;continue}
    if(line.trim())out.push(line.trimEnd());
    line='';
    if(!word.trim())continue;
    if(fits(word)){line=word;continue}
    for(const ch of segments(word,chars)){
     if(line&&!fits(line+ch)){out.push(line);line=''}
     line+=ch
    }
   }
   out.push(line.trimEnd())
  }
  return out
 }
 function freeLayer(g,l,w,h,include){
  const size=Math.min(w,h)*l.size/100;
  if(l.photo){
   const s=size/Math.max(l.photo.width,l.photo.height),a=l.photo.width*s,b=l.photo.height*s;
   paintEffect(g,l,()=>g.drawImage(l.photo,-a/2,-b/2,a,b),()=>g.strokeRect(-a/2,-b/2,a,b));
   include(-a/2,-b/2,a/2,b/2);
   return
  }
  const k=size/em,wrap=(l.wrapEm||0)*em;
  g.scale(k,k);
  g.textBaseline='middle';g.textAlign='center';g.fillStyle=l.color;
  g.font='700 '+em+'px '+(l.fixedFont||$('font').value||'ThinJP,sans-serif');
  const lines=linesFor(g,l.text,wrap),advance=em*1.2;
  let half=wrap/2,top=Infinity,bottom=-Infinity;
  lines.forEach((line,i)=>{
   const m=g.measureText(line||'M');
   half=Math.max(half,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.width/2);
   top=Math.min(top,i*advance-m.actualBoundingBoxAscent);
   bottom=Math.max(bottom,i*advance+m.actualBoundingBoxDescent)
  });
  const mid=(top+bottom)/2;
  include(-half*k,(top-mid)*k,half*k,(bottom-mid)*k);
  lines.forEach((line,i)=>{
   const y=i*advance-mid;
   if(line)paintEffect(g,l,()=>g.fillText(line,0,y),()=>g.strokeText(line,0,y))
  })
 }
 function draw(g,jobs,only=false){
  if(!list.length)list=Object.keys(jobs).map(layer);
  const w=g.canvas.width,h=g.canvas.height,preview=g.canvas===c&&!only;
  if(preview){hits=[];boxes.clear()}
  for(const l of list){
   if(l.hidden||only&&(l.photo||l.name==='Photos'))continue;
   g.save();
   const fill=g.fillText;
   try{
    if(l.name==='Photos'){jobs.Photos?.();continue}
    const angle=l.angle||0,scale=l.custom?1:(l.size??100)/100;
    // Keep template pivots in canvas fractions for different export resolutions.
    const px=(l.px||0)*w,py=(l.py||0)*h;
    const matrix=new DOMMatrix().translate(w*l.x+(l.custom?w/2:px),h*l.y+(l.custom?h/2:py))
      .rotate(angle*180/Math.PI).scale(scale).translate(-px,-py);
    const inv=preview?matrix.inverse():null;
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    function include(x,y,r,b){
     if(!preview)return;
     left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,r);bottom=Math.max(bottom,b);
     const a=matrix.transformPoint({x,y}),u=matrix.a*(r-x),v=matrix.b*(r-x),s=matrix.c*(b-y),t=matrix.d*(b-y);
     hits.push({l,x:(a.x+Math.min(0,u)+Math.min(0,s))/w,r:(a.x+Math.max(0,u)+Math.max(0,s))/w,
      y:(a.y+Math.min(0,v)+Math.min(0,t))/h,b:(a.y+Math.max(0,v)+Math.max(0,t))/h})
    }
    g.globalAlpha=(l.opacity??100)/100;
    if(l.custom){
     g.setTransform(matrix);freeLayer(g,l,w,h,include)
    }else{
     g.setTransform(matrix.multiply(g.getTransform()));
     g.fillText=function(text,x,y,max){
      const m=g.measureText(text);
      // A template can fit a line to its designed slot, always on both axes.
      // Free layers never get a maxWidth, even when wider than the artboard.
      const fit=max>0&&m.width>max?max/m.width:1;
      if(fit<1){g.save();g.translate(x,y);g.scale(fit,fit);x=y=0}
      if(preview&&String(text).trim()){
       const a=inv.multiply(g.getTransform());
       const points=[];
       for(const u of [x-m.actualBoundingBoxLeft,x+m.actualBoundingBoxRight])
        for(const v of [y-m.actualBoundingBoxAscent,y+m.actualBoundingBoxDescent])
         points.push(a.transformPoint({x:u,y:v}));
       const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
       include(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys))
      }
      paintEffect(g,l,()=>fill.call(g,text,x,y),()=>g.strokeText(text,x,y));
      if(fit<1)g.restore()
     };
     jobs[l.name]?.()
    }
    if(preview&&left!==Infinity){
     const x=(left+right)/2,y=(top+bottom)/2,center=matrix.transformPoint({x,y});
     boxes.set(l,{cx:center.x/w,cy:center.y/h,width:(right-left)*scale/w,height:(bottom-top)*scale/h,
      px:x/w,py:y/h,angle})
    }
   }finally{g.fillText=fill;g.restore()}
  }
  if(preview)controls?.render()
 }
 function refresh(){model.repaint();window.recordEdit?.()}
 function syncSize(typing=false){
  const l=selected(),input=$('layerSize');
  input.value=l?.size??100;
  input.setAttribute('aria-valuetext',input.value+'%');
  if(!typing)$('layerPercent').value=input.value;
  $('unwrapLayer').hidden=!l?.wrapEm
 }
 function sync(){
  controls?.render();
  const l=selected();
  $('stack').replaceChildren();
  if(model.blank){
   $('raise').parentElement.hidden=!l;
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
  $('delLayer').hidden=!l.custom;
  $('extraProps').hidden=l.name==='Photos';
  $('delLayer').disabled=$('extraProps').disabled=l.locked;
  $('layerWords').parentElement.hidden=$('layerColor').hidden=!l.custom||!!l.photo;
  $('layerOpacity').parentElement.hidden=!l.custom;
  $('layerWords').value=l.text||'';syncSize();
  $('layerOpacity').value=l.opacity??100;
  $('layerTip').textContent=l.locked?'Unlock this layer to edit it.':l.name==='Photos'?'Use Photos to reframe your images.':
    l.custom&&!l.photo?'Drag to move. Use the corner to resize, the side to wrap text and the curve to rotate.':
    'Drag to move. Use a dot to resize and the curve to rotate.';
  protect();window.syncEffects?.();window.syncPalette?.()
 }
 function choose(name){active=name;sync();controls.show()}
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
  active=name;update();controls.show()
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
  pane.innerHTML=`
   <div class="line"><button id="addText">Add text</button><button id="addImage">Add image</button></div>
   <input hidden id="layerFile" type="file" accept="image/*"><small id="layerTip" role="status"></small><div id="stack"></div>
   <div class="line"><button id="raise">Move up</button><button id="lower">Move down</button><button id="origin">Reset position</button></div>

   <fieldset id="extraProps">
    <label>Text<textarea id="layerWords" rows="2"></textarea></label>
    <div class="sizeLine">
     <label>Size (%)<input id="layerSize" type="range" min="1" max="500" step="0.1"></label>
     <input id="layerPercent" type="number" min="1" max="500" step="0.1" inputmode="decimal" aria-label="Size in percent">
    </div>
    <div class="line layerReset">
     <button id="resetLayer">Reset transform</button><button id="unwrapLayer">Auto width</button>
    </div>
    <label>Opacity<input type="range" id="layerOpacity" min="5" max="100"></label><button id="layerColor">Choose text color</button>
   </fieldset>
   <button id="delLayer">Delete layer</button>`;
  controls=KomaTransform(c,selected,boxes,()=>{syncSize();model.repaint()},()=>{edited();window.recordEdit?.()});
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
  $('origin').onclick=()=>{selected().x=selected().y=0;update();controls.show()};
  $('resetLayer').onclick=()=>{
   const l=selected();
   for(const key of ['angle','wrapEm','px','py','size'])delete l[key];
   if(l.custom)l.size=l.photo?50:8;
   update();controls.show();edited()
  };
  $('unwrapLayer').onclick=()=>{delete selected().wrapEm;update();controls.show();edited()};
  $('layerWords').oninput=e=>{controls.show();selected().text=e.target.value;$('stack').querySelector('[aria-pressed=true]').textContent=e.target.value.trim()||active;model.repaint()};
  function setSize(e){
   const n=e.target.valueAsNumber;
   if(!Number.isFinite(n))return;
   controls.resize(selected(),n);syncSize(e.target===$('layerPercent')&&document.activeElement===e.target);model.repaint();controls.show()
  }
  $('layerSize').oninput=$('layerPercent').oninput=setSize;
  $('layerPercent').onchange=$('layerPercent').onblur=e=>{e.target.value=$('layerSize').value};
  $('layerPercent').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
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
   const r=c.getBoundingClientRect(),[x,y]=coords(e,r),px=7/r.width,py=7/r.height;
   const hit=hits.slice().reverse().find(a=>x>=a.x-px&&x<=a.r+px&&y>=a.y-py&&y<=a.b+py&&
    (!a.l.custom||controls.contains(x,y,px*c.width,a.l)));
   // Leave the open areas of multi-part layouts available for photo panning.
   const l=hit?.l||(controls.contains(x,y,px*c.width)&&(!pane.hidden||selected().custom)?selected():null);
   if(!l||l.name==='Photos'){
    controls.show(false);
    if(find('Photos')?.locked||find('Photos')?.hidden)e.stopImmediatePropagation();
    return
   }
   e.stopImmediatePropagation();
   if(active!==l.name)choose(l.name);else controls.show();
   if(l.locked||l.hidden)return;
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
   const r=c.getBoundingClientRect(),[x,y]=coords(e,r);
   let maxX=.96,maxY=.96;
   if(l.custom){
    // Pan a large layer across its full extent without losing it on the short axis.
    const b=boxes.get(l),co=Math.abs(Math.cos(b.angle)),si=Math.abs(Math.sin(b.angle));
    maxX=Math.max(.49,(b.width*co+b.height*si*c.height/c.width)/2);
    maxY=Math.max(.49,(b.height*co+b.width*si*c.width/c.height)/2)
   }
   const clamp=(n,limit)=>Math.min(limit,Math.max(-limit,n));
   let dx=clamp(x-drag.x,maxX),dy=clamp(y-drag.y,maxY);
   if(snap&&!e.altKey)[dx,dy]=snap(dx,dy,Math.max(maxX,maxY),r);
   else alignment.reset();
   l.x=clamp(dx,maxX);l.y=clamp(dy,maxY);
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

