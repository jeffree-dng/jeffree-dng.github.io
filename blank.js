(()=>{
 const $=id=>document.getElementById(id),canvas=document.querySelector('main canvas');
 const backdrop=$('backdrop'),clear=$('transparent'),font=$('font');
 const preview=KomaPreview(canvas,2160,2160);
 function render(out){
  const ctx=out.getContext('2d');
  if(clear.checked)ctx.clearRect(0,0,out.width,out.height);
  else{ctx.fillStyle=backdrop.value;ctx.fillRect(0,0,out.width,out.height)}
  Layers.draw(ctx,{})
 }
 function repaint(){
  render(canvas);
  canvas.classList.toggle('transparent',clear.checked);
  clear.parentElement.nextElementSibling.hidden=!clear.checked;
  if($('canvasOptions')){
   $('ratioValue').textContent=$('aspect').value;
   $('bgValue').textContent=clear.checked?'Transparent':backdrop.value.toUpperCase();
   $('bgChip').style.background=clear.checked?'transparent':backdrop.value
  }
 }
 aspectPicker(canvas,2160,2160,(w,h)=>{preview.resize(w,h);repaint()});
 $('aspect').remove(0);
 $('aspect').value='1:1';
 backdrop.oninput=()=>{clear.checked=false;repaint()};
 clear.onchange=repaint;
 function selection(layer){
  const isText=layer&&!layer.photo&&!layer.shape;
  font.closest('label').hidden=!isText;
  document.querySelector('.fontImport').hidden=!isText||layer.locked;
  font.disabled=!!layer?.locked;
  if(isText&&font.value!==layer.fixedFont){
   font.value=layer.fixedFont;
   font.dispatchEvent(new Event('change'))
  }
  document.querySelector('.fontSample').hidden=!isText||!font.selectedOptions[0]?.dataset.files;
  if(window.syncPalette)window.syncPalette(!!isText)
 }
 window.KomaModel={
  blank:true,controls:'backdrop transparent',selection,render,repaint,
  preview,dimensions:preview.dimensions,exportName:()=>'KOMA-Canvas',
  targets:()=>[],read:()=>null,context:()=>null,restore:()=>{}
 };
 font.addEventListener('change',()=>{
  const layer=Layers.selected();
  if(layer&&!layer.photo&&!layer.shape&&!layer.locked)layer.fixedFont=font.value
 });
 KomaFonts(repaint);
 document.addEventListener('DOMContentLoaded',()=>{
  const options=document.createElement('div');
  options.id='canvasOptions';
  options.innerHTML='<button>Aspect ratio<span id="ratioValue"></span></button><button>Background<span><i id="bgChip"></i><span id="bgValue"></span></span></button>';
  $('layerTip').after(options);

  $('backgroundOptions').querySelector('label').title='Choose PNG or WebP for transparent exports';
  const tab=n=>document.querySelector('[aria-controls=pane'+n+']').click();
  options.children[0].onclick=()=>tab(3);
  options.children[1].onclick=()=>{
   window.openPaint?.();$('idol').open=true;
   const target=$('idol').querySelector('.dest');
   target.value='#backdrop';target.dispatchEvent(new Event('change'))
  };
  $('addImage').prepend(KomaIcon('photos'));
  $('addText').prepend(KomaIcon('text'));
  $('addText').classList.add('primary');
  repaint()
 })
})();
