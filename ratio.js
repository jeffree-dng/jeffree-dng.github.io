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
