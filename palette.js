(()=>{
const colors=[
['Saki','e94b5e','e42f45'],['Temari','52a2d0','1a85bf'],['Kotone','fbd457','f9c322'],['Mao','a558a6','811587'],['Lilja','f1fefe','e8ffff'],['China','f9ad5e','f7912b'],
['Sumika','a2fc4a','97fe2c'],['Hiro','49c8dd','0fafcf'],['Rinami','f9c4d6','f7b4cb'],['Ume','f08575','e8563b'],['Hatsu','a0b7dd','7b9ed2'],['Sena','f9c685','f6bd76'],
['Tsubame','a194f4','8371ee'],['Kanae','48ac93','018c6c'],['Kunio','f6b648','f5ab31'],['Asari','a7e5c9','8bdcb8'],['Yuu','a6baff','a5bcff'],['Producer','ffffff','ffffff'],['Academy','ff952c','ff952c']];
const ikiColors=[["Midori", "4bab80"], ["Shion", "b3b5bb"], ["Aurora", "e16996"], ["Akira", "74c094"], ["Miracle", "e99cb4"], ["Noriko", "a79fcc"], ["Hanabi", "ca4151"], ["Mai", "5aace1"], ["Polka", "e2c974"], ["Yukuri", "7ccbdf"]];
const root=document.querySelector('#idol'),q=s=>root.querySelector(s);
const choices=window.KomaModel?.blank?[]:document.querySelector("#accent")?[["Panel","#accent"],["Lettering","#letter"]]:document.querySelector("#reverse")?[["Text","#ink"],["Blocks","#box"],["Reverse text","#reverse"],["Paper","#paper"]]:document.querySelector('#paper')?[['Paper','#paper'],['Text','#ink'],...document.querySelector('#boxlabel').hidden?[]:[['Text box','#box']]]:document.querySelector('#tint')?[['Accent','#tint'],['Q&A text','#qaInk']]:[['Selected text group','#style input[type=color]'],['All text','#color']];
if(document.querySelector('#backdrop'))choices.push(['Background','#backdrop']);
if(document.querySelector('#pageColor'))choices.push(['Background','#pageColor']);
root.innerHTML=`<summary>Color palettes</summary>
<div class="paletteTabs"><button type="button">Hatsuboshi Palette</button><button type="button">Ikizuraibu Palette</button></div>
<div class="pick"><label>Apply to<select class="dest"></select></label><label>Shade<select class="tone"><option>Light</option><option>Deep</option></select></label></div>
<div class="customPick"><label>Custom<input id="customPaint" type=color></label><label>Hex code<input type=text id="hexValue" placeholder="#FFFFFF" spellcheck="false" maxlength="7" autocomplete="off"></label><button id="useHex">Apply</button></div>
<output aria-live="polite"></output><div class="chips"></div>`;
const to=q('.dest'),tone=q('.tone'),chips=q('.chips'),out=q('output'),picker=q('#customPaint'),hex=q('#hexValue');
choices.forEach(([name,selector])=>to.add(new Option(name,selector)));
const extra=new Option('Added text','extra');to.add(extra);
const panel=document.createElement('details');
panel.id='effects';document.querySelector('#pane2').prepend(panel);
const effectColors=Array.from({length:6},(_,i)=>{
 const o=new Option('Effect color '+(i+1),'letter'+i);to.add(o);return o
});
const channel=()=>effectColors.findIndex(o=>o.value===to.value);
window.pickLetterColor=i=>{
 to.value=effectColors[i].value;root.open=true;hex.dataset.last='';status();
 root.scrollIntoView({block:'nearest'})
};
const target=new Option('Shadow','shadowColor'),edge=new Option('Stroke','strokeColor');
to.add(target);to.add(edge);
const effectKey=()=>[target.value,edge.value].includes(to.value)?to.value:null;
const section=(key,name,fields)=>`
 <div class="fxLine"><label><input type="checkbox" data-fx="${key}">${name}</label><button data-color="${key}Color" aria-label="${name} color"></button></div>
 <div class="fxSliders" id="${key}Controls">${fields.map(([id,label,min,max])=>`<label>${label}<output></output><input type="range" aria-label="${label}" data-fx="${id}" min="${min}" max="${max}"></label>`).join('')}</div>`;
panel.innerHTML=`<summary>Shadow &amp; stroke</summary><label>Effect layer<select></select></label><small hidden></small><fieldset>
${section('shadow','Shadow',[['blur','Blur',0,50],['strength','Opacity',0,100],['x','Horizontal',-50,50],['y','Vertical',-50,50]])}
${section('stroke','Stroke',[['width','Width',1,20]])}<button type="button" id="allEffects">Apply to all text</button>
<div id="fxResult" role="status"></div></fieldset>`;
const layerSelect=panel.querySelector('select');
layerSelect.onchange=()=>{
 Layers.choose(layerSelect.value);
 if(Layers.selected()?.photo)document.querySelector('[aria-controls=pane0]').click()
};
function syncEffects(){
 const l=Layers.selected(),unavailable=!l||l.name==='Photos';
 panel.hidden=!l;
 if(!l)return;
 layerSelect.replaceChildren();
 for(const item of Layers.read().slice().reverse()){
  if(item.name==='Photos'&&!unavailable)continue;
  const opt=new Option(item.text?.trim().slice(0,32)||item.name,item.name);
  opt.disabled=item.name==='Photos';layerSelect.add(opt)
 }
 layerSelect.value=l.name;
 const message=panel.querySelector('small');
 message.textContent=unavailable?'Choose a text layer or an added image.':l.locked?'Unlock this layer in Layers to edit effects.':l.hidden?'Show this layer in Layers to see effects.':'';
 message.hidden=!message.textContent;
 panel.querySelector('fieldset').disabled=l.locked||unavailable;
 panel.querySelector('#fxResult').textContent='';
 panel.querySelector('#allEffects').hidden=unavailable||!!l.photo||!!l.shape;
 const f=Layers.effects(l);
 for(const e of panel.querySelectorAll('[data-fx]')){
  const key=e.dataset.fx;
  if(e.type==='checkbox'){
   e.checked=f[key];panel.querySelector('#'+key+'Controls').hidden=!e.checked
  }else{
   e.value=f[key];e.previousElementSibling.textContent=f[key]+(key==='strength'?'%':'')
  }
 }
 for(const b of panel.querySelectorAll('[data-color]')){
  const value=f[b.dataset.color];b.style.setProperty('--swatch',value);b.textContent=value.toUpperCase()
 }
}
panel.querySelector('#allEffects').onclick=()=>{
 const source=Layers.selected();if(!source)return;
 if(source.locked||source.photo||source.shape||source.name==='Photos')return;
 const text=Layers.read().filter(l=>l.name!=='Photos'&&!l.photo&&!l.shape);
 const unlocked=text.filter(l=>!l.locked),skipped=text.length-unlocked.length;
 const settings=Layers.effects(source);
 for(const l of unlocked)l.fx={...settings};
 window.KomaModel.repaint();window.recordEdit();syncEffects();
 panel.querySelector('#fxResult').textContent='Applied to '+unlocked.length+' text layer'+(unlocked.length===1?'':'s')+(skipped?' · '+skipped+' locked skipped':'')
};
window.syncEffects=syncEffects;
function updateFX(data){
 const l=Layers.selected();if(!l||l.locked||l.name==='Photos')return;
 l.fx={...l.fx,...data};window.KomaModel.repaint();syncEffects()
}
panel.addEventListener('input',e=>{
 const el=e.target,key=el.dataset.fx;if(!key)return;
 updateFX({[key]:el.type==='checkbox'?el.checked:+el.value})
});
for(const b of panel.querySelectorAll('[data-color]'))b.onclick=()=>{
 to.value=b.dataset.color;hex.dataset.last='';
 if(root.closest('[hidden]'))window.openPaint?.();
 root.open=true;status();root.scrollIntoView({block:'nearest'})
};
syncEffects();
function status(force=false){
 const layer=Layers.selected();
 const channels=window.letterChannels?.(layer?.lettering?.id)||'';
 effectColors.forEach((o,i)=>{o.disabled=o.hidden=!channels.includes(i)});
 if(channel()>=0&&effectColors[channel()].hidden)to.selectedIndex=0;
 extra.textContent=layer?.shape?'Element':'Added text';
 extra.disabled=extra.hidden=!layer?.custom||!!layer.photo||!!channels;
 if(channels&&(to.value==='extra'||force===true))to.value='letter'+channels[0];
 if(force===true&&!extra.hidden)to.value='extra';
 if(extra.hidden&&to.value==='extra')to.selectedIndex=0;
 target.disabled=edge.disabled=!layer||layer.name==='Photos';
 if(target.disabled&&effectKey())to.selectedIndex=0;
 const added=to.value==='extra'||channel()>=0||effectKey(),input=added?null:document.querySelector(to.value);
 if(!added&&!input)return;
 let name='',value=(channel()>=0?layer.lettering.colors[channel()]:effectKey()?Layers.effects(layer)[effectKey()]:added?layer.color:input.value).toLowerCase();
 const locked=added?layer.locked:input.disabled;
 for(const b of chips.children){let on=b.dataset.hex===value;b.setAttribute('aria-pressed',String(on));b.disabled=locked;if(on)name=b.textContent}
 picker.disabled=hex.disabled=q('#useHex').disabled=locked;
 window.paintStatus?.(to,value,locked);
 picker.value=value;
 if(force===true||hex.dataset.last!==value)hex.value=value.toUpperCase();
 hex.dataset.last=value;
 out.textContent=locked?'Unlock the layer to change its color.':(name||'Custom')+' · '+value.toUpperCase();
}
window.syncPalette=status;
function apply(value){
 if(channel()>=0){
  const layer=Layers.selected();if(!layer?.lettering||layer.locked)return;
  layer.lettering.colors[channel()]=value;layer.lettering.palette='Custom';
  window.syncLettering();KomaModel.repaint()
 }else if(effectKey()){
  updateFX({[effectKey()]:value,[effectKey().replace('Color','')]:true})
 }else if(to.value==='extra'){
  const layer=Layers.selected();if(layer.locked)return;
  layer.color=value;window.KomaModel.repaint()
 }else{
  const input=document.querySelector(to.value);if(input.disabled)return;
  input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))
 }
 status();hex.value=value.toUpperCase()
}
function submit(){
 let s=hex.value.trim().replace(/^#/,'');
 if(!/^([a-f\d]{3}|[a-f\d]{6})$/i.test(s)){out.textContent='Use 3 or 6 hex digits, like #39F or #3399FF.';hex.focus();return}
 if(s.length===3)s=[...s].map(x=>x+x).join('');
 apply('#'+s);window.recordEdit?.()
}
picker.oninput=()=>apply(picker.value);
hex.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}};
q('#useHex').onclick=submit;
const tabs=[...q('.paletteTabs').children];
let iki=false;
tabs.forEach((button,i)=>button.onclick=()=>{
 if(iki===!!i)return;
 iki=!!i;
 if(iki&&document.querySelector('#backdrop')&&to.selectedIndex===0)to.value='#backdrop';
 render()
});
function render(){
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(iki===!!i)));
 tone.parentElement.hidden=iki;
 chips.replaceChildren();
 for(const row of (iki?ikiColors:colors)){
 const b=document.createElement('button'),color='#'+row[iki?1:tone.selectedIndex+1];
 b.type='button';b.textContent=row[0];b.dataset.hex=color;b.title=row[0]+' '+color.toUpperCase();b.style.setProperty('--paint',color);
 b.onclick=()=>apply(color);chips.append(b)
 }
 window.renderBar?.();status()
}
tone.onchange=render;to.onchange=()=>{hex.dataset.last='';status()};root.ontoggle=()=>status();
document.addEventListener('input',e=>{if(e.target.type==='color')status()});
root.open=true;render()
})();

