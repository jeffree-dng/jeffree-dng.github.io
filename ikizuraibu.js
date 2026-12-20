// Reference coordinates use the portrait's native 1086 × 1536 design grid.
// Character label, character names, cast names, base color, side, name band, column origin, columns, quote bounds, issue.
const covers=[
 ['Midori','山田真緑','YAMADA MIDORI','小戸森穂花','KOTOMORI HONOKA','#4bab80',0,668,316,202,6,690,712,5],
 ['Shion','佐々木翔音','SASAKI SHION','涼ノ瀬葵音','SUZUNOSE AOI','#b3b5bb',0,587,301,155,5,740,860,0],
 ['Aurora','此花輝夜','KONOHANA AURORA','天沢朱音','AMASAWA AKANE','#e16996',0,818,335,187,5,750,605,0],
 ['Akira','五桐 玲','GOTO AKIRA','宮野芹','MIYANO SERI','#74c094',1,896,356,202,7,685,812,2],
 ['Miracle','金澤奇跡','KANAZAWA MIRACLE','坂野愛羽','SAKANO AIHA','#e99cb4',1,818,316,202,6,690,712,3],
 ['Noriko','調布のりこ','CHOFU NORIKO','瀬古梨愛','SEKO RIA','#a79fcc',0,818,316,194,6,693,653,0],
 ['Hanabi','駒形花火','KOMAGATA HANABI','藤野こころ','FUJINO KOKORO','#ca4151',0,680,356,194,7,740,808,0],
 ['Mai','麻布麻衣','AZABU MAI','遠藤璃菜','ENDO RINA','#5aace1',0,818,356,240,7,685,706,0],
 ['Polka','高橋ポルカ','TAKAHASHI POLKA','綾咲穂音','AYASAKI HONON','#e2c974',1,818,316,202,6,586,540,1],
 ['Yukuri','春宮ゆくり','HARUMIYA YUKURI','奥村優季','OKUMURA YUKI','#7ccbdf',1,818,276,202,5,584,712,4]
].map(([name,jp,roman,castJP,castRoman,color,right,band,sx,sy,cols,qx,qy,issue])=>({name,jp,roman,castJP,castRoman,color,right,band,sx,sy,cols,qx,qy,issue}));
let preset=-1;
const originalCover=covers.find(p=>p.name==='Yukuri');
const layout=()=>covers[preset]||originalCover;
const emptyPhoto=new Image();
function updateCards(){
 $('#ikiTitle').textContent=preset<0?'Original':layout().jp;
 document.querySelectorAll('#ikiCards button').forEach((b,i)=>b.setAttribute('aria-pressed',i===preset));
 $('#original').setAttribute('aria-pressed',preset<0);
 $('#photoNote').textContent=img===emptyPhoto?'Add a transparent PNG to show the background behind your cosplay.':'Drag to reframe. Use a transparent PNG or zoom out to reveal the background.';
}
function applyLayout(index){
 if(Layers.read().some(l=>!l.custom&&l.locked)){
  $('#msg').textContent='Unlock the template layers before switching layouts.';return
 }
 preset=index;
 const p=layout();
 if(img===sample||img===emptyPhoto)img=index<0?sample:emptyPhoto;
 $('#backdrop').value=p.color;
 const content=index<0?defs.map(([, ...fields])=>fields.map(f=>f[1])):[
  [p.castJP,p.castRoman],
  ['好きなことを','自分の色で描いていく'],
  [['初めて袖を通した日、','鏡の中の自分に驚いた。','細かな刺繍も、','リボンの結び方も、','何度も試してきた。','今日はこの一枚に','その想いを込めて。'].slice(0,p.cols).join('\n')],
  ['特別連載　第'+(p.issue||1)+'回','ポートレート','＆インタビュー'],
  [p.jp,p.roman],['PROFILE','撮影地　バンドン　｜　衣装・メイク　本人\n写真　Aria']
 ];
 groups.forEach((m,i)=>{
  m.values=m.values.map((v,j)=>m.edited?.[j]?v:content[i][j]);
 });
 for(const l of Layers.read())if(!l.custom&&l.name!=='Photos'){
  l.x=l.y=0;if(l.name==='Badge')l.hidden=!p.issue
 }
 $('#msg').textContent='';show(idx);Layers.choose(Layers.selected().name);updateCards();draw()
}
function buildCards(){
 for(const [i,p] of covers.entries()){
  const b=document.createElement('button');
  b.setAttribute('aria-label',p.name+' layout');b.title=p.castJP+' · '+p.castRoman+' / '+p.jp;b.style.setProperty('--bg',p.color);
  const x=p.right?84:14,y=p.band/15.36;
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 141" fill="white">'+
   (p.issue?'<path d="M10 0V12Q22 17 34 12V0M13 4H31M14 8H30" fill="none" stroke="white"/>':'')+
   '<path d="M'+p.qx/11+' 11H89V'+p.qy/11+'" stroke="white" stroke-width="2" stroke-dasharray="3 2" fill="none"/>'+
   Array.from({length:p.cols},(_,j)=>'<rect x="'+(p.sx/11-j*3.6)+'" y="'+p.sy/11+'" width="1.5" height="'+(18+j%3*6)+'"/>').join('')+
   '<rect x="'+(x-5)+'" y="'+(y*1.41)+'" width="10" height="1"/>'+
   Array.from(p.castJP,(ch,j)=>'<text x="'+x+'" y="'+(y*1.41+12+j*(126-y*1.41)/p.castJP.length)+'" text-anchor="middle" font-size="10">'+ch+'</text>').join('')+
   '<rect x="'+(p.right?10:72)+'" y="129" width="18" height="2"/></svg><span>'+p.name+'</span>';
  b.onclick=()=>applyLayout(i);$('#ikiCards').append(b);
 }
 $('#original').onclick=()=>applyLayout(-1);
 $('#backdrop').oninput=()=>{updateCards();draw()};
 $('#clearPortrait').onclick=()=>setPhoto(emptyPhoto);
 updateCards()
}
