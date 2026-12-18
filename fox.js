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
const dots=Array.from({length:750},()=>[random(),random(),random(),random()]);
let w,h,unit,scale;
function resize(){
  w=innerWidth; h=innerHeight;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.width=w*ratio; canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  scale=Math.min(w*.00152,h*.00107,2.1);
  unit=Math.max(3,scale*6);
  draw();
}
// Sample each layer on a character grid. Keep the same glyphs across frames.
const map=document.createElement('canvas');
map.width=600;map.height=410;
const g=map.getContext('2d',{willReadFrequently:true});
function paint(path,color){
  g.fillStyle=color;
  g.fill(new Path2D(path));
}
function sample(){
  const data=g.getImageData(0,0,600,410).data, cells=[];
  for(let y=0;y<410;y+=9)for(let x=0;x<600;x+=5){
    const p=(y*600+x)*4;
    if(data[p+3]<120)continue;
    const shade=Math.min(9,Math.floor(data[p]/35+random()*3));
    const color='rgb('+data[p]+','+data[p+1]+','+data[p+2]+')';
    cells.push([x,y,'.:;=+*x%#@'[shade],color]);
  }
  g.clearRect(0,0,600,410);
  return cells;
}
const fur=g.createLinearGradient(0,80,0,380);
fur.addColorStop(0,'#ffb347');
fur.addColorStop(.55,'#ff691d');
fur.addColorStop(1,'#ae361b');
const snow='#fff4d8',dark='#080f21';
paint('M230 367 C369 310 308 137 490 142 L472 133 Q531 139 566 78 Q577 156 537 219 L560 201 Q542 271 487 304 L505 299 Q438 394 230 379Z',fur);
paint('M465 142 L490 142 L472 133 Q531 139 566 78 Q577 156 537 219 L560 201 Q542 271 487 304 L478 246 L460 263 L453 205 L434 220 L437 186 L408 183Z',snow);
const tail=sample();

paint('M138 137 Q139 204 91 279 Q56 326 101 376 L302 376 Q347 332 309 273 Q268 207 260 137Z',fur);
paint('M121 167 L279 167 L267 242 L257 226 L248 278 L239 265 L200 331 L160 266 L150 277 L141 223 L132 244Z',snow);
paint('M126 265 L157 287 L181 307 L185 382 L113 382 Q105 358 143 356Z M274 265 L243 287 L219 307 L215 382 L287 382 Q295 358 257 356Z','#823023');
paint('M112 382 Q113 365 138 367 L178 370 L182 382Z M218 382 L222 370 L262 367 Q287 365 288 382Z',snow);
const body=sample();

for(let side=0;side<2;side++){
  g.save();
  if(side){g.translate(400,0);g.scale(-1,1)}
  paint('M205 73 L167 71 Q128 24 65 6 Q56 81 86 122 L53 153 L76 150 L49 178 L76 175 L70 185 Q136 192 193 232 L205 232Z',fur);
  paint('M82 28 Q80 78 100 104 L144 79 Q126 51 82 28','#942f22');
  paint('M90 45 L108 94 L130 80Z','#ffcb92');
  paint('M49 178 L76 175 L70 185 Q136 192 193 232 L205 232 L205 186 L177 190 Q148 152 94 145 L110 157 L84 155Z',snow);
  paint('M122 120 Q136 110 153 126 L145 129Z',snow);
  paint('M118 134 Q158 131 169 161 Q135 165 118 134',dark);
  g.restore();
}
paint('M178 192 Q200 180 222 192 Q200 241 178 192',dark);
const head=sample();
function drawFox(t){
  ctx.save();
  ctx.translate(w*.5-300*scale,h*.60-384*scale);
  ctx.scale(scale,scale);
  ctx.font='bold 8px monospace';
  const breath=3*sin(t*1.9);
  for(const [x,y,char,color] of tail){
    const flex=((x-230)/340)**2;
    ctx.fillStyle=color;
    ctx.fillText(char,x+flex*17*sin(t*1.6),y+flex*37*cos(t*1.6));
  }
  for(const [x,y,char,color] of body){
    ctx.fillStyle=color;
    ctx.fillText(char,x,y+breath*(382-y)/220);
  }
  ctx.translate(200,180+breath);
  ctx.rotate(.07*sin(t*.9));
  ctx.translate(-200,-180);
  for(const [x,y,char,color] of head){
    ctx.fillStyle=color;
    const twitch=y<70?Math.max(0,1-y/70)*12*Math.max(0,sin(t*2.6))**18:0;
    ctx.fillText(color==='rgb(8,15,33)'?'@':char,x+twitch,y);
  }
  ctx.fillStyle='#ffdc7e';
  for(const x of [146,254]){
    const blink=t%4.7>4.49;
    ctx.fillText(blink?'---':'#@#',x-6,151);
    if(!blink){
      ctx.fillStyle='white';
      ctx.fillText('*',x-2,146);
      ctx.fillStyle='#ffdc7e';
    }
  }
  ctx.restore();
}
function draw(){
  const t=time/1000;
  ctx.clearRect(0,0,w,h);
  ctx.font=(unit*2)+'px monospace';
  ctx.fillStyle='#99e4ff';
  for(const [a,b,c,d] of dots){
    const y=((b-t*(.001+c*.003))%1+1)%1;
    ctx.globalAlpha=(.2+.8*c)*(.65+.35*sin(t*1.4+d*20))*(y>.54&&y<.78?.28:1);
    ctx.fillText(d>.97?'+':d>.94?'*':'.',a*w,y*h);
  }
  const phase=t%9;
  if(phase<2){
    for(let i=0;i<24;i++){
      const p=phase-i*.018;
      ctx.globalAlpha=sin(phase*PI/2)*(1-i/24);
      ctx.fillText(i?'·':'+',w*(.94-p*.17),h*(.05+p*.14));
    }
  }
  ctx.globalAlpha=1;
  drawFox(t);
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
