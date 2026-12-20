/* Collages keep light previews for editing. A File is retained only while its
   preview is in use (including undo history). When a tile needs more pixels,
   decode the original, keep just the visible crop and release it after drawing. */
window.KomaPhotos=(()=>{
 const originals=new WeakMap();
 async function load(file,limit){
  const raw=await createImageBitmap(file);
  const k=limit/Math.max(raw.width,raw.height);
  if(k>=1)return KomaFiles.track(raw,file,limit);
  try{
   const preview=await createImageBitmap(raw,{resizeWidth:Math.max(1,Math.round(raw.width*k)),resizeHeight:Math.max(1,Math.round(raw.height*k)),resizeQuality:'high'});
   originals.set(preview,file);
   return KomaFiles.track(preview,file,limit)
  }finally{raw.close()}
 }
 async function tile({img,frame,draw},scale,active){
  const file=originals.get(img);
  if(!file)return;
  const [x,y,w,h]=draw,[left,top,width,height]=frame;
  if(w*scale<=img.width&&h*scale<=img.height)return;
  const raw=await createImageBitmap(file);
  try{
   if(!active())return;
   // Use whole source pixels around the crop. Retain fractional placement
   // in design coordinates so the preview and final clip paths agree.
   const u=raw.width/w,v=raw.height/h;
   const a=Math.max(0,Math.floor((left-x)*u)-1),b=Math.max(0,Math.floor((top-y)*v)-1);
   const sw=Math.min(raw.width,Math.ceil((left+width-x)*u)+1)-a;
   const sh=Math.min(raw.height,Math.ceil((top+height-y)*v)+1)-b;
   if(sw<=0||sh<=0)return;
   const factor=Math.min(1,scale/Math.min(u,v));
   const cropped=await createImageBitmap(raw,a,b,sw,sh,{
    resizeWidth:Math.ceil(sw*factor),resizeHeight:Math.ceil(sh*factor),resizeQuality:'high'
   });
   return {img:cropped,args:[0,0,cropped.width,cropped.height,x+a/u,y+b/v,sw/u,sh/v]}
  }finally{raw.close()}
 }
 async function render(out,model,only,active){
  const details=new Map();
  try{
   if(!only&&model.tiles&&!Layers.read().find(l=>l.name==='Photos')?.hidden){
    const {items,scale}=model.tiles(out);
    for(let i=0;i<items.length;i++){
     if(!active())return;
     const desc=items[i];
     if(!desc||!originals.has(desc.img))continue;
     try{
      const crop=await tile(desc,scale,active);
      if(crop)details.set(i,crop)
     }catch{/* A revoked File or limited decoder can still use its preview. */}
    }
   }
   if(active())model.render(out,only,details)
  }finally{for(const part of details.values())part.img.close()}
 }
 return {load,render}
})();

