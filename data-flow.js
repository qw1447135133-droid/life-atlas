import {lengths,partners} from './synthesis.js';

const {sin,cos,PI,exp}=Math;
const colors={A:'#1860d6',C:'#2daae3',G:'#1348bf',T:'#07afc9'};
const wrap=(x,n)=>((x%n)+n)%n;
const pulse=(x,center,width)=>exp(-(((x-center)/width)**2));
function dot(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
}

// The peaks, calls and read fragments share a single gently curved centreline.
function genome(c,w,h,t,seq,selected,lab){
 const step=Math.max(15,Math.min(32,w/29)),amp=Math.min(h*.10,step*2.85);
 const shift=t*.67,scale=Math.min(1.2,step/25,h/525);
 const bend=Math.min(h*.068,w*.082);
 const baseY=x=>h*.51+bend*(sin(x/w*4.9-2.35)+.115*sin(x/w*11+t*.36));
 const scan=wrap(t*.11+.25,1.4)-.2;
 c.save();
 c.textAlign='center';c.font='500 '+Math.max(9,12*scale)+'px Martian, monospace';
 const start=Math.floor(shift)-2,end=start+Math.ceil(w/step)+5;
 for(let n=start;n<=end;n++){
  const i=wrap(n,seq.length),a=seq[i],x=(n-shift)*step;
  const y=baseY(x),height=amp*(.75+.29*sin(i*8.1)+.19*cos(i*2.2));
  const active=lab&&i===selected;
  const light=pulse(x/w,scan,.108);
  c.fillStyle=c.strokeStyle=colors[a];
  c.globalAlpha=active ? .64 : .34+.16*light;
  c.fillText(a,x,y+20*scale);
  c.globalAlpha=active ? .24 : .065+.055*light;
  c.fillRect(x-.5,y-height-12*scale,1,height+16*scale);
  dot(c,x,y-height-12*scale,1.5*scale);
  for(let j=0;j<6;j++){
   const offset=j*scale*2.1,rise=height*(1-j*.072);
   const xx=x+offset,dy=j*scale*2.25,yy=baseY(xx)+dy;
   c.beginPath();c.moveTo(xx-step*.87,baseY(xx-step*.87)+dy);
   c.bezierCurveTo(xx-step*.28,yy,xx-step*.31,yy-rise,xx,yy-rise);
   c.bezierCurveTo(xx+step*.31,yy-rise,xx+step*.25,yy,xx+step*.87,baseY(xx+step*.87)+dy);
   c.globalAlpha=j===0 ? (active ? .57 : .285+.115*light) : .091-j*.011;
   c.lineWidth=j===0 ? 1.5 : .85;c.stroke();
   if(j===0){
    c.globalAlpha=active ? .1 : .033+.022*light;c.fill();
    c.globalAlpha=active ? .65 : .35+light*.18;
    dot(c,xx,yy-rise,active ? 3.1 : 1.45);
   }
  }
 }
 // Six lower and four upper read lanes. Keep each fragment's length as it scrolls.
 for(let j=0;j<10;j++){
  const dy=(j<6 ? 32+j*10 : -115-(j-6)*10)*scale;
  const stride=66*scale,advance=t*(9+j*1.15)+j*101;
  const first=Math.floor(advance/stride);
  c.strokeStyle=j%3 ? '#2370de' : '#00abcf';
  c.lineWidth=(j%4===0 ? 3 : 1.5)*scale;
  for(let k=-1;k<Math.ceil(w/stride)+1;k++){
   const x=k*stride-advance%stride;
   const len=stride*(.52+.25*sin((k+first)*11+j*5));
   c.globalAlpha=(j<6 ? .206-j*.025 : .098)*(.82+.18*cos(x*.021+t));
   c.beginPath();c.moveTo(x,baseY(x)+dy);
   for(let a=1;a<=5;a++)c.lineTo(x+len*a/5,baseY(x+len*a/5)+dy);
   c.stroke();
  }
 }
 c.restore();
}

// Cache the projected samples per slice. Fit the occupied bounds so that even
// the two smallest end sections extend past the foreground brain.
const clouds=new WeakMap();
function samples(slice){
 if(clouds.has(slice))return clouds.get(slice);
 const {bytes,width,height}=slice;
 let left=width,right=0,top=height,bottom=0;
 const columns=[];
 for(let x=0;x<width;x++){
  const points=[];
  for(let y=0;y<height;y++){
   const value=bytes[x+y*width];if(!value)continue;
   left=Math.min(left,x);right=Math.max(right,x);
   top=Math.min(top,y);bottom=Math.max(bottom,y);
   if(!(x%2||y%2))points.push([y,value/255]);
  }
  if(points.length)columns.push([x,points]);
 }
 const cloud={columns,cx:(left+right)/2,cy:(top+bottom)/2,dx:right-left,dy:bottom-top};
 clouds.set(slice,cloud);
 return cloud;
}
function spatial(c,w,h,t,slice,spread){
 const {columns,cx,cy,dx,dy}=samples(slice);
 const sx=w*.98/dx,sy=Math.min(h*.64/dy,sx*1.38);
 const scan=wrap(t*.105+.37,1.4)-.2;
 const unit=Math.max(.6,Math.min(1.65,w/800))*Math.min(1.45,Math.sqrt(190/dx));
 c.save();c.translate(w*.51,h*.48);
 const slope=.30+.045*sin(t*.38);
 c.transform(1,slope*h/w,-.25*w/h,1,0,0);
 for(const [x,points] of columns){
  const line=pulse((x-cx)/dx+.5,scan,.093);
  const u=(x-cx)*sx;
  const wave=sin(x*.063+t*.74)*h*.014;
  c.fillStyle='#165fcf';
  for(const [y,f] of points){
   const v=(y-cy)*sy+wave;
   c.globalAlpha=.075+.23*f+.20*line;
   dot(c,u,v,unit*(.61+f*.82+.55*line));
  }
 }
 for(const [x,y] of slice.spots){
  const glow=pulse((x-cx)/dx+.5,scan,.093);
  const u=(x-cx)*sx,v=(y-cy)*sy+sin(x*.063+t*.74)*h*.014;
  c.fillStyle='#009acb';c.globalAlpha=.25+.5*glow;
  dot(c,u,v,unit*(1.38+glow));
  c.fillStyle='#3c83ea';c.globalAlpha=.17;
  dot(c,u,v-h*(.038+.09*spread),unit*1.1);
 }
 c.restore();
}

// Each row represents one S288C chromosome. Moving segments are illustrative;
// spacing reflects reference length, and the accent follows the active row.
function chromosomes(c,w,h,t,selected,lab){
 const scale=Math.min(1,w/690,h/500);
 const max=Math.max(...lengths);
 c.textAlign='center';c.font='500 '+Math.max(8,10*scale)+'px Martian, monospace';
 lengths.forEach((bp,i)=>{
  const active=lab&&selected===i,partner=partners.includes(i+1);
  const level=(i-7.5)/16;
  const f=bp/max,offset=t*(18+f*15)+i*82;
  const y=x=>h*(.49+.56*level+.145*sin(x/w*4-2+.32*sin(t*.34))+.03*sin(x/w*8+level*4+t*.22));
  const color=active?'#004cda':partner?'#049ec4':'#397ce0';
  c.strokeStyle=c.fillStyle=color;
  c.lineWidth=.8;c.globalAlpha=active?.42:.11;
  c.beginPath();for(let x=0;x<w;x+=5)c.lineTo(x,y(x));c.stroke();
  const stride=(47+f*53)*scale;
  c.lineWidth=(active?6:partner?4.5:3.2)*scale;
  for(let x=-offset%stride;x<w;x+=stride){
   const k=Math.round((x+offset)/stride);
   const size=stride*(.52+.22*cos(k*5.21+i));
   const light=pulse(x/w,wrap(t*.105+i*.007+.32,1.4)-.2,.13);
   c.globalAlpha=(active?.52:partner?.34:.2)+light*.26;
   c.beginPath();c.moveTo(x,y(x));c.lineTo(x+size,y(x+size));c.stroke();
   dot(c,x+size+6*scale,y(x+size+6*scale),1.45*scale);
  }
  if(w>470){
   c.globalAlpha=active?.8:.46;
   c.fillText(String(i+1).padStart(2,'0'),w*.185,y(w*.185)-5);
  }
 });
}

export function dataFlow(canvas,seq){
 const c=canvas.getContext('2d');
 let w,h,last=0,t=0,dirty=true;
 function resize(){
  dirty=true;
  w=canvas.clientWidth;h=canvas.clientHeight;
  const r=Math.min(devicePixelRatio,1.65);
  canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
  c.setTransform(r,0,0,r,0,0);c.lineCap='round';
 }
 resize();
 window.addEventListener('resize',resize);
 return {
  refresh(){dirty=true},
  frame(now,animate,section,lab,selected,slice,spread){
   if(!animate&&!dirty){last=0;return}
   if(!dirty&&now-last<33)return;
   if(animate&&last)t+=Math.min(.08,(now-last)*.001);
   last=now;dirty=false;
   if(!w||!h)return;
   c.clearRect(0,0,w,h);
   if(section===0)genome(c,w,h,t,seq,selected,lab);
   if(section===1)spatial(c,w,h,t,slice,spread);
   if(section===2)chromosomes(c,w,h,t,selected,lab);
  }
 };
}

