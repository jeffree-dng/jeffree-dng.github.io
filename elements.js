// Paths are in a 100-unit square and are transformed into the layer's local coordinates.
window.Elements=(()=>{
 const items=new Map();
 let group;
 function add(id,name,path,aspect=1){
  items.set(id,{id,name,group,aspect,path:typeof path==='string'?new Path2D(path):path})
 }
 function round(radius=0){
  const p=new Path2D();p.roundRect(0,0,100,100,radius);return p
 }
 function radial(n,inner=1,angle=0){
  const p=new Path2D();
  for(let i=0;i<n*2;i++){
   const r=i%2?50*inner:50,t=i*Math.PI/n+angle;
   p.lineTo(50+Math.sin(t)*r,50-Math.cos(t)*r)
  }p.closePath();return p
 }
 group='Lines';
 for(const [id,name] of Object.entries({line:'Line',dash:'Dashed line',dot:'Dotted line',end:'Arrow line',both:'Double arrow line',diamondEnd:'Diamond ends',circleEnd:'Round ends',squareEnd:'Square ends',cap:'Bar ends',ring:'Ring ends'}))add(id,name,null,.17);
 group='Basic shapes';
 add('square','Square',round());add('soft','Rounded square',round(16));add('circle','Circle',round(50));
 add('triangle','Triangle','M50 0 100 100 0 100Z',.87);add('inverse','Inverted triangle','M0 0H100L50 100Z',.87);
 add('diamond','Diamond','M50 0 100 50 50 100 0 50Z');add('plus','Plus','M35 0H65V35H100V65H65V100H35V65H0V35H35Z');
 add('heart','Heart','M50 100C20 76 0 54 0 29C0 -4 36 -10 50 17C64 -10 100 -4 100 29C100 54 80 76 50 100Z',.92);
 add('ticket','Ticket','M12 0H88Q88 12 100 12V88Q88 88 88 100H12Q12 88 0 88V12Q12 12 12 0Z',.76);
 add('slant','Parallelogram','M22 0H100L78 100H0Z',.8);
 add('arch','Arch',round([50,50,0,0]),1.2);add('pill','Pill',round(50),.44);
 group='Polygons';
 for(const [i,title] of ['Pentagon','Hexagon','Heptagon','Octagon','Nonagon','Decagon','Eleven sides','Twelve sides'].entries()){
  const n=i+5;add('poly'+n,title,radial(n,Math.cos(Math.PI/n),n%2?0:Math.PI/n))
 }
 group='Stars';
 for(const [n,depth] of [[4,.35],[5,.42],[6,.68],[8,.7],[10,.84],[12,.61],[16,.73],[20,.82],[28,.86],[7,.54]])add('star'+n,n+' point star',radial(n,depth));
 group='Arrows';
 const right=new Path2D('M0 27H54V0L100 50 54 100V73H0Z');
 for(const [i,name] of ['Right','Down','Left','Up'].entries()){
  const p=new Path2D();p.addPath(right,new DOMMatrix().translate(50,50).rotate(i*90).translate(-50,-50));add('arrow'+i,name+' arrow',p,i%2?1.4:.7)
 }
 const double=new Path2D('M0 50 28 0V26H72V0L100 50 72 100V74H28V100Z'),vert=new Path2D();
 vert.addPath(double,new DOMMatrix().translate(50,50).rotate(90).translate(-50,-50));
 add('horizontal','Horizontal arrows',double,.55);add('vertical','Vertical arrows',vert,1.8);
 add('tag','Pointer','M0 0H68L100 50 68 100H0Z',.6);
 add('chevron','Chevron','M0 0H60L100 50 60 100H0L40 50Z',.65);
 add('back','Back arrow','M32 0H100V100H32L0 50Z',.6);
 add('banner','Ribbon','M0 0H100L80 50 100 100H0L20 50Z',.43);
 group='Flowchart shapes';
 add('process','Process',round(7),.6);add('decision','Decision','M0 50 50 0 100 50 50 100Z',.68);
 add('doc','Document','M0 0H100V88C55 55 40 120 0 90Z',.72);
 add('delay','Delay',round([0,50,50,0]),.68);
 add('data','Data','M0 0H100L80 100H20Z',.68);
 add('prepare','Preparation','M0 50 20 0H80L100 50 80 100H20Z',.6);
 add('manual','Manual input','M0 25 100 0V100H0Z',.68);
 add('storage','Storage','M0 14C0 -5 100 -5 100 14V86C100 105 0 105 0 86Z');
 group='Speech bubbles';
 add('boxTalk','Square bubble','M0 0H100V75H50L20 100V75H0Z',.83);
 add('roundTalk','Round bubble','M35 0H65C111 0 111 74 65 74H49L20 100 24 73C-12 62 -8 0 35 0Z',.86);
 add('softTalk','Soft bubble','M12 0H88Q100 0 100 13V62Q100 75 87 75H45L20 100V75H12Q0 75 0 62V13Q0 0 12 0Z',.84);
 add('reply','Reply bubble','M14 0H86Q100 0 100 18V60Q100 76 86 76H74V100L48 76H14Q0 76 0 60V18Q0 0 14 0Z',.8);
 add('shout','Shout bubble','M4 32 20 27 17 4 40 12 57 0 69 14 92 8 86 32 100 39 87 57 95 76 59 73 30 100 37 72 0 70 12 53Z',.9);
 group='Clouds';
 const cloud='M21 96C-4 96 -8 51 13 44C9 21 31 9 39 19C45 -9 77 -5 78 30C92 24 106 47 96 66C100 85 89 96 76 96Z';
 add('cloud','Cloud',cloud,.63);
 const thought=new Path2D();
 thought.addPath(new Path2D(cloud),new DOMMatrix().scale(1,.78));
 for(const [x,y,r] of [[29,83,6],[18,95,4]]){thought.moveTo(x+r,y);thought.arc(x,y,r,0,Math.PI*2)}
 add('thought','Thought bubble',thought,.73);
 add('low','Wide cloud','M16 99C-8 99 -4 45 16 50C16 14 35 14 39 21C54 -27 80 22 76 42C100 22 112 99 82 99Z',.46);
 function draw(g,id,w,h,outline=false){
  const item=items.get(id);if(!item)return;
  g.save();
  const path=new Path2D(),t=new DOMMatrix().translate(-w/2,-h/2).scale(w/100,h/100);
  if(item.path){
   path.addPath(item.path,t);
   if(outline)g.stroke(path);else g.fill(path)
  }else{
   const u=Math.min(h,w*.32),r=.32*u,pad=['line','dash','dot'].includes(id)?0:r*1.35;
   const stroke=outline?g.lineWidth:0;
   if(!outline)g.strokeStyle=g.fillStyle;
   g.lineCap=id==='dot'?'round':'butt';g.lineWidth=u*.17+stroke;
   if(id==='dash')g.setLineDash([u*.58,u*.32]);
   if(id==='dot')g.setLineDash([u*.01,u*.35]);
   g.beginPath();g.moveTo(-w/2+pad,0);g.lineTo(w/2-pad,0);g.stroke();
   g.setLineDash([]);
   if(pad)for(const side of [-1,1]){
    if(id==='end'&&side<0)continue;
    g.save();g.scale(side,1);g.translate(w/2-pad,0);
    const p=new Path2D();
    if(id==='ring'||id==='circleEnd')p.arc(0,0,r,0,2*Math.PI);
    else if(id==='squareEnd')p.rect(-r,-r,r*2,r*2);
    else if(id==='cap')p.rect(-r*.29,-r,r*.58,r*2);
    else if(id==='diamondEnd'){p.moveTo(-r,0);p.lineTo(0,-r);p.lineTo(r,0);p.lineTo(0,r);p.closePath()}
    else{p.moveTo(r*1.3,0);p.lineTo(-r,-r);p.lineTo(-r,r);p.closePath()}
    if(id==='ring'||outline){g.lineWidth=stroke+(id==='ring'?u*.13:0);g.stroke(p)}
    else g.fill(p);
    g.restore()
   }
  }
  g.restore()
 }
 function sample(canvas,id,color){
  const g=canvas.getContext('2d'),a=items.get(id).aspect,w=canvas.width,h=canvas.height,s=Math.min(w*.88,h*.84/a);
  g.clearRect(0,0,w,h);g.save();g.translate(w/2,h/2);g.fillStyle=color;draw(g,id,s,a*s);g.restore()
 }
 return {items,draw,sample,ratio:id=>items.get(id)?.aspect||1,name:id=>items.get(id)?.name||'Element'}
})();
