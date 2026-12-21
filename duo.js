(()=>{
let g;
const $=id=>document.getElementById(id),c=document.querySelector('canvas'),tabs=document.querySelectorAll('nav button'),sample=new Image();
const preview=KomaPreview(c,2172,3072);
g=c.getContext('2d');
const fields=['name','roman','badge','role','unit','body','accent','letter'];
function crop(avatar=false){return {z:avatar?1.4:1,x:avatar?.67:.5,y:avatar?.055:0}}
const profiles=[
['青山 美空','MISORA AOYAMA','空','空色担当','星ノ花学園 ／ Bloom Days',`初めてステージに立った日のことを、今でもよく覚えています。幕が上がる直前、緊張で手が震えていた私に、ひなたが「大丈夫」と言ってくれました。

客席に広がる空色の光を見た瞬間、自然に笑顔になれたんです。みんなの声が、こんなにも心強いなんて！

帰り道も、今日の最後の曲をずっと口ずさんでいました。みんなはどの曲が一番好きだったかな？

次に会える日まで、もっともっと練習しておきますね。これからも一緒に、新しい景色を見に行きましょう。

本当にありがとうございました！`,'#37b9e9'],
['花咲ひなた','HINATA HANASAKI','花','オレンジ担当','星ノ花学園 ／ Bloom Days',`楽しかったーーー！！！

今日は会いに来てくれて、本当にありがとう。みんなの笑顔がステージからよく見えたよ！

アンコールで名前を呼んでもらったとき、隣の美空と顔を見合わせて、ふたりで泣きそうになりました。

何度も練習したあの振り付け、みんなも一緒に踊ってくれてうれしかったなあ。

今日の思い出を大切に、明日からまた頑張ります！

またライブで会おうね♪`,'#f69f09']
].map(a=>({...Object.fromEntries(fields.map((k,i)=>[k,a[i]||'#ffffff'])),pics:[crop(),crop(true)]}));
profiles[1].pics[1].x=.44;
let side=0,boxes=[],drag,upload;
function select(i,j=0){
 side=i;let p=profiles[i];tabs.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 fields.forEach(k=>$(k).value=p[k]);$('target').selectedIndex=j;$('zoom').value=p.pics[j].z;
 $('accent').dispatchEvent(new Event('input',{bubbles:true}))
}
tabs.forEach((b,i)=>b.onclick=()=>select(i));
fields.forEach(k=>$(k).oninput=()=>{profiles[side][k]=$(k).value;draw()});
const active=()=>profiles[side].pics[$('target').selectedIndex];
$('target').onchange=()=>$('zoom').value=active().z;
$('zoom').oninput=()=>{active().z=+$('zoom').value;draw()};
$('reset').onclick=()=>{Object.assign(active(),crop(!active().img&&$('target').selectedIndex===1));if(active()===profiles[1].pics[1]&&!active().img)active().x=.44;$('zoom').value=active().z;draw()};
['photo','avatar'].forEach((k,j)=>$(k).onclick=()=>{upload=[side,j];$('file').click()});
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;let [i,j]=upload,url=URL.createObjectURL(f),img=new Image();img.src=url;
 try{await img.decode();KomaFiles.track(img,f);let p=profiles[i];p.pics[j]={...crop(),img,y:.5};
 if(!j&&!p.pics[1].img)p.pics[1]=crop(true);select(i,j);window.recordEdit?.();$('error').textContent=''}
 catch{$('error').textContent='Try a JPG or PNG.'}finally{URL.revokeObjectURL(url);e.target.value=''}
};
function flower(x,y,r,color,alpha,n=10){
 g.save();g.translate(x,y);g.rotate(x*.12);g.fillStyle=color;g.globalAlpha=alpha;
 for(let j=0;j<n;j++){g.rotate(Math.PI*2/n);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-r*.23,-r*.49,0,-r);g.quadraticCurveTo(r*.23,-r*.49,0,0);g.fill()}
 g.restore()
}
function picture(i,j,x,y,w,h){
 let p=profiles[i],s=p.pics[j],img=s.img||p.pics[0].img||sample;
 g.save();g.beginPath();
 if(j){g.fillStyle=p.letter;flower(x+w/2,y+h/2,w*.58,p.letter,1,24);g.beginPath();g.arc(x+w/2,y+h/2,w*.49,0,Math.PI*2)}
 else g.rect(x,y,w,h);
 g.clip();g.fillStyle='white';g.fillRect(x,y,w,h);
 let b={i,j,x,y,w,h,s};
 if(g.canvas===c&&!Layers.moving)boxes.push(b);
 if(img.naturalWidth){
 let sw=img===sample?img.width/2-4:img.width,sh=img.height,k=Math.max(w/sw,h/sh)*s.z;
 b.dx=sw*k-w;b.dy=sh*k-h;
 g.drawImage(img,img===sample?i*img.width/2+2:0,0,sw,sh,x-s.x*b.dx,y-s.y*b.dy,sw*k,sh*k)
 }g.restore()
}
function panel(i,x,y,w,h,base){
 const p=profiles[i],font=$('font').value,dec=$('flowers').selectedIndex!==2;
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
 if(base){g.fillStyle=p.accent;g.fillRect(0,0,w,h);
 if(dec){g.save();g.strokeStyle='#ffffff0c';g.lineWidth=5;for(let a=-h;a<w;a+=15){g.beginPath();g.moveTo(a,h);g.lineTo(a+h,0);g.stroke()}g.restore();
 for(let a=0;a<15;a++)flower((a*197)%w,(a*113)%h,20+(a%5)*13,p.letter,.09,8)}
 g.restore();return}
 let k=Math.min(w/530,h/480),L=(w-530*k)/2;
 g.save();g.translate(L,0);g.scale(k,k);
 const dark='#19283c',edge='#13264044';
 function text(t,x,y,size,max,color=p.letter,b=700,align='left'){
 g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;g.font=b+' '+size+'px '+font;g.fillText(t,x,y,max)}
 g.fillStyle=p.letter;g.beginPath();g.roundRect(207,46,279,23,12);g.fill();
 text(p.unit,346,57,13,260,dark,700,'center');
 g.fillStyle=p.letter;g.beginPath();g.arc(222,95,15,0,Math.PI*2);g.fill();text(p.badge,222,95,17,25,dark,700,'center');
 text(p.role,244,95,18,235);g.shadowColor=edge;g.shadowOffsetY=4*g.canvas.width/preview.width;text(p.name,205,146,54,283,p.letter,900);g.shadowOffsetY=0;
 text(Array.from(p.roman).join(' '),208,190,13,275);
 for(let a=0;a<27;a++)flower(55+a*16,221,a%2?2:7,p.letter,.96,8);
 g.restore();g.restore();
 picture(i,1,x+L+44*k,y+48*k,147*k,147*k);
 const bw=w*.81,bh=h-278*k;
 let size=Math.min(16*k,bh/4.5),rows;
 do{
 g.font='500 '+size+'px '+font;rows=[];
 for(let part of p.body.split('\n')){let line='';for(let ch of part.match(/[A-Za-z0-9’'-]+ *|./gu)||[]){
 if(line&&g.measureText(line+ch).width>bw){rows.push(line);line=''}line+=ch}rows.push(line)}
 if(rows.length*size*1.5<=bh)break;size*=.94
 }while(size>0.3);
 g.save();g.textAlign='left';g.textBaseline='top';g.fillStyle=p.letter;g.shadowColor='#18253f45';g.shadowBlur=2*g.canvas.width/preview.width;
 rows.forEach((line,a)=>g.fillText(line,x+w*.095,y+246*k+size*1.5*a,bw));g.restore()
}
function draw(){
 const W=preview.width/2,H=preview.height/2,w=W/2-5,h=H*.407;
 g.setTransform(g.canvas.width/W,0,0,g.canvas.height/H,0,0);g.clearRect(0,0,W,H);Layers.paper(g,W,H);
 // Photo crop targets stay in layout space while layer transforms run.
 if(g.canvas===c&&!Layers.moving)boxes=[];
 const jobs={Photos:()=>{profiles.forEach((p,i)=>{
 tabs[i].style.setProperty('--dot',p.accent);
 let x=i*(w+10),y=i?0:h,ph=H-h,scale=Math.min(w/530,ph/770),dec=$('flowers').selectedIndex!==2;
 panel(i,x,i?ph:0,w,h,true);
 let pad=dec?34*scale:0;
 picture(i,0,x,y+pad,w,ph-pad);
 if(!dec)return;
 g.save();g.beginPath();g.rect(x,0,w,H);g.clip();
 g.fillStyle=p.accent;g.fillRect(x,i?0:H-24*scale,w,24*scale);
 for(let end=0;end<2;end++){
 let outer=i?end===0:end===1,base=y+end*ph;
 for(let a=0;a<14;a++){
 let xx=x+w*a/13,r=scale*(25+(a*29%38)),yy=base+(end?-1:1)*scale*(a*17%34);
 flower(xx,yy,r,outer?p.accent:'#ffffff',outer?.62:.85,12);
 flower(xx+12*scale,yy,r*.82,outer?'#fff':p.accent,outer?.7:.24,8);
 }}
 for(let a=0;a<6;a++)flower(x+w*(a%2?.92:.08),y+ph*(.12+.13*a),scale*(9+a*3),p.accent,.24,11);
 g.restore()
 });
 if(!$('flowers').selectedIndex){g.lineWidth=1.7;for(let a=0;a<H;a+=15){g.strokeStyle=[profiles[0].accent,'#655960',profiles[1].accent][a/15%3];g.beginPath();g.moveTo(w,a+10);g.lineTo(w+10,a);g.stroke()}}}};
 jobs['Left profile']=()=>panel(0,0,0,w,h);
 jobs['Right profile']=()=>panel(1,w+10,H-h,w,h);
 Layers.draw(g,jobs)
}
function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*preview.width/2/r.width,(e.clientY-r.top)*preview.height/2/r.height]}
c.onpointerdown=e=>{let [x,y]=point(e),b=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(!b)return;
 c.setPointerCapture(e.pointerId);drag={b,x,y,u:b.s.x,v:b.s.y};select(b.i,b.j)};
c.onpointermove=e=>{if(!drag)return;let [x,y]=point(e),d=drag,b=d.b,clamp=t=>Math.max(0,Math.min(1,t));
 if(b.dx>0)b.s.x=clamp(d.u-(x-d.x)/b.dx);if(b.dy>0)b.s.y=clamp(d.v-(y-d.y)/b.dy);draw()};
c.onlostpointercapture=()=>drag=null;
$('flowers').onchange=draw;
aspectPicker(c,2172,3072,(w,h)=>{preview.resize(w,h);draw()});
window.KomaModel={
 exportName:()=>'KOMA-Bloom-Duo',preview,dimensions:preview.dimensions,ready:()=>ready,
 render(out,only){
  const live=g;
  try{g=out.getContext('2d');draw(only)}finally{g=live}
 },
 repaint:()=>draw(),targets:()=>[['#name,#roman,#role,#unit,#badge,#body,#letter,#avatar',side?'Right profile':'Left profile'],['#accent','Photos']],
 controls:'flowers',read:()=>profiles,context:()=>[side,$('target').selectedIndex],
 restore(list,[i,j]){profiles.splice(0,2,...list);select(i,j)}
};
sample.onload=draw;sample.src='duo.png';select(0);KomaFonts(draw);
const ready=Promise.allSettled([sample.decode(),document.fonts.load('16px Round','花')]).then(draw);

})();
