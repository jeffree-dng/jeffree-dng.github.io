/* All editors re-render their layout on an independent canvas. Only the
   latest encoded file can be downloaded, even after rapid quality changes. */
window.KomaExport = function({model,summary,overlay,complete,showPhotos,project}){
 const key='koma.export.v1',types={png:'PNG',jpeg:'JPEG',webp:'WebP'};
 const suffix={png:'png',jpeg:'jpg',webp:'webp'};
 const sizes={compact:'Compact',social:'HD',original:'Original',large:'4K',custom:'Custom'};
 const dlg=document.createElement('dialog');
 dlg.className='exportDialog';dlg.setAttribute('aria-labelledby','exportTitle');
 dlg.innerHTML=`
  <div class="exportHead"><h2 id="exportTitle">Export image</h2>
   <button class="dismiss" aria-label="Close export" autofocus></button></div>
  <div class="exportBody">
   <label>Project name<input id="exportName" maxlength="80" autocomplete="off" placeholder="Untitled"></label>
   <div class="exportFile">
    <div class="mini"><canvas width="1" height="1" aria-hidden="true"></canvas></div>
    <div><strong id="fileName"></strong><small id="pixelSize"></small>
     <output id="fileSize" role="status"></output></div>
   </div>
   <label>Resolution<select id="resolution"></select></label>
   <div id="dimensions" hidden>
    <div class="line"><label>Width (px)<input type="number" inputmode="numeric" id="pixelWidth" step="1"></label>
     <span title="Aspect ratio locked"></span>
     <label>Height (px)<input type="number" inputmode="numeric" id="pixelHeight" step="1"></label></div>
    <small>Keep the current aspect ratio. Set the long side to 320–4096 px.</small>
   </div>
   <fieldset class="fileTypes"><legend>Format</legend>
    <div class="line"><button data-type="png">PNG</button><button data-type="jpeg">JPEG</button><button data-type="webp">WebP</button></div>
   </fieldset>
   <div id="compression">
    <label for="quality">Image quality <output id="qualityValue"></output></label>
    <input type="range" min="1" max="100" id="quality" step="1" value="92">
    <div><small>Smaller file</small><small>Higher quality</small></div>
   </div>
   <small id="lossless">PNG is lossless. Choose JPEG or WebP to adjust quality.</small>
   <label class="only"><input id="only" type="checkbox">Text &amp; graphics only <small>Transparent PNG</small></label>
   <div role="alert" id="exportIssue" hidden></div>
   <button id="fixPhotos" hidden>Add photos</button>
  </div>
  <div class="exportFoot"><button id="downloadFile" class="primary" disabled></button></div>`;
 document.body.append(dlg);
 const q=s=>dlg.querySelector(s),buttons=[...dlg.querySelectorAll('[data-type]')];
 const res=q('#resolution'),width=q('#pixelWidth'),height=q('#pixelHeight'),only=q('#only'),quality=q('#quality'),download=q('#downloadFile'),issue=q('#exportIssue'),preview=q('canvas');
 q('.dismiss').append(KomaIcon('close'));q('#dimensions span').append(KomaIcon('lock'));
 q('.only').hidden=!overlay;
 const probe=document.createElement('canvas');probe.width=probe.height=1;
 if(!probe.toDataURL('image/webp').startsWith('data:image/webp')){
  delete types.webp;q('[data-type=webp]').hidden=true;
  q('#lossless').textContent='PNG is lossless. Choose JPEG to adjust quality.'
 }
 function preferences(){
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  return {
   type:Object.hasOwn(types,data?.type)?data.type:'png',
   size:Object.hasOwn(sizes,data?.size)?data.size:'original',
   quality:Number.isInteger(data?.quality)&&data.quality>0&&data.quality<=100?data.quality:92,
   long:Number.isInteger(data?.long)&&data.long>=320&&data.long<=4096?data.long:2048
  }
 }
 const px=([w,h])=>w+' × '+h+' px';
 function dimensions(choice,long){
  const [w,h]=model.dimensions(),shorter=Math.min(w,h),longer=Math.max(w,h);
  if(choice==='original')return [w,h];
  const factor={compact:720/shorter,social:1080/shorter,large:4096/longer,custom:long/longer}[choice];
  return [Math.round(w*factor),Math.round(h*factor)]
 }
 const bytes=n=>n<1024? n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
 let prefs,revision=0,prepared=null,running=false,timer,waiting=false,requested=null;
 function update(){
  const p=preferences();
  summary.textContent=types[p.type]+' · '+px(dimensions(p.size,p.long))
 }
 function setDimensions(){
  const [w,h]=dimensions(res.value,prefs.long);
  width.value=w;height.value=h
 }
 function customChange(input,other,index){
  const base=model.dimensions();
  const number=input.valueAsNumber;
  other.value=number>0?Math.round(number*base[1-index]/base[index]):'';
  schedule(260)
 }
 width.oninput=()=>customChange(width,height,0);
 height.oninput=()=>customChange(height,width,1);
 res.onchange=()=>{setDimensions();schedule()};
 quality.oninput=()=>schedule(180);
 only.onchange=()=>schedule();
 for(const b of buttons)b.onclick=()=>{prefs.type=b.dataset.type;schedule()};
 const extension=type=>(only.checked?'-overlay':'')+'.'+suffix[type];
 function schedule(delay=50){
  const token=++revision;
  prepared=null;requested=null;waiting=false;clearTimeout(timer);
  download.disabled=true;
  const type=only.checked?'png':prefs.type,lossless=type==='png';
  const w=width.valueAsNumber,h=height.valueAsNumber;
  const custom=res.value==='custom';
  const bad=custom&&(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||Math.max(w,h)<320||Math.max(w,h)>4096);
  if(custom&&!bad)prefs.long=Math.max(w,h);
  for(const b of buttons){
   b.setAttribute('aria-pressed',b.dataset.type===type);
   b.disabled=only.checked&&b.dataset.type!=='png'
  }
  q('#dimensions').hidden=!custom;
  q('#compression').hidden=lossless;q('#lossless').hidden=!lossless;
  if(overlay&&only.checked)q('#lossless').hidden=true;
  q('#qualityValue').textContent=quality.value+'%';
  quality.setAttribute('aria-valuetext',quality.value+'%');
  download.replaceChildren(KomaIcon('download'),'Download '+types[type]);
  const tail=extension(type);
  const name=project().filename(tail);
  q('#fileName').textContent=name;q('#pixelSize').textContent=bad?'':px([w,h]);
  q('#fileSize').textContent='';
  const missing=!only.checked&&!!model.needsPhotos?.();
  q('#fixPhotos').hidden=!missing;
  issue.hidden=!bad&&!missing;
  issue.textContent=bad?'Enter whole pixels with a long side of 320 to 4096 px.':missing?'Add at least two photos for a collage.':'';
  preview.hidden=bad||missing;
  if(bad||missing)return;
  q('#fileSize').textContent='Preparing…';
  requested={token,tail,w,h,type,only:only.checked,quality:quality.valueAsNumber/100};
  timer=setTimeout(()=>{waiting=true;encode()},delay)
 }
 async function encode(){
  if(running||!waiting||!requested||!dlg.open)return;
  running=true;waiting=false;
  const job=requested,{w,h,type,token}=job;
  const out=document.createElement('canvas');
  try{
   await model.ready?.();await document.fonts.ready;
   if(token!==revision)return;
   out.width=w;out.height=h;
   const ctx=out.getContext('2d');
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   if(model.tiles)await KomaPhotos.render(out,model,job.only,()=>revision===token);
   else model.render(out,job.only);
   if(token!==revision)return;
   if(type==='jpeg'){
    ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='destination-over';
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.restore()
   }
   const k=176/Math.max(w,h);
   preview.width=Math.round(w*k);preview.height=Math.round(h*k);
   const mini=preview.getContext('2d');mini.imageSmoothingQuality='high';
   mini.drawImage(out,0,0,preview.width,preview.height);
   const blob=await new Promise(resolve=>out.toBlob(resolve,'image/'+type,job.quality));
   if(token!==revision)return;
   if(!blob?.size||blob.type!=='image/'+type)throw Error('Encoding unavailable');
   prepared={...job,blob};
   q('#fileSize').textContent=bytes(blob.size)+(type==='png'?' · Lossless':' · '+quality.value+'%');
   download.disabled=false
  }catch(error){
   if(token!==revision)return;
   issue.hidden=false;issue.textContent='Couldn’t prepare the image. Try a smaller resolution or another format.';
   q('#fileSize').textContent='Export unavailable'
  }finally{
   out.width=out.height=0;running=false;
   if(waiting)encode()
  }
 }
 function close(){
  revision++;prepared=requested=null;waiting=false;clearTimeout(timer);
  if(dlg.open)dlg.close()
 }
 q('.dismiss').onclick=close;
 dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return;
  const r=dlg.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
 });
 q('#fixPhotos').onclick=()=>{close();showPhotos()};
 download.onclick=()=>{
  if(!prepared||prepared.token!==revision)return;
  const job=prepared,a=document.createElement('a'),url=URL.createObjectURL(job.blob);
  a.href=url;a.download=project().filename(job.tail,true);
  try{
   document.body.append(a);a.click()
  }catch{
   issue.hidden=false;issue.textContent='Download failed. Check browser permissions and try again.';return
  }finally{
   a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
  }
  try{localStorage.setItem(key,JSON.stringify({...prefs,quality:quality.valueAsNumber,size:res.value}))}catch{}
  close();update();complete({only:job.only,format:types[job.type]})
 };
 q('#exportName').oninput=e=>{
  project().rename(e.target.value);
  q('#fileName').textContent=project().filename(extension(only.checked?'png':prefs.type))
 };
 function open(transparent){
  q('#exportName').value=project().name;
  prefs=preferences();only.checked=transparent&&overlay;quality.value=prefs.quality;
  res.replaceChildren();
  for(const [id,label] of Object.entries(sizes)){
   res.add(new Option(id==='custom'?label:label+' · '+px(dimensions(id)),id))
  }
  res.value=prefs.size;setDimensions();
  preview.width=preview.height=1;
  dlg.showModal();q('.exportBody').scrollTop=0;schedule()
 }
 update();return {open,update}
};

