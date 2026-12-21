// Type treatments are recipes, never flattened layer data. IDs stay stable in project files.
window.Lettering=(()=>{
 const fonts=['KomaPop,sans-serif','KomaSoft,sans-serif','KomaInk,serif','KomaThin,sans-serif'];
 const palettes={
  Pop:'ff5498 08c4d5 ba75ed 7fc4fc 191869',Lilac:'b28cf8 729cff f58ec8 65d8e4 312458',
  Matcha:'4ab381 9bdd52 fda953 69dac8 134946',Peach:'ff6369 ff9455 ffc7b9 e76496 651f39',
  Candy:'00c9c9 ff89bf c9f681 85dcfa 0652bc',Paper:'fa9981 09beb2 b8a0c9 98bd36 242027',
  Ocean:'2c8bfa 10bfdb 1937ad c5f8ff 112774',Demo:'ff5999 00c4ca ffc741 a082ff 18398a'
 };
 const colors=s=>((palettes[s]||s)+' ffffff').split(' ').map(x=>'#'+x);
 const groups=[],byId=new Map();
 function collection(name,key,font,palette,rows){
  const items=rows.map(([label,text,c=palette,f=font],i)=>{
   const number=String(i+1).padStart(2,'0'),id=key+number;
   const item={id,label,text,number,group:name,font:fonts[f],colors:colors(c)};
   byId.set(id,item);return item
  });
  groups.push({name,items})
 }
 collection('Pop','p',0,'Pop',[
  ['Rainbow shadow','グラデ影','ff85cf ffc741 82e7a0 7fc4fc 191869'],['Four colors','４色交互'],['Circle patch','つぎはぎ','Candy'],
  ['Prism','ナナメ光','5453d4 f376af 8b94ff ff97b0 201d72'],['Shape play','図形化','f24e97 37ccba 9b4dea ffbc55 191764',3],
  ['Split ink','半分','fe528d 40bbf9 8457ff e396f1 18398a',1],
  ['Dot pop','ドット柄','66dcd7 ffc6e2 888bd3 ffdfd0 181a60'],['Fill & line','塗り抜き','03b8ce 27bcb9 d496f1 ff74b9 154dab'],
  ['Triple rim','三重フチ','ff74b4 fbb6e4 fff2d1 fda6d5 151967'],
  ['Soft fade','薄グラデ','ffa1ac b471cc e98abf ffa5c7 371665'],['Layer cake','ティラミス','45bfc3 3d76ce cb84e8 8cb4fc 171d75'],['Corner shine','ハイライト','03b8b2 ff72a6 8973e0 ef9c6e 18398a']
 ]);
 collection('Outlines','o',0,'Candy',[
  ['Stacked','フチ重ね','a058ce c890de e2dbff c2a3ff 743bad'],['Offset fill','色ずらし','ff84c0 42e0b0 5dd5ea fddb1f 073f87'],
  ['Vivid','桃青','0046ed ff8ac9 0ec1d0 685ae4 1b175d'],['Puff','ふとらす','6ce5c9 20dabe 9eede4 62c4cf 0652bc',1],
  ['Slanted','傾けのばし','Pop',1],['Ripple','多重フチ','01c7dd 08bcd6 9deeee 459fff 0067b1',1],
  ['Tricolor','三等分','4009c5 fd3495 0497ca 9d6fee 141052'],['Bubble','かぶらせ','Candy',1],
  ['Tall type','あえての長体','ffaf85 fa6d9b 51c4ca feb36b 383477'],['Candy shine','斜め光','ff408b b881ef 62dfd1 f8cd72 6c437a'],
  ['Bounce','ばらばら','Ocean',1],['Hairline','ごくぼそ','Paper']
 ]);
 collection('Candy','k',0,'Candy',[
  ['Glossy','実線光','ffef90 75e0da a1fcfc 7bbcf8 075abd',1],['Open edges','オープン','ff9ecf ffea7c 00dbc3 b6f276 0053b6',1],
  ['Blocks','辺分け','3bcfef 7befcc 91edff 9cdeff 1264c8'],['Screen dots','アミ点','46d1ee a7f7f7 66c6ec 18accf 005abd'],
  ['Double thread','フチにフチ','e973c7 ffacdf f5b4ca fdd8e3 c663ae',1],
  ['Wave','なみなみ','ff6bb9 ffb88c fdbacc ffa470 9f388e'],['Melting','とかす','f378ae ffb2db ffdcaa eb95d6 975cd3',1],
  ['Inlay','スキマに色','fcea80 7cf1cd 75dff8 f7d78a 0056b7',2],['Soft spots','色ぼかし','98fa85 60e5f1 83ffee aac6fd 0054b8',1],
  ['Sunset rim','フチグラデ','fe657e f5b36c f271ad f99d9f c23291'],['Rough edge','ふにゃ手書','f58acc eb71b5 f79caf ffaddd 004570',1],
  ['Rainbow rim','虹グラデ','34ddea 64a8ff c47cf0 ff73c5 472993']
 ]);
 collection('Color','c',2,'Paper',[
  ['Per letter','様々な色'],['Stroke pieces','分離'],['Circle tint','色変'],['Camouflage','迷彩','9cc943 426d0a c0df4a 759d20 223d05'],
  ['Woven','描画','Paper',3],['Round badges','円に入れる','Paper',1],['Diagonal bands','マスクで','Paper',0],
  ['RGB shift','２色ズラシ','01d8dd ff7763 c79dda 98b538 19171a',0],['Photo mask','水中','Ocean'],
  ['Harvest','野菜','ee3927 e6cd20 78b62b 36894a 272329'],['Overprint','英語'],['Brush cutout','色の世界','Paper',0],
  ['Gradient','階調','98bd36 06c1bb b8a0c9 81bb65 222222'],['Sash','斜め'],['Confetti','図形'],['Mosaic ink','一画ごとに','Paper',0],
  ['Filled counters','文字の中'],['Keyline shift','フチ塗り'],['Square badges','図形文字'],['Blurred ink','ぼかし']
 ]);
 collection('Demo','d',0,'Demo',[
  ['Pop sticker','夢の続き'],['Color shift','夢の続き'],['Halftone','夢の続き'],['Candy wave','夢の続き'],
  ['Triple outline','夢の続き'],['Split ink','夢の続き'],['Gloss','夢の続き'],['Stripes','夢の続き'],['Gradient','夢の続き']
 ]);
 const create=id=>({id,colors:[...byId.get(id).colors],power:75});
 const copy=fx=>fx&&{...fx,colors:[...fx.colors]};
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
 const split=t=>segmenter?Array.from(segmenter.segment(t),s=>s.segment):Array.from(t);
 const surface=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
 const measure=surface(1,1).getContext('2d');
 // Work in a 160-unit em. Density is derived from the export or preview transform.
 function layout(text,font,id,power,tracking=0,wordGap=0){
  measure.font=font;
  const letters=split(text),cells=['c06','c19'].includes(id),narrow=id==='o09',linked=id==='o08';
  const s=narrow?.6:linked?.92:1;
  let x=0;
  const glyphs=letters.map((char,i)=>{
   const m=measure.measureText(char),w=cells?166:m.width*s;
   const size=cells?.70:id==='o11'?[.95,1.12,.79,1,.77][i%5]:1;
   const wave=id==='d04',tilt=id==='d01';
   let y=wave?Math.sin(i*1.6+.4)*24*power:id==='o11'?[8,-10,16,0,-14][i%5]*power:id==='c06'?Math.sin(i*1.55)*10*power:0;
   if(id==='o05')y=(i%3-1)*-13*power;
   const item={char,x:x+w/2,y,w,size,angle:wave?.16*power*Math.cos(i*1.6+.4):tilt?.065*power*(i%2?1:-1):0,
    base:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,scaleX:narrow?.60:1};
   x+=i===letters.length-1?w:Math.max(.01,w+1.6*(tracking+(char.trim()?0:wordGap)));
   return item
  });
  const ref=measure.measureText(text);
  // Keep the natural baseline for Latin letters and punctuation.
  const center=(ref.actualBoundingBoxAscent-ref.actualBoundingBoxDescent)/2;
  for(const g of glyphs){g.x-=x/2;g.base=center}
  return {glyphs,width:Math.max(1,x),font}
 }
 function compose(ctx,layout,fx){
  const {glyphs,width:w,font}=layout,{id,colors}=fx;
  const k=fx.power/75,[a,b,c,d,ink,white]=colors,half=w/2;
  ctx.font=font;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.lineCap='round';
  const each=(fn)=>glyphs.forEach((g,i)=>{if(g.char.trim())fn(g,i)});
  const cycle=i=>colors[i%4],alternate=i=>i%2?b:a;
  function pass(paint,stroke=0,dx=0,dy=0,filter=null){
   each((g,i)=>{
    if(filter&&!filter(i))return;
    const color=typeof paint==='function'?paint(i):paint;
    if(!color)return;
    // Keep gradients in word coordinates, even when each glyph has its own fill.
    if(!g.angle&&g.size===1&&g.scaleX===1&&id!=='o05'){
     if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=color;ctx.strokeText(g.char,g.x+dx,g.base+g.y+dy)}
     else{ctx.fillStyle=color;ctx.fillText(g.char,g.x+dx,g.base+g.y+dy)}
     return
    }
    ctx.save();ctx.translate(g.x+dx,g.y+dy);
    if(id==='o05')ctx.transform(1,-.09*k,-.18*k,1,0,0);
    if(g.angle)ctx.rotate(g.angle);
    ctx.scale(g.scaleX*g.size,g.size);
    if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=color;ctx.strokeText(g.char,0,g.base)}
    else{ctx.fillStyle=color;ctx.fillText(g.char,0,g.base)}
    ctx.restore()
   })
  }
  function stops(r,cs){cs.forEach((v,i)=>r.addColorStop(i/(cs.length-1),v));return r}
  function ramp(cs,vertical=false){return stops(vertical?ctx.createLinearGradient(0,-80,0,80):ctx.createLinearGradient(-half,0,half,0),cs)}
  function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function disk(color,x,y,r){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
  function poly(color,pts){
   ctx.fillStyle=color;ctx.beginPath();
   pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()
  }
  const cut=(fn,op='source-atop')=>{ctx.save();ctx.globalCompositeOperation=op;fn();ctx.restore()};
  const bands=(cs,h,slant=0)=>{
   for(let y=-160,i=0;y<160;y+=h,i++){
    const shift=Math.min(57,w*.5*slant);
    poly(cs[i%cs.length],[[-half-50,y+shift],[half+50,y-shift],[half+50,y+h-shift+1],[-half-50,y+h+shift+1]])
   }
  };
  function pattern(bg,fg,stripes=false,step=22){
   const tile=surface(step,step),q=tile.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,step,step);
   q.fillStyle=fg;if(stripes)q.fillRect(0,0,step,8*k);else{q.beginPath();q.arc(step/2,step/2,step*.21*k,0,7);q.fill()}
   const pat=ctx.createPattern(tile,'repeat');pat.setTransform(new DOMMatrix().rotate(stripes?-22:0));return pat
  }
  // Composite behind the masked lettering so that patterned strokes remain clean.
  function rim(color,size,x=0,y=0){
   cut(()=>{pass(color,size*k,x*k,y*k);pass(color,0,x*k,y*k)},'destination-over')
  }
  function glow(x,y,r,color){
   const fade=ctx.createRadialGradient(x,y,0,x,y,r);fade.addColorStop(0,color);fade.addColorStop(1,color+'00');
   rect(fade,x-r,y-r,2*r,2*r)
  }
  function highlights(){
   cut(()=>{for(let x=-half-140;x<half+120;x+=103)poly('#ffffff50',[[x,-100],[x+44,-100],[x+190,100],[x+146,100]])})
  }
  function counterPaint(){
   // Flood from outside the stroke so only enclosed counters receive a fill.
   if(w>16000)return;
   const mask=surface(Math.ceil(w/2)+32,124),g=mask.getContext('2d');
   g.translate(mask.width/2,62);g.scale(.5,.5);g.font=font;g.textAlign='center';
   each(l=>g.fillText(l.char,l.x,l.base));
   const mw=mask.width,mh=mask.height,raw=g.getImageData(0,0,mw,mh),rgba=raw.data;
   const queue=new Uint32Array(mw*mh);let head=0,end=0;
   function visit(n){if(rgba[n*4+3]<90){rgba[n*4+3]=255;queue[end++]=n}}
   visit(0);
   while(head<end){const n=queue[head++];if(n%mw)visit(n-1);if(n%mw<mw-1)visit(n+1);if(n>=mw)visit(n-mw);if(n<mw*(mh-1))visit(n+mw)}
   const pixels=colors.map(v=>parseInt(v.slice(1),16));
   for(let j=0;j<rgba.length;j+=4){
    if(rgba[j+3]>=90)rgba[j+3]=0;
    else{
     const v=pixels[Math.floor((j/4%mw)*4/mw)];
     rgba[j]=v>>16;rgba[j+1]=(v>>8)&255;rgba[j+2]=v&255;rgba[j+3]=Math.min(255,240*k)
    }
   }
   g.putImageData(raw,0,0);ctx.drawImage(mask,-mw,-mh,mw*2,mh*2)
  }
  switch(id){
   case 'p01':pass(ink);rim(ramp([d,a,b,c]),3,13,15);break;
   case 'p02':pass(cycle);for(let i=0;i<4;i++)disk(cycle(i),(i-1.5)*48,105,18*k);break;
   case 'p03':pass(ink);cut(()=>each((g,i)=>disk(cycle(i),g.x-24,i%2?41:-50,66*k)));break;
   case 'p04':pass(alternate);highlights();break;
   case 'p05':
    pass(ink);each((g,i)=>{
     ctx.save();ctx.translate(g.x,0);ctx.scale(k,k);
     if(i%3===0)poly(a,[[-36,15],[0,-50],[36,15]]);
     else if(i%3===1){ctx.rotate(-.08);rect(c,-58,-13,116,26)}
     else disk(b,32,-22,39);
     ctx.restore()
    });break;
   case 'p06':case 'd06':{
    const grad=ctx.createLinearGradient(-26*k,-70,26*k,70);
    [a,b].forEach((color,i)=>{grad.addColorStop(i/2,color);grad.addColorStop((i+1)/2,color)});pass(grad);break
   }
   case 'p07':pass(cycle);cut(()=>each((g,i)=>{if(!(i%2))rect(pattern('#00000000','#ffffff80'),g.x-g.w/2,-90,g.w,180)}));rim(ink,13);break;
   case 'p08':pass(i=>i%2?white:a);pass(i=>i%2?b:null,9*k);break;
   case 'p09':pass(white);rim(a,22);rim(ink,32);rim(b,49);break;
   case 'p10':pass(alternate);cut(()=>rect(ramp(['#ffffff00','#ffffff55','#ffffff'],true),-half-30,-105,w+60,210),'destination-out');break;
   case 'p11':pass(b);cut(()=>bands([a,b,d,c,b],25*k));break;
   case 'p12':pass(alternate);cut(()=>each(g=>poly(white,[[g.x-g.w*.45,-71],[g.x-g.w*.45+34*k,-71],[g.x-g.w*.45,-71+34*k]])));break;
   case 'o01':pass(white);rim(a,10);rim(white,11,9,11);rim(a,18,9,11);break;
   case 'o02':pass(cycle,0,9*k,6*k);pass(ink,5*k);break;
   case 'o03':pass(a);rim(b,23);break;
   case 'o04':pass(b);rim(b,19);break;
   case 'o05':pass(a);rim(a,6);break;
   case 'o06':pass(a);rim(white,10);rim(b,19);rim(white,28);rim(a,37);break;
   case 'o07':pass(b);cut(()=>{rect(a,-half-30,-125,w+60,125-24*k);rect(c,-half-30,24*k,w+60,110)});break;
   case 'o08':pass(white);rim(white,8);rim(ink,26);break;
   case 'o09':pass(alternate);break;
   case 'o10':pass(cycle);highlights();break;
   case 'o11':pass(alternate);rim(alternate,10);break;
   case 'o12':pass(white);rim(ink,5);rim(white,15);rim(ink,20);break;
   case 'k01':pass(ramp([a,'#fffbd0',b],true));rim(ramp([a,b],true),7);rim(ink,19);cut(()=>rect('#ffffff70',-half-40,-52,w+80,10*k));break;
   case 'k02':
    pass(cycle);rim(cycle,6);rim(ink,16);
    cut(()=>each(g=>{rect(white,g.x-g.w/2,-105,10*k,210);rect(white,g.x+g.w/2-10*k,-105,10*k,210)}),'destination-out');break;
   case 'k03':
    pass(a);cut(()=>each((g,i)=>{rect(cycle(i+1),g.x-g.w/2,-85,g.w*.52,85);rect(cycle(i+2),g.x,0,g.w*.55,90)}));rim(ink,7);break;
   case 'k04':pass(pattern(a,b,false,13));rim(ink,13);break;
   case 'k05':pass(white);rim(a,6);rim(white,16);rim(a,22);break;
   case 'k06':pass(ramp([a,b]));highlights();break;
   case 'k07':
    pass(ramp([a,b],true));rim(ramp([a,b],true),12);each((g,i)=>{
     for(let n=0;n<2;n++){
      const x=g.x+(n?1:-1)*g.w*.17,y=43+((i*5+n*13)%17+18)*k;
      rect(b,x-5,21,10,y-21);disk(b,x,y,5);if(i%2===n)disk(a,x,y+16,4*k)
     }
    });break;
   case 'k08':
    each((g,i)=>{ctx.save();ctx.translate(g.x,0);ctx.rotate(-.12);rect(cycle(i),-g.w*.33,-29*k,g.w*.66,58*k);ctx.restore()});pass(ink);break;
   case 'k09':pass(white);cut(()=>each((g,i)=>glow(g.x,i%2?35:-35,78*k,alternate(i))));rim(ink,13);break;
   case 'k10':pass(white);rim(ramp([a,b]),14);rect(ramp([a,b]),-half,101,w,8*k);break;
   case 'k11':
    pass(a);rim(a,10);rim(ink,16);
    for(let i=1;i<=8;i++)rim(ink,13,Math.sin(i*19)*4,Math.cos(i*25)*4);
    cut(()=>{for(let i=0;i<Math.min(1600,w*1.2);i++)disk('#ffffff52',Math.sin(i*13)*half,Math.cos(i*83)*82,1.3*k)});break;
   case 'k12':pass(ramp([a,b,c,d]));rim(white,15);rim(ramp([d,c,b,a]),24);
    for(let i=0;i<4;i++)disk(cycle(i),half+35,i*34-51,13*k);break;
   case 'c01':pass(cycle);break;
   case 'c02':pass(ink);cut(()=>each((g,i)=>{rect(cycle(i),g.x-g.w*.38,-77,24*k,148);rect(cycle(i+1),g.x-15,-34,85,15*k)}));break;
   case 'c03':pass(ink);cut(()=>each((g,i)=>disk(cycle(i),g.x+(i%2?33:-37),i%2?45:-48,39*k)));break;
   case 'c04':
    pass(a);cut(()=>{for(let j=0;j<4;j++)for(let i=-1;i<w/55+1;i++){
     const x=i*55-half,y=j*50-100,l=36*k;
     poly(cycle((i+5)*3+j),[[x-l,y],[x+l,y-22],[x+45,y+49],[x-11,y+l]])
    }});break;
   case 'c05':pass(a);cut(()=>{bands([a,b,d],23*k);ctx.globalAlpha=.64;for(let x=-half;x<half;x+=54)rect(b,x,-90,18*k,180)});break;
   case 'c06':each((g,i)=>disk(cycle(i),g.x,g.y,73+10*k));pass(white);break;
   case 'c07':pass(d);cut(()=>bands([d,c,a],60*k,.15));break;
   case 'c08':case 'd02':pass(b,0,-8*k,-5*k);pass(a,0,9*k,6*k);pass(ink);break;
   case 'c09':{
    pass(a);const img=fx.image;
    cut(()=>{
     if(img instanceof HTMLImageElement&&img.naturalWidth){
      const s=Math.max((w+25)/img.width,192/img.height)*(.86+.24*k);
      ctx.drawImage(img,-img.width*s/2,-img.height*s/2,img.width*s,img.height*s)
     }else{
      rect(ramp([d,b,c],true),-half-25,-100,w+50,200);
      for(let i=0;i<64;i++)glow(Math.sin(43*i)*half,Math.cos(24*i)*78,26*k,i%2?d:a)
     }
    });break
   }
   case 'c10':
    pass(ink);each((g,i)=>{
     ctx.save();ctx.translate(g.x+30,i%2?18:-32);ctx.scale(k,k);
     if(i%2===0){disk(a,-10,0,21);disk(a,9,0,21);poly(d,[[0,-13],[-26,-27],[-5,-24],[9,-35],[8,-23],[29,-30],[11,-11]])}
     else{ctx.rotate(-.3);ctx.fillStyle=b;ctx.beginPath();ctx.ellipse(0,0,44,15,0,0,7);ctx.fill();poly(c,[[-42,0],[-64,-16],[-60,0],[-72,8]])}
     ctx.restore()
    });break;
   case 'c11':
    pass(ink);ctx.save();ctx.rotate(-.21);ctx.fillStyle=d;
    ctx.font='italic 72px Georgia,serif';ctx.scale(k,k);ctx.fillText(fx.caption||'English',0,29,Math.max(110,w));ctx.restore();break;
   case 'c12':{
    const gr=ramp([a,c,b,d]);
    ctx.save();ctx.rotate(-Math.min(.03,24/w));poly(gr,[[-half-40,-39],[-half-17,-89],[-half+28,-99],[half+33,-99],[half,-75],[half+55,-85],[half+19,80],[half+35,93],[half-51,104],[-half-29,95],[-half,65],[-half-60,72]]);
    ctx.restore();cut(()=>rect(white,-half-9,-79,w+18,158),'destination-out');pass(gr);break
   }
   case 'c13':pass(stops(ctx.createLinearGradient(-half,-80,half,80),[a,b]));break;
   case 'c14':pass(ink);cut(()=>bands([ink,a,d,ink],55*k,.45));break;
   case 'c15':pass(ink);each((g,i)=>{ctx.save();ctx.translate(g.x+40,-44);ctx.scale(k,k);if(i%2)poly(a,[[-22,0],[16,-24],[16,24]]);else{rect(c,-21,-21,42,42);disk(d,-15,8,17)}ctx.restore()});break;
   case 'c16':pass(a);cut(()=>{for(let j=0;j<5;j++)for(let i=0;i<w/40+1;i++)rect(cycle(i+j*3),i*40-half-5,j*37-90,41,38)});break;
   case 'c17':counterPaint();pass(ink);break;
   case 'c18':pass(cycle,0,9*k,10*k);pass(ink,3*k);break;
   case 'c19':each((g,i)=>rect(cycle(i),g.x-78,g.y-78,156,156));pass(white);break;
   case 'c20':pass(ink);cut(()=>each((g,i)=>glow(g.x-15,i%2?22:-36,65*k,cycle(i))));break;
   case 'd01':pass(cycle);rim(ink,11);rim(ink,12,0,6);break;
   case 'd03':pass(pattern(b,'#ffffffa0'));rim(ink,11);break;
   case 'd04':pass(ramp([a,d,b]));break;
   case 'd05':pass(b);rim(white,6);rim(ink,15);rim(white,25);rim(b,34);break;
   case 'd07':pass(ramp([white,c,a,d],true));rim(ink,12);cut(()=>{ctx.beginPath();ctx.ellipse(0,-68,w*.6,45*k,-.05,0,7);ctx.clip();pass('#ffffff88')});break;
   case 'd08':pass(pattern(d,a,true));rim(ink,11);break;
   case 'd09':pass(ramp([ink,d,a,c,b]));break
  }
  if(id[0]!=='c'){
   const edge=id==='p09'?62:id==='o06'?50:id==='d05'?44:29;
   rim(white,edge)
  }
 }

 // Bound retained backing stores, including long captions and oversized layers.
 const cache=new Map(),sources=new WeakMap();
 let bytes=0,serial=0;
 const clear=()=>{cache.clear();bytes=0};
 document.fonts.addEventListener('loadingdone',clear);
 function pixels(plan,fx,scale){
  const w=Math.ceil(plan.width+160),h=320;
  const res=Math.min(Math.max(.12,scale),8192/w,Math.sqrt(6000000/(w*h)));
  const image=surface(w*res,h*res),g=image.getContext('2d');
  g.translate(image.width/2,image.height/2);g.scale(res,res);
  compose(g,plan,fx);
  if(fx.id==='k06'){
   const copy=surface(image.width,image.height),r=copy.getContext('2d');
   const step=Math.max(1,Math.ceil(image.width/430));
   for(let x=0;x<image.width;x+=step){
    const dy=26*res*fx.power/75*Math.sin((x/image.width-.5)*6.28);
    r.drawImage(image,x,0,step,image.height,x,dy,step,image.height)
   }
   return {image:copy,w:copy.width/res,h:copy.height/res}
  }
  return {image,w:image.width/res,h:image.height/res}
 }
 // Cache the finished sticker so dragging and rotation need only one blit.
 function finish(tile,fx,shadow,outline){
  if(!shadow&&!outline&&fx.power===75)return;
  const src=tile.image,w=src.width,h=src.height,res=w/tile.w;
  const pad=outline?Math.ceil(outline.width*res):0;
  const out=surface(w+pad*2,h+pad*2),g=out.getContext('2d');
  if(outline){
   // Expand the actual effect silhouette, including warped glyphs and badges.
   const radius=outline.width*res;
   const mask=surface(out.width,out.height),m=mask.getContext('2d');
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    m.drawImage(src,pad+Math.cos(a)*radius,pad+Math.sin(a)*radius)
   }
   m.globalCompositeOperation='source-in';m.fillStyle=outline.color;
   m.fillRect(0,0,mask.width,mask.height);g.drawImage(mask,0,0)
  }
  if(shadow){
   g.shadowColor='#15173334';g.shadowBlur=9*res;g.shadowOffsetY=8*res
  }
  if(fx.power!==75)g.filter='saturate('+(.28+fx.power*.0096)+')';
  g.drawImage(src,pad,pad);
  tile.image=out;tile.w=out.width/res;tile.h=out.height/res
 }
 function bitmap(text,font,fx,scale,shadow,outline,preview,tracking,wordGap){
  const img=fx.image;
  if(img&&!sources.has(img))sources.set(img,++serial);
  const key=JSON.stringify([text,font,fx.id,fx.colors,fx.power,fx.caption,sources.get(img),Math.round(scale*160),shadow,outline,preview,tracking,wordGap]);
  if(cache.has(key))return cache.get(key);
  const plan=layout(text,font,fx.id,fx.power/75,tracking,wordGap);
  // Only the interactive preview is capped. Export requests its own density.
  const density=preview?Math.min(scale,1650/(plan.width+160)):scale;
  const item=pixels(plan,fx,density);
  finish(item,fx,shadow,outline);
  if(item.image.width*item.image.height<=6000000){
   item.bytes=item.image.width*item.image.height*4;
   while(bytes+item.bytes>24000000&&cache.size){
    const [old,tile]=cache.entries().next().value;
    bytes-=tile.bytes;cache.delete(old)
   }
   bytes+=item.bytes;cache.set(key,item)
  }
  return item
 }
 function span(text,font,fx,tracking,wordGap){
  return layout(text,font.replace(/[\d.]+px/,'160px'),fx.id,fx.power/75,tracking,wordGap).width
 }
 function draw(g,l,text,x,y,size,index=0){
  if(!text.trim())return;
  const fx=l.lettering,ratio=size/160,m=g.getTransform();
  const font=g.font.replace(/[\d.]+px/,'160px');
  const recipe=index?{...fx,colors:fx.colors.slice(index%4,4).concat(fx.colors.slice(0,index%4),fx.colors.slice(4))}:fx;
  const scale=ratio*Math.hypot(m.a,m.b);
  const outline=l.fx?.stroke?{
   width:Math.min(72,Math.min(g.canvas.width,g.canvas.height)*(l.fx.width||3)/(1000*scale)),
   color:l.fx.strokeColor||'#ff952c'
  }:null;
  const preview=g.canvas.isConnected&&g.canvas.parentElement?.classList.contains('artboard');
  const tile=bitmap(text,font,recipe,scale,fx.id[0]!=='c'&&!l.fx?.shadow,outline,preview,l.tracking,l.wordGap);
  g.save();
  g.drawImage(tile.image,x-tile.w*ratio/2,y-tile.h*ratio/2,tile.w*ratio,tile.h*ratio);
  g.restore()
 }
 function sample(canvas,item,word){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const text=word||item.text,font='700 160px '+item.font;
  const plan=layout(text,font,item.id,1);
  const scale=Math.min((w*.91)/(plan.width+72),h*.81/202);
  const tile=pixels(plan,create(item.id),scale);
  g.clearRect(0,0,w,h);g.save();
  g.shadowColor='#28357238';g.shadowBlur=w*.012;g.shadowOffsetY=w*.013;
  g.drawImage(tile.image,(w-tile.image.width)/2,(h-tile.image.height)/2);
  g.restore()
 }
 async function ready(items){
  const faces=[...new Set(items.map(t=>'700 50px '+t.font))];
  if(faces.every(f=>document.fonts.check(f,'文字')))return;
  await Promise.allSettled(faces.map(f=>document.fonts.load(f,'文字')));
  clear()
 }
 function addFonts(select){
  const group=document.createElement('optgroup');group.label='Text Effects';
  fonts.forEach((font,i)=>group.append(new Option(['Dela Gothic One','Rounded Japanese','Kaisei Decol','Zen Kaku Gothic'][i],font)));
  select.append(group)
 }
 return {groups,byId,fonts,palettes,colors,create,copy,draw,span,sample,ready,addFonts}
})();
