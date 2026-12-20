window.KomaFonts=function(redraw){
 const select=document.getElementById('font'),list=[
 ['Editorial serif','bodoni-moda','kaisei-decol'],
 ['Classic serif','playfair-display','kaisei-decol'],
 ['Thin sans','raleway','zen-kaku-gothic-new'],
 ['Retro round','righteous','m-plus-rounded-1c'],
 ['Block poster','bungee','dela-gothic-one'],
 ['Soft round','nunito','m-plus-rounded-1c'],
 ['Brush','yuji-boku'],
 ['Handwritten','caveat','zen-kurenaido'],
 ['Marker','yusei-magic']
 ];
 const preview=document.createElement('div'),sample=document.createElement('div'),note=document.createElement('div');
 preview.className='fontSample';
 note.setAttribute('role','status');preview.append(sample,note);
 const label=select.closest('label');
 (label.parentElement.classList.contains('row')?label.parentElement:label).after(preview);
 const optgroup=document.createElement('optgroup');optgroup.label='Winter collection';
 const alias=n=>'Koma'+n.replaceAll('-',''),cache=new Map();
 for(const [title,...files] of list){
 const item=new Option(title,files.map(alias).join(',')+',sans-serif');item.dataset.files=files.join(' ');optgroup.append(item)
 }
 select.append(optgroup);
 Lettering.addFonts(select);
 const modern={'inter':'Inter','jost':'Jost','barlow-condensed':'Barlow Condensed','lato':'Lato','manrope':'Manrope','poppins':'Poppins','ibm-plex-sans':'IBM Plex Sans','montserrat':'Montserrat'};
 const group=document.createElement('optgroup');group.label='Modern sans';
 for(const [n,title] of Object.entries(modern)){
  const item=new Option(title,alias(n)+',Komazenkakugothicnew,sans-serif');
  item.dataset.files=n+' zen-kaku-gothic-new';group.append(item)
 }
 select.append(group);
 const fantasy=[
  ['Basteleur Bold','basteleur-bold','Basteleur'],
  ['Basteleur Moonlight','basteleur-moonlight','Moonlight'],
  ['Cinzel Decorative','cinzeldecorative','MOON CREST'],
  ['Pirata One','pirataone','Dark Reborn'],
  ['Italiana','italiana','CIRLCE'],
  ['Cormorant Unicase','cormorantunicase','TAROT'],
  ['Almendra Display','almendradisplay','MORTA'],
  ['Uncial Antiqua','uncialantiqua','CHOCO'],
  ['Eagle Lake','eaglelake','Moon Crest'],
  ['Macondo','macondo','Dark Reborn']
 ];
 const theme=document.createElement('optgroup');theme.label='Fantasy & Gothic';
 const personal=document.createElement('optgroup');personal.label='My fonts';
 function displayOption(group,title,n,example){
  const item=new Option(title,alias(n)+',Komakaiseidecol,serif');
  item.dataset.files=n+' kaisei-decol';item.dataset.example=example;
  group.append(item);return item
 }
 for(const args of fantasy)displayOption(theme,...args);
 select.insertBefore(theme,optgroup);
 // Keep font data in the project. Never put file names in CSS.
 const local=document.createElement('div'),pick=document.createElement('button'),input=document.createElement('input'),status=document.createElement('small');
 local.className='fontImport';pick.type='button';pick.textContent='Load font from device';
 input.type='file';input.hidden=true;input.accept='.woff,.woff2,.ttf,.otf';
 status.setAttribute('role','status');
 status.textContent='TTF, OTF, WOFF or WOFF2 · Included in project files';
 local.append(pick,input,status);preview.after(local);
 let id=0;
 pick.onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  input.value='';pick.disabled=true;status.textContent='Reading font…';
  try{
   const n='local'+(++id);
   const item=await addLocal(n,file.name.replace(/\.[^.]+$/,''),file);
   item.selected=true;select.dispatchEvent(new Event('change',{bubbles:true}));
   status.textContent='This font will be included in your project.'
  }catch{status.textContent='Could not read this font. Try a TTF, OTF, WOFF or WOFF2 file.'}
  finally{pick.disabled=false}
 };
 const userFonts=new Map();
 async function addLocal(n,title,file,assetId=crypto.randomUUID()){
  const face=await new FontFace(alias(n),await file.arrayBuffer(),{weight:'100 900'}).load();
  document.fonts.add(face);cache.set(n,Promise.resolve(face));
  id=Math.max(id,Number(n.slice(5)));
  userFonts.set(n,{file,title,id:assetId,limit:0});
  if(!personal.isConnected)select.append(personal);
  return displayOption(personal,title,n,'Moon Crest')
 }
 window.KomaFontStore={local:userFonts,add:addLocal,async ensure(families){
  await Lettering.ready(families.filter(f=>Lettering.fonts.includes(f)).map(font=>({font})));
  const options=[...select.options].filter(item=>families.includes(item.value));
  await Promise.allSettled(options.flatMap(item=>(item.dataset.files?.split(' ')||[]).map(load)))
 }};
 function load(n){
 if(modern[n]&&!cache.has(n)){
  const result=Promise.all([400,700].map(async weight=>{
   const face=new FontFace(alias(n),'url("fonts/'+n+'-'+weight+'.ttf")',{weight:String(weight)});
   document.fonts.add(await face.load())
  })).catch(e=>{cache.delete(n);throw e});
  cache.set(n,result)
 }
 if(cache.has(n))return cache.get(n);
 const ext=['bodoni-moda','caveat','playfair-display','nunito'].includes(n)||fantasy.some(([,key])=>key===n)?'ttf':'woff2';
 const face=new FontFace(alias(n),'url("fonts/'+n+'.'+ext+'")',{weight:'100 900'});
 const ready=face.load().then(f=>document.fonts.add(f)).catch(e=>{cache.delete(n);throw e});
 cache.set(n,ready);return ready
 }
 const exports=[...document.querySelectorAll('#save,#type,#overlay')];let version=0;
 async function update(){
 let ticket=++version,option=select.selectedOptions[0],files=option?.dataset.files?.split(' ')||[];
 window.KomaFontsBusy=!!files.length;preview.hidden=!files.length;
 exports.forEach(b=>b.disabled=!!files.length);
 sample.textContent='';note.textContent='Loading typeface…';
 try{
 // Don't discard a working embedded font if the optional Japanese fallback is offline.
 if(userFonts.has(files[0]))await Promise.allSettled(files.slice(1).map(load));
 else await Promise.all(files.map(load));
 if(Lettering.fonts.includes(option?.value))await Lettering.ready([{font:option.value}]);
 if(ticket!==version)return;
 sample.style.font='400 23px/1.65 '+option.value;sample.textContent=option.dataset.example?option.dataset.example+'　月夜':'WINTER　冬の光';
 note.textContent=option.dataset.example?option.text+' / Kaisei Decol':files.map(f=>f.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ')).join(' / ');
 }catch{
 if(ticket!==version)return;
 select.selectedIndex=0;note.textContent='Font unavailable. Default restored. Try selecting it again.';
 }
 window.KomaFontsBusy=false;exports.forEach(b=>b.disabled=false);redraw()
 }
 select.addEventListener('change',update);update()
}

