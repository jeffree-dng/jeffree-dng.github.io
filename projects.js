// Local project store. Documents reference immutable blobs so moving a layer
// doesn't copy an entire shoot. Templates and projects can share those blobs.
window.KomaFiles=(()=>{
 const routes={blank:'blank.html',portrait:'portrait.html',frames:'frames.html',duo:'duo.html',type:'typography.html',collage:'collage.html',diamond:'collage.html?style=diamond'};
 const labels={blank:'Blank Canvas',portrait:'Portrait',frames:'Five Frames',duo:'Bloom Duo',type:'Typography',collage:'Mosaic',diamond:'Diamond'};
 const assets=new WeakMap(),uid=()=>crypto.randomUUID();
 function track(image,file,limit=0){
  assets.set(image,{id:uid(),file,limit});return image
 }
 let connection;
 function db(){
  return connection??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('koma-projects',1);
   req.onupgradeneeded=()=>{for(const name of ['docs','assets'])req.result.createObjectStore(name)};
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
 }
 async function transact(mode,operation){
  const database=await db();
  return new Promise((resolve,reject)=>{
   const tx=database.transaction(['docs','assets'],mode),docs=tx.objectStore('docs'),media=tx.objectStore('assets');
   let result;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error||Error('Storage unavailable'));
   operation(docs,media,value=>{result=value})
  })
 }
 function library(){
  return transact('readonly',(docs,media,done)=>{
   const all=docs.getAll();all.onsuccess=()=>done(all.result.sort((a,b)=>b.time-a.time))
  })
 }
 function read(id){
  return transact('readonly',(docs,media,done)=>{
   const get=docs.get(id);
   get.onsuccess=()=>{
    const doc=get.result;if(!doc)return;
    const files=[];doc.items.forEach(({id},i)=>{
     const asset=media.get(id);asset.onsuccess=()=>{files[i]=asset.result}
    });
    done({doc,files})
   }
  })
 }
 // Run cleanup inside the same transaction. Never remove a photo still in a template.
 function write(doc,files,remove=false){
  return transact('readwrite',(docs,media,done)=>{
   const get=docs.get(doc.id);
   get.onsuccess=()=>{
    const old=get.result;
    if(remove)docs.delete(doc.id);
    else{
     if((old?.revision||0)!==doc.revision){done(false);return}
     doc.items.forEach(({id},i)=>{
      const exists=media.getKey(id);
      exists.onsuccess=()=>{if(!exists.result)media.put(files[i],id)}
     });
     docs.put({...doc,revision:doc.revision+1},doc.id)
    }
    const ids=old?.items.map(a=>a.id).filter(id=>remove||!doc.items.some(a=>a.id===id));
    if(ids?.length){
     const all=docs.getAll();
     all.onsuccess=()=>{
      const used=new Set(all.result.flatMap(d=>d.items.map(a=>a.id)));
      for(const id of ids)if(!used.has(id))media.delete(id)
     }
    }
    done(true)
   }
  })
 }
 const clean=s=>s.trim().slice(0,80).replace(/[\\/:*?"<>|\u0000-\u001F]/g,'-').replace(/[. ]+$/,'')||'Untitled';
 function filename(name,suffix,advance=false){
  const base=clean(name),key='koma.download.'+base.toLowerCase()+suffix;
  let count=0;
  try{count=Number(localStorage.getItem(key))||0;if(advance)localStorage.setItem(key,count+1)}catch{}
  return base+(count?'-'+String(count+1).padStart(2,'0'):'')+suffix
 }
 function pack(snapshot,model){
  const items=[],files=[],slots=new Map();
  function register({id,file,limit},kind){
   if(!slots.has(id)){
    slots.set(id,items.length);items.push({id,kind,limit,size:file.size});files.push(file)
   }
   return slots.get(id)
  }
  const json=JSON.stringify(snapshot,(_,value)=>{
   if(value instanceof HTMLImageElement||(typeof ImageBitmap!=='undefined'&&value instanceof ImageBitmap)){
    const asset=assets.get(value);
    if(asset)return {$asset:register(asset,asset.limit?'bitmap':'photo')};
    const key=model.stock?.indexOf(value)??-1;
    if(key<0)throw Error('Unrecognized image');
    return {$stock:key}
   }
   return value
  });
  const fonts=[];
  for(const [n,asset] of window.KomaFontStore?.local||[]){
   if(json.includes('Koma'+n+','))fonts.push({n,title:asset.title,index:register(asset,'font')})
  }
  return {json,items,files,fonts}
 }
 async function unpack(doc,files,model){
  const images=[];
  for(const {n,title,index} of doc.fonts){
   if(!/^local[1-9]\d{0,5}$/.test(n)||doc.items[index]?.kind!=='font')throw Error();
   await KomaFontStore.add(n,title,files[index],doc.items[index].id)
  }
  for(const [i,item] of doc.items.entries()){
   const file=files[i];
   if(!file||file.size!==item.size)throw Error('Missing media');
   if(item.kind==='font')continue;
   if(item.kind==='bitmap')images[i]=await KomaPhotos.load(file,item.limit);
   else{
    const url=URL.createObjectURL(file),image=new Image();
    try{image.src=url;await image.decode();images[i]=image}finally{URL.revokeObjectURL(url)}
   }
   assets.set(images[i],{id:item.id,file,limit:item.limit})
  }
  const snapshot=JSON.parse(doc.json,(key,value)=>{
   if(['__proto__','constructor','prototype'].includes(key))throw Error();
   if(value&&typeof value==='object'){
    if('$stock' in value)return model.stock[value.$stock];
    if('$asset' in value){if(!images[value.$asset])throw Error();return images[value.$asset]}
   }
   return value
  });
  const {inputs,layers}=snapshot.state;
  for(const layer of layers){
   const fx=layer.lettering;
   if(!fx)continue;
   if(!Lettering.byId.has(fx.id)||!Array.isArray(fx.colors)||fx.colors.length!==6||
      fx.colors.some(c=>!/^#[0-9a-f]{6}$/i.test(c))||!Number.isFinite(fx.power)||fx.power<10||fx.power>100)throw Error('Invalid effect')
  }
  await KomaFontStore.ensure([inputs[1],...layers.map(l=>l.fixedFont).filter(Boolean)]);
  return snapshot
 }
 // Portable format: magic, manifest length, UTF-8 manifest, then original blobs.
 function portable(doc,files){
  const {name,view,json,fonts,items}=doc;
  const data=new TextEncoder().encode(JSON.stringify({name,view,json,fonts,items}));
  const prefix=new DataView(new ArrayBuffer(4));prefix.setUint32(0,data.length);
  return new Blob(['KOMA01',prefix,data,...files],{type:'application/octet-stream'})
 }
 async function parse(file){
  if(await file.slice(0,6).text()!=='KOMA01')throw Error();
  const len=new DataView(await file.slice(6,10).arrayBuffer()).getUint32(0);
  if(len>16000000||len+10>file.size)throw Error();
  let offset=len+10;
  const {name,view,json,fonts,items}=JSON.parse(await file.slice(10,offset).text());
  if(!Object.hasOwn(routes,view)||typeof name!=='string'||!Array.isArray(items)||!Array.isArray(fonts))throw Error();
  const {state}=JSON.parse(json);
  if(!Array.isArray(state?.inputs)||!Array.isArray(state.layers)||state.layers.some(l=>typeof l?.name!=='string'||!Number.isFinite(l.x)||!Number.isFinite(l.y)))throw Error();
  const files=items.map(item=>{
   if(!['bitmap','photo','font'].includes(item.kind)||!Number.isSafeInteger(item.size)||item.size<1||item.size>file.size-offset)throw Error();
   if(item.kind==='bitmap'&&![1600,2048,2400].includes(item.limit))throw Error();
   item.id=uid();
   const part=file.slice(offset,offset+item.size);offset+=item.size;return part
  });
  if(offset!==file.size)throw Error();
  return {doc:{name:clean(name),view,json,fonts,items,time:Date.now(),id:uid(),revision:0},files}
 }
 function download(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function thumbnail(canvas){
  const t=document.createElement('canvas'),k=156/Math.max(canvas.width,canvas.height);
  t.width=Math.max(1,canvas.width*k);t.height=Math.max(1,canvas.height*k);
  const g=t.getContext('2d');g.fillStyle='#272b35';g.fillRect(0,0,t.width,t.height);g.drawImage(canvas,0,0,t.width,t.height);
  return t.toDataURL('image/jpeg',.76)
 }
 function route(doc){
  const u=new URL(routes[doc.view],location.href);
  u.searchParams.set(doc.template?'template':'project',doc.id);
  return u.href
 }
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 function init(editor){
  const view=editor?.view,params=new URL(location.href).searchParams;
  const startId=params.get('project')||params.get('template');
  let name=view?labels[view]+' '+new Date().toISOString().slice(0,10):'',id=uid(),revision=0;
  let loading=!!(editor&&startId),pending=false,timer,serial=0,queue=Promise.resolve(),tab=false;
  const dlg=make('dialog',null,'projectDialog');dlg.setAttribute('aria-labelledby','projectsHeading');
  dlg.innerHTML=`
   <div class="projectHead"><h2 id="projectsHeading">My projects</h2><button aria-label="Close projects" autofocus></button></div>
   <div class="projectScroll">
    <div id="currentProject">
     <label>Project name<input id="projectName" maxlength="80" autocomplete="off" placeholder="Untitled"></label>
     <div class="projectActions"><button class="primary" id="saveProject">Save now</button><button id="saveTemplate">Save as template</button></div>
     <button id="projectDownload">Download .koma</button>
     <small id="saveState" role="status"></small>
    </div>
    <div class="projectTabs"><button>Projects</button><button>Templates</button><button id="projectOpen">Open file</button></div>
    <input hidden type="file" id="projectFile" accept=".koma,application/octet-stream">
    <div id="projectList"></div>
    <small class="projectHint">Autosaves stay in this browser. Download a .koma file with your photos and fonts to keep a backup or open it on another device.</small>
   </div><small role="status" id="projectMessage"></small>`;
  document.body.append(dlg);
  const q=s=>dlg.querySelector(s),field=q('#projectName'),message=q('#projectMessage'),list=q('#projectList');
  const button=make('button',null,'projectButton'),caption=make('span'),dot=make('i');
  button.id='projects';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label','My projects');
  button.innerHTML='<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18"/></svg>';
  button.append(caption,dot);
  if(editor)editor.title.after(button);
  else{caption.textContent='My projects';document.querySelector('header .status').replaceWith(button);q('#currentProject').hidden=true;dot.hidden=true}
  q('.projectHead button').append(KomaIcon('close'));
  q('.projectHead button').onclick=()=>dlg.close();
  q('#projectDownload').prepend(KomaIcon('download'));
  const notify=text=>message.textContent=text;
  function status(text,state){
   button.dataset.state=state;button.title=name+' · '+text;
   q('#saveState').textContent=text;caption.textContent=name;
   button.setAttribute('aria-label','My projects · '+name+' · '+text)
  }
  function fail(){status('Could not save locally. Download a backup.','error');editor?.toast('Local save failed. Download a .koma backup.')}
  const title=()=>clean(field.value||'Untitled');
  field.value=name;
  function point(){
   const u=new URL(location.href);u.searchParams.delete('template');u.searchParams.set('project',id);
   history.replaceState(history.state,'',u.href)
  }
  function capture(template){
   const {json,fonts,items,files}=pack(editor.snapshot(),editor.model);
   const doc={json,fonts,items,view,name,template,time:Date.now(),thumb:thumbnail(editor.canvas)};
   return {doc,files}
  }
  async function save(template=false){
   if(loading||!editor)return false;
   if(!template)clearTimeout(timer);
   const ticket=serial;
   let data;
   try{data=capture(template)}catch{fail();return false}
   const {doc,files}=data;
   if(!template)status('Saving…','pending');
   queue=queue.then(async()=>{
    doc.id=template?uid():id;doc.revision=template?0:revision;
    if(!await write(doc,files)){
     // Another tab saved a later version. Preserve both edits.
     doc.id=id=uid();doc.revision=revision=0;
     await write(doc,files);editor.toast('Saved a separate copy after another tab changed this project.')
    }
    if(!template){
     revision++;point();
     if(ticket===serial){pending=false;editor.saved();status('Saved on this device','ok')}
    }
    return true
   }).catch(()=>{fail();return false});
   return queue
  }
  function changed(){
   if(loading)return;
   editor.edited();pending=true;serial++;clearTimeout(timer);
   status('Saving…','pending');timer=setTimeout(()=>save(),revision?450:0)
  }
  async function flush(){
   if(pending)return save();
   await queue;return true
  }
  async function go(doc){
   if(editor&&!(await flush())){notify('Download your current project before leaving.');return}
   dlg.close();location.href=route(doc)
  }
  const tabs=[...q('.projectTabs').children];
  let generation=0;
  async function show(template=tab){
   if(tab!==template)list.replaceChildren();
   tab=template;const token=++generation;
   tabs.slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',!!i===template));
   let docs;
   try{docs=(await library()).filter(d=>!!d.template===template)}
   catch{list.textContent='Browser storage unavailable.';return}
   if(token!==generation)return;
   list.replaceChildren();
   if(!docs.length)list.append(make('small',template?'Save a design as a template to reuse it here.':'Your first edit will start an autosaved project.','emptyProjects'));
   for(const doc of docs){
    const current=editor&&doc.id===id;
    const row=make('div',null,'projectRow'),open=make('button',null,'projectEntry');
    const img=make('img');img.alt='';if(doc.thumb)img.src=doc.thumb;
    const text=make('span');
    text.append(make('strong',doc.name),make('small',labels[doc.view]+' · '+new Date(doc.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})));
    open.append(img,text);open.onclick=()=>current?dlg.close():go(doc);
    if(template)open.append(make('small','Use'));
    row.append(open);
    if(current)row.append(make('small','Open'));
    else{
     const remove=make('button',null,'removeDoc');remove.append(KomaIcon('close'));remove.setAttribute('aria-label','Delete '+doc.name);
     remove.onclick=async()=>{
      if(!confirm('Delete “'+doc.name+'” from this browser?'))return;
      try{await write(doc,[],true);show()}catch{notify('Could not remove this item.')}
     };row.append(remove)
    }
    list.append(row)
   }
  }
  tabs[0].onclick=()=>show(false);tabs[1].onclick=()=>show(true);
  button.onclick=async()=>{
   if(loading)return;
   notify('');dlg.showModal();q('.projectScroll').scrollTop=0;
   show(false);
   if(editor&&pending&&await flush()&&dlg.open&&!tab)show(false)
  };
  q('#projectOpen').onclick=()=>q('#projectFile').click();
  q('#projectFile').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return;
   try{
    const {doc,files}=await parse(file);
    await write(doc,files);await go(doc)
   }catch{notify('Could not open this file. Check the .koma file and available storage.')}
  };
  if(!editor)return;
  field.oninput=()=>{name=title();changed()};
  field.onchange=()=>field.value=name;
  field.onkeydown=e=>{if(e.key==='Enter')q('#saveProject').click()};
  q('#saveProject').onclick=async()=>{if(await save()){notify('Saved “'+name+'” on this device.');show(false)}};
  q('#saveTemplate').onclick=async()=>{
   if(await flush()&&await save(true)){notify('Template saved. Use it to start a new copy.');show(true)}
  };
  q('#projectDownload').onclick=()=>{
   try{
    const {doc,files}=capture(false);
    download(portable(doc,files),filename(name,'.koma',true));notify('Downloading editable project…')
   }catch{notify('Could not prepare this project file.')}
  };
  window.addEventListener('pagehide',()=>{if(pending)flush()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&pending)flush()});
  document.addEventListener('click',async e=>{
   const a=e.target.closest?.('.exit,.galleryBar a,.templateLinks a');
   if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||!pending)return;
   e.preventDefault();if(await flush())location.href=a.href
  });
  status('Autosaves on this device','new');
  if(loading){
   editor.main.inert=true;
   const cover=make('div','Opening project…','openProgress');document.body.append(cover);
   (async()=>{
    try{
     const {doc,files}=await read(startId);
     if(doc.view!==view)throw Error();
     const data=await unpack(doc,files,editor.model);
     editor.restore(data);
     name=field.value=doc.template?clean(doc.name+' copy'):doc.name;
     if(!doc.template){id=doc.id;revision=doc.revision}
     loading=false;status('Saved on this device','ok');editor.saved();
     if(doc.template){changed();await save()}
    }catch{
     cover.textContent='This project could not be opened on this device.';
     const link=make('a','Back to KOMA');link.href='./';cover.append(link);return
    }
    editor.main.inert=false;cover.remove()
   })()
  }
  return {changed,filename:(suffix,advance)=>filename(name,suffix,advance),rename:value=>{field.value=value;field.oninput()},get name(){return name}}
 }
 document.addEventListener('DOMContentLoaded',()=>{if(document.querySelector('.library'))init()});
 return {track,init}
})();
