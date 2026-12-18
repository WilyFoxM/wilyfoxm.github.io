'use strict';
// Pixel lettering, one row per integer, with room for the descender.
const letters = [
  [195,195,195,195,219,219,219,255,102],
  [3,3,0,3,3,3,3,3,3],
  [6,6,6,6,6,6,6,6,3],
  [0,0,0,51,51,51,51,51,31,3,30],
  [63,63,48,48,62,48,48,48,48],
  [0,0,0,30,51,51,51,51,30],
  [0,0,0,51,51,30,30,51,51],
  [195,231,255,219,219,195,195,195,195]
];
let offset=0, pixels='';
for(const rows of letters){
  const width=Math.max(...rows).toString(2).length;
  rows.forEach((bits,y)=>{
    for(let i=0;i<width;i++) if(bits & (1<<i)) pixels+='M'+(offset+width-i-1)+' '+y+'h1v1h-1z';
  });
  offset+=width+1;
}
document.querySelector('h1').innerHTML='<svg aria-hidden="true" viewBox="0 0 '+(offset-1)+' 11" shape-rendering="crispEdges"><path fill="currentColor" d="'+pixels+'"/></svg>';

const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const {sin,cos,random,PI}=Math;
const dots=Array.from({length:1600},()=>[random(),random(),random(),random()]);
let w,h,unit,scale;
function resize(){
  w=innerWidth; h=innerHeight;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=w*ratio; canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  scale=Math.min(w*.00145,h*.00146,2.1);
  unit=Math.max(3,scale*4.7);
  draw();
}
// Paint a luminance map for the ASCII whale.
const map=document.createElement('canvas');
map.width=620;map.height=270;
const g=map.getContext('2d');
function paint(path,color,weight=0){
  const shape=new Path2D(path);
  if(weight){g.lineWidth=weight;g.strokeStyle=color;g.stroke(shape)}
  else{g.fillStyle=color;g.fill(shape)}
}
const skin=g.createLinearGradient(0,40,0,192);
['#fff','#999','#444','#222','#aaa'].forEach((c,i)=>skin.addColorStop(i/4,c));
paint('M104 85 Q75 78 54 79 Q23 80 2 44 Q53 64 92 59 Q99 50 98 47 Q141 5 192 3 Q153 16 145 47 Q141 62 122 73 Q168 98 243 83 Q284 75 295 53 Q302 48 322 62 C427 26 553 54 601 93 Q620 112 588 137 Q534 182 418 184 Q329 184 251 139 Q209 118 155 106 Q123 99 104 85Z',skin);
paint('M323 152 Q444 128 470 110 Q518 134 606 111 Q558 179 426 184 Q361 178 323 152','#ddd');
for(let i=0;i<7;i++)paint('M'+(590-i*12)+' '+(121+i*2)+'q-80 '+(51-i*4)+' -184 '+(62-i*6),'#555',3);
paint('M479 108 Q532 137 606 105','#111',6);
paint('M467 104q8 -7 17 2q-7 12 -17 -2','#fff');
paint('M462 106q10 9 23 0','#111',4);
paint('M428 135 Q391 139 350 171 Q298 208 242 249 Q293 256 354 221 Q419 188 442 153Z',skin);
paint('M242 249 Q332 243 425 164 Q358 250 242 249','#eee');
const data=g.getImageData(0,0,620,270).data;
const glyphs='.:;=+*x%#@';
const whale=[];
for(let y=0;y<270;y+=8)for(let x=0;x<620;x+=4){
  const p=(y*620+x)*4;
  if(data[p+3]<80)continue;
  const shade=Math.min(9,Math.floor(data[p]/34+random()*2));
  whale.push([x,y,glyphs[shade],shade]);
}
function drawWhale(t){
  ctx.save();
  ctx.translate(w*.5+sin(t*.29)*w*.045,h*(.3+.038*sin(t*.51)));
  ctx.rotate(.115*cos(t*.51)-.045);
  ctx.scale(scale,scale);
  ctx.font='bold 8px monospace';
  for(const [x,y,char,s] of whale){
    const tail=Math.max(0,1-x/340)**2;
    const fin=y>183?(y-183)/70:0;
    ctx.fillStyle=['#369cc8','#57bfeb','#91ecff','#ddffff'][Math.floor(s/3)];
    ctx.fillText(char,x-310,y-114+tail*34*sin(t*1.35+x*.006)+fin*13*sin(t*1.35));
  }
  ctx.restore();
}
function draw(){
  const t=time/1000;
  ctx.clearRect(0,0,w,h);
  ctx.font=(unit*1.85)+'px monospace';
  ctx.fillStyle='#73e2ff';
  // Shallow ripples and shafts of refracted light.
  for(let y=0;y<h*.52;y+=unit*1.65){
    const depth=y/h;
    for(let x=0;x<w;x+=unit){
      const u=x/w+depth*.32;
      const light=sin(39*u+t*.44)+sin(82*u-t*.25)+sin(137*u+t*.54);
      const wave=sin(x*.036+t+y*3)+cos(y*8+x*.016-t*.6)+sin(x*.09-y*.47+t);
      const a=Math.max(0,light+.3)*.06*(1-depth/.52)+Math.max(0,wave+.6)*.24*Math.exp(-depth*23);
      if(a<.025)continue;
      ctx.globalAlpha=Math.min(.85,a);
      ctx.fillText(wave>1.3?'~':wave>.4?'-':'.',x,y+unit);
    }
  }
  for(const [a,b,c,d] of dots){
    const y=((b-t*(.004+c*.014))%1+1)%1;
    const x=a*w+10*sin(t*.6+d*20+y*9);
    ctx.globalAlpha=(.15+.65*c)*(.75+.25*sin(t*1.4+d*20))*(y>.54&&y<.78?.28:1);
    ctx.fillText(d>.985?'o':d>.945?'+':d>.85?':':'.',x,y*h);
  }
  ctx.globalAlpha=1;
  drawWhale(t);
}
const button=document.querySelector('button');
let time=0,last=0,frame,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now){
  if(now-last>=1000/25){
    time+=Math.min(80,now-last);last=now;
    draw();
  }
  frame=requestAnimationFrame(loop);
}
function playback(){
  cancelAnimationFrame(frame);
  button.hidden=false;
  button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  if(!paused)frame=requestAnimationFrame(loop);
}
button.onclick=()=>{paused=!paused;playback()};
window.addEventListener('resize',resize);
resize();
playback();
