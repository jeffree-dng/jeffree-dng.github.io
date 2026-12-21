(()=>{
const $=s=>document.getElementById(s),page=$('preview'),v=id=>$(id).value,fmt=i=>String(i).padStart(2,'0');
const preview=KomaPreview(page,2160,3056);
let W=270,H=382;let id=1,set=0,photo=null,offset=[.5,.5],drag;
let edits={};
const lines=i=>cards[i-1].slice(1).map((sample,j)=>edits[j]??sample);
const tabs=[...document.querySelectorAll('nav button')];
const fontsReady=Promise.all(['ThinJP','BookJP'].map(n=>document.fonts.load('24px '+n,'冬の光'))).catch(()=>{$('notice').textContent='Using device fonts.'});
function gallery(n){
 set=n;tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(i===n)));
 $('tiles').replaceChildren();
 for(let i=n*9+1;i<=n*9+9;i++){
 let b=document.createElement('button'),c=document.createElement('canvas');c.width=540;c.height=764;c.lang='ja';let g=c.getContext('2d');g.scale(2,2);render(g,i,lines(i));
 b.append(c);let num=document.createElement('span');num.textContent=fmt(i);b.append(num,cards[i-1][0]);b.onclick=()=>open(i);$('tiles').append(b)
 }
}
tabs.forEach((b,i)=>b.onclick=()=>gallery(i));
const collage=$('collage'),items=[];
let selected=0,seed=721,tiles=[],pan=null;
function layout(n){
 let state=seed;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 let mode=v('arrange'),boxes=[];
 if(mode==='mosaic'){
  boxes=[[0,0,W,H]];
  while(boxes.length<n){
   let index=0,score=0;
   boxes.forEach(([, ,w,h],i)=>{let s=w*h*(.7+random()*.6);if(s>score){score=s;index=i}});
   let [x,y,w,h]=boxes[index],f=.36+random()*.28;
   if(w/h>.68+random()*.64)boxes.splice(index,1,[x,y,w*f,h],[x+w*f,y,w*(1-f),h]);
   else boxes.splice(index,1,[x,y,w,h*f],[x,y+h*f,w,h*(1-f)])
  }
 }else{
  const wide=W>H,across=wide?H:W,down=wide?W:H;
  const rows=mode==='strip'?n:Math.min(n,Math.round(Math.sqrt(n*down/across)));
  for(let j=0;j<rows;j++){
   let count=Math.floor(n/rows)+(j<n%rows?1:0);
   for(let i=0;i<count;i++){
    let w=across/count,h=down/rows;
    boxes.push(wide?[j*h,i*w,h,w]:[i*w,j*h,w,h])
   }
  }
 }
 let gap=+v('space');
 return boxes.map(([x,y,w,h])=>[x+gap/2,y+gap/2,w-gap,h-gap])
}
function tileRect(p,[x,y,w,h]){
 const k=Math.max(w/p.img.width,h/p.img.height)*p.z;
 const dx=k*p.img.width-w,dy=k*p.img.height-h;
 return [x-dx*p.x,y-dy*p.y,w+dx,h+dy]
}
function drawCollage(g,preview,details){
 tiles=layout(Math.max(2,items.length));
 tiles.forEach(([x,y,w,h],i)=>{
  const p=items[i];
  if(!p){
   if(preview){
    g.fillStyle=i%2?'#bdc9dd':'#dae1ed';g.fillRect(x,y,w,h);
    g.fillStyle='#435571';g.textAlign='center';g.font='bold 13px sans-serif';g.fillText('+ '+(i+1),x+w/2,y+h/2)
   }
   return
  }
  const k=Math.max(w/p.img.width,h/p.img.height)*p.z;
  p.dx=k*p.img.width-w;p.dy=k*p.img.height-h;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const crop=details?.get(i);
  if(crop)g.drawImage(crop.img,...crop.args);else g.drawImage(p.img,...tileRect(p,[x,y,w,h]));
  g.restore()
 });
 g.save();if($('transparent')?.checked)g.globalCompositeOperation='source-atop';g.globalAlpha=+v('wash')/100;g.fillStyle=v('paper');g.fillRect(0,0,W,H);g.restore();
 if(preview&&items.length){
  g.strokeStyle='#477aff';g.lineWidth=1.4;g.strokeRect(...tiles[selected])
 }
}
function focusTile(i){
 selected=i;
 Array.from($('photoList').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('crop').value=items[i]?.z||1
}
function refresh(){
 $('photoList').replaceChildren();
 items.forEach(({img},i)=>{
  const b=document.createElement('button'),thumb=document.createElement('canvas'),num=document.createElement('span');
  b.setAttribute('aria-label','Photo '+(i+1));thumb.width=thumb.height=96;
  let side=Math.min(img.width,img.height);
  thumb.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,96,96);
  num.textContent=i+1;b.append(thumb,num);b.onclick=()=>{focusTile(i);paint()};$('photoList').append(b)
 });
 $('more').disabled=items.length===12;$('adjust').hidden=!items.length;
 $('info').textContent=items.length+' / 12 photos · '+(items.length<2?'Add '+(2-items.length)+' more to save the collage.':'The blue outline stays out of your export.');
 focusTile(Math.max(0,Math.min(selected,items.length-1)));paint()
}
collage.onchange=()=>{
 $('collageTools').hidden=!collage.checked;$('single').hidden=collage.checked;
 if(collage.checked&&!items.length&&photo)items.push({img:photo,x:offset[0],y:offset[1],z:+v('zoom')});
 refresh()
};
$('more').onclick=()=>$('batch').click();
$('swap').onclick=()=>$('one').click();
$('drop').onclick=()=>{items.splice(selected,1);refresh()};
$('crop').oninput=()=>{if(items[selected])items[selected].z=+v('crop');paint()};
$('mix').onclick=()=>{
 if(v('arrange')==='mosaic'){seed=Math.floor(Math.random()*4294967296);paint()}
 else if(items.length>1){items.push(items.shift());selected=(selected+items.length-1)%items.length;refresh()}
};
$('arrange').onchange=()=>{$('mix').textContent=v('arrange')==='mosaic'?'Shuffle layout':'Rotate photos';paint()};
$('space').oninput=$('wash').oninput=()=>paint();
async function loadTiles(input,replaceOne){
 let files=Array.from(input.files),at=selected;input.value='';if(!files.length)return;
 $('collageTools').disabled=collage.disabled=true;
 let loaded=0;
 try{
  for(const file of files.slice(0,replaceOne?1:12-items.length)){
   $('info').textContent='Loading photo '+(loaded+1)+'…';
   try{
    const img=await KomaPhotos.load(file,2048);
    let p={img,x:.5,y:.5,z:1};
    if(replaceOne){items[at]=p;selected=at}
    else {selected=items.length;items.push(p)}
    loaded++
   }catch{}
  }
 }finally{
  $('collageTools').disabled=collage.disabled=false;refresh();window.recordEdit?.();
  if(loaded<files.length)$('info').textContent=loaded+' of '+files.length+' added. '+(items.length===12?'12 photos maximum.':'Try JPG or PNG.')
 }
}
$('batch').onchange=e=>loadTiles(e.target,false);
$('one').onchange=e=>loadTiles(e.target,true);
function startPan(e){
 if(collage.disabled)return;
 const r=page.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 let i=tiles.findIndex(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);
 if(i<0)return;
 const p=items[i];if(!p){$('batch').click();return}
 focusTile(i);page.setPointerCapture(e.pointerId);pan={p,x:p.x,y:p.y,a:e.clientX,b:e.clientY};paint()
}
function panTile(e){
 if(!pan)return;
 const {p,a,b,x,y}=pan,k=W/page.clientWidth,clamp=t=>Math.max(0,Math.min(1,t));
 if(p.dx>.01)p.x=clamp(x-(e.clientX-a)*k/p.dx);
 if(p.dy>.01)p.y=clamp(y-(e.clientY-b)*k/p.dy);
 paint()
}
function fit(){
 let k=Math.max(W/photo.width,H/photo.height)*Number(v('zoom'));return [photo.width*k-W,photo.height*k-H]
}
function paint(out=page,transparent=false,details){
 let g=out.getContext('2d'),k=out.width/W;g.setTransform(k,0,0,out.height/H,0,0);g.clearRect(0,0,W,H);
 if(!transparent)Layers.paper(g,W,H,v('paper'));
 Layers.draw(g,{Photos:()=>{if(!transparent){
 g.fillStyle=v('paper');
 if(collage.checked)drawCollage(g,out===page,details);
 else if(photo){let [x,y]=fit();g.drawImage(photo,-x*offset[0],-y*offset[1],W+x,H+y);if($('transparent')?.checked)g.globalCompositeOperation='source-atop';g.globalAlpha=Number(v('tintPhoto'))/100;g.fillRect(0,0,W,H);g.globalAlpha=1}
 }
 },'Text template':()=>render(g,id,lines(id),{W,H,family:v('font'),ink:v('ink'),box:v('box'),accent:v('reverse'),border:false})},transparent);
 if($('border').checked){g.lineWidth=1.3;g.strokeStyle=v('ink');g.strokeRect(.65,.65,W-1.3,H-1.3)}
}
function open(n){
 id=n;set=Math.floor((id-1)/9);$('gallery').hidden=true;$('edit').hidden=$('back').hidden=false;
 $('title').textContent=fmt(id)+' / '+cards[id-1][0];$('fields').replaceChildren();
 lines(id).forEach((text,j)=>{let l=document.createElement('label'),input=document.createElement('input');l.textContent='Text '+(j+1);input.value=text;input.oninput=()=>{edits[j]=input.value;paint()};l.append(input);$('fields').append(l)});
 Layers.protect();paint();window.scrollTo(0,0)
}
$('prev').onclick=()=>open(id===1?27:id-1);$('next').onclick=()=>open(id%27+1);
$('back').onclick=()=>{$('gallery').hidden=false;$('edit').hidden=$('back').hidden=true;gallery(set);window.scrollTo(0,0)};
for(const key of ['ink','box','reverse','paper','tintPhoto','zoom','border'])$(key).oninput=()=>paint();
$('add').onclick=()=>$('file').click();
function replace(img){photo=img;offset=[.5,.5];$('zoom').value=1;$('tintPhoto').value=0;$('add').textContent=img?'Replace photo':'Add photo';paint()}
$('remove').onclick=()=>replace(null);
$('file').onchange=async e=>{let file=e.target.files[0];if(!file)return;let url=URL.createObjectURL(file),img=new Image();img.src=url;try{await img.decode();KomaFiles.track(img,file);replace(img);window.recordEdit?.();$('notice').textContent=''}catch{$('notice').textContent='Try a JPG or PNG.'}finally{URL.revokeObjectURL(url);e.target.value=''}};
page.onpointerdown=e=>{if(collage.checked)return startPan(e);if(photo){page.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...offset]}};
page.onpointermove=e=>{if(collage.checked)return panTile(e);if(!drag||!photo)return;let k=W/page.clientWidth;fit().forEach((d,i)=>{if(d>.01)offset[i]=Math.min(1,Math.max(0,drag[2+i]-((i?e.clientY:e.clientX)-drag[i])*k/d))});paint()};
page.onlostpointercapture=()=>{drag=pan=null};
aspectPicker(page,2160,3056,(w,h)=>{preview.resize(w,h);let k=Math.min(w/270,h/382);W=w/k;H=h/k;paint()});
window.KomaModel={
 exportName:()=>'KOMA-Type-'+fmt(id),preview,dimensions:preview.dimensions,ready:()=>fontsReady,
 tiles(out){
  return {scale:Math.max(out.width/W,out.height/H),items:collage.checked?layout(items.length).map((frame,i)=>({
   img:items[i].img,frame,draw:tileRect(items[i],frame)
  })):[]}
 },
 render:paint,
 needsPhotos:()=>collage.checked&&items.length<2,
 swap:{
  enabled:()=>collage.checked&&!collage.disabled&&items.length>1,size:()=>[W,H],filled:i=>!!items[i],
  hit:e=>{const r=page.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
   return tiles.findIndex(([a,b,w,h],i)=>items[i]&&x>=a&&x<=a+w&&y>=b&&y<=b+h)},
  path:i=>{const p=new Path2D();p.rect(...tiles[i]);return p},stop:()=>pan=null,
  swap:(from,to)=>{[items[from],items[to]]=[items[to],items[from]];selected=to;refresh()}
 },
 repaint:()=>paint(),targets:()=>[['#fields input,#ink,#reverse,#box,#prev,#next','Text template']],
 controls:'ink box reverse paper border collage arrange wash space tintPhoto zoom',
 read:()=>({id,edits,photo,offset,items,seed}),
 context:()=>selected,
 restore(s,i){
  ({edits,photo,offset,seed}=s);items.splice(0,items.length,...s.items);selected=i;
  $('collageTools').hidden=!collage.checked;$('single').hidden=collage.checked;
  $('add').textContent=photo?'Replace photo':'Add photo';
  $('mix').textContent=v('arrange')==='mosaic'?'Shuffle layout':'Rotate photos';
  open(s.id);refresh()
 }
};
gallery(0);KomaFonts(()=>paint());fontsReady.then(()=>{gallery(set);paint()});
})();
