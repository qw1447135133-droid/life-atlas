import * as T from 'three';
import {Spring} from './yhmx/kinetics.js';

// S. cerevisiae S288C reference assembly sacCer3, nuclear lengths only, in bp.
// https://hgdownload.soe.ucsc.edu/goldenPath/sacCer3/bigZips/sacCer3.chrom.sizes
export const lengths=[230218,813184,316620,1531933,576874,270161,1090940,562643,439888,745751,666816,1078177,924431,784333,1091291,948066];
export const partners=[2,7,13];
export const total=lengths.reduce((a,b)=>a+b,0);
const {PI,sin,cos,sqrt}=Math,tau=2*PI;
const blue=0x025bfb,ice=0xbaddff,navy=0x042a74,pearl=0xe9f6ff,cyan=0x00e4fa;
const vec=(...a)=>new T.Vector3(...a);
const polar=(r,a,z)=>vec(r*cos(a),r*sin(a),z);
const group=parent=>{const g=new T.Group();parent.add(g);return g};
function mesh(g,geo,color,options={}){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.31,metalness:.13,...options}));
 g.add(m);return m;
}
function sphere(g,r,col,x=0,y=0,z=0,opacity=1){
 const m=mesh(g,new T.SphereGeometry(r,48,32),col,{transparent:opacity<1,depthWrite:opacity===1,opacity});
 m.position.set(x,y,z);return m;
}
function ring(g,r,t,z,c){
 const o=mesh(g,new T.TorusGeometry(r,t,12,144),c);o.position.z=z;return o;
}
function glass(g,r,col){
 const geo=new T.SphereGeometry(r,64,48);
 const mat=new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(col)}},transparent:true,depthWrite:false,
  vertexShader:`varying vec3 N;varying vec3 V;void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-v.xyz;gl_Position=projectionMatrix*v;
  }`,
  fragmentShader:`varying vec3 N;varying vec3 V;uniform vec3 tint;
  void main(){
   vec3 n=normalize(N),v=normalize(V);
   float f=pow(1.-max(0.,dot(n,v)),2.);
   vec3 ref=reflect(-v,n);
   float glint=pow(max(dot(ref,normalize(vec3(-.62,.95,.22))),0.),17.);
   float rim=pow(max(dot(ref,normalize(vec3(.87,-.5,-.4))),0.),8.);
   float shine=glint+.5*rim;
   gl_FragColor=vec4(mix(tint,vec3(.9,1.,1.),min(1.,f*.88+shine*2.)),min(1.,.066+.88*f+.8*shine));
   #include <colorspace_fragment>
  }`
 });
 const s=new T.Mesh(geo,mat);g.add(s);return s;
}
// Stylised folded threads. Colours and paths encode identity, not sequence or physical folding.
function nucleus(parent,helpers,rad,seed){
 const {ink,curve}=helpers,g=group(parent);
 g.scale.setScalar(rad);
 const dots=ink(g,9),paths=[];
 for(let j=0;j<16;j++){
  const pts=[],a=j*2.4,b=Math.acos(1-2*(j+.5)/16);
  const axis=vec(sin(b)*cos(a),sin(b)*sin(a),cos(b));
  const u=vec(-sin(a),cos(a),0),v=axis.clone().cross(u);
  const key=partners.includes(j+1);
  const col=key?cyan:[blue,0x277dff,navy,ice][j%4];
  for(let k=0;k<=48;k++){
   const t=k/48,p=t*tau,q=p*(2+j%3)+j;
   const c=axis.clone().multiplyScalar(.64+.10*sin(q)+.046*sin(p*5))
    .addScaledVector(u,.44*cos(p)+.087*sin(4*p+j)).addScaledVector(v,.36*sin(p)+.10*cos(3*p+j));
   pts.push(c);
   if(k%4===0)dots.bead(c,.048,col);
  }
  paths.push(curve(g,pts,.039,col));
 }
 for(let k=0;k<135;k++){
  const a=seed()*tau,b=Math.acos(seed()*2-1),r=.98;
  dots.bead(vec(r*sin(b)*cos(a),r*sin(b)*sin(a),r*cos(b)),.009+seed()*.024,k%3?pearl:blue);
 }
 dots.finish();sphere(g,.59,0x002b88);glass(g,1,blue);
 return {g,paths};
}

export function yeast(helpers){
 const {ink,curve,seed}=helpers,random=seed(721),root=new T.Group();
 const cell=group(root),wall=group(cell),inside=group(cell),bud=group(root);
 cell.position.set(-.36,-.53,0);cell.scale.set(.96,1.085,1);
 // Opening faces local +Z. The concentric cut edges move with the shell.
 const angle=1.16;
 for(const [r,tint,border] of [[2.50,ice,.085],[2.36,blue,.064],[2.245,pearl,.058],[2.17,0x337ed9,.036]]){
  const s=mesh(wall,new T.SphereGeometry(r,100,56,0,tau,angle,PI-angle),tint,{side:T.DoubleSide});
  s.rotation.x=PI/2;
  ring(wall,r*sin(angle),border,r*cos(angle),tint);
 }
 const shellDots=ink(wall,7);
 for(let j=0;j<3400;j++){
  const a=random()*tau,c=random()*(1+cos(angle))-1;
  const r=2.51+.011*random();
  shellDots.bead(polar(r*sqrt(1-c*c),a,c*r),.017+.033*random(),j%11===0?0x74adf2:j%5===0?pearl:ice);
 }
 for(let j=0;j<310;j++)shellDots.bead(polar(2.102,tau*j/310,.94),.026,j%8?ice:blue);
 shellDots.finish();
 const pulp=sphere(inside,2.11,0x6fb8f8,0,0,-.25,.18);
 pulp.scale.z=.78;
 const core=nucleus(inside,helpers,1.03,random);core.g.position.set(-.36,.24,1.02);
 const vac=group(inside);
 vac.position.set(.79,-.83,.6);
 sphere(vac,.91,0x2c8be9,0,0,0,.47);glass(vac,.935,0x347deb);
 const grains=ink(inside,8);
 for(let i=0;i<1550;i++){
  const a=tau*random(),b=2*random()-1,r=2.09*Math.cbrt(random());
  const p=polar(r*sqrt(1-b*b),a,r*b*.72);
  if(p.distanceTo(core.g.position)<1.05||p.distanceTo(vac.position)<.96)continue;
  grains.bead(p,.012+.05*random(),[ice,navy,blue,pearl,pearl][i%5]);
 }
 for(let i=0;i<38;i++){
  const a=2.4*i,r=1.98-.24*random();
  const p=polar(r,a,.53+random()*.65);
  if(p.distanceTo(vac.position)>1)grains.bead(p,.04+.122*random(),[pearl,blue,0x4cbce8,navy][i%4]);
 }
 grains.finish();
 // Curved stacks following the nucleus and folded, double-lined organelles.
 for(let k=0;k<6;k++){
  const pts=[];
  for(let i=0;i<=40;i++){
   const f=i/40,a=2.98+1.94*f+.09*k;
   pts.push(polar(1.14+k*.092+.065*sin(10*f+k*.44),a,1.01+.18*cos(f*7)-k*.036).add(vec(-.33,.21,0)));
  }
  curve(inside,pts,.067,k%2?0x428bfa:ice);
 }
 for(const [x,y,z,tilt,s] of [[.86,.92,1.06,-.8,.92],[-.12,-1.54,.98,.24,.81],[-1.45,.99,.75,.68,.67],[1.66,.06,.52,-1.25,.66]]){
  const part=group(inside);part.position.set(x,y,z);part.rotation.z=tilt;part.scale.setScalar(s);
  const outer=[],fold=[],base=[];
  for(let j=0;j<=68;j++){
   const a=tau*j/68,h=cos(a)*.62;
   outer.push(vec(h,.264*sin(a)+.18*h*h,0));
   const u=j/68-.5;
   fold.push(vec(u*1.07,.145*sin(15*a/2)*sqrt(1-4*u*u)+.15*u*u,.09));
   base.push(vec(h,.195*sin(a)+.18*h*h,-.09));
  }
  curve(part,outer,.083,blue);curve(part,base,.12,navy);curve(part,fold,.044,pearl);
 }
 const daughter=group(bud);
 sphere(daughter,1.22,0x64b2ff,0,0,0,.22);glass(daughter,1.26,blue);
 sphere(daughter,.97,0x3385dd,0,0,0,.29);
 const small=nucleus(daughter,helpers,.6,random);small.g.position.set(.13,.14,.14);
 const dust=ink(daughter,7);
 for(let j=0;j<990;j++){
  const a=random()*tau,c=random()*2-1,r=j<520?1.235:random()*1.16;
  dust.bead(polar(r*sqrt(1-c*c),a,c*r),.013+random()*.033,j%4===1?blue:j%3===0?ice:pearl);
 }
 dust.finish();
 const neck=group(cell);neck.position.set(1.37,1.77,-.12);neck.rotation.set(-1.57,.67,.11);
 for(let i=0;i<5;i++)ring(neck,.92-i*.038,.064,i*.103,i%2?blue:ice);
 return {root,tilt:-.14,pitch:.045,scale:1.025,hit(ray){return ray.intersectObject(root,true).length?1:undefined},
  update(t,e){
   root.rotation.y=-.38+.32*sin(t*.41);
   root.rotation.x=.07*sin(t*.61);
   core.g.rotation.y=t*.29;
   core.g.position.z=1.02+1.36*e;
   core.g.position.x=-.36-.69*e;
   vac.position.x=.79+.36*e;vac.position.z=.60+.12*sin(t*1.25)+.55*e;
   wall.position.z=-e*1.23;
   bud.position.set(1.54+.47*e,2.03+.78*e,-.27);
   daughter.scale.setScalar(.975+.027*sin(t*1.8));daughter.rotation.y=-t*.23;
  }};
}


function arc(g,inner,outer,start,end,height,col){
 const shape=new T.Shape();
 shape.absarc(0,0,outer,start,end,false);
 shape.absarc(0,0,inner,end,start,true);
 shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:3,curveSegments:30});
 return mesh(g,geo,col);
}
function numeral(g,id){
 const cv=document.createElement('canvas');cv.width=160;cv.height=112;
 const ctx=cv.getContext('2d');ctx.font='900 100px Arial';ctx.textAlign='center';
 ctx.fillStyle='#ffffff';ctx.fillText(String(id).padStart(2,'0'),80,91);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,side:T.DoubleSide});
 const m=new T.Mesh(new T.PlaneGeometry(.36,.252),mat);g.add(m);return m;
}
// Build a segment at a time so the first visit doesn't stall the DNA transition.
export function* atlasRing(helpers){
 const {ink,seed}=helpers,root=new T.Group(),wheel=group(root),parts=[];
 const core=nucleus(root,helpers,1.36,seed(311));
 const step=.028;
 let last=PI/2;
 ring(wheel,1.64,.024,-.1,navy);ring(wheel,1.71,.011,-.1,blue);
 for(let i=0;i<16;i++){
  yield;
  const size=(tau-step*16)*lengths[i]/total;
  const end=last-size,mid=(end+last)/2,g=group(wheel),key=partners.includes(i+1);
  const main=arc(g,2.15,2.79,end,last,.38,key?blue:ice);
  const inner=arc(g,1.84,2.045,end,last,.24,key?cyan:0x4b90e5);
  const stripe=arc(g,2.85,2.94,end,last,.11,key?navy:0x77adf9);
  const ticks=ink(g,6);
  const count=Math.round(lengths[i]/21700);
  for(let k=0;k<count;k++){
   const a=end+size*(k+.5)/count;
   ticks.link(polar(2.992,a,.1),polar(k%5?3.06:3.137,a,.1),.009,k%5?blue:navy);
   if(k%2===0)ticks.bead(polar(1.94,a,.26),.032,key?blue:pearl);
  }
  ticks.finish();
  const label=numeral(g,i+1);label.position.copy(polar(2.474,mid,.41));
  const rear=label.clone();rear.position.z=-.03;rear.rotation.y=PI;g.add(rear);
  g.traverse(o=>o.userData.index=i);
  parts.push({g,main,inner,label,rear,mid,key,lift:new Spring(0,2,.78)});
  last=end-step;
 }
 const spin=new Spring(0,1.5,.82);
 return {root,tilt:-.13,pitch:.49,scale:1.035,
  transitioning:()=>spin.moving||parts.some(p=>p.lift.moving),
  hit(ray){return ray.intersectObject(wheel,true)[0]?.object.userData.index},
  update(t,e,n,dt){
   const focus=n<0?1:n;
   const target=-1.45-parts[focus].mid;
   spin.target=target+tau*Math.round((spin.value-target)/tau);
   wheel.rotation.z=spin.step(dt);
   core.g.rotation.set(t*.17,t*.31,t*.11);
   core.g.position.z=.14+.13*sin(t*1.1)+e*.5;
   for(const [i,p] of parts.entries()){
    const {g,main,inner,label,rear,mid,key,lift}=p;
    lift.target=i===focus?1:0;const l=lift.step(dt);
    g.position.copy(polar(e*.56+.17*l,mid,-.21+.61*l));
    label.rotation.z=-wheel.rotation.z+.13;
    rear.rotation.z=-label.rotation.z;
    label.material.color.set(i===focus||key?0xffffff:navy);
    main.material.color.set(i===focus?0x004ce0:key?0x00adc4:0x97beff);
    main.material.emissive.set(i===focus?0x0053ee:key?0x009bb0:0x9bbdf0);
    inner.material.color.set(i===focus?cyan:key?blue:0x487aca);
   }
  }
 };
}


