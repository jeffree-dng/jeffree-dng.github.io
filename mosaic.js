(()=>{
const $=id=>document.getElementById(id),home=!!$('grid'),sheet=new Image();let W=1536,flip=false,fx=1,fy=1;
let diamond=location.search.includes('diamond'),H,canvas,ctx,regions=[],photos=[],past=[],sel=0,drag,mode,words;
const initial=d=>d?['MATCHA','会社紹介資料','株式会社MATCHA','2022/09']:['SIMPLY,','FRIENDS, PHOTOGRAPHERS,\nTRAVELERS, DREAMERS,\nARTISTS AND STORYTELLERS.\n\nTHE MOMENTS WE SHARE,\nTHE PLACES WE REMEMBER,\nTHE STORIES WE TAKE HOME.','THIS IS US.\nWE ARE','HUMAN'];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function grid(n,r=Math.random){
 const a=26,b=754,y=28,end=996,L=188,R=548,T=316,B=782;
 let regions=r()<.5?[[a,y,L-a,B-y],[L,y,b-L,T-y],[R,T,b-R,end-T],[a,B,R-a,end-B]]:[[a,y,b-a,T-y],[a,T,L-a,end-T],[L,B,b-L,end-B],[R,T,b-R,B-T]];
 let hero;
 if(n>=10){
 let x=782+Math.floor(r()*180),w=480+r()*80,t=198+r()*160,h=314+r()*170;
 if(x-782<98)x=782;
 hero=[x,t,w,h];regions.push([782,y,728,t-y],[782,t+h,728,end-t-h],[x+w,t,1510-x-w,h]);
 if(x>782)regions.push([782,t,x-782,h]);
 if(1510-x-w<95){hero[2]=1510-x;regions.splice(6,1)}
 }else {let edge=764+r()*32;regions.push([edge,y,1510-edge,end-y])}
 while(regions.length<n-(hero?1:0)){
 let best=-1,ix;
 regions.forEach(([, ,w,h],i)=>{let score=w*h*(.44+r())*(Math.max(w/h,h/w)**.45);if(score>best){best=score;ix=i}});
 let [x,y,w,h]=regions[ix],k=.34+r()*.32;
 if(w>h*(.75+.5*r()))regions.splice(ix,1,[x,y,w*k,h],[x+w*k,y,w*(1-k),h]);
 else regions.splice(ix,1,[x,y,w,h*k],[x,y+h*k,w,h*(1-k)])
 }
 if(hero)regions.unshift(hero);
 return regions.map(v=>rect(...v))
}
function diamonds(){
 let points=[[552,-14],[1072,-14],[1592,-14],[1332,246],null,[1592,506],[812,766],[1332,766],[552,1026],[1072,1026],[1592,1026]];
 return points.map(p=>p?[[p[0],p[1]-260],[p[0]+260,p[1]],[p[0],p[1]+260],[p[0]-260,p[1]]]:[[812,-14],[1332,506],[1072,766],[552,246]])
}
function make(sample=-1){return {sample,x:.5,y:sample===13?.1:.5,z:1,caption:''}}
function setup(c,d){
 diamond=d;H=d?960:1024;canvas=c;ctx=c.getContext('2d');words=initial(d);
 let seed=38;regions=d?diamonds():grid(28,()=>((seed=seed*16807%2147483647)/2147483647));
 photos=Array.from({length:42},(_,i)=>make(d?i:[13,8,11,1,10,15,6,12,4,0,14,9,7,3,2,5][i%16]));
 c.width=home?768:W;c.height=home?H/2:H
}
function mapped(poly){return poly.map(([x,y])=>flip?[y*fx,x*fy]:[x*fx,y*fy])}
function bounds(poly){
 let xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),x=Math.max(0,Math.min(...xs)),y=Math.max(0,Math.min(...ys));
 return [x,y,Math.min(W,Math.max(...xs))-x,Math.min(H,Math.max(...ys))-y]
}
function path(poly){let p=new Path2D();poly.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p}
function crop(i){
 let p=photos[i],img=p.img||sheet,[x,y,w,h]=bounds(mapped(regions[i])),s=img===sheet?p.sample:-1;
 if(!img.naturalWidth&&!img.width||img===sheet&&s<0)return null;
 let a=s<0?img.width:img.width/4-6,b=s<0?img.height:img.height/4-6,k=Math.max(w/a,h/b)*p.z;
 return {img,dx:a*k-w,dy:b*k-h,args:[s<0?0:s%4*img.width/4+3,s<0?0:Math.floor(s/4)*img.height/4+3,a,b,x-(a*k-w)*p.x,y-(b*k-h)*p.y,a*k,b*k]}
}
function draw(exporting=false,details){
 const g=ctx,scale=canvas.width/W,ink=home?(diamond?'#101010':'#ffffff'):$('ink').value,paper=home?'#ffffff':$('paper').value,gap=home?(diamond?18:6):+$('gap').value,family=home?'Arial,sans-serif':$('font').value,m=home?1:$('size').value/100;
 g.textBaseline="alphabetic";g.setTransform(scale,0,0,canvas.height/H,0,0);g.clearRect(0,0,W,H);if(home){g.fillStyle=paper;g.fillRect(0,0,W,H)}else Layers.paper(g,W,H,paper);
 function paintTiles(g){regions.forEach((poly,i)=>{
 poly=mapped(poly);let p=path(poly),[x,y,w,h]=bounds(poly),src=details?.get(i)||crop(i);g.save();g.clip(p);
 if(src)g.drawImage(src.img,...src.args);
 else if(!exporting&&!home){g.fillStyle=i%2?'#c5ced9':'#dce3ed';g.fillRect(x,y,w,h);g.fillStyle='#233652';g.font='bold 32px Arial';g.textAlign='center';g.fillText(i+1,x+w*(x+w>=W?.32:.5),y+h*(y===0?.32:y+h>=H?.75:.55))}
 if(!diamond&&photos[i].caption){g.fillStyle=paper;g.fillRect(x,y+h-24,w,24);g.fillStyle=ink;g.fillRect(x,y+h-24,w,24);g.fillStyle=home?'#203658':$('box').value;g.font='bold 13px '+family;const args=[photos[i].caption,x+5,y+h-9,w-10];if(home)g.fillText(...args);else Layers.paintEffect(g,Layers.read().find(l=>l.name==='Text template'),()=>g.fillText(...args),()=>g.strokeText(...args))}
 if(gap){g.lineWidth=gap;if(!home&&$('transparent')?.checked)g.globalCompositeOperation='destination-out';g.strokeStyle=paper;g.stroke(p)}
 g.restore()
 });
 }
 const jobs={Photos:()=>{
  // Punch gutters out of the photo layer alone when artwork sits behind it.
  if(!home&&gap&&$('transparent')?.checked&&Layers.read()[0]?.name!=='Photos'){
   const buffer=document.createElement('canvas');
   buffer.width=g.canvas.width;buffer.height=g.canvas.height;
   const tiles=buffer.getContext('2d');tiles.setTransform(g.getTransform());
   paintTiles(tiles);g.save();g.resetTransform();g.drawImage(buffer,0,0);g.restore();
   buffer.width=buffer.height=0
  }else paintTiles(g)
 }};jobs['Text template']=()=>{if(!diamond){g.fillStyle=home?'#203658':$('box').value;let [x,y,w,h]=bounds(mapped(rect(188,316,360,466)));g.fillRect(x+gap/2,y+gap/2,w-gap,h-gap)}
 g.fillStyle=ink;g.textAlign='left';g.textBaseline='top';
 function block(t,x,y,w,h,size,weight){
 if(!t)return;let lines=[],s=Math.min(size*m,h);
 do{
 g.font=weight+' '+s+'px '+family;lines=[];
 for(let part of t.split('\n')){
 let line='';for(let unit of part.match(/[A-Za-z0-9'.,!?-]+|./gu)||[]){if(line&&g.measureText(line+unit).width>w){lines.push(line.trimEnd());line=''}line+=unit}
 lines.push(line.trimEnd())}
 if(lines.length*s*1.13<=h||s<=2)break;s*=.94
 }while(true);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();lines.forEach((l,i)=>g.fillText(l,x,y+s*1.13*i,w));g.restore()
 }
 let boxes=diamond?[[121,394,552,100,92,800],[123,506,505,100,43,700],[123,822,300,40,28,600],[123,868,263,52,27,500]]:[[216,337,304,74,66,900],[216,418,304,226,20,600],[216,653,304,50,19,700],[216,712,304,63,60,900]];
 if(flip)boxes=diamond?[[85,105,420,100,83,800],[85,217,385,88,40,700],[192,370,259,43,26,600],[192,417,240,40,24,500]]:[[341,204,416,62,53,900],[341,268,416,180,18,600],[341,451,416,35,15,700],[341,490,416,51,46,900]];
 words.forEach((t,i)=>{let [x,y,w,h,s,b]=boxes[i];block(t,x*fx,y*fy,w*fx,h*fy,s*Math.min(fx,fy),b)});
 };
 if(home){jobs.Photos();jobs['Text template']()}else Layers.draw(g,jobs);
 if(!exporting&&!home){g.lineWidth=5;g.strokeStyle='#3476ff';g.stroke(path(mapped(regions[sel])))}
}
if(home){sheet.onload=()=>{setup($('grid'),false);draw();setup($('dia'),true);draw()};sheet.src='travel.png';return}
setup(document.querySelector('canvas'),diamond);
const preview=KomaPreview(canvas,W*2,H*2);
let name=diamond?'Diamond':'Mosaic';
document.querySelector('h1').textContent=name;document.title=name+' · KOMA.';
$('random').hidden=$('boxlabel').hidden=$('cap').hidden=diamond;$('ink').value=diamond?'#111111':'#ffffff';$('gap').value=diamond?18:6;
$('hint').textContent='Drag to reframe. Hold for 0.5 seconds, then drag to another box to swap or move.';
$('foot').textContent=W*2+' × '+H*2+' px · Export before leaving. Photos stay in this tab.';
function sync(){
 $('total').textContent=' · '+regions.length;$('undo').disabled=!past.length;
 $('tiles').replaceChildren();$('swap').replaceChildren(new Option('Choose a slot…',''));
 regions.forEach((_,i)=>{let b=document.createElement('button');b.textContent=i+1;b.setAttribute('aria-pressed',i===sel);b.className=(sel===i?'active ':'')+(photos[i].img?'filled':'');b.onclick=()=>{sel=i;sync()};$('tiles').append(b);if(i!==sel)$('swap').add(new Option('Photo '+(i+1),i))});
 let n=photos.slice(0,regions.length).filter(p=>p.sample>=0).length;
 $('info').textContent='Photo '+(sel+1)+' of '+regions.length+(n?' · '+n+' sample photos remaining':'');
 $('caption').value=photos[sel].caption;$('zoom').value=photos[sel].z;draw()
}
function shuffle(){past.push(regions);if(past.length>60)past.shift();regions=grid(+$('count').value);sel=Math.min(sel,regions.length-1);sync()}
$('mix').onclick=shuffle;$('count').oninput=shuffle;
$('undo').onclick=()=>{regions=past.pop();$('count').value=regions.length;sel=Math.min(sel,regions.length-1);sync()};
$('swap').onchange=e=>{if(e.target.value==='')return;let i=+e.target.value;[photos[sel],photos[i]]=[photos[i],photos[sel]];sync()};
$('empty').onclick=()=>{photos.forEach(p=>p.sample=-1);sync()};
$('zoom').oninput=e=>{photos[sel].z=+e.target.value;draw()};
$('fit').onclick=()=>{Object.assign(photos[sel],{x:.5,y:.5,z:1});sync()};
$('remove').onclick=()=>{photos[sel]=make();sync()};
$('caption').oninput=e=>{photos[sel].caption=e.target.value;draw()};
for(let id of ['ink','box','paper','size','gap','font'])$(id).oninput=()=>draw();
words.forEach((word,i)=>{let label=document.createElement('label'),el=document.createElement('textarea');label.textContent=(diamond?['Title','Subtitle','Credit','Date']:['Headline','Body','Closing lines','Final word'])[i];el.value=word;el.rows=diamond?1:[1,7,2,1][i];el.oninput=()=>{words[i]=el.value;draw()};label.append(el);$('words').append(label)});
document.querySelectorAll('nav button').forEach((btn,i)=>btn.onclick=()=>{document.querySelectorAll('.tab').forEach((tab,j)=>tab.hidden=j!==i);document.querySelector('nav .active').classList.remove('active');btn.classList.add('active')});
function point(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
canvas.onpointerdown=e=>{if($('controls').disabled)return;let [x,y]=point(e),i=regions.findIndex(p=>ctx.isPointInPath(path(mapped(p)),x,y));if(i<0)return;sel=i;sync();canvas.setPointerCapture(e.pointerId);let p=photos[i];drag={x,y,a:p.x,b:p.y,...crop(i)}};
canvas.onpointermove=e=>{if(!drag)return;let [x,y]=point(e),p=photos[sel],clamp=v=>Math.max(0,Math.min(1,v));if(drag.dx>1)p.x=clamp(drag.a-(x-drag.x)/drag.dx);if(drag.dy>1)p.y=clamp(drag.b-(y-drag.y)/drag.dy);draw()};
canvas.onlostpointercapture=()=>drag=null;
function pick(multi){mode=multi;$('files').multiple=multi;$('files').click()}
$('batch').onclick=()=>pick(true);$('replace').onclick=()=>pick(false);
$('files').onchange=async e=>{
 let files=[...e.target.files];e.target.value='';if(!files.length)return;
 let slots=mode?regions.map((_,i)=>i).filter(i=>!photos[i].img):[sel];
 if(mode&&!diamond&&slots.length<files.length&&regions.length<42){let len=regions.length;$('count').value=Math.min(42,len+files.length-slots.length);shuffle();for(let i=len;i<regions.length;i++)if(!photos[i].img)slots.push(i)}
 $('controls').disabled=$('save').disabled=true;let done=0;
 for(let f of files.slice(0,slots.length)){
 $('note').textContent='Loading photo '+(done+1)+'…';
 try{
 const i=slots[done],img=await KomaPhotos.load(f,diamond?2400:1600);
 photos[i]={...make(),img,caption:photos[i].caption};done++
 }catch{}
 }
 $('controls').disabled=$('save').disabled=false;sel=slots[0]??sel;
 $('note').textContent=done===files.length?'':done+' loaded. Check available slots or use Replace with a JPG or PNG.';sync();window.recordEdit?.()
};
const nativeHeight=H;
aspectPicker(canvas,3072,H*2,(w,h)=>{
 W=w/2;H=h/2;preview.resize(w,h);flip=w<h;
 fx=W/(flip?nativeHeight:1536);fy=H/(flip?1536:nativeHeight);draw()
});
window.KomaModel={
 exportName:()=>'KOMA-'+name,preview,dimensions:preview.dimensions,
 ready:()=>!sheet.complete&&photos.some(p=>p.sample>=0&&!p.img)?sheet.decode():null,
 tiles(out){
  return {scale:Math.max(out.width/W,out.height/H),items:regions.map((poly,i)=>{
   const src=crop(i);
   return src&&{img:src.img,frame:bounds(mapped(poly)),draw:src.args.slice(4)}
  })}
 },
 render(out,only,details){
  const view=canvas,live=ctx;
  try{canvas=out;ctx=out.getContext('2d');draw(true,details)}finally{canvas=view;ctx=live}
 },
 swap:{
  enabled:()=>regions.length>1,size:()=>[W,H],filled:i=>!!crop(i),
  hit:e=>{const [x,y]=point(e);return regions.findIndex(p=>ctx.isPointInPath(path(mapped(p)),x,y))},
  path:i=>path(mapped(regions[i])),stop:()=>drag=null,
  swap:(from,to)=>{[photos[from],photos[to]]=[photos[to],photos[from]];sel=to;sync()}
 },
 repaint:()=>draw(),targets:()=>[['#words textarea,#size,#ink,#box','Text template']],
 controls:'ink box paper size gap',read:()=>({photos,regions,words}),context:()=>sel,
 restore(s,i){
  ({photos,regions,words}=s);sel=Math.min(i,regions.length-1);past=[];
  $('count').value=regions.length;
  $('words').querySelectorAll('textarea').forEach((el,j)=>el.value=words[j]);
  $('note').textContent='';sync()
 }
};
KomaFonts(()=>draw());sheet.onload=sync;sheet.src='travel.png';sync()
})();
