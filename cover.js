const get=id=>document.getElementById(id),hero=document.querySelector('.hero'),edit=get('edit'),panel=get('panel'),picker=get('picker'),zoom=get('scale'),notice=get('notice');
let current=null,draft=null,drag=null,version=0;
function store(action){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('koma-home',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('covers');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('covers','readwrite'),op=action(tx.objectStore('covers'));
   tx.oncomplete=()=>{db.close();resolve(op.result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  }
 })
}
async function photo({file,x=.5,y=.5,z=1}){
 const img=new Image(),url=URL.createObjectURL(file);
 img.alt='';img.src=url;
 try{await img.decode()}catch(e){URL.revokeObjectURL(url);throw e}
 return {file,img,x,y,z}
}
function release(item){if(item?.file)URL.revokeObjectURL(item.img.src)}
function crop(){
 if(!draft)return;
 const {img,x,y,z}=draft,w=hero.clientWidth,h=hero.clientHeight,k=z*Math.max(w/img.naturalWidth,h/img.naturalHeight);
 let dx=img.naturalWidth*k-w,dy=img.naturalHeight*k-h;
 Object.assign(img.style,{width:w+dx+'px',height:h+dy+'px',left:-x*dx+'px',top:-y*dy+'px'});
 return {dx,dy}
}
function preview(item){
 if(draft&&draft.img!==current?.img&&draft.img!==item?.img)release(draft);
 hero.querySelector('img')?.remove();draft=item?{...item}:null;
 if(draft)hero.prepend(draft.img);
 zoom.value=draft?.z||1;zoom.disabled=!draft;crop()
}
new ResizeObserver(crop).observe(hero);
function editing(on){
 panel.hidden=!on;edit.setAttribute('aria-expanded',String(on));hero.classList.toggle('editing',on);
 notice.textContent='';drag=null
}
edit.onclick=()=>{editing(true);if(!draft)get('choose').focus({preventScroll:true})};
get('choose').onclick=()=>picker.click();
picker.onchange=async()=>{
 const file=picker.files[0];picker.value='';if(!file)return;
 const id=++version;notice.textContent='Loading photo…';get('save').disabled=true;
 try{const item=await photo({file});if(id===version){preview(item);notice.textContent=''}else release(item)}
 catch{if(id===version)notice.textContent='Could not open this photo. Try a JPEG or PNG.'}
 finally{if(id===version)get('save').disabled=false}
};
function stopLoad(){version++;get('save').disabled=false;notice.textContent=''}
get('cancel').onclick=()=>{stopLoad();preview(current);editing(false)};
get('reset').onclick=()=>{stopLoad();preview(null)};
zoom.oninput=()=>{if(draft){draft.z=+zoom.value;crop()}};
hero.onpointerdown=e=>{
 if(panel.hidden||!draft||!e.isPrimary)return;
 hero.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,sx:draft.x,sy:draft.y,...crop()}
};
const clamp=n=>Math.min(1,Math.max(0,n));
hero.onpointermove=e=>{
 if(!drag||!draft||!e.isPrimary)return;
 if(drag.dx>1)draft.x=clamp(drag.sx-(e.clientX-drag.x)/drag.dx);
 if(drag.dy>1)draft.y=clamp(drag.sy-(e.clientY-drag.y)/drag.dy);
 crop()
};
hero.onlostpointercapture=()=>drag=null;
get('save').onclick=async()=>{
 panel.inert=true;hero.classList.remove('editing');drag=null;notice.textContent='Saving…';
 try{
  if(draft){const {file,x,y,z}=draft;await store(s=>s.put({file,x,y,z},'home'))}
  else await store(s=>s.delete('home'));
  if(current?.img!==draft?.img)release(current);
  current=draft?{...draft}:null;editing(false);notice.textContent=current?'Cover saved in this browser.':'Original cover restored.';
  setTimeout(()=>{if(panel.hidden)notice.textContent=''},2400)
 }catch{notice.textContent='Could not save. Check browser storage or try a smaller photo.';hero.classList.add('editing')}
 finally{panel.inert=false}
};
(async()=>{try{const item=await store(s=>s.get('home'));if(item){current=await photo(item);preview(current)}else preview(null)}
 catch{notice.textContent='Saved cover unavailable. Check browser storage.'}
 finally{edit.disabled=false}})();
