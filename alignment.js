/* Layer positions and hit rectangles are fractions of the canvas. Only the
   magnetic distance uses display pixels, independent of the export size. */
window.KomaAlignment=(()=>{
 const defaults={grid:false,snap:false,smart:true,center:true,lock:false,
  size:'3',columns:5,rows:5,opacity:45,strength:6};
 const key='koma.alignment.v1';
 function read(){
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  const p={...defaults};
  for(const k of ['grid','snap','center','smart','lock']){
   if(typeof data?.[k]==='boolean')p[k]=data[k]
  }
  if(['3','4','6','8','custom'].includes(data?.size))p.size=data.size;
  for(const [k,lo,hi] of [['columns',2,40],['rows',2,40],['opacity',5,100],['strength',1,20]]){
   const n=data?.[k];if(Number.isInteger(n)&&n>=lo&&n<=hi)p[k]=n
  }
  return p
 }
 const count=(p,axis)=>p.size==='custom'?p[axis==='x'?'columns':'rows']:+p.size;
 // One rectangle per layer, even when the design draws one glyph at a time.
 function bounds(hits){
  const boxes=new Map();
  for(const h of hits){
   if(h.l.hidden||h.l.opacity===0)continue;
   const b=boxes.get(h.l);
   if(!b)boxes.set(h.l,{x:h.x,y:h.y,r:h.r,b:h.b});
   else{
    b.x=Math.min(b.x,h.x);b.y=Math.min(b.y,h.y);
    b.r=Math.max(b.r,h.r);b.b=Math.max(b.b,h.b)
   }
  }
  return boxes
 }
 function anchors(box,axis){
  const start=box[axis],end=axis==='x'?box.r:box.b;
  return [(start+end)/2,start,end]
 }
 // Every move is calculated from the unsnapped pointer and initial box.
 // The pointer can leave a guide without accumulating rounding errors.
 function alignAxis(p,axis,pixels,box,others,delta,min,max){
  const a=anchors(box,axis),n=count(p,axis);
  const lock=p.snap&&p.lock;
  let best;
  function offer(value,index,kind,other){
   if(value<0||value>1)return;
   const shift=value-a[index],distance=Math.abs(shift-delta)*pixels;
   // A guide at the edge must never pull the last visible pixels off the page.
   if(a[1]+shift>=1-1e-9||a[2]+shift<=1e-9)return;
   if(shift<min||shift>max||(!lock&&distance>p.strength))return;
   if(!best||distance<best.distance-1e-7)best={value,shift,distance,kind,other}
  }
  if(lock){
   if(a[0]+delta<0||a[0]+delta>1)return;
   const first=Math.max(0,Math.ceil((a[0]+min)*n-1e-9));
   const last=Math.min(n,Math.floor((a[0]+max)*n+1e-9));
   if(first<=last)offer(Math.max(first,Math.min(last,Math.round((a[0]+delta)*n)))/n,0,'grid')
  }else{
   if(p.center)offer(.5,0,'center');
   if(p.snap)a.forEach((v,i)=>offer(Math.round((v+delta)*n)/n,i,'grid'));
   if(p.smart)for(const other of others){
    const target=anchors(other,axis);
    offer(target[0],0,'smart',other);
    for(const i of [1,2])for(const j of [1,2])offer(target[i],j,'smart',other)
   }
  }
  return best
 }
 const percent=n=>n*100+'%';
 function rect(el,b,x=0,y=0){
  Object.assign(el.style,{left:percent(b.x+x),top:percent(b.y+y),
   width:percent(b.r-b.x),height:percent(b.b-b.y)})
 }
 return function create(artboard,expand){
  let prefs=read();
  const button=document.createElement('button');
  button.className='alignTool';button.title='Grid & snapping';
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-expanded','false');
  const caption=document.createElement('span');caption.textContent='Align';
  button.append(KomaIcon('align'),caption);expand.before(button);

  // DOM siblings of the working canvas. Neither grids nor transient guides
  // can enter a preview bitmap, a color sample or a downloaded image.
  const overlay=document.createElement('div');
  overlay.className='alignOverlay';overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML='<div class="guideGrid"></div><div class="guideLive" hidden><i class="guideBox"></i><i class="guideX"></i><i class="guideY"></i><i class="guideTarget"></i><i class="guideTarget"></i></div>';
  artboard.append(overlay);
  const [grid,live]=overlay.children;
  const [boxEl,lineX,lineY,refX,refY]=live.children;
  const dlg=document.createElement('dialog');
  dlg.className='alignDialog';dlg.setAttribute('aria-labelledby','alignTitle');
  dlg.innerHTML=`
   <div class="alignHead"><h2 id="alignTitle">Grid &amp; snapping</h2><button autofocus>Done</button></div>
   <div class="alignBody">
    <label>Show grid<input type="checkbox" name="grid" role="switch"></label>
    <fieldset><legend>Grid size</legend><div class="gridSizes">
     ${['3','4','6','8','custom'].map(n=>'<button data-size="'+n+'">'+(n==='custom'?'Custom':n+' × '+n)+'</button>').join('')}
    </div>
    <div class="line" hidden>
     <label>Columns<input type="number" name="columns" min="2" max="40" inputmode="numeric"></label>
     <label>Rows<input type="number" name="rows" min="2" max="40" inputmode="numeric"></label>
    </div></fieldset>
    <label class="alignRange">Grid opacity<input type="range" name="opacity" min="5" max="100"></label>
    <div class="alignModes">
     <label>Snap to grid<input type="checkbox" name="snap" role="switch"></label>
     <div class="gridLock" hidden>
      <div class="line"><button data-lock="false">Near lines</button><button data-lock="true">Always lock</button></div>
      <small></small>
     </div>
     <label>Smart guides<input type="checkbox" name="smart" role="switch"></label>
     <label>Center snap<input type="checkbox" name="center" role="switch"></label>
    </div>
    <label class="alignRange">Snap strength<input type="range" name="strength" min="1" max="20"></label>
    <small class="guideHint">Align text and image layers as you drag. Guides stay out of exports.</small>
   </div>`;
  document.body.append(dlg);
  const q=s=>dlg.querySelector(s);
  const inputs=[...dlg.querySelectorAll('input')];
  const sizes=dlg.querySelectorAll('[data-size]'),modes=dlg.querySelectorAll('[data-lock]');
  function drawGrid(){
   grid.replaceChildren();
   for(const axis of ['x','y']){
    const n=count(prefs,axis);
    for(let i=1;i<n;i++){
     const line=document.createElement('i');
     line.className=axis==='x'?'guideX':'guideY';
     line.style[axis==='x'?'left':'top']=percent(i/n);
     grid.append(line)
    }
   }
  }
  function render(){
   grid.hidden=!prefs.grid;grid.style.opacity=prefs.opacity/100;
   button.classList.toggle('guidesOn',prefs.grid||prefs.snap);
   for(const b of sizes)b.setAttribute('aria-pressed',b.dataset.size===prefs.size);
   q('fieldset .line').hidden=prefs.size!=='custom';
   q('.gridLock').hidden=!prefs.snap;
   for(const b of modes)b.setAttribute('aria-pressed',b.dataset.lock===String(prefs.lock));
   const strict=prefs.snap&&prefs.lock;
   q('.gridLock small').textContent=strict?'Layer centers lock to intersections. Other snaps pause.':'Layer edges and centers snap near grid lines.';
   for(const input of inputs){
    const k=input.name;
    if(input.type==='checkbox')input.checked=prefs[k];
    else if(input!==document.activeElement||input.type==='range')input.value=prefs[k];
    if(input.type==='range'){
     const value=prefs[k]+(k==='opacity'?'%':' px');
     input.parentElement.dataset.value=value;input.setAttribute('aria-valuetext',value)
    }
    input.disabled=strict&&['center','smart','strength'].includes(k)
   }
  }
  function update(k,value){
   prefs[k]=value;
   if(['size','columns','rows'].includes(k))drawGrid();
   render();
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  }
  for(const el of inputs){
   el.oninput=()=>{
    if(el.type==='number'&&!el.validity.valid)return;
    const val=el.type==='checkbox'?el.checked:el.valueAsNumber;
    if(typeof val==='boolean'||Number.isFinite(val))update(el.name,val)
   };
   if(el.type==='number')el.onblur=()=>{
    const val=el.valueAsNumber;
    el.value=Number.isFinite(val)?Math.min(40,Math.max(2,Math.round(val))):prefs[el.name];
    update(el.name,el.valueAsNumber)
   }
  }
  for(const b of sizes)b.onclick=()=>update('size',b.dataset.size);
  for(const b of modes)b.onclick=()=>update('lock',b.dataset.lock==='true');
  button.onclick=()=>{
   button.setAttribute('aria-expanded','true');dlg.showModal();q('.alignBody').scrollTop=0
  };
  q('.alignHead button').onclick=()=>dlg.close();
  dlg.onclose=()=>button.setAttribute('aria-expanded','false');
  dlg.onclick=e=>{
   if(e.target!==dlg)return;
   const r=dlg.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
  };
  function reset(){live.hidden=true}
  function sync(){prefs=read();drawGrid();render();reset()}
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',e=>{if(e.key===key||!e.key)sync()});
  sync();
  function show(axis,line,target,match){
   line.hidden=!match;target.hidden=!match?.other;
   if(!match)return;
   line.style[axis==='x'?'left':'top']=percent(match.value);
   line.dataset.kind=match.kind;
   if(match.other)rect(target,match.other)
  }
  function begin(hits,l){
   reset();
   if(!prefs.snap&&!prefs.smart&&!prefs.center)return;
   const boxes=bounds(hits),box=boxes.get(l);
   if(!box)return;
   boxes.delete(l);
   const others=[...boxes.values()].filter(b=>b.r>=0&&b.x<=1&&b.b>=0&&b.y<=1);
   const x=l.x,y=l.y;
   return (toX,toY,limit,r)=>{
    const horizontal=alignAxis(prefs,'x',r.width,box,others,toX-x,-limit-x,limit-x);
    const vertical=alignAxis(prefs,'y',r.height,box,others,toY-y,-limit-y,limit-y);
    const dx=horizontal?.shift??(toX-x),dy=vertical?.shift??(toY-y);
    rect(boxEl,box,dx,dy);
    show('x',lineX,refX,horizontal);show('y',lineY,refY,vertical);
    live.hidden=false;
    return [x+dx,y+dy]
   }
  }
  return {begin,reset}
 }
})();
