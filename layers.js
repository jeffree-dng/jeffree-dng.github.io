window.Layers=(()=>{
 const $=id=>document.getElementById(id);
 let list=[],active='',hits=[],c,pane,drag,serial=0,model;
 const find=name=>list.find(l=>l.name===name);
 const selected=()=>find(active);
 const layer=name=>({name,x:0,y:0,locked:false,hidden:false});
 const defaults={shadow:false,shadowColor:'#172039',blur:8,x:4,y:5,strength:70,stroke:false,strokeColor:'#ff952c',width:3};
 function effects(l){return {...defaults,...l.fx}}
 function paintEffect(g,l,paint,outline){
  if(!l?.fx)return paint();
  const f=effects(l),unit=Math.min(g.canvas.width,g.canvas.height)/1000;
  g.save();
  if(f.shadow){
   g.shadowColor=f.shadowColor+Math.round(f.strength*2.55).toString(16).padStart(2,'0');
   g.shadowBlur=unit*f.blur;g.shadowOffsetX=unit*f.x;g.shadowOffsetY=unit*f.y
  }else if('shadow' in l.fx)g.shadowColor='transparent';
  if(f.stroke&&!l.lettering){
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
 const segments=(s,by)=>by?Array.from(by.segment(s),v=>v.segment):Array.from(s);
 function linesFor(text,width,measure){
  const lines=text.split('\n');
  if(!width)return lines;
  const out=[];
  const fits=s=>measure(s)<=width+.001;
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
 // Repeatedly scaling a camera original, especially with a blurred shadow,
 // can dominate a gesture. Only use these small copies on the live canvas.
 // Originals remain in the project and are always used by export.
 const previews=new Map();
 let previewPixels=0;
 function prunePhotos(){
  if(!previews.size)return;
  const keep=new Set(list.map(l=>l.photo));
  for(const [img,tile] of previews){
   if(keep.has(img))continue;
   previews.delete(img);previewPixels-=tile.width*tile.height;
   tile.width=tile.height=0
  }
 }
 function previewPhoto(img,a,b){
  const edge=Math.max(img.width,img.height);
  const limit=Math.min(1600,Math.max(c.width,c.height));
  if(edge<=limit*1.25||Math.max(a,b)>limit*1.2)return img;
  const old=previews.get(img);
  if(old&&Math.max(old.width,old.height)>=limit)return old;
  const w=Math.max(1,Math.round(img.width*limit/edge));
  const h=Math.max(1,Math.round(img.height*limit/edge));
  const pixels=previewPixels+w*h-(old?old.width*old.height:0);
  if(pixels>5000000)return img;
  const tile=old||document.createElement('canvas');
  tile.width=w;tile.height=h;
  const g=tile.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);
  previews.set(img,tile);previewPixels=pixels;
  return tile
 }
 // Blur the moving image's alpha once, including transparent cutouts.
 // Keep the shadow offset in screen axes when the image rotates. On release
 // use the exact blur again at the final dimensions, before dropping the cache.
 function drawPhoto(g,l,img,w,h){
  if(cache&&g.canvas===c&&!cache.final&&l.fx?.shadow&&(cache.shadows.size<4||cache.shadows.has(l))){
   let mask=cache.shadows.get(l);
   if(!mask){
    const k=Math.min(1,384/Math.max(w,h));
    const pad=Math.ceil(g.shadowBlur*k*2)+2;
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(w*k)+2*pad;tile.height=Math.ceil(h*k)+2*pad;
    const ctx=tile.getContext('2d');
    ctx.shadowColor=g.shadowColor;ctx.shadowBlur=g.shadowBlur*k;
    // Offset the source completely off the tile so only its shadow remains.
    ctx.shadowOffsetX=tile.width;
    ctx.drawImage(img,pad-tile.width,pad,w*k,h*k);
    mask={tile,pad,width:w*k,height:h*k};cache.shadows.set(l,mask)
   }
   const {tile,pad,width,height}=mask,x=w/width,y=h/height;
   const co=Math.cos(l.angle||0),si=Math.sin(l.angle||0);
   const dx=co*g.shadowOffsetX+si*g.shadowOffsetY,dy=co*g.shadowOffsetY-si*g.shadowOffsetX;
   g.shadowColor='transparent';
   g.drawImage(tile,dx-w/2-pad*x,dy-h/2-pad*y,tile.width*x,tile.height*y)
  }
  g.drawImage(img,-w/2,-h/2,w,h)
 }
 function freeLayer(g,l,w,h,include){
  const size=Math.min(w,h)*l.size/100;
  if(l.shape){
   const w=size*(l.stretch||1),h=size*Elements.ratio(l.shape);
   g.fillStyle=l.color;
   paintEffect(g,l,()=>Elements.draw(g,l.shape,w,h),()=>Elements.draw(g,l.shape,w,h,true));
   include(-w/2,-h/2,w/2,h/2);return
  }
  if(l.photo){
   const s=size/Math.max(l.photo.width,l.photo.height),a=l.photo.width*s*(l.stretchX||1),b=l.photo.height*s*(l.stretchY||1);
   const photo=g.canvas===c?previewPhoto(l.photo,a,b):l.photo;
   paintEffect(g,l,()=>drawPhoto(g,l,photo,a,b),()=>g.strokeRect(-a/2,-b/2,a,b));
   include(-a/2,-b/2,a/2,b/2);
   return
  }
  const k=size/em,wrap=(l.wrapEm||0)*em;
  g.scale(k,k);
  g.textBaseline='middle';g.textAlign='center';g.fillStyle=l.color;
  g.font='700 '+em+'px '+(l.fixedFont||$('font').value||'ThinJP,sans-serif');
  const place=(extent,actual)=>((l.justify??1)-1)*(extent-actual)/2;
  const paint=(str,x,y,index=0)=>{
   if(!str)return;
   paintEffect(g,l,()=>l.lettering?Lettering.draw(g,l,str,x,y,em,index):g.fillText(str,x,y),()=>g.strokeText(str,x,y))
  };
  // All three spacing offsets use hundredths of the current font size.
  const track=(l.tracking||0)*em/100,gap=(l.wordGap||0)*em/100,lead=(l.leading||0)*em/100;
  if(l.vertical){
   // Break only between grapheme clusters. The first column is on the right.
   const cell=em*(l.lettering?1.23:1.08),column=em*(l.lettering?1.5:1.25);
   const pitch=column+lead,columns=[];
   let height=Math.max(cell,wrap);
   for(const line of l.text.split('\n')){
    let col=[],y=0;
    columns.push(col);
    for(const ch of segments(line,chars)){
     if(col.length&&wrap&&y+cell>wrap+.001){col=[];columns.push(col);y=0}
     col.push({ch,y});height=Math.max(height,y+cell);
     y+=cell+track+(ch.trim()?0:gap)
    }
   }
   const width=column+(columns.length-1)*pitch;
   let index=0;
   columns.forEach((col,j)=>{
    const extent=(col.at(-1)?.y||0)+cell;
    const x=((columns.length-1)/2-j)*pitch,top=place(height,extent)-(extent-cell)/2;
    col.forEach(({ch,y})=>{
     g.save();g.translate(x,top+y);
     if('ー〜～…‥「」『』【】（）〔〕〈〉《》［］｛｝()[]{}—＝'.includes(ch))g.rotate(Math.PI/2);
     const m=g.measureText(ch);
     const dx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2;
     const dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
     if('、。，．'.includes(ch))g.translate(.28*em,-.31*em);
     else if('ゃゅょっぁぃぅぇぉャュョッァィゥェォ'.includes(ch))g.translate(.08*em,-.08*em);
     paint(ch,l.lettering?0:dx,l.lettering?0:dy,index++);g.restore()
    })
   });
   include(-width*k/2,-height*k/2,width*k/2,height*k/2);return
  }
  const advance=em*(l.lettering?1.55:1.2)+lead;
  // Keep the browser's shaping at default spacing. For explicit tracking,
  // use one grapheme plan for wrapping, hit testing, stroke, fill and export.
  const spaced=!l.lettering&&(track||gap),metrics=new Map();
  function layout(line){
   let x=0,left=0,right=0;
   const glyphs=[];
   for(const ch of segments(line,chars)){
    if(!metrics.has(ch))metrics.set(ch,g.measureText(ch));
    const m=metrics.get(ch),center=x+m.width/2;
    glyphs.push({ch,center});
    left=Math.min(left,center-m.actualBoundingBoxLeft);
    right=Math.max(right,center+m.actualBoundingBoxRight,x+m.width);
    x+=Math.max(.01,m.width+track+(ch.trim()?0:gap))
   }
   return {glyphs,width:right-left,mid:(left+right)/2}
  }
  const measure=line=>l.lettering?Lettering.span(line,g.font,l.lettering,l.tracking,l.wordGap)*em/160:
   spaced?layout(line).width:g.measureText(line).width;
  const lines=linesFor(l.text,wrap,measure);
  let half=wrap/2,top=Infinity,bottom=-Infinity;
  const plans=lines.map((line,i)=>{
   if(l.lettering){
    const width=measure(line)+em*.38;
    half=Math.max(half,width/2);
    top=-em*.775;bottom=advance*(lines.length-1)+em*.775;return {width}
   }
   const m=g.measureText(line||'M');
   const plan=spaced?layout(line):{width:Math.max(m.actualBoundingBoxLeft*2,m.actualBoundingBoxRight*2,m.width)};
   half=Math.max(half,plan.width/2);
   top=Math.min(top,i*advance-m.actualBoundingBoxAscent);
   bottom=Math.max(bottom,i*advance+m.actualBoundingBoxDescent);
   return plan
  });
  const mid=(top+bottom)/2;
  include(-half*k,(top-mid)*k,half*k,(bottom-mid)*k);
  lines.forEach((line,i)=>{
   const plan=plans[i],x=place(2*half,plan.width),y=i*advance-mid;
   if(!spaced)return paint(line,x,y);
   const run=method=>{for(const {ch,center} of plan.glyphs)g[method](ch,x+center-plan.mid,y)};
   paintEffect(g,l,()=>run('fillText'),()=>run('strokeText'))
  })
 }

 function paper(g,w,h,color){
  if($('transparent')?.checked)return;
  g.fillStyle=color||$('pageColor')?.value||'#ffffff';g.fillRect(0,0,w,h)
 }
 // Gesture state changes immediately, but paint only the latest pose per
 // display frame. A normal paint supersedes it. Release flushes the last pose.
 let pendingFrame=0,moving=false,cache=null;
 function discardMotion(){
  if(pendingFrame){cancelAnimationFrame(pendingFrame);pendingFrame=0}
  if(!cache)return;
  for(const {tile} of cache.shadows.values())tile.width=tile.height=0;
  for(const surface of [cache.under,cache.over]){
   if(surface)surface.width=surface.height=0
  }
  cache=null
 }
 function paintMotion(){
  pendingFrame=0;moving=true;
  try{model.repaint()}finally{moving=false}
 }
 function requestMotion(){
  if(!pendingFrame)pendingFrame=requestAnimationFrame(paintMotion)
 }
 function endMotion(){
  if(pendingFrame||cache?.shadows.size){
   cancelAnimationFrame(pendingFrame);
   if(cache){cache.final=true;paintMotion()}
   else model.repaint()
  }
  discardMotion()
 }
 // Snapshot only the stationary runs outside the selection. Layers between
 // non-adjacent group members stay in the live pass to preserve z-order.
 function buildCache(g,jobs){
  const first=list.findIndex(l=>marked.has(l.name));
  let end=list.length;
  while(end>first&&!marked.has(list[end-1].name))end--;
  function capture(){
   const surface=document.createElement('canvas');
   surface.width=c.width;surface.height=c.height;
   surface.getContext('2d').drawImage(c,0,0);
   return surface
  }
  let under=null,over=null,below=[],above=[];
  if(first>0||end<list.length){
   paintLayers(g,jobs,false,true,0,first);
   under=capture();below=hits;hits=[];
   if(end<list.length){
    g.save();g.resetTransform();g.clearRect(0,0,c.width,c.height);g.restore();
    paintLayers(g,jobs,false,true,end,list.length);
    over=capture();above=hits;hits=[]
   }
  }
  return {first,end,under,over,below,above,shadows:new Map()}
 }
 function composite(g,surface,replace){
  if(!surface)return;
  g.save();g.resetTransform();g.shadowColor='transparent';g.globalAlpha=1;
  g.globalCompositeOperation=replace?'copy':'source-over';
  g.drawImage(surface,0,0);g.restore()
 }
 function draw(g,jobs,only=false){
  if(!list.length)list=Object.keys(jobs).map(layer);
  if(g.canvas!==c||only)return paintLayers(g,jobs,only,false,0,list.length);
  if(!moving)discardMotion();
  hits=[];
  if(moving&&marked.size){
   if(!cache)cache=buildCache(g,jobs);
   composite(g,cache.under,true);
   paintLayers(g,jobs,false,true,cache.first,cache.end);
   composite(g,cache.over,false);
   hits=cache.below.concat(hits,cache.above)
  }else{
   boxes.clear();styles.clear();
   paintLayers(g,jobs,false,true,0,list.length)
  }
  c.classList.toggle('transparent',!!$('transparent')?.checked);
  window.syncPage?.();groupBox();controls?.render();window.refreshStack?.()
 }
 function paintLayers(g,jobs,only,preview,start,end){
  const w=g.canvas.width,h=g.canvas.height;
  for(let i=start;i<end;i++){
   const l=list[i];
   if(l.hidden||only&&(l.photo||l.name==='Photos'))continue;
   g.save();
   const fill=g.fillText;let glyphIndex=0;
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
      if(preview&&!styles.has(l))styles.set(l,g.fillStyle);
      const override=l.fixedFont||l.color;
      if(override){
       g.save();
       if(l.color)g.fillStyle=l.color;
       if(l.fixedFont)g.font=g.font.replace(/(px)\s+.+$/,'$1 '+l.fixedFont)
      }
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
      if(l.lettering&&String(text).trim()){
       const em=parseFloat(g.font.match(/[\d.]+px/)?.[0])||16;
       const cx=x+(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2;
       const cy=y+(m.actualBoundingBoxDescent-m.actualBoundingBoxAscent)/2;
       paintEffect(g,l,()=>Lettering.draw(g,l,String(text),cx,cy,em,glyphIndex),()=>g.strokeText(text,x,y));
       glyphIndex+=Array.from(String(text)).length
      }else paintEffect(g,l,()=>fill.call(g,text,x,y),()=>g.strokeText(text,x,y));
      if(fit<1)g.restore();if(override)g.restore()
     };
     const job=l.source||l.name;if(Object.hasOwn(jobs,job))jobs[job]()
    }
    if(preview&&left!==Infinity){
     const x=(left+right)/2,y=(top+bottom)/2,center=matrix.transformPoint({x,y});
     boxes.set(l,{cx:center.x/w,cy:center.y/h,width:(right-left)*scale/w,height:(bottom-top)*scale/h,
      px:x/w,py:y/h,angle})
    }
   }finally{g.fillText=fill;g.restore()}
  }
 }
 // Selection is transient. Only group membership and the transformed poses
 // belong to the document, so ungroup never has to rasterize an element.
 let multi=false,marked=new Set(),clipboard=null,angle=0;
 const batch={multi:true,x:0,y:0,size:100,begin:batchGesture};
 const styles=new Map();
 const members=()=>list.filter(l=>marked.has(l.name));
 const family=l=>l?.group?list.filter(s=>s.group===l.group):l?[l]:[];
 const target=()=>marked.size>1?batch:selected();
 const unique=prefix=>{let name;do{name=prefix+' '+(++serial)}while(find(name));return name};
 function focus(l){
  active=l?.name;marked=new Set(family(l).map(s=>s.name));angle=l?.groupAngle||0;multi=false
 }
 function toggle(l){
  if(!l||l.name==='Photos'||family(l).some(a=>a.locked||a.hidden))return;
  const remove=marked.has(l.name);
  if(remove&&marked.size===family(l).length)return;
  for(const member of family(l))remove?marked.delete(member.name):marked.add(member.name);
  active=remove?members().at(-1)?.name:l.name;
  angle=0;sync();controls.show()
 }
 function groupBox(){
  boxes.delete(batch);
  if(marked.size<2)return;
  const layers=members();
  batch.locked=layers.some(l=>l.locked||l.hidden||!boxes.has(l));
  if(batch.locked)return;
  const w=c.width,h=c.height,co=Math.cos(angle),si=Math.sin(angle);
  let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
  for(const l of layers){
   const b=boxes.get(l),x=b.cx*w*co+b.cy*h*si,y=b.cy*h*co-b.cx*w*si;
   const a=Math.abs(Math.cos(b.angle-angle)),d=Math.abs(Math.sin(b.angle-angle));
   const u=(a*b.width*w+d*b.height*h)/2,v=(a*b.height*h+d*b.width*w)/2;
   x1=Math.min(x1,x-u);x2=Math.max(x2,x+u);y1=Math.min(y1,y-v);y2=Math.max(y2,y+v)
  }
  const x=(x1+x2)/2,y=(y1+y2)/2;
  batch.angle=angle;batch.size=100;
  boxes.set(batch,{cx:(x*co-y*si)/w,cy:(x*si+y*co)/h,width:(x2-x1)/w,height:(y2-y1)/h,angle})
 }
 function batchGesture(){
  const b=boxes.get(batch),w=c.width,h=c.height;
  const poses=members().map(l=>({l,box:boxes.get(l),size:l.size??100,ga:l.groupAngle||0}));
  const min=Math.max(...poses.map(p=>1/p.size)),max=Math.min(...poses.map(p=>500/p.size));
  return (ratio,rotation)=>{
   const k=Math.min(max,Math.max(min,ratio)),delta=rotation-b.angle,co=Math.cos(delta),si=Math.sin(delta);
   angle=rotation;
   for(const {l,box,size,ga} of poses){
    const x=(box.cx-b.cx)*w,y=(box.cy-b.cy)*h;
    if(!l.custom){l.px=box.px;l.py=box.py}
    l.x=b.cx+(x*co-y*si)*k/w-(l.custom?.5:box.px);
    l.y=b.cy+(x*si+y*co)*k/h-(l.custom?.5:box.py);
    l.size=size*k;l.angle=box.angle+delta;
    if(l.group)l.groupAngle=ga+delta
   }
  }
 }
 function selectionUI(){
  groupBox();
  const l=selected(),chosen=members(),many=chosen.length>1;
  const grouped=!!l?.group&&chosen.every(m=>m.group===l.group);
  const invalid=!l||l.name==='Photos'||chosen.some(m=>m.hidden||m.locked);
  $('layerActions').hidden=!l;
  $('multiSelect').setAttribute('aria-pressed',multi);
  $('multiSelect').textContent=multi?'Done ('+chosen.length+')':'Select multiple';
  $('multiSelect').disabled=!multi&&list.filter(m=>m.name!=='Photos'&&!m.hidden&&!m.locked).length<2;
  $('joinLayers').hidden=!many;$('joinLayers').textContent=grouped?'Ungroup':'Group';
  $('joinLayers').disabled=!grouped&&invalid;
  $('duplicate').disabled=invalid;
  $('copyStyle').disabled=!l||many||l.name==='Photos';
  $('pasteStyle').disabled=!clipboard||invalid||!chosen.some(m=>!!m.photo===clipboard.photo&&!!m.shape===clipboard.shape);
  $('replaceLayer').hidden=!l?.photo||many;
  $('replaceLayer').disabled=invalid;
  $('stack').classList.toggle('picking',multi)
 }
 function layerActions(){
  $('multiSelect').onclick=()=>{
   if(multi){focus(selected())}
   else{
    if(selected()?.name==='Photos'||selected()?.hidden||selected()?.locked)focus(list.find(l=>l.name!=='Photos'&&!l.hidden&&!l.locked));
    multi=true
   }
   sync();controls.show()
  };
  $('joinLayers').onclick=()=>{
   const chosen=members(),g=selected().group;
   if(g&&chosen.every(l=>l.group===g)){
    for(const l of chosen){delete l.group;delete l.groupAngle}
   }else{
    const id=crypto.randomUUID();
    for(const l of chosen){l.group=id;l.groupAngle=angle}
   }
   focus(selected());update();controls.show()
  };
  $('duplicate').onclick=()=>{
   const chosen=members(),newGroup=chosen.length>1?crypto.randomUUID():null;
   const copies=chosen.map(l=>{
    const copy={...l,name:unique(l.photo?'Image':l.shape?'Shape':l.custom?'Text':(l.source||l.name)+' copy')};
    if(l.fx)copy.fx={...l.fx};
    if(l.lettering)copy.lettering=Lettering.copy(l.lettering);
    if(!l.custom)copy.source=l.source||l.name;
    if(newGroup){copy.group=newGroup;copy.groupAngle=angle}
    copy.x+=.035;copy.y+=.035;
    return copy
   });
   list.splice(list.indexOf(chosen.at(-1))+1,0,...copies);
   focus(copies.at(-1));update();controls.show()
  };
  $('copyStyle').onclick=()=>{
   const l=selected();
   clipboard={shape:!!l.shape,vertical:l.vertical,justify:l.justify,tracking:l.tracking,wordGap:l.wordGap,leading:l.leading,photo:!!l.photo,custom:!!l.custom,size:l.size??100,opacity:l.opacity??100,
    lettering:Lettering.copy(l.lettering),color:l.color||styles.get(l),font:l.fixedFont||$('font').value,fx:l.fx&&{...l.fx}};
   selectionUI();$('layerTip').textContent='Style copied. Select a matching layer and tap Paste style.'
  };
  $('pasteStyle').onclick=()=>{
   const s=clipboard;
   for(const l of members()){
    if(l.locked||l.hidden||l.name==='Photos'||!!l.photo!==s.photo||!!l.shape!==s.shape)continue;
    if(s.fx)l.fx={...s.fx};else delete l.fx;
    if(l.custom)l.opacity=s.opacity;
    if(!!l.custom===s.custom&&marked.size===1)controls.resize(l,s.size);
    if(l.shape)l.color=s.color;
    else if(!l.photo){
     if(l.custom&&s.custom){l.vertical=s.vertical;l.justify=s.justify;l.tracking=s.tracking;l.wordGap=s.wordGap;l.leading=s.leading}
     if(s.color)l.color=s.color;
     l.fixedFont=s.font;
     if(s.lettering)l.lettering=Lettering.copy(s.lettering);else delete l.lettering
    }
   }
   update();controls.show();$('layerTip').textContent='Style applied.'
  };
  $('font').addEventListener('change',e=>{
   const l=selected();
   if(!model.blank&&e.bubbles&&l&&!l.locked&&l.fixedFont&&!l.photo&&!l.shape){delete l.fixedFont;model.repaint()}
  })
 }
 function refresh(){model.repaint();window.recordEdit?.()}
 function syncSize(typing=false){
  const l=selected(),input=$('layerSize');
  const value=String(l?.size??100);
  if(input.value!==value)input.value=value;
  if(input.getAttribute('aria-valuetext')!==input.value+'%')input.setAttribute('aria-valuetext',input.value+'%');
  if(!typing&&$('layerPercent').value!==input.value)$('layerPercent').value=input.value;
  const label=l?.photo?'Restore ratio':l?.vertical?'Auto height':'Auto width';
  if($('unwrapLayer').textContent!==label)$('unwrapLayer').textContent=label;
  $('unwrapLayer').hidden=l?.photo?!(l.stretchX||l.stretchY):!l?.wrapEm
 }
 function sync(){
  prunePhotos();
  window.syncLettering?.(marked.size>1);window.syncTools?.(marked.size>1);
  selectionUI();controls?.render();
  const l=selected();
  $('stack').replaceChildren();
  if(model.blank){
   $('raise').parentElement.hidden=!l;
   model.selection(l);
   if(!l){
    $('editEffects').hidden=$('extraProps').hidden=$('delLayer').hidden=true;
    $('layerTip').textContent='Add text, a photo or an element to start your layer stack.';
    window.syncEffects?.();window.syncPalette?.();return
   }
  }
  if(!l)return;
  for(const s of [...list].reverse()){
   let row=document.createElement('div');row.className='layerRow';row.dataset.layer=s.name;
   for(let [label,action,tip] of [
    [s.shape?Elements.name(s.shape):s.text?.trim()||s.name,()=>multi?toggle(s):choose(s.name),'Select '+s.name],
    [s.hidden?'Show':'Hide',()=>{s.hidden=!s.hidden;update()},'Toggle visibility'],
    [s.locked?'Unlock':'Lock',()=>{s.locked=!s.locked;
      if(!model.blank&&s.custom&&!s.photo&&!s.shape){
       if(s.locked&&!s.fixedFont){s.fixedFont=$('font').value||'ThinJP,sans-serif';s.lockFont=true}
       else if(!s.locked&&s.lockFont){delete s.fixedFont;delete s.lockFont}
      }
      update()},'Toggle lock']
   ]){
    const b=document.createElement('button');b.textContent=label;b.title=tip;
    if(!row.children.length){
     b.setAttribute('aria-pressed',marked.has(s.name));
     row.classList.toggle('is-active',marked.has(s.name));
     if(s.group)row.dataset.grouped='yes';
     if(multi&&(s.locked||s.hidden||s.name==='Photos'))b.disabled=true
    }else{
     const visibility=row.children.length===1;
     b.title=label+' '+s.name;b.setAttribute('aria-label',b.title);
     b.replaceChildren(KomaIcon(visibility?(s.hidden?'off':'eye'):(s.locked?'lock':'unlock')));
     b.classList.toggle('marked',visibility?s.hidden:s.locked)
    }
    if(row.children.length===1)b.disabled=s.locked;
    b.onclick=action;row.append(b)
   }
   $('stack').append(row);window.decorateRow?.(row,s)
  }
  window.refreshStack?.();
  const i=list.indexOf(l);
  $('raise').disabled=l.locked||i===list.length-1||list[i+1]?.locked;
  $('lower').disabled=l.locked||!i||list[i-1]?.locked;
  $('editEffects').hidden=l.name==='Photos'||!!l.photo;
  $('origin').disabled=l.locked||l.name==='Photos';
  $('delLayer').hidden=!l.custom&&!l.source;
  $('extraProps').hidden=l.name==='Photos';
  $('delLayer').disabled=$('extraProps').disabled=l.locked;
  $('layerColor').hidden=!l.custom||!!l.photo;
  $('layerColor').textContent=l.shape?'Choose element color':'Choose text color';
  $('layerWords').parentElement.hidden=!l.custom||!!l.photo||!!l.shape;
  $('layerWords').disabled=l.locked||l.hidden;
  $('layerOpacity').parentElement.hidden=!l.custom;
  $('layerWords').value=l.text||'';syncSize();
  $('layerOpacity').value=l.opacity??100;
  $('layerTip').textContent=l.locked?'Unlock this layer to edit it.':l.name==='Photos'?'Use Photos to reframe your images.':
    l.photo?'Drag the right or bottom dot to stretch. Drag the corner to resize proportionally.':
    l.shape?'Drag to move. Use the side handle to adjust width.':l.custom&&!l.photo?'Drag to move. Use the corner to resize, the side to wrap text and the curve to rotate.':
    'Drag to move. Use a dot to resize and the curve to rotate.';
  if(l.source)$('layerTip').textContent='Template copy · Shared text, independent position and style.';
  if(marked.size>1){
   $('extraProps').hidden=$('delLayer').hidden=$('editEffects').hidden=true;
   $('raise').disabled=$('lower').disabled=$('origin').disabled=true;
   $('layerTip').textContent=batch.locked?'Show and unlock all members to transform the group.':marked.size+' layers · Drag, resize or rotate together.'
  }
  if(multi)$('layerTip').textContent='Tap layer names to select them, then group or transform them together.';
  protect();window.syncEffects?.();window.syncPalette?.()
 }
 function choose(name){focus(find(name));sync();controls.show()}
 function update(){sync();refresh()}
 // Keep color sampling off the large, frequently animated canvas.
 const probe=document.createElement('canvas');
 probe.width=probe.height=1;
 const pixel=probe.getContext('2d',{willReadFrequently:true});
 function add(props){
  const name=unique(props.photo?'Image':props.shape?'Shape':'Text');
  let color='#ffffff';
  if(!props.photo){
   pixel.clearRect(0,0,1,1);
   pixel.drawImage(c,Math.floor(c.width/2),Math.floor(c.height/2),1,1,0,0,1,1);
   const [r,g,b,a]=pixel.getImageData(0,0,1,1).data;
   if(a<100||.299*r+.587*g+.114*b>150)color='#1d1d22'
  }
  if(model.blank&&!props.photo&&!props.shape&&!props.fixedFont)props.fixedFont=$('font').value;
  list.push({...layer(name),custom:true,color,size:8,opacity:100,...props});
  focus(find(name));update();controls.show()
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
  document.querySelectorAll('#pane0 input:not(#layerFile),#pane0 button:not(#addImage),#pane0 select').forEach(e=>{
   if(e.closest('.imageOptions'))return;
   if(photo&&!e.disabled){e.disabled=true;e.dataset.photoLock='yes'}
   else if(!photo&&e.dataset.photoLock){e.disabled=false;delete e.dataset.photoLock}
  });
 }
 // A rotated rectangle can clear a corner before its axis-aligned bounds do.
 function outside(b){
  if(!b)return false;
  const w=c.width/2,h=c.height/2,a=b.width*w,d=b.height*h;
  const x=(2*b.cx-1)*w,y=(2*b.cy-1)*h;
  const co=Math.cos(b.angle),si=Math.sin(b.angle),u=Math.abs(co),v=Math.abs(si);
  return Math.abs(x)>=w+a*u+d*v||Math.abs(y)>=h+a*v+d*u||
   Math.abs(x*co+y*si)>=a+w*u+h*v||Math.abs(y*co-x*si)>=d+w*v+h*u
 }
 function init(canvas,container,api,alignment,edited,toast){
  c=canvas;pane=container;model=api;model.repaint();
  focus(list.find(l=>l.name!=='Photos')||list[0]);
  pane.innerHTML=`
   <div class="line"><button id="addText">Add text</button><button id="addImage">Add image</button></div>
   <input hidden id="layerFile" type="file" accept="image/*"><small id="layerTip" role="status"></small><div id="layerActions">
    <button id="multiSelect">Select multiple</button><button id="duplicate">Duplicate</button>
    <button id="copyStyle">Copy style</button><button id="pasteStyle">Paste style</button>
    <button id="joinLayers">Group</button><button id="replaceLayer">Replace image</button>
   </div><div id="stack"></div>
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
  layerActions();
  function removeSelection(notify=true){
   const removed=new Set(members());
   if(!removed.size||[...removed].some(l=>l.locked||l.name==='Photos'))return;
   drag=null;alignment.reset();controls.show(false);
   list=list.filter(l=>!removed.has(l));
   focus(list.at(-1));update();
   if(notify)toast?.((removed.size===1?'Layer':removed.size+' layers')+' removed. Tap Undo to restore.',true)
  }
  controls=KomaTransform(c,target,boxes,()=>{
   syncSize();requestMotion()
  },()=>{endMotion();edited()},removeSelection);
  $('addText').onclick=()=>{add({text:'new text'});$('layerWords').select()};
  let replace;
  $('replaceLayer').onclick=()=>{replace=selected();$('layerFile').click()};
  $('addImage').onclick=()=>{replace=null;$('layerFile').click()};
  $('layerFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return;e.target.value='';
   let url=URL.createObjectURL(file),img=new Image();img.src=url;
   try{await img.decode();KomaFiles.track(img,file);
    if(replace&&list.includes(replace)&&!replace.locked){replace.photo=img;update()}
    else add({photo:img,size:50})}catch{toast?.('Try a JPG or PNG.',true)}finally{URL.revokeObjectURL(url)}
  };
  $('delLayer').onclick=()=>removeSelection(false);
  for(const [id,d] of [['raise',1],['lower',-1]])$(id).onclick=()=>{
   let i=list.indexOf(selected());[list[i],list[i+d]]=[list[i+d],list[i]];update()
  };
  $('origin').onclick=()=>{selected().x=selected().y=0;update();controls.show()};
  $('resetLayer').onclick=()=>{
   const l=selected();
   for(const key of ['angle','wrapEm','stretch','stretchX','stretchY','px','py','size'])delete l[key];
   if(l.custom)l.size=l.photo?50:l.shape?27:8;
   update();controls.show();edited()
  };
  $('unwrapLayer').onclick=()=>{
   const l=selected();
   if(l.photo){delete l.stretchX;delete l.stretchY}
   else delete l.wrapEm;
   update();controls.show()
  };
  $('layerWords').oninput=e=>{controls.show();selected().text=e.target.value;window.syncLettering?.();$('stack').querySelector('[aria-pressed=true]').textContent=e.target.value.trim()||active;model.repaint()};
  // Side-panel scrubbing follows the same cadence as the on-canvas grips.
  let scrub;
  for(const field of [$('layerSize'),$('layerOpacity')]){
   field.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0)scrub={field,id:e.pointerId,layer:selected()}
   });
  }
  function finishScrub(e){
   if(!scrub||e.pointerId!=null&&scrub.id!==e.pointerId)return;
   scrub=null;endMotion()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
   window.addEventListener(event,finishScrub,true);
  window.addEventListener('blur',finishScrub);
  function paintField(field){
   if(scrub?.field===field&&scrub.layer===selected())requestMotion();
   else model.repaint()
  }
  function setSize(e){
   const n=e.target.valueAsNumber;
   if(!Number.isFinite(n))return;
   controls.resize(selected(),n);syncSize(e.target===$('layerPercent')&&document.activeElement===e.target);paintField(e.target);controls.show()
  }
  $('layerSize').oninput=$('layerPercent').oninput=setSize;
  $('layerPercent').onchange=$('layerPercent').onblur=e=>{e.target.value=$('layerSize').value};
  $('layerPercent').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  $('layerOpacity').oninput=e=>{selected().opacity=+e.target.value;paintField(e.target)};
  $('layerColor').onclick=()=>{window.syncPalette?.(true);window.openPaint?.()};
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
   const l=hit?.l||(controls.contains(x,y,px*c.width)&&(!pane.hidden||target().custom||target().multi)?selected():null);
   if(!l||l.name==='Photos'){
    controls.show(false);
    if(find('Photos')?.locked||find('Photos')?.hidden)e.stopImmediatePropagation();
    return
   }
   e.stopImmediatePropagation();
   if(e.shiftKey||multi&&!marked.has(l.name)){multi=true;toggle(l);return}
   if(!marked.has(l.name))choose(l.name);else controls.show();
   const subject=target();
   if(subject.locked||subject.hidden)return;
   c.setPointerCapture(e.pointerId);
   const poses=members().map(layer=>({layer,x:layer.x,y:layer.y}));
   const guides=subject.multi?hits.map(h=>marked.has(h.l.name)?{...h,l:subject}:h):hits;
   drag={l:subject,poses,box:boxes.get(subject),ox:subject.x,oy:subject.y,x:x-subject.x,y:y-subject.y,id:e.pointerId,snap:alignment.begin(guides,subject),startX:e.clientX,startY:e.clientY}
  },true);
  c.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   e.stopImmediatePropagation();
   const {l,snap}=drag;
   if(l.locked||l.hidden||l!==target()){finish();return}
   if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<2)return;
   drag.moved=true;
   const r=c.getBoundingClientRect(),[x,y]=coords(e,r);
   let dx=x-drag.x,dy=y-drag.y;
   if(snap&&!e.altKey)[dx,dy]=snap(dx,dy,Infinity,r);
   else alignment.reset();
   if(l.multi){
    for(const p of drag.poses){p.layer.x=p.x+dx;p.layer.y=p.y+dy}
   }else{l.x=dx;l.y=dy}
   // Test immediately even if the next animation frame hasn't run yet.
   const b=drag.box;
   if(b&&outside({...b,cx:b.cx+dx-drag.ox,cy:b.cy+dy-drag.oy}))removeSelection();
   else requestMotion()
  },true);
  function finish(e){
   if(!drag||(e&&e.pointerId!==drag.id))return;
   const moved=drag.moved;
   drag=null;alignment.reset();
   if(moved){endMotion();edited()}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,finish,true);
  window.addEventListener('blur',()=>finish());
  document.addEventListener('click',()=>{protect();window.syncPalette?.()});
  c.addEventListener('pointerdown',()=>protect());
  sync()
 }
 function bounds(l){
  if(l?.name==='Photos'&&!l.hidden)return {x:0,y:0,r:1,b:1};
  if(!l||l.hidden)return;
  const b=boxes.get(l);
  if(!b)return;
  const cs=Math.abs(Math.cos(b.angle)),sn=Math.abs(Math.sin(b.angle));
  const dx=(b.width*cs+b.height*sn*c.height/c.width)/2;
  const dy=(b.height*cs+b.width*sn*c.width/c.height)/2;
  return {x:b.cx-dx,y:b.cy-dy,r:b.cx+dx,b:b.cy+dy}
 }
 function align(axis,edge){
  const box=bounds(target());
  if(!box||members().some(l=>l.locked||l.hidden||l.name==='Photos'))return;
  const end=axis==='x'?'r':'b';
  const delta=edge-box[axis]*(1-edge)-box[end]*edge;
  for(const l of members())l[axis]+=delta;
  refresh();controls.show()
 }
 function reorder(l,to){
  const from=list.indexOf(l);
  if(from<0||from===to||to<0||to>=list.length)return;
  if(list.slice(Math.min(from,to),Math.max(from,to)+1).some(m=>m.locked))return false;
  list.splice(from,1);list.splice(to,0,l);focus(l);update();controls.show();return true
 }
 return {get moving(){return moving},sync,paper,bounds,align,reorder,update,paintEffect,draw,init,selected,choose,add,effects,refresh,protect,locked:name=>!!find(name)?.locked,read:()=>list,viewChanged:()=>controls?.render(),
 restore:(s,name)=>{list=s;focus(find(name)||selected()||list.at(-1));sync();model.repaint()}}
})();

