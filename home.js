(()=>{
 const rows=[...document.querySelectorAll('main section')],bar=document.createElement('div');
 bar.className='filters';bar.setAttribute('role','group');bar.setAttribute('aria-label','Filter designs');
 const headings=rows.map(r=>r.previousElementSibling);
 const library=document.querySelector('.library');
 library.before(bar);
 for(const i of document.querySelectorAll('section i'))i.append(KomaIcon('edit'));
 document.querySelector('#edit').prepend(KomaIcon('photos'));
 function filter(n){
   library.dataset.filter=n;
   rows.forEach((row,i)=>row.hidden=headings[i].hidden=!!n&&n!==i+1);
   [...bar.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 }
 ['All','Idols','Collage','Typography','Effects'].forEach((name,i)=>{
  let b=document.createElement('button');b.textContent=name;b.prepend(KomaIcon(['grid','portrait','collage','text','style'][i]));b.onclick=()=>filter(i);bar.append(b)
 });
 filter(0);
 const tile=document.getElementById('effectCover'),item=Lettering.byId.get('d01');
 const render=()=>Lettering.sample(tile,item,'キラリ');
 render();Lettering.ready([item]).then(render)
})();

