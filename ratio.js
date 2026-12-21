function aspectPicker(canvas,width,height,resize){
 const field=document.createElement('label'), select=document.createElement('select');
 field.textContent='Aspect ratio';
 select.id='aspect';
 field.append(select);document.querySelector('aside h1,aside h2').after(field);

 const presets=['1:1','4:5','3:4','2:3','9:16','5:4','4:3','3:2','16:9','2:1'];
 select.add(new Option('Original · '+width+' × '+height,''));
 for(let r of presets) select.add(new Option(r,r));
 select.onchange=()=>{
 let [a,b]=select.value.split(':').map(Number),k=2160/Math.min(a,b);
 let w=a?a*k:width,h=a?b*k:height;

 resize(w,h);
 };
}


// Keep project geometry independent of the display buffer. Using whole
// multiples of the reduced aspect ratio keeps rotated handles pixel aligned.
function KomaPreview(canvas,width,height){
 let zoom=1;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 function resize(w,h){
  width=Math.round(w);height=Math.round(h);
  const units=gcd(width,height),x=width/units,y=height/units;
  const mobile=matchMedia('(max-width: 800px)').matches;
  const budget=Math.min(mobile?2800000:4400000,(mobile?880000:1900000)*zoom*zoom);
  const count=Math.max(1,Math.min(units,Math.round(Math.sqrt(budget/(x*y)))));
  if(canvas.width===x*count&&canvas.height===y*count)return false;
  canvas.width=x*count;canvas.height=y*count;
  return true
 }
 resize(width,height);
 return {
  resize,
  dimensions:()=>[width,height],
  get width(){return width},
  get height(){return height},
  zoomTo(scale){zoom=scale;return resize(width,height)}
 }
}
