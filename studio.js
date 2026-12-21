(()=>{
const nodes=new Map([...document.querySelectorAll("[id]")].map(e=>["#"+e.id,e]));
const q=s=>document.querySelector(s)||nodes.get(s),el=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;if(txt)e.textContent=txt;return e};
const main=q('main'),aside=q('aside'),canvas=q('main canvas'),type=q('#gallery'),duo=q('#avatar'),frames=q('#qaInk'),mosaic=q('#words');
const blank=!!window.KomaModel?.blank;
const top=el('div','topbar'),stage=el('div','stage'),tools=el('div','toolstrip'),body=el('div','toolbody'),save=q('#save'),size=q('#aspect').closest('label'),note=[...aside.querySelectorAll('small')].find(e=>e.textContent.includes(' × '));
const icon=window.KomaIcon;
const home=el('a','exit navLink');home.href='./';home.setAttribute('aria-label','Home');home.title='Home';
home.append(icon('home'),el('span','','KOMA.'));
if(type)q('.galleryBar a').prepend(icon('home'));
let title=q('aside h1,aside h2'),expand=el('button','expand');expand.append(icon('expand'));
expand.setAttribute('aria-label','Enlarge preview');expand.title='Enlarge preview';
save.classList.add('primary');
save.replaceChildren(icon('download'),'Export');save.setAttribute('aria-haspopup','dialog');
top.append(type?q('#back'):home,title,expand,save);
const artboard=el('div','artboard');artboard.append(canvas);stage.append(artboard);
if(!type)q('header')?.remove();
main.classList.add('workspace');
// Keep the project stack separate from the scrollable editing tools.
const toolButtons=[];
let previousTool=0,previousScroll=0;
const panes=['Photos','Text','Style','Size','Layers','Elements','Templates'].map((name,i)=>{
 const panel=el('div','pane'),b=el('button','tool',name);
 b.prepend(icon(i===5?'elements':i===6?'grid':name.toLowerCase()));
 panel.id='pane'+i;b.setAttribute('aria-controls',panel.id);
 toolButtons.push(b);
 if(i===4){
  b.className='layerToggle';b.title=name;b.setAttribute('aria-label',name);
  b.replaceChildren(icon('layers'));stage.append(b);
  panel.setAttribute('role','region');panel.setAttribute('aria-label','Project layers');
  b.onclick=()=>{
   if(main.classList.contains('large')){enlarge();switchTool(4)}
   else if(!panel.hidden)closeLayers();
   else switchTool(4)
  }
 }else{b.onclick=()=>switchTool(i);tools.append(b)}
 body.append(panel);return panel
});
tools.setAttribute('role','group');tools.setAttribute('aria-label','Editor tools');
const [photos,text,style,format]=panes;
main.dataset.view=blank?'blank':type?'type':duo?'duo':frames?'frames':mosaic?'collage':'portrait';
function switchTool(i){
 if(i===4&&panes[4].hidden){
  previousTool=panes.findIndex(p=>!p.hidden);previousScroll=body.scrollTop
 }
 panes.forEach((p,n)=>{
  p.hidden=i!==n;toolButtons[n].setAttribute(n===4?'aria-expanded':'aria-pressed',i===n)
 });
 body.scrollTop=0;
 if(i===4){window.openLayerList?.();return}
 const b=toolButtons[i];
 if(tools.clientWidth&&tools.scrollWidth>tools.clientWidth){
  const rect=b.getBoundingClientRect(),bar=tools.getBoundingClientRect();
  if(rect.left<bar.left||rect.right>bar.right)tools.scrollLeft+=rect.left-bar.left-(bar.width-rect.width)/2
 }
}
function closeLayers(){
 switchTool(previousTool);body.scrollTop=previousScroll;
 toolButtons[4].focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!main.hidden&&!panes[4].hidden&&!main.classList.contains('large')&&!document.querySelector('dialog[open]'))closeLayers()
});
const group=el('div','context');
function moveRange(to,first,last){
 const list=[];for(let n=first;n;n=n.nextElementSibling){list.push(n);if(n===last)break}
 to.append(...list)
}
const upload=(b)=>b.classList.add('upload');
const hint=(into,s)=>into.append(el('small','tip',s));
const font=q('#font').closest('label');
note.textContent='The preview updates as you change the ratio. Check the crop before exporting.';
const outputSettings=el('button','outputSettings'),summary=el('small','outputSummary');
const settingsLabel=el('span','','Export settings');
settingsLabel.append(summary);
outputSettings.append(icon('tune'),settingsLabel);outputSettings.setAttribute('aria-haspopup','dialog');
format.append(size,note,outputSettings);
const overlay=q('#overlay,#type');
if(overlay){overlay.replaceChildren(icon('layers'),'Text & graphics only');overlay.setAttribute('aria-haspopup','dialog');format.append(overlay)}
if(overlay)hint(format,'Export a transparent PNG without photos.');
if(blank){

 style.append(font,q('.fontSample'),q('#backgroundOptions'));
 note.textContent='Changing the ratio keeps your layers. Check their positions before exporting.';
}else if(type){
 const single=q('#single'),fields=q('#fields');
 group.append(q('#prev').parentElement);
 photos.append(q('#layer'),single,q('#collageTools'));single.open=true;
 text.append(fields);style.append(font,font.nextElementSibling,q('#reverse').closest('.line'),q('#idol'),q('#border').parentElement);
 upload(q('#add'));upload(q('#more'));
 hint(text,'Edited text follows you across layouts. Extra fields return when a layout has room.');
 const check=q('#collage');
 check.addEventListener('change',()=>{if(!check.checked)single.open=true});

 const back=q('#back'),original=back.onclick;
 back.replaceChildren(icon('grid'),el('span','','Gallery'));
 back.classList.add('navLink');back.setAttribute('aria-label','Gallery');back.title='Gallery';
 const update=()=>{
   if(main.hidden)return;
   body.scrollTop=0;
   if(!history.state?.editing)history.pushState({editing:true},'','#edit')
 };
 new MutationObserver(update).observe(main,{attributes:true,attributeFilter:['hidden']});
 back.onclick=()=>history.state?.editing?history.back():original();
 window.addEventListener('popstate',()=>{if(!history.state?.editing){if(main.classList.contains('large'))enlarge();original();requestAnimationFrame(()=>q('#tiles button[data-last]')?.focus())}else if(main.hidden)q('#tiles').children[last]?.click()});
 let last=0;
 q('#tiles').addEventListener('click',e=>{let b=e.target.closest('button');if(b)last=[...q('#tiles').children].indexOf(b)});
 new MutationObserver(()=>{const n=parseInt(title.textContent);if(n)last=(n-1)%9}).observe(title,{childList:true});
 new MutationObserver(()=>{if(main.hidden&&q('#tiles').children[last])q('#tiles').children[last].dataset.last='1'}).observe(q('#tiles'),{childList:true});
 if(history.state?.editing)history.replaceState(null,'',location.pathname+location.search);
}else if(mosaic){
 const controls=q('#controls'),tabs=controls.querySelectorAll('.tab');
 tabs.forEach(t=>t.hidden=false);controls.querySelector('nav').remove();
 photos.append(controls);controls.prepend(q('#batch').parentElement,q('#note'));controls.append(q('#hint'));upload(q('#batch'));
 text.append(tabs[1]);style.append(tabs[2]);
 const boxes=q('#tiles');q('#fit').parentElement.after(boxes);
 q('#random').after(q('#info'));
 q('#random').before(q('#hint'));
}else if(duo){
 group.append(q('aside nav'));
 moveRange(photos,q('#photo').parentElement,q('#reset').parentElement.nextElementSibling);
 text.append(q('#name').closest('details'));
 moveRange(style,q('#accent').closest('.row'),q('#flowers').closest('label'));upload(q('#photo'))
}else if(frames){
 group.append(q('aside nav'));
 moveRange(photos,q('#file'),q('#zoom').parentElement);upload(q('#add'));
 hint(photos,'Drag to reframe. Hold a photo for 0.5 seconds, then drag to another frame to swap or move.');
 moveRange(text,q('#lead').parentElement,q('#reply').parentElement);
 const colors=q('#qaInk').closest('section');
 text.prepend(q('#headline').parentElement);
 style.append(font,font.nextElementSibling,colors,q('#idol'),q('#typeOn').parentElement);
 canvas.setAttribute('aria-label','Five Frames preview')
}else{
 moveRange(photos,q('#file'),q('#zoom').parentElement);upload(q('#photo'));if(q('#iki'))photos.append(q('#iki'));
 text.append(q('aside nav'),q('#work'),q('#style').closest('details'));
 const row=font.parentElement;
 style.append(row,row.nextElementSibling,q('#idol'),q('#decor').parentElement)
}
// Put common controls in the same place across template families.
const sample=style.querySelector('.fontSample');
style.prepend(font,...(sample?[sample,q('.fontImport')]:[]),q('#idol'));
const zoom=q('#zoom')?.parentElement;
if(frames)q('#add').parentElement.className='row';
if(duo)q('#target').parentElement.before(q('#error'));
if(!blank&&!frames&&!duo&&!mosaic&&!type)zoom.after(q('#photoNote'));
if(type)zoom.after(q('#single small'));
aside.replaceChildren(tools,group,body);main.replaceChildren(top,stage,aside);
switchTool(blank||type?1:0);
// Keep the original array of template inputs stable for existing .koma projects.
function pageInput(id,type){
 const input=el('input','');input.hidden=true;input.type=type;input.id=id;
 if(type==='color')input.value='#ffffff';
 format.append(input);input.oninput=()=>window.KomaModel.repaint();return input
}
const alpha=q('#transparent')||pageInput('transparent','checkbox');
const paper=q('#backdrop')||q('#paper')||pageInput('pageColor','color');
paper.addEventListener('input',()=>alpha.checked=false,true);
function restorePage(state){
 if(blank)return;
 alpha.checked=!!state.page?.[0];
 if(state.page)paper.value=state.page[1];
 else if(paper.id==='pageColor')paper.value='#ffffff'
}
function enlarge(){
 const large=main.classList.toggle('large');expand.replaceChildren(icon(large?'shrink':'expand'));
 expand.title=large?'Close enlarged preview':'Enlarge preview';expand.setAttribute('aria-label',expand.title);
 expand.setAttribute('aria-pressed',large)
}
expand.onclick=enlarge;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&main.classList.contains('large'))enlarge()});
function ratio(){artboard.style.setProperty('--shape',canvas.width/canvas.height)}
new MutationObserver(ratio).observe(canvas,{attributes:true,attributeFilter:['width','height']});ratio();
let dirty=false;
const warn=e=>{e.preventDefault();e.returnValue=true};
function edited(){if(!dirty){dirty=true;window.addEventListener('beforeunload',warn)}}
function toast(message,inline=false){
 main.querySelector('.toast')?.remove();
 const msg=el('div','toast',message);msg.setAttribute('role','status');(inline?stage:main).append(msg);setTimeout(()=>msg.remove(),inline?2000:3500)
}
let projects;
const exporter=KomaExport({
 project:()=>projects,
 model:window.KomaModel,summary,overlay:!!overlay,
 complete({only,format}){
  toast(format+' download started')
 },
 showPhotos(){if(main.classList.contains('large'))enlarge();switchTool(0)}
});
function openExport(only=false){
 if(save.disabled||busy()||window.KomaFontsBusy||pendingPhotos){toast('Wait for loading to finish');return}
 exporter.open(only)
}
save.onclick=outputSettings.onclick=()=>openExport();
if(overlay)overlay.onclick=()=>openExport(true);
q('#aspect').addEventListener('change',exporter.update);
window.addEventListener('pageshow',exporter.update);
window.addEventListener('storage',exporter.update);
// Snapshot editable data only. Reuse decoded photo references across steps.
const model=window.KomaModel;
const alignment=KomaAlignment(artboard,expand);
Layers.init(canvas,panes[4],model,alignment,()=>window.recordEdit?.(),toast);
let pendingPhotos=0;
for(const field of aside.querySelectorAll('input[type=file]')){
 const read=field.onchange;
 if(read)field.onchange=async function(event){
  pendingPhotos++;
  try{await read.call(this,event)}
  finally{pendingPhotos--;queue()}
 }
}

const undo=el('button','history'),redo=el('button','history redo');
undo.append(icon('undo'));redo.append(icon('redo'));
undo.title='Undo (Ctrl+Z)';redo.title='Redo (Ctrl+Shift+Z)';
undo.setAttribute('aria-label','Undo');redo.setAttribute('aria-label','Redo');
expand.before(undo,redo);
const controls=('aspect font '+model.controls).split(' ').map(id=>q('#'+id));
const before=[],after=[],imageIds=new WeakMap();
let serial=0,restoring=false,typing=null,when=0,session=0,lastSession=-1;
function copy(value){
 if(Array.isArray(value))return value.map(copy);
 if(value&&Object.getPrototypeOf(value)===Object.prototype)
  return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,copy(v)]));
 return value
}
function snapshot(){
 const state={layers:copy(Layers.read()),data:copy(model.read()),inputs:controls.map(e=>e.type==='checkbox'?e.checked:e.value)};
 if(!blank)state.page=[alpha.checked,paper.value];
 const key=JSON.stringify(state,(_,v)=>{
  if(v instanceof HTMLImageElement||(typeof ImageBitmap!=="undefined"&&v instanceof ImageBitmap)){
   if(!imageIds.has(v))imageIds.set(v,++serial);
   return {image:imageIds.get(v)}
  }
  return v
 });
 return {state,key,context:model.context(),active:Layers.selected()?.name}
}
let current=type?null:snapshot();
function buttons(){undo.disabled=!before.length;redo.disabled=!after.length}
buttons();
function busy(){return q('#collageTools')?.disabled||q('#controls')?.disabled}
function record(e){
 if(restoring||main.hidden||busy())return;
 const next=snapshot();
 if(!current){current=next;projects?.changed();return}
 if(next.key===current.key){current.context=next.context;return}
 const field=e?.target,now=performance.now();
 const continuous=field?.matches('textarea,#layerPercent,input[type=text],input:not([type]),input[type=range],input[type=color]')||field?.type==='text';
 if(!continuous||typing!==field||session!==lastSession||now-when>1100){
  before.push(current);if(before.length>40)before.shift()
 }
 typing=continuous?field:null;when=now;lastSession=session;
 current=next;after.length=0;buttons();projects?.changed()
}
// Let native pointerdown select the tile. Delay movement only within tap slop.
function enableSwap(canvas,adapter){
 let press=null;
 const overlay=el('canvas','swapOverlay'),tag=el('div','swapTag');
 tag.setAttribute('role','status');overlay.setAttribute('aria-hidden','true');
 const ctx=overlay.getContext('2d');
 const ready=()=>!busy()&&!Layers.read().some(l=>l.name==='Photos'&&(l.hidden||l.locked));
 function clear(){
  if(!press)return;
  clearTimeout(press.timer);press=null;overlay.remove();tag.remove();
  canvas.classList.remove('swapping')
 }
 function track(e){
  const p=press,r=canvas.getBoundingClientRect();
  const x=e.clientX-r.left,y=e.clientY-r.top;
  const dest=x>=0&&y>=0&&x<r.width&&y<r.height?adapter.hit(e):-1;
  ctx.clearRect(0,0,overlay.width,overlay.height);
  function mark(i,color){
   ctx.save();ctx.scale(overlay.width/p.w,overlay.height/p.h);
   const path=adapter.path(i);
   ctx.fillStyle=color+'44';ctx.fill(path);ctx.lineWidth=4*p.w/r.width;ctx.strokeStyle=color;ctx.stroke(path);ctx.restore()
  }
  mark(p.from,'#86adff');
  if(dest>=0&&dest!==p.from)mark(dest,'#40f3c2');
  tag.textContent=dest<0?'Release to cancel':dest===p.from?'Drag to another box':(adapter.filled(dest)?'Swap with ':'Move to ')+(dest+1);
  tag.style.left=Math.max(85,Math.min(innerWidth-85,e.clientX))+'px';
  tag.style.top=(e.clientY<75?e.clientY+35:e.clientY-58)+'px';
  return dest
 }
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!ready()||!adapter.enabled())return;
  const from=adapter.hit(e);
  if(from<0||!adapter.filled(from))return;
  clear();
  const [w,h]=adapter.size();
  const p=press={id:e.pointerId,x:e.clientX,y:e.clientY,from,w,h};
  p.timer=setTimeout(()=>{
   if(!ready()||!adapter.enabled()||!canvas.hasPointerCapture(p.id))return clear();
   p.active=true;adapter.stop();
   const rect=canvas.getBoundingClientRect();
   overlay.width=Math.round(rect.width*2);overlay.height=Math.round(rect.height*2);
   Object.assign(overlay.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
   document.body.append(overlay,tag);canvas.classList.add('swapping');track(e)
  },500)
 });
 canvas.addEventListener('pointermove',e=>{
  if(!press||press.id!==e.pointerId)return;
  if(!press.active&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>7){clear();return}
  e.stopImmediatePropagation();
  if(press.active)track(e)
 },true);
 canvas.addEventListener('pointerup',e=>{
  if(!press||press.id!==e.pointerId)return;
  const from=press.from,to=press.active&&ready()&&adapter.enabled()?track(e):-1;
  clear();
  if(to>=0&&to!==from){adapter.swap(from,to);Layers.protect();edited();record()}
 },true);
 for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(press?.id===e.pointerId)clear()});
 window.addEventListener('blur',clear);window.addEventListener('resize',clear);
 document.addEventListener('keydown',e=>{if(press&&(e.key==='Escape'||e.ctrlKey||e.metaKey))clear()});
 document.addEventListener('pointerdown',()=>{if(press){adapter.stop();clear()}},true)
}
if(model.swap)enableSwap(canvas,model.swap);
window.recordEdit=()=>record();
document.addEventListener('pointerdown',()=>session++,true);
document.addEventListener('focusout',()=>typing=null);
for(const name of ['click','input','change'])document.addEventListener(name,e=>{
 if(e.target.matches('select,input[type=checkbox]')&&name!=='change')return;
 if(!e.target.closest('main,#tiles')||e.target.closest('.history')||e.target.type==='file')return;
 record(e)
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>record());
function step(from,to){
 if(main.hidden||busy()||!from.length)return;
 stage.querySelector('.toast')?.remove();
 restoring=true;typing=null;
 try{
  to.push(current);current=from.pop();
  const {state,context}=current;
  const resized=controls[0].value!==state.inputs[0],fontChanged=controls[1].value!==state.inputs[1];
  controls.forEach((e,i)=>e[e.type==='checkbox'?'checked':'value']=state.inputs[i]);restorePage(state);
  if(resized)controls[0].onchange();
  model.restore(copy(state.data),context);Layers.restore(copy(state.layers),current.active);
  if(fontChanged)controls[1].dispatchEvent(new Event('change'));
  q('#idol .dest')?.dispatchEvent(new Event('change'));
  exporter.update();edited();buttons();projects?.changed()
 }finally{restoring=false}
}
undo.onclick=()=>step(before,after);redo.onclick=()=>step(after,before);
document.addEventListener('keydown',e=>{
 if(main.hidden||document.querySelector('dialog[open]')||e.isComposing||!(e.ctrlKey||e.metaKey)||e.altKey)return;
 const key=e.key.toLowerCase();
 if(key!=='z'&&key!=='y')return;
 e.preventDefault();(key==='y'||e.shiftKey?redo:undo).click()
});

// Keep visible slider values in sync with direct drags, undo and panel changes.
function values(){
 for(const e of aside.querySelectorAll('input[type=range]:not([data-fx])')){
  const l=e.closest('label');if(!l)continue;
  const n=Number(e.value);
  const value=['zoom','crop'].includes(e.id)?Number(n.toFixed(2))+'×':
   ['gap','count','space'].includes(e.id)?String(n):n+'%';
  if(l.dataset.value!==value)l.dataset.value=value;
  e.setAttribute('aria-valuetext',value)
 }
}
let pending=0;
function queue(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;values()})}
for(const event of ['input','change','click','pointerdown'])document.addEventListener(event,queue);
window.addEventListener('load',queue);
values();
KomaViewport(stage,artboard,canvas);
projects=KomaFiles.init({
 main,title,canvas,model,toast,edited,
 view:mosaic&&location.search.includes('diamond')?'diamond':main.dataset.view,
 saved(){dirty=false;window.removeEventListener('beforeunload',warn)},
 snapshot(){const {state,context,active}=snapshot();return {state,context,active}},
 restore(data){
  const {state,context,active}=data;
  if(state.inputs.length!==controls.length)throw Error('Different editor version');
  restoring=true;
  try{
   controls.forEach((e,i)=>e[e.type==='checkbox'?'checked':'value']=state.inputs[i]);restorePage(state);
   if(controls[0].value)controls[0].onchange();
   model.restore(state.data,context);
   Layers.restore(state.layers,active);
   controls[1].dispatchEvent(new Event('change'));
   window.syncPalette?.();exporter.update();values();
   before.length=after.length=0;current=snapshot();buttons()
  }finally{restoring=false}
 }
});
if(window.visualViewport){
 const resize=()=>{main.style.setProperty('--vh',visualViewport.height+'px');main.classList.toggle('typing',visualViewport.height<innerHeight*.78)};
 if(window===window.top){visualViewport.addEventListener('resize',resize);resize()}
}
})();

