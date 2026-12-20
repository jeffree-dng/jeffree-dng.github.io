const cards=[
'Frame|HARU|TO|SHURA',
'Corner|陽ざしと|かれくさ',
'Bookmarks|Eine Phantasie im Morgen|Haru to Shura|Miyazawa Kenji',
'Footnote|MIYAZAWA × KENJI|オペラグラスに|のぞかれて',
'Parallel|銀の微塵の|ちらばるそらへ',
'Stairs|落葉松',
'Highlight|さくらは|咲いて日|にひかり',
'Zigzag|青い|沙漠|旅行|MIYAZAWA|KENJI',
'Imprint|黄金|の薔薇|MIYAZAWA|KENJI',
'Masthead|KOKONI|TITLE|TEKITOU × MOJI',
'Arch|KOKONI TITLE|Tekitouna mojitoka',
'Pivot|ここに|タイトル',
'Tab|タイトル|Tekitouna mojitoka',
'Checker|タイトル|KOKONI TITLE',
'Heart|ここに|タイトル！|Tekitouna Mojitoka',
'Interlude|ここに|TEKITOUNA|タイト|MOJITOKA|ルとか',
'Stripes|ここに|タイトル|TEKITOUNA MOJI',
'Pennant|ここに|タイトル|TEKITOUNA MOJI',
'Margins|ここに|タイトル',
'Horizon|ここに|タイトル',
'Diagonal|ここにタイトル',
'Incline|ここに|タイトル',
'Orbit|ここに|タイトル',
'Initial|ここにタイトル|Kokoni Taitoru',
'Credits|ここに|タイトル|Kokoni Taitoru|名前|名前|Tekitouna|Mojitoka',
'Seal|ここに|タイトル',
'Edges|ここに|タイトル|Kokoni Taitoru'
].map(s=>s.split('|'));
function render(g,id,t,opt={}){
const {W=270,H=382,ink='#141416',paper='#ffffff',box='#545255',family='',border=true,accent='#ffffff'}=opt;
const jp=family||([1,4,10,11,14,15,16,17,18,24,25,27].includes(id)?'ThinJP,Arial,sans-serif':'BookJP,"Noto Serif CJK JP",serif');
g.save();g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink;g.strokeStyle=ink;
function at(x,y,a,f){g.save();g.translate(x,y);g.rotate(a*Math.PI/180);f();g.restore()}
function line(x,y,u,v,k=.85){g.lineWidth=k;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function bar(x,y,w,h){g.fillStyle=box;g.fillRect(x,y,w,h)}
function str(s,x,y,z,w=270,c=ink,b=400,space=0,font=jp){
 if(!s)return;
 g.font=b+' '+z+'px '+font;g.fillStyle=c;
 if(!space){g.fillText(s,x,y,w);return}
 let a=Array.from(s),len=a.reduce((sum,ch)=>sum+g.measureText(ch).width,0)+(a.length-1)*space;
 at(x,y,0,()=>{let k=Math.min(1,w/len);g.scale(k,1);let off=g.textAlign==='left'?0:-len/2;g.textAlign='center';for(const ch of a){let cw=g.measureText(ch).width;g.fillText(ch,off+cw/2,0);off+=cw+space}})
}
function col(s,x,y,h,z,c=ink,weights=[]){
 let a=Array.from(s),d=h/a.length;
 a.forEach((ch,i)=>at(x,y+(i+.5)*d,'ー「」（）'.includes(ch)?90:0,()=>str(ch,0,0,Math.min(weights[i]||z,d*1.15),z,c)))
}
function side(s,x,y,w,z,c=ink){at(x,y,90,()=>str(s,0,0,z,w,c,400,1))}
function shape(d){g.fillStyle=box;g.fill(new Path2D(d))}
function split(s,n){let a=Array.from(s);return [a.slice(0,n).join(''),a.slice(n).join('')]}
function chars(s,fn){let a=Array.from(s);a.forEach((ch,i)=>fn(ch,i,a.length))}
let [a,b,c,d,e,f,h]=t;
const dx=W-270,dy=H-382;
let ax=[2,4,6,8,9,12,14,20,25].includes(id)?0:[7,18,23].includes(id)?1:.5;
let ay=[4,6,23].includes(id)?1:[10,11,12,13,14,15,17,18,22,25].includes(id)?0:.5;
if([1,3,4,5,8,10,12,15,17,19,20,27].includes(id))ax=ay=0;
g.translate(dx*ax,dy*ay);
switch(id){
case 1:
 g.lineWidth=3;g.strokeRect(22,21,226+dx,338+dy);
 t.forEach((v,i)=>{g.save();g.textAlign='left';str(v,22,[43,185+dy/2,331+dy][i],63,224);g.restore()});break;
case 2:
 line(19,163,19,359);line(65,163,65,359);line(19,313,249,313);line(19,359,249,359);
 col(a,42,159,201,33);str(b,158,335,32,177,ink,400,15);break;
case 3:
 at(dx,0,0,()=>shape('M195 0H244V244L219 220L195 244Z'));at(0,dy,0,()=>shape('M15 382V213L39 190L64 213V382Z'));
 side(a,210+dx,111,204,15,accent);side(b,49,270+dy,126,13,accent);side(c,30,275+dy,139,13,accent);break;
case 4:
 str(a,135+dx/2,22,13,230,ink,500,8);[b,c].forEach((v,i)=>{line(26,322+dy+i*34,247,322+dy+i*34);g.textAlign='left';str(v,26,309+dy+i*34,22,219,ink,400,10)});break;
case 5:
 [a,b].forEach((v,i)=>at(0,81+(292+dy)*i,-12*270/W,()=>{line(-4,0,W+12,0);g.textAlign='left';str(v,4,-17,29,268,ink,400,14)}));break;
case 6:
 chars(a,(ch,i,n)=>{let x=(i+1)*162/n,y=173+191*(i+1)/n,z=Math.min(34,142/n);line(0,y,x,y);str(ch,x-z/2,y-z*.56,z,z)});break;
case 7:
 bar(113,119,133,29);t.forEach((s,j)=>{let [first,rest]=split(s,1),x=230-j*49;str(first,x,132,22,28,accent);col(rest,x,150,104,23)});break;
case 8:
 [a,b,c].forEach((s,i)=>{str(s,58,43+50*i,23,75,ink,400,14);if(i<2)line(90,43+50*i,30,94+50*i,.55)});
 str(d,89,339+dy,13,118,ink,400,6);str(e,65,356+dy,13,70,ink,400,6);break;
case 9:
 str(a,91,142,50,126,ink,500,14);str(b,91,190,23,125,ink,400,22);line(33,221,151,221);
 str(c,91,242,11,115,ink,400,6);str(d,91,259,11,115,ink,400,17);break;
case 10:g.translate(dx/2,0);
 str(a,135,29,16,184,ink,500,3);line(43,44,227,44);str(b,135,69,48,184,ink,900,5,family||'Arial,sans-serif');
 str(c,135,105,14,184,ink,400,4);line(43,351+dy,227,351+dy);break;
case 11:
 chars(a,(ch,i,n)=>{let theta=(i-(n-1)/2)*.94/n;at(135+226*Math.sin(theta),44+226*(1-Math.cos(theta)),theta*180/Math.PI,()=>str(ch,0,0,Math.min(28,330/n),211/n,ink,650))});
 str(b,135,88,14,196);break;
case 12:
 line(0,23,123,0);line(W-37,0,W,179);line(0,H-187,36,H);line(W-124,H,W,H-25);
 at(79,36,-10,()=>str(a,0,0,39,123));at(198,114,-10,()=>{let [first,rest]=split(b,1);str(first,0,-69,76,78,ink,700);col(rest,15,-29,145,42)});break;
case 13:{
 let n=Array.from(a).length,step=Math.min(55,220/n);if(n)bar(245-step,0,step,87);
 chars(a,(ch,i)=>str(ch,245-step*(n-i-.5),53,Math.min(48,step),step,i===n-1?accent:ink));str(b,173,101,14,144);break}
case 14:
 at(109,101,-11,()=>{let n=Math.max(2,Math.ceil(Array.from(a).length/2)),w=146/n;
 chars(a,(ch,i)=>{let x=-73+(i%n)*w,y=i<n?-73:0,rev=(i%n+Number(i>=n))%2===0;if(rev)bar(x,y,w,73);str(ch,x+w/2,y+36,Math.min(61,w),w,rev?accent:ink)});
 str(b,0,86,13,150,ink,400,3)});break;
case 15:
 bar(0,0,W,11);bar(0,H-11,W,11);g.translate(dx/2,0);
 at(60,75,-16,()=>{shape('M0 24 C-55 -15 -12 -42 0 -17 C17 -41 49 -10 0 24');str(a,0,-3,13,41,accent)});
 str(b,166,67,32,147,ink,600);str(c,153,98,10,154,ink,400,1.5);break;
case 16:
 line(83,97,184,97);line(83,242,184,242);t.forEach((v,i)=>str(v,134,[126,146,168,188,211][i],i%2?8:23,100,ink,400,i%2?3:11));break;
case 17:{
 g.translate(dx/2,0);at(0,82,-10,()=>bar(-10-dx,0,162+dx,34));at(175,101,-10,()=>bar(0,0,110+dx,34));
 let [head,tail]=split(a,Math.max(0,Array.from(a).length-1)),[start,last]=split(b,Math.max(0,Array.from(b).length-1));
 str(head,112,82,22,66,accent,400,16);str(tail,170,78,22,28);str(start,110,116,23,111,ink,400,14);str(last,195,113,23,26,accent);str(c,132,140,9,145,ink,400,2);break}
case 18:
 at(231,-3,6,()=>{bar(-13,0,26,124);col(a,0,28,88,20,accent)});
 at(177,61,-9,()=>{col(b,0,0,257,37);side(c,-40,138,138,9)});break;
case 19:
 col(a,226+dx,4,249,90,ink,[95,55,79]);col(b,40,67+dy,306,85,ink,[89,58,78,86]);break;
case 20:
 bar(0,201+dy/2,W,H-201-dy/2);g.translate(0,dy/2);col(a,31,80,114,24);col(b,31,205,156,25,accent);break;
case 21:
 at(134,188,-23,()=>col(a,0,-210,426,53));break;
case 22:
 at(0,93,-8,()=>{line(0,0,W+12,0,1.6);g.textAlign='left';str(a,-3,-41,61,254,ink,400,6);str(b,0,44,61,268,ink,400,8)});break;
case 23:{
 const [left,right]=split(a,Math.max(0,Array.from(a).length-1)),[first,rest]=split(b,1);
 g.lineWidth=1.5;g.stroke(new Path2D('M127 230Q171 199 216 234 M124 337Q168 370 211 339'));
 str(left,132,257,37,81,ink,400,6);str(right,211,263,64,68);str(first,119,309,63,63);str(rest,195,319,33,104);break}
case 24:{
 let [first,rest]=split(a,1);str(first,39,61,62,64);str(rest,164,47,30,179);line(75,69,252,69,1.6);str(b,164,79,14,172,ink,500,3);line(75,90,252,90,1.6);break}
case 25:
 bar(0,0,177,145);str(a,88,30,37,150,accent,400,12);str(b,88,69,25,146,accent,400,12);str(c,88,130,12,145,accent,400,3);
 str(d,222,27,23,78,ink,400,7);str(e,222,61,23,78,ink,400,7);str(f,223,121,12,81);str(h,223,136,12,81);break;
case 26:
 bar(51,108,168,168);col(a,179,108,168,53,accent);col(b,89,108,168,39,accent);break;
case 27:
 col(a,248+dx,-43,468+dy,69);col(b,22,-9,394+dy,65);str(c,135+dx/2,185+dy/2,15,173,ink,500,4);break
}
g.restore();if(border){g.lineWidth=1.3;g.strokeStyle=ink;g.strokeRect(.65,.65,W-1.3,H-1.3)}
}
