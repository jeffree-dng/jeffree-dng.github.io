// Shared tools. Project data lives in Layers and the studio snapshot.
(()=>{
 const $=id=>document.getElementById(id),q=s=>document.querySelector(s);
 const el=(name,cls='',text='')=>{const n=document.createElement(name);n.className=cls;n.textContent=text;return n};
 const btn=(name,run,cls='')=>{const b=el('button',cls,name);b.type='button';b.onclick=run;return b};
 const press=(b,on)=>b.setAttribute('aria-pressed',!!on);
 const dispatch=(n,key)=>n.dispatchEvent(new Event(key,{bubbles:true}));
 const body=q('.toolbody'),stack=$('stack');
 const [photo,text,,format,layers,shapes,templates]=Array.from(body.querySelectorAll('.pane'));
 const show=i=>{if(i!==4||layers.hidden)q('[aria-controls=pane'+i+']').click()};
 function segment(name,labels,onChange){
  const row=el('div','segments');
  row.setAttribute('role','group');row.setAttribute('aria-label',name);
  labels.forEach((label,i)=>row.append(btn(label,()=>onChange(i))));
  row.set=i=>Array.from(row.children).forEach((b,j)=>press(b,i===j));
  row.set(0);return row
 }
 // Page color stays independent of foreground colors and the selected layer.
 const paper=$('backdrop')||$('paper')||$('pageColor'),alpha=$('transparent');
 const bg=el('section','pageSwatches'),colors=['#ffffff','#000000','transparent'];
 const pageChoices=segment('Background',['White','Black','Transparent'],i=>{
  if(i===2){alpha.checked=true;dispatch(alpha,'input');dispatch(alpha,'change')}
  else{paper.value=colors[i];dispatch(paper,'input')}
  window.syncPage();window.syncPalette()
 });
 const pageHead=el('div','pageHead');
 pageHead.append(el('strong','','Background'),btn('Custom color',()=>{
  palette.querySelector('.dest').value='#'+paper.id;window.openPaint()
 }));
 bg.append(pageHead,pageChoices,el('small','','Behind photos and layers. PNG and WebP keep transparency. JPEG uses white.'));
 format.prepend(bg);
 const pageBtn=btn('',()=>{show(3);body.scrollTop=0},'pageButton');
 pageBtn.title='Canvas background';pageBtn.setAttribute('aria-label',pageBtn.title);
 pageBtn.append(el('i'));
 let lastBackground;
 window.syncPage=()=>{
  const value=alpha.checked?'transparent':paper.value;
  if(value===lastBackground)return;
  lastBackground=value;pageChoices.set(colors.indexOf(value));
  pageBtn.firstChild.style.backgroundColor=value;
  pageBtn.classList.toggle('clearPage',alpha.checked)
 };
 window.syncPage();
 const bar=el('div','paintBar'),quick=el('div','quickColors'),palette=$('idol');
 bar.setAttribute('role','group');bar.setAttribute('aria-label','Color palette');
 window.openPaint=()=>{
  show(2);palette.open=true;window.syncPalette();
  palette.scrollIntoView({block:'start'})
 };
 const paintBtn=btn('',window.openPaint,'paintButton'),paintLabel=el('span');
 paintBtn.append(KomaIcon('style'),paintLabel);
 bar.append(paintBtn,quick,pageBtn);body.before(bar);
 const dots=[];
 window.renderBar=()=>{
  quick.replaceChildren();dots.length=0;
  for(const b of palette.querySelectorAll('.chips button')){
   const dot=btn('',()=>b.click(),'quickDot');dot.title=b.title;dot.setAttribute('aria-label',b.title);
   dot.style.setProperty('--color',b.dataset.hex);dot.dataset.hex=b.dataset.hex;
   quick.append(dot);dots.push(dot)
  }
 };
 window.paintStatus=(to,value,locked)=>{
  const target=to.selectedOptions[0]?.textContent||'Color';
  paintBtn.title='Color palettes · '+target;paintBtn.setAttribute('aria-label',paintBtn.title);
  paintLabel.textContent=target.replace('Added text','Text').replace('Selected text group','Group').replace('Effect color ','Ink ').replace('Background','Page');
  paintBtn.style.setProperty('--current',value);
  for(const b of dots){press(b,b.dataset.hex===value);b.disabled=locked}
 };
 window.renderBar();window.syncPalette(true);

 // Text controls are shared by regular and styled text layers.
 const addRow=$('addText').parentElement,editor=el('fieldset','textBox'),words=$('layerWords');
 if(!KomaModel.blank){
  $('addText').prepend(KomaIcon('text'));$('addImage').prepend(KomaIcon('photos'));
  $('addText').classList.add('primary')
 }
 $('addImage').classList.add('freePhoto');
 const imageOptions=el('section','imageOptions'),photoTools=el('div','photoTools');
 const imageHead=el('div','imageHead'),imageName=el('label','','Image layer');
 const imagePick=el('select');imagePick.id='imagePick';imageName.htmlFor=imagePick.id;
 imagePick.onchange=()=>{if(imagePick.value)Layers.choose(imagePick.value)};
 imageHead.append(imagePick,$('replaceLayer'));
 imageOptions.append(imageName,imageHead,photoTools);
 const hint=el('small','freeHint','Drag the corner to resize. Drag the right or bottom dot to stretch the image.');
 photo.prepend($('addImage'),imageOptions,hint);
 // Keep one set of property and effect inputs for previews, undo and saved projects.
 const props=$('extraProps'),effects=$('effects'),styleSlot=document.createComment('Layer effects');
 effects.before(styleSlot);
 const imageEdit=btn('Edit image',()=>show(0),'imageEdit');
 imageEdit.prepend(KomaIcon('photos'));
 let textEffectsOpen=false,imageEffectsOpen=true;
 function syncImageTools(l,many){
  const image=!!l?.photo&&!many;
  const images=Layers.read().filter(item=>item.photo&&!item.group);
  imageOptions.hidden=!images.length;
  photoTools.hidden=!image;
  hint.hidden=image;
  imageEdit.hidden=!image;
  imagePick.replaceChildren(...images.map(item=>new Option(item.name,item.name)));
  if(!image)imagePick.prepend(new Option('Select an image…',''));
  imagePick.value=image?l.name:'';
  if(image&&props.parentElement!==photoTools){
   textEffectsOpen=effects.open;
   photoTools.append(props,effects);
   effects.open=imageEffectsOpen
  }else if(!image&&props.parentElement===photoTools){
   imageEffectsOpen=effects.open;
   details.insertBefore(props,$('editEffects'));
   styleSlot.after(effects);
   effects.open=textEffectsOpen
  }
  $('editEffects').hidden=image;
  effects.querySelector('select').parentElement.hidden=image
 }
 addRow.append($('addLetter'));text.prepend(addRow,editor);
 const direction=segment('Writing direction',['Horizontal','Vertical'],i=>{
  const l=Layers.selected();
  if(!!l.vertical===!!i)return;
  l.vertical=!!i;delete l.wrapEm;
  Layers.update()
 });
 const align=segment('Text alignment',['Left','Center','Right'],i=>{
  Layers.selected().justify=i;Layers.update()
 });
 const spacing=el('section','textSpacing'),spacingHead=el('div','spacingHead');
 const fields=new Map();
 spacingHead.append(el('strong','','Spacing'),btn('Reset',()=>{
  const l=Layers.selected();
  for(const key of fields.keys())delete l[key];
  Layers.update()
 }));
 spacing.append(spacingHead);
 for(const [key,id,name,min,max] of [
  ['tracking','letterSpacing','Letter spacing',-25,150],
  ['wordGap','wordSpacing','Word spacing',-20,200],
  ['leading','lineSpacing','Line spacing',-60,200]
 ]){
  const row=el('div','spacingRow'),label=el('label','',name),slider=el('input');
  Object.assign(slider,{type:'range',id,min,max,step:1,value:0});
  slider.oninput=()=>{
   const l=Layers.selected();
   if(!l?.custom||l.locked||l.hidden||l.photo||l.shape)return;
   l[key]=+slider.value;label.dataset.value=slider.value+'%';
   KomaModel.repaint()
  };
  function nudge(sign){
   const b=btn(sign>0?'+':'−',()=>{
    slider.value=+slider.value+sign;dispatch(slider,'input')
   });
   b.setAttribute('aria-label',(sign>0?'Increase ':'Decrease ')+name.toLowerCase());
   return b
  }
  label.htmlFor=id;label.dataset.value='0%';
  row.append(label,nudge(-1),slider,nudge(1));spacing.append(row);
  fields.set(key,{slider,label})
 }
 const note=el('small');
 const editStyle=btn('Font & effects',()=>show(2));
 const editPosition=btn('Position & size',()=>{show(4);setPanel(1)});
 const fast=el('div','line');fast.append(editStyle,editPosition);
 editor.append(words.parentElement,el('strong','','Direction'),direction,el('strong','','Alignment'),align,note,spacing,fast);
 const intro=el('small','textHint','Select a text box on the canvas or add one to set direction and alignment.');
 editor.after(intro);
 if(!KomaModel.blank){
  const fields=el('div','templateHeading'),choices=el('div','fieldChoices');
  const copy=btn('Copy to box',()=>{
   choices.replaceChildren();
   choices.hidden=!choices.hidden;copy.setAttribute('aria-expanded',!choices.hidden);
   if(choices.hidden)return;
   const inputs=text.querySelectorAll('input:not([type]),input[type=text],textarea:not(#layerWords)');
   for(const input of inputs){
    if(!input.value.trim()||input.disabled||input.closest('[hidden]'))continue;
    const field=btn(input.value,()=>{
     choices.hidden=true;copy.setAttribute('aria-expanded','false');
     Layers.add({text:input.value,wrapEm:10});body.scrollTop=0;words.select()
    });
    field.title=input.value;choices.append(field)
   }
   if(!choices.children.length)choices.append(el('small','','Select a template section with unlocked text first.'))
  });
  choices.hidden=true;copy.setAttribute('aria-expanded','false');
  fields.append(el('strong','','Template text'),copy);intro.after(fields,choices);
  text.addEventListener('click',e=>{
   if(e.target!==copy){choices.hidden=true;copy.setAttribute('aria-expanded','false')}
  })
 }
 // Keep custom text independent from fixed template fields.
 const isBox=l=>!!(l?.custom&&!l.photo&&!l.shape);
 const focusLayer=el('div','selectionLabel');
 const toText=btn('Edit text',()=>{show(1);words.focus({preventScroll:true})},'toText');
 let previous,multiple;
 window.syncTools=many=>{
  multiple=many;
  const l=Layers.selected(),vertical=!!l?.vertical,box=isBox(l)&&!many;
  syncImageTools(l,many);
  editor.hidden=!box;intro.hidden=box;toText.hidden=!box;
  editor.disabled=toText.disabled=!!(l?.locked||l?.hidden);
  if(box){
   direction.set(+vertical);align.set(l.justify??1);
   for(const [key,{label,slider}] of fields){
    slider.value=l[key]||0;label.dataset.value=slider.value+'%'
   }
   const labels=vertical?['Top','Middle','Bottom']:['Left','Center','Right'];
   labels.forEach((label,i)=>align.children[i].textContent=label);
   note.textContent=vertical?'Enter starts a column on the left. Drag the top handle to set column height.':'Align lines inside the box. Drag the side handle to set its width.'
  }
  if(previous!==l){
   const dest=palette.querySelector('.dest');
   if(!box&&!l?.shape)dest.selectedIndex=0;
   window.syncPalette(true);previous=l
  }
  focusLayer.textContent=many?'Multiple layers':l?.shape?Elements.name(l.shape):l?.text?.trim()||l?.name||'No layer selected';
  arrange.disabled=!l||l.name==='Photos'||!!(l.locked||l.hidden);
  elementFocus.hidden=!l?.shape||many;
  if(l?.shape)elementName.textContent=Elements.name(l.shape);
  if(!l)filter.set(0)
 };

 // Searchable vector library. The same geometry is used for thumbnails and export.
 const search=el('input','shapeSearch');search.type='search';search.placeholder='Search elements';
 search.setAttribute('aria-label',search.placeholder);
 const elementFocus=el('div','elementFocus'),elementName=el('strong');
 elementFocus.append(elementName,btn('Edit layer',()=>{show(4);setPanel(1)}));
 const catalog=el('div','shapeCatalog');shapes.append(search,elementFocus,catalog);
 const groups=new Map();
 for(const item of Elements.items.values()){
  if(!groups.has(item.group))groups.set(item.group,[]);
  groups.get(item.group).push(item)
 }
 function library(){
  const query=search.value.trim().toLowerCase();
  catalog.replaceChildren();
  for(const [group,items] of groups){
   const hits=items.filter(item=>(group+' '+item.name+' '+item.id).toLowerCase().includes(query));
   if(!hits.length)continue;
   const section=el('section'),head=el('div','shapeHead'),row=el('div','shapeList');
   const more=btn('See all',()=>{
    const all=row.classList.toggle('all');more.textContent=all?'Show less':'See all';more.setAttribute('aria-expanded',all)
   });
   more.hidden=hits.length<=5||!!query;row.classList.toggle('all',!!query);
   head.append(el('strong','',group),more);
   for(const item of hits){
    const b=btn('',()=>{
     Layers.add({shape:item.id,size:group==='Lines'?42:27});
     for(const active of catalog.querySelectorAll('.lastShape'))active.classList.remove('lastShape');
     b.classList.add('lastShape')
    });
    b.dataset.shape=item.id;b.title=item.name;b.setAttribute('aria-label','Add '+item.name);
    const icon=el('canvas');icon.width=128;icon.height=110;
    Elements.sample(icon,item.id,'#e2ebff');b.append(icon);row.append(b)
   }
   section.append(head,row);catalog.append(section)
  }
  if(!catalog.children.length)catalog.append(el('small','','No elements found. Try “star”, “line” or “bubble”.'))
 }
 search.oninput=library;library();

 // Template family navigation and user-saved templates.
 const myTemplates=btn('My saved templates',()=>{
  $('projects').click();q('.projectTabs button:nth-child(2)').click()
 },'savedTemplates');
 myTemplates.prepend(KomaIcon('layers'));templates.append(myTemplates);
 if($('iki')){
  photo.append($('clearPortrait'));$('iki').lastElementChild.remove();templates.append($('iki'))
 }
 if($('back'))templates.append(btn('Browse typography layouts',()=>$('back').click(),'savedTemplates'));
 const links=el('div','templateLinks');
 for(const [file,title,icon] of [
  ['blank','Blank canvas','plus'],['portrait','Portrait','portrait'],['frames','Five frames','photos'],
  ['duo','Duo','collage'],['collage','Collage','grid'],['collage.html?style=diamond','Diamond','align'],
  ['typography','Typography','text'],['effects','Text effects','style']
 ]){
  const a=el('a','navLink',title);a.href=file.includes('?')?file:file+'.html';a.prepend(KomaIcon(icon));
  links.append(a)
 }
 templates.append(el('strong','templateHeading','Start a new design'),links);


 // Topmost first, with an independent arrange view for precise positioning.
 const switcher=segment('Position',['Layers','Arrange'],setPanel);
 switcher.classList.add('positions');
 const list=el('div','layersView'),details=el('div','arrangeView');
 const filter=segment('Show layers',['All','Overlapping'],i=>{
  filter.set(i);window.refreshStack()
 });
 const actions=$('layerActions'),arrange=el('fieldset','canvasAlign');
 arrange.append(el('strong','','Align to canvas'));
 for(const [axis,labels] of [['x',['Left','Center','Right']],['y',['Top','Middle','Bottom']]]){
  const row=el('div','line');
  labels.forEach((label,i)=>{
   const b=btn(label,()=>Layers.align(axis,i/2));b.title='Align to canvas · '+label;row.append(b)
  });
  arrange.append(row)
 }
 const close=btn('',()=>q('.layerToggle').click(),'closeLayers');
 close.append(KomaIcon('close'));close.setAttribute('aria-label','Close layers');close.title='Close layers';
 const layerHead=el('div','layerHead');layerHead.append(switcher,close);
 const above=el('div','stackTitle');above.append(filter,$('multiSelect'));
 list.append(above,stack);details.append(focusLayer,arrange,$('extraProps'),$('editEffects'));
 const common=el('div','commonActions');
 common.append($('raise').parentElement,toText,actions,$('delLayer'),$('layerTip'));
 layers.prepend(layerHead,imageEdit,list,details,common);
 window.openLayerList=()=>{filter.set(0);setPanel(0)};
 function setPanel(i){
  switcher.set(i);list.hidden=!!i;details.hidden=!i;body.scrollTop=0;
  if(!i)window.refreshStack()
 }
 const rows=new WeakMap();
 function thumb(row,l){
  const c=row.querySelector('canvas'),g=c.getContext('2d');
  g.clearRect(0,0,88,72);
  if(l.shape)Elements.sample(c,l.shape,l.color);
  else if(l.photo){
   const k=Math.min(88/l.photo.width,72/l.photo.height),w=l.photo.width*k,h=l.photo.height*k;
   g.drawImage(l.photo,(88-w)/2,(72-h)/2,w,h)
  }else if(l.name==='Photos'){
   const c0=q('.stage canvas'),k=Math.min(88/c0.width,72/c0.height),w=c0.width*k,h=c0.height*k;
   g.drawImage(c0,(88-w)/2,(72-h)/2,w,h)
  }else{
   g.font='bold 43px '+(l.fixedFont||$('font').value||'sans-serif');
   g.fillStyle=l.color||'#e3edff';g.textBaseline='middle';g.textAlign='center';
   g.fillText(Array.from(l.text?.trim()||'Aa').slice(0,2).join(''),44,36,78)
  }
 }
 window.decorateRow=(row,l)=>{
  rows.set(row,l);
  const grab=btn('',null,'layerGrip');
  grab.title='Drag to reorder '+l.name;grab.setAttribute('aria-label',grab.title);grab.disabled=l.locked;
  grab.onkeydown=e=>{
   if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
   e.preventDefault();
   Layers.reorder(l,Layers.read().indexOf(l)+(e.key==='ArrowUp'?1:-1));
   stack.querySelector('.is-active .layerGrip')?.focus()
  };
  const preview=el('canvas','layerMini');preview.width=88;preview.height=72;
  preview.onclick=()=>row.firstChild.click();
  row.append(preview,grab)
 };
 window.refreshStack=()=>{
  if(layers.hidden||list.hidden||!stack.children.length)return;
  const active=Layers.selected(),a=Layers.bounds(active),overlap=filter.lastChild.getAttribute('aria-pressed')==='true';
  for(const row of stack.children){
   const l=rows.get(row);if(!l)continue;
   const b=overlap&&Layers.bounds(l);
   const hide=overlap&&l!==active&&!(a&&b&&b.x<a.r&&b.r>a.x&&b.y<a.b&&b.b>a.y);
   if(row.hidden!==hide)row.hidden=hide;
   if(hide)continue;
   if(l===active&&l.custom&&!l.photo){
    const key=[l.color,l.text,l.fixedFont].join('|');
    if(row.dataset.key!==key){
     row.dataset.key=key;thumb(row,l);
     if(!l.shape)row.firstChild.textContent=l.text?.trim()||l.name;
     if(!multiple)focusLayer.textContent=l.shape?Elements.name(l.shape):l.text?.trim()||l.name
    }
   }else if(!row.dataset.drawn){row.dataset.drawn='1';thumb(row,l)}
  }
 };
 setPanel(0);
 let drag=null,scrollFrame;
 function aim(){
  if(!drag)return;
  const {x,y,row}=drag;
  const over=document.elementFromPoint(x,y)?.closest('.layerRow');
  if(drag.over!==over){
   drag.over?.classList.remove('dropAbove','dropBelow');
   drag.over=over;
   if(over&&over!==row)over.classList.add(over.offsetTop<row.offsetTop?'dropAbove':'dropBelow')
  }
 }
 function scroll(){
  if(!drag)return;
  const r=body.getBoundingClientRect(),y=drag.y;
  if(y<r.top+36||y>r.bottom-36){body.scrollTop+=y<r.top+36?-8:8;aim()}
  scrollFrame=requestAnimationFrame(scroll)
 }
 stack.onpointerdown=e=>{
  if(!e.target.closest('.layerGrip:enabled')||drag||e.button!==0)return;
  const row=e.target.closest('.layerRow');
  e.preventDefault();stack.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,row,x:e.clientX,y:e.clientY};
  row.classList.add('dragging');scroll()
 };
 stack.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;drag.x=e.clientX;drag.y=e.clientY;aim()
 };
 stack.onpointerup=stack.onpointercancel=stack.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return;
  const {row,over}=drag;drag=null;cancelAnimationFrame(scrollFrame);
  row.classList.remove('dragging');over?.classList.remove('dropAbove','dropBelow');
  if(e.type==='pointerup'&&over&&over!==row){
   if(Layers.reorder(rows.get(row),Layers.read().indexOf(rows.get(over)))===false)
    $('layerTip').textContent='Unlock the layer before moving through it.'
  }
 };
 // Touch moves a slider relative to its starting value. Taps and vertical swipes never seek.
 let gesture;
 const range='input[type=range]:enabled';
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.target.matches(range)||gesture)return;
  const input=e.target;
  e.preventDefault();input.setPointerCapture(e.pointerId);
  gesture={input,id:e.pointerId,x:e.clientX,y:e.clientY,start:+input.value,span:Math.max(1,input.clientWidth-18)}
 },true);
 document.addEventListener('pointermove',e=>{
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.sliding&&!g.skip){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
   if(Math.abs(dy)>=Math.abs(dx)){
    g.skip=true;g.panel=g.input.parentElement;
    while(g.panel.parentElement&&!/auto|scroll/.test(getComputedStyle(g.panel).overflowY))g.panel=g.panel.parentElement;
    g.scrollTop=g.panel.scrollTop
   }else{
    g.sliding=true;g.slop=Math.sign(dx)*7
   }
  }
  if(g.skip){g.panel.scrollTop=g.scrollTop-dy;return}
  const input=g.input,old=input.value;
  const span=(input.max===''?100:+input.max)-(+input.min||0);
  input.value=g.start+span*(dx-g.slop)/g.span;
  if(input.value!==old){g.changed=true;dispatch(input,'input')}
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  gesture=null;if(g.changed)dispatch(g.input,'change')
 },true);
 // Suppress the native track jump on touch release without blocking scroll.
 document.addEventListener('touchstart',e=>{if(e.target.matches(range)&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
 Layers.sync();
})();

