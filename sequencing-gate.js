import {mix,smooth} from './yhmx/kinetics.js';

const {PI,sin,cos,hypot}=Math,TAU=2*PI;
const phase=(t,a,b)=>smooth((t-a)/(b-a));
const field='#0c1624',ink=['#355c86','#6082a1'];
export const gateDuration=1100,swapAt=.39;
const closedAt=.57,zoomAt=.672,turnRate=5.1;

// All phases use normalized time so the short turn and zoom scale together.
function spin(t){
 function ramp(start,end){
  const dt=Math.max(0,t-start),span=end-start;
  return dt<span?dt*dt/(2*span):dt-span/2;
 }
 return turnRate*(ramp(.23,.515)-ramp(zoomAt,zoomAt+.12));
}

function ring(c,r,width,color,a=0,b=TAU){
 c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}

// Feed one circumference of DNA along a tangent into the central ring.
// The leading tip, rungs and tail all follow the same path, in that order.
function helix(c,t,halfW,halfH){
 const radius=189,length=TAU*radius;
 const left=halfW+52,bottom=halfH+52;
 const distance=hypot(left,bottom);
 // A shallow parabola meets the circle at its tangent. Solve its start
 // in the tangent frame so the tip enters from the corner at any aspect.
 const curve=Math.min(.17*distance,230)*Math.min(1,halfW/halfH);
 const entry=Math.atan2(bottom,-left)+Math.acos((radius-curve)/distance);
 const run=Math.sqrt(distance*distance-(radius-curve)**2);
 const approach=run/length;
 // The incoming strand is slightly wider with a longer pitch. Invert
 // d = q + q²/2 to start the tip just outside the bottom-left corner.
 const lead=Math.sqrt(1+2*approach)-1;
 const u=Math.min(t/closedAt,1);
 const ease=1-turnRate*closedAt/(TAU*(1+lead));
 const head=mix(-lead,1,u+ease*u*u*(1-u));
 // Leave room for the outer strand to round the bend before the ends meet.
 const gap=.09*phase(head,0,.71)*(1-phase(head,.79,1));
 const turn=t>closedAt?spin(t)-spin(closedAt):0;
 const turns=4;
 const width=mix(6.8,4.8,phase(head,-lead,1));
 function pair(s){
  const pos=head+s-.5-gap*(s+.5),q=Math.max(0,-pos);
  const angle=entry+Math.max(0,pos)*TAU+turn;
  const nx=cos(angle),ny=sin(angle),offset=length*q*(1+q*.5);
  const radial=radius-curve*(offset/run)**2;
  const x=radial*nx+offset*ny,y=radial*ny-offset*nx;
  const slope=2*curve*offset/(run*run);
  const d=(29+45*q)*cos(s*TAU*turns)/Math.sqrt(1+slope*slope);
  const dx=(nx+ny*slope)*d,dy=(ny-nx*slope)*d;
  return [[x+dx,y+dy],[x-dx,y-dy]];
 }
 c.save();
 c.lineJoin=c.lineCap='round';
 c.beginPath();
 for(let i=0;i<48;i++){
  const [a,b]=pair(i/48-.5);
  if(hypot(a[0]-b[0],a[1]-b[1])<width*2.5)continue;
  c.moveTo(...a);c.lineTo(...b);
 }
 c.lineWidth=width*.395;c.strokeStyle='#304762';c.stroke();

 // Each half-turn has a single crossing. Draw the nearer stroke last
 // with a narrow knockout, so the weave reads without solid geometry.
 for(let k=-turns;k<turns;k++){
  const start=k/(turns*2),end=(k+1)/(turns*2);
  const points=Array.from({length:41},(_,i)=>pair(mix(start,end,i/40)));
  for(let j=0;j<2;j++){
   const strand=(k+j)&1;
   if(j===1){
    c.beginPath();
    for(let i=12;i<=28;i++)c.lineTo(...points[i][strand]);
    c.lineWidth=width*2.1;c.strokeStyle=field;c.stroke();
   }
   c.beginPath();
   for(const p of points)c.lineTo(...p[strand]);
   c.lineWidth=width;c.strokeStyle=ink[strand];c.stroke();
  }
 }
 c.restore();
}

// The final turn wraps a recessed channel. Its inner edge becomes the
// cutout for the next page as the camera passes through the opening.
function pore(c,rotation,lock){
 c.save();c.globalAlpha=lock;
 c.rotate(rotation-1.3);
 const radius=mix(66,126,lock);
 c.lineCap='round';
 ring(c,radius,1.8,'#273e59');
 ring(c,radius-12,3.2,'#426386',.15,PI-.15);
 ring(c,radius-12,3.2,'#426386',PI+.15,TAU-.15);
 c.beginPath();c.arc(0,0,radius-28,0,TAU);
 c.fillStyle='#080f1a';c.fill();
 ring(c,radius-28,2.4,'#334e6b');
 c.restore();
}

export function paintGate(c,w,h,t){
 c.clearRect(0,0,w,h);
 if(t<=0||t>=1)return;
 const unit=Math.min(w,h)/1000,extent=hypot(w,h)/unit/2;
 const lock=phase(t,.416,closedAt);
 const rotation=spin(t);
 const open=phase(t,zoomAt,1);
 const zoom=1+open*extent/96;
 c.save();c.translate(w/2,h/2);c.scale(unit,unit);
 c.fillStyle=field;c.fillRect(-extent,-extent,extent*2,extent*2);
 c.save();c.scale(zoom,zoom);
 if(lock>0)pore(c,rotation,lock);
 if(zoom<extent/145)helix(c,t,w/(2*unit),h/(2*unit));
 c.restore();
 if(open>0){
  const hole=open*(extent+8);
  c.globalCompositeOperation='destination-out';
  c.globalAlpha=phase(t,zoomAt,zoomAt+.06);
  c.beginPath();c.arc(0,0,hole,0,TAU);c.fill();
 }
 c.restore();
}

