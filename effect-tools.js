(()=>{
 const {groups,byId,sample,ready,create,palettes,colors}=Lettering;
 const $=id=>document.getElementById(id);
 const make=(tag,name,text)=>{const el=document.createElement(tag);if(name)el.className=name;if(text)el.textContent=text;return el};
 const gallery=$('letterGallery');
 const params=new URLSearchParams(location.search);
 function picker(container,select){
  const input=make('input','wordPreview'),tabs=make('div','letterTabs'),cards=make('div','letterCards');
  input.type='text';input.maxLength=60;input.placeholder='Try your own text';input.setAttribute('aria-label','Preview text');
  const top=make('div','letterBar');top.append(input,tabs);container.append(top,cards);
  const preview=()=>input.value.trim();
  let current=0,active,frame;
  function paint(){
   const word=preview();
   for(const button of cards.children){
    const item=byId.get(button.dataset.recipe);
    sample(button.querySelector('canvas'),item,word);
    if(gallery)button.href='blank.html?effect='+item.id+(word?'#'+encodeURIComponent(word):'')
   }
  }
  function show(n){
   current=n;
   const collection=groups[n];
   Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
   cards.replaceChildren();
   for(const item of collection.items){
    const thumb=make('canvas'),button=make(gallery?'a':'button','letterCard');
    thumb.width=480;thumb.height=246;thumb.lang='ja';thumb.setAttribute('aria-hidden','true');
    button.dataset.recipe=item.id;button.setAttribute('aria-label',item.group+' '+item.number+' '+item.label);
    const name=make('span','letterName',item.label);
    name.prepend(make('small','',item.number));
    button.append(thumb,name);
    if(!gallery){
     button.setAttribute('aria-pressed',item.id===active);
     button.onclick=()=>select(item,preview())
    }
    cards.append(button)
   }
   cards.scrollTop=0;paint();ready(collection.items).then(()=>{if(n===current)paint()})
  }
  groups.forEach((group,i)=>{
   const b=make('button','',group.name);
   b.onclick=()=>{show(i);if(gallery)top.scrollIntoView({block:'nearest'})};
   tabs.append(b)
  });
  input.oninput=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
  return (item,word='',change=false)=>{
   active=item?.id;input.value=word;input.hidden=change;
   const n=groups.findIndex(g=>g.name===item?.group);
   show(n<0?current:n)
  }
 }
 if(gallery){picker(gallery)();return}
 const style=$('pane2'),layers=$('pane4'),font=$('font'),model=window.KomaModel;
 const dialog=make('dialog','letterDialog'),heading=make('h2'),close=make('button','letterClose','×');
 close.setAttribute('aria-label','Close effects');close.onclick=()=>dialog.close();
 heading.id='letterHeading';dialog.setAttribute('aria-labelledby',heading.id);
 const head=make('div','letterHead'),body=make('div','letterPicker');
 head.append(heading,close);dialog.append(head,body);document.body.append(dialog);
 const selected=()=>Layers.selected(),isText=l=>l&&!l.photo&&!l.shape&&l.name!=='Photos';
 const add=make('button','addLetter','Add styled text');add.id='addLetter';
 add.prepend(KomaIcon('style'));layers.firstElementChild.after(add);
 const panel=make('div','letterPanel');style.prepend(panel);
 panel.innerHTML=`
  <div class="letterLine"><strong>Text effects</strong><button id="letterAdd">+ Add styled text</button></div>
  <button id="applyLetter">Style selected text</button>
  <div id="letterSettings" hidden>
   <div class="letterLine"><button id="changeLetter"></button><button id="removeLetter">Remove effect</button></div>
   <label id="letterContent">Text<textarea rows="2" id="letterWords"></textarea></label>
   <label id="letterFaceLabel">Layer typeface<select id="letterFace"></select></label>
   <div class="letterLine"><label for="letterPower">Intensity</label><input type="range" id="letterPower" min="10" max="100"><output id="letterLevel"></output></div>
   <div class="letterLine"><label for="letterPalette">Palette</label><select id="letterPalette"></select></div>
   <div id="letterSwatches"></div>
   <small>Tap a swatch for palettes, custom colors and hex codes.</small>
   <label hidden>Overprint<input id="overprint" maxlength="64"></label>
   <div id="maskTools" hidden><button id="maskPick">Choose fill photo</button><button id="maskClear">Clear</button><input hidden type="file" accept="image/*" id="maskFile"><small role="status"></small></div>
  </div>`;
 const option=$('letterPalette'),words=$('letterWords'),face=$('letterFace'),power=$('letterPower');
 for(const p of ['Original','Pop','Lilac','Matcha','Peach','Custom'])option.add(new Option(p,p));
 option.lastElementChild.disabled=true;
 let changing=false,many=false;
 const tab=()=>document.querySelector('[aria-controls=pane2]').click();
 const switchTo=(item,word,replace=false)=>{
  const layer=selected(),recipe=create(item.id);
  if(replace){
   if(many||!isText(layer)||layer.locked||layer.hidden)return;
   const previous=layer.lettering;
   if(previous){
    recipe.power=previous.power;
    if(previous.palette){recipe.palette=previous.palette;recipe.colors=[...previous.colors]}
    if(previous.image)recipe.image=previous.image;
    if(previous.caption)recipe.caption=previous.caption
   }
   layer.lettering=recipe;
   Layers.choose(layer.name);Layers.refresh()
  }else{
   const text=word||'new text',board=document.querySelector('.stage canvas');
   const units=Math.max(1,Lettering.span(text,'700 160px '+item.font,recipe)/160+.42);
   const size=Math.round(10*Math.max(1,Math.min(35,board.width/Math.min(board.width,board.height)*79/units)))/10;
   Layers.add({text,size,fixedFont:item.font,lettering:recipe})
  }
  tab();sync(false);window.syncPalette?.();window.recordEdit();ready([item]).then(()=>model.repaint());
 };
 const browse=picker(body,(item,word)=>{dialog.close();switchTo(item,word,changing)});
 function open(change){
  changing=change;
  const l=selected(),item=byId.get(l?.lettering?.id);
  heading.textContent=change?'Style selected text':'Add styled text';
  dialog.showModal();
  browse(item,change?(l.text||'').split('\n')[0].slice(0,32):'',change);
  close.focus()
 }
 $('applyLetter').onclick=$('changeLetter').onclick=()=>open(true);
 add.onclick=$('letterAdd').onclick=()=>open(false);
 $('removeLetter').onclick=()=>{
  const l=selected();if(l&&!l.locked){delete l.lettering;sync();Layers.refresh();window.syncPalette?.()}
 };
 function update(part,refresh=true){
  const l=selected();
  if(many||!l?.lettering||l.locked||l.hidden)return;
  Object.assign(l.lettering,part);
  if(refresh)sync();model.repaint()
 }
 power.oninput=()=>{$('letterLevel').textContent=power.value+'%';update({power:+power.value},false)};
 option.onchange=()=>{
  const name=option.value;
  update({palette:name==='Original'?null:name,colors:name==='Original'?[...byId.get(selected().lettering.id).colors]:colors(name)});
  window.syncPalette?.()
 };
 $('overprint').oninput=e=>update({caption:e.target.value},false);
 words.oninput=()=>{
  const l=selected();if(!l?.custom||l.locked)return;
  l.text=words.value;$('layerWords').value=words.value;
  const row=$('stack').querySelector('[aria-pressed=true]');if(row)row.textContent=l.text.trim()||l.name;
  model.repaint()
 };
 face.onchange=async()=>{
  const l=selected();if(!isText(l)||l.locked)return;
  if(face.value)l.fixedFont=face.value;else delete l.fixedFont;
  model.repaint();await KomaFontStore.ensure([l.fixedFont]);model.repaint()
 };
 $('maskPick').onclick=()=>$('maskFile').click();
 $('maskClear').onclick=()=>{update({image:null});window.recordEdit()};
 $('maskFile').onchange=async e=>{
  const file=e.target.files[0],l=selected(),effect=l?.lettering;
  if(!file||!effect||l.locked)return;
  e.target.value='';const url=URL.createObjectURL(file),image=new Image(),message=$('maskTools').querySelector('small');
  message.textContent='Reading photo…';
  try{
   image.src=url;await image.decode();
   if(l===selected()&&effect===l.lettering&&!l.locked){update({image:KomaFiles.track(image,file)});window.recordEdit()}
   message.textContent=''
  }catch{message.textContent='Try a PNG or JPG photo.'}finally{URL.revokeObjectURL(url)}
 };
 // Expose only the channels used by the selected recipe.
 const channels={
  p01:'012345',p02:'01235',p03:'012345',p04:'015',p05:'01245',p06:'015',p07:'012345',p08:'015',p09:'0145',p10:'015',p11:'01235',p12:'015',
  o01:'05',o02:'012345',o03:'015',o04:'15',o05:'05',o06:'015',o07:'0125',o08:'45',o09:'015',o10:'01235',o11:'015',o12:'45',
  k01:'0145',k02:'012345',k03:'012345',k04:'0145',k05:'05',k06:'015',k07:'015',k08:'012345',k09:'0145',k10:'015',k11:'045',k12:'01235',
  c01:'0123',c02:'01234',c03:'01234',c04:'0123',c05:'013',c06:'01235',c07:'023',c08:'014',c09:'0123',c10:'01234',c11:'34',c12:'0123',
  c13:'01',c14:'034',c15:'0234',c16:'0123',c17:'01234',c18:'01234',c19:'01235',c20:'01234',
  d01:'012345',d02:'0145',d03:'145',d04:'0135',d05:'145',d06:'015',d07:'02345',d08:'0345',d09:'012345'
 };
 const swatches=$('letterSwatches');
 function sync(group= many){
  many=group;
  const l=selected(),ok=isText(l)&&!many&&!l.locked&&!l.hidden,fx=l?.lettering;
  $('applyLetter').hidden=!ok||!!fx;
  $('letterSettings').hidden=!ok||!fx;
  if(!ok||!fx)return;
  const item=byId.get(fx.id);
  $('changeLetter').textContent=item.label+'  ›';
  $('letterContent').hidden=!l.custom;words.value=l.text||'';
  $('letterLevel').textContent=fx.power+'%';power.value=fx.power;
  option.value=fx.palette||'Original';
  $('letterFaceLabel').hidden=model.blank;
  if(!model.blank){
   face.replaceChildren(new Option('Use design font',''));
   for(const node of font.children)face.append(node.cloneNode(true));
   face.value=l.fixedFont||''
  }
  $('overprint').parentElement.hidden=fx.id!=='c11';$('overprint').value=fx.caption??'English';
  $('maskTools').hidden=fx.id!=='c09';$('maskClear').hidden=!fx.image;
  $('maskPick').textContent=fx.image?'Replace fill photo':'Choose fill photo';
  swatches.replaceChildren();
  for(const i of channels[fx.id]){
   const b=make('button');b.style.setProperty('--letterColor',fx.colors[i]);
   b.title='Effect color '+(+i+1)+' · '+fx.colors[i];b.setAttribute('aria-label',b.title);
   b.onclick=()=>window.pickLetterColor(+i);swatches.append(b)
  }
 }
 if(!model.blank)font.addEventListener('change',()=>sync());
 window.syncLettering=sync;
 window.letterChannels=id=>channels[id];
 sync(false);
 const item=byId.get(params.get('effect'));
 if(item&&model.blank&&!params.has('project')&&!params.has('template')){
  let value='';try{value=decodeURIComponent(location.hash.slice(1)).slice(0,60)}catch{}
  history.replaceState(history.state,'',location.pathname);
  $('aspect').value='16:9';$('aspect').onchange();
  switchTo(item,value||item.text);
  $('projectName').value=item.label;$('projectName').oninput()
 }
})();
