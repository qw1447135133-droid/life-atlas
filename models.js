import {yeast,atlasRing} from './synthesis.js';
import {tissue,hasBrain,loadBrain} from './brain.js';
import {createCloudPass} from './radiance.js';
import {createMorph} from './morph.js';
import * as T from 'three';
import {Spring,limit} from './yhmx/kinetics.js';
const {sin,cos,PI,pow,sqrt,abs}=Math, tau=PI*2;
const vec=(...a)=>new T.Vector3(...a);
const cobalt=0x0071ff, porcelain=0xd2ebff, silver=0x70adea, graphite=0x092c69;
function seed(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
const ballMat=new T.MeshStandardMaterial({metalness:.19,roughness:.28});
const steel=new T.MeshStandardMaterial({metalness:.4,roughness:.3});
function batch(group,items,geo,mat){
 if(!items.length)return;
 const mesh=new T.InstancedMesh(geo,mat,items.length);
 const obj=new T.Object3D();
 for(let i=0;i<items.length;i++){
  const [a,b,r,c]=items[i];
  if(b){
   obj.position.copy(a).lerp(b,.5);
   obj.quaternion.setFromUnitVectors(vec(0,1,0),b.clone().sub(a).normalize());
   obj.scale.set(r,a.distanceTo(b)+.003,r);
  }else{obj.position.copy(a);obj.scale.setScalar(r)}
  obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(c));
 }
 group.add(mesh);
 return mesh;
}
function ink(group,detail=15){
 const balls=[],rods=[];
 return {
  bead:(p,r,c)=>balls.push([p,null,r,c]),link:(a,b,r,c)=>rods.push([a,b,r,c]),
  finish(){
   batch(group,balls,new T.SphereGeometry(1,detail,Math.max(5,detail*.66|0)),ballMat);
   batch(group,rods,new T.CylinderGeometry(1,1,1,12),steel);
  }
 };
}
function curve(group,points,r,col,opacity=1){
 const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,r,7,false);
 const mesh=new T.Mesh(tube,new T.MeshStandardMaterial({color:col,metalness:.2,roughness:.32,transparent:opacity<1,opacity}));
 group.add(mesh);return mesh;
}
function genome(){
 const root=new T.Group(),rand=seed(152);
 const highlights=[],spots=[];
 const pair=[new T.Group(),new T.Group()];root.add(...pair);
 // A separate molecular lattice follows each of the two antiparallel strands.
 const N=22;
 for(let s=0;s<2;s++){
  const {bead,link,finish}=ink(pair[s],18);
  const point=(f,r=1.21,phi=0)=>{
   const angle=-f*tau/10.5+s*PI+phi;
   return vec(cos(angle)*r,(f-N/2)*.356,sin(angle)*r);
  };
  const path=Array.from({length:N*6+1},(_,k)=>point(k/6));
  curve(pair[s],path,.083,0x639cff);
  for(let i=0;i<=N;i++){
   const a=point(i),b=point(i,.13);
   const high=new T.Group();pair[s].add(high);
   const marker=ink(high,14);
   marker.link(a,b,.161,0x00f1ee);marker.bead(a,.275,0x00f1ee);marker.bead(b,.143,0x00f1ee);marker.finish();
   high.visible=false;highlights.push(high);
   if(!s)spots.push(new T.Vector3(0,a.y,0));
   const gold=(i+2*s)%5===2||i%7===3;
   const dark=(i+s)%4===2;
   const col=gold?cobalt:dark?graphite:porcelain;
   for(let j=0;j<4;j++){
    const f=i+j/4;
    if(f>N)break;
    const p=point(f);
    const tone=j===2&&(i+s)%4===0?cobalt:j===3&&dark?graphite:porcelain;
    bead(p,.145+.062*rand(),tone);
    for(let k=0;k<4;k++){
     const theta=k*PI*.5+f*3.4+s;
     const q=point(f,1.21+.17*cos(theta),.1*sin(theta));
     q.y+=sin(theta)*.15;
     const sh=rand();
     bead(q,.064+rand()*.076,sh<.10?graphite:sh<.18?cobalt:sh<.32?silver:porcelain);
     if(k===0||k===3){
      const end=q.clone().lerp(p,-.8);
      link(q,end,.022,silver);bead(end,.055+rand()*.032,sh<.32?cobalt:porcelain);
     }
    }
   }
   const left=a.clone().lerp(b,.10),right=a.clone().lerp(b,.9);
   link(left,right,.082,col);
   link(a,left,.048,graphite);link(right,b,.057,graphite);
   for(const f of [.16,.45,.78]){
    const pos=a.clone().lerp(b,f);bead(pos,.105,col);
    const side=pos.clone().addScaledVector(vec(-sin(-i*tau/10.5),0,cos(-i*tau/10.5)),(f===.45?1:-1)*.149);
    bead(side,.067,dark?porcelain:col);link(pos,side,.037,silver);
   }
   bead(b,.089,gold?cobalt:graphite);
   link(b,point(i,0),.021,graphite);
  }
  finish();
 }
 const angle=new Spring(.25,1.6,.8);
 return {root,tilt:-.69,pitch:.16,scale:.926,spots,transitioning:()=>angle.moving,update(t,e,selection,dt){
  angle.target=selection<0?t*.235+.25:-selection*tau/10.5+.24;
  angle.target+=Math.round((angle.value-angle.target)/tau)*tau;
  root.rotation.y=angle.step(dt||.01);
  highlights.forEach((h,i)=>h.visible=(i%23===selection));
  for(let i=0;i<2;i++){
   pair[i].position.x=(i===0?1:-1)*1.47*e;
   pair[i].rotation.y=(i===0?1:-1)*.48*e;
  }
 }};
}
export function createViewer(el,reduced){
 const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setClearColor(0xffffff,0);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,90);
 camera.position.z=15.9;
 const pivot=new T.Group(),frame=new T.Group();
 scene.add(pivot);pivot.add(frame);
 const key=new T.DirectionalLight(0xf7fcff,3.15);key.position.set(-4,8,5);
 const edge=new T.DirectionalLight(0xe8f4ff,3.45);edge.position.set(4,3,-4);
 const fill=new T.HemisphereLight(0xfffeff,0x4667a5,1.5);
 scene.add(key,edge,fill);
 const detail=new Spring(0,1.22,.81),pitch=new Spring(0,2),yaw=new Spring(0,2),mag=new Spring(1,2);
 const helpers={ink,curve,seed},catalog=[genome,tissue,()=>yeast(helpers)],cache=[];
 const ringBuild=atlasRing(helpers);
 let selection=-1;
 const cloud=createCloudPass(renderer,scene,camera);
 let morph;
 function prepareRing(){
  const step=ringBuild.next();
  if(step.done){
   cache[3]=step.value;
   if(at===2)renderer.compileAsync(cache[3].root,camera,scene);
  }
 }
 let active,at=-1,t=0,last=0,drag=null,paused=false,dirty=true,alive=true,delay=0,surface=true;
 const hover={x:new Spring(0,1.15),y:new Spring(0,1.15)};
 function resize(){
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,1.75,1650/Math.max(w,h));
  if(camera.aspect===w/h&&el.width===Math.floor(w*ratio)&&el.height===Math.floor(h*ratio))return;
  morph?.finish();
  renderer.setPixelRatio(ratio);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
 }
 new ResizeObserver(resize).observe(el);
 function restore(){
  pitch.target=0;yaw.target=0;mag.target=1;detail.target=0;dirty=true;
 }
 function change(i,animate=false){
  if(i===at)return false;
  if(at===-1)requestAnimationFrame(()=>requestAnimationFrame(()=>idle(warmup)));
  const blend=animate&&at!==-1&&alive&&!paused&&!reduced();
  if(blend){
   morph??=createMorph(renderer,camera);
   morph.capture(renderModel);
  }else morph?.finish();
  at=i;selection=-1;
  frame.clear();
  if(i===3)while(!cache[3])prepareRing();
  if(!cache[i])cache[i]=catalog[i]();
  active=cache[i];frame.add(active.root);
  t=0;restore();pitch.snap();yaw.snap();mag.snap();detail.snap();
  if(!blend)resize();
  if(!blend)paint(0);
  return blend;
 }
 function pose(dt){
  const e=detail.step(dt);
  const narrow=Math.min(1,camera.aspect*1.08);
  pivot.rotation.set(pitch.step(dt)+hover.y.step(dt),yaw.step(dt)+hover.x.step(dt),0,'YXZ');
  frame.rotation.set(active.pitch,0,active.tilt,'ZXY');
  frame.scale.setScalar(active.scale*(1-(at===0?.225:at===1?.18:.13)*e)*mag.step(dt)*narrow);
  frame.position.y=.065*sin(t*1.25)+(at===2?-.05:0)+(selection>=0?.24:0);
  active.update(t,e,selection,dt);
 }
 function renderModel(output=null){
  if(surface){
   renderer.setRenderTarget(output);
   renderer.render(scene,camera);
   renderer.setRenderTarget(null);
  }else cloud.render(active.root,at,output);
 }
 function beginMorph(){
  // The new atlas selection and split amount have now been applied.
  // Sample the destination after the springs settle, including any cuts.
  pose(2);
  morph.begin(renderModel);
 }
 // Compile the transition and the next models between frames. Skip work
 // already done by a user who switches before the idle callback runs.
 const idle=window.requestIdleCallback?.bind(window)??(fn=>setTimeout(fn,80));
 async function warmup(){
  if(!alive||document.hidden)return;
  const prefetch=!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType);
  if(prefetch&&!hasBrain())loadBrain().catch(()=>{}); // retry on explicit selection
  if(reduced())return;
  if(!morph){
   morph=createMorph(renderer,camera);
   await morph.prepare();
   if(!morph.running)await morph.prepareCapture(active.root,scene);
  }
  for(const index of [0,2,1]){
   if(index===1&&!hasBrain()){
    if(!prefetch)continue;
    try{await loadBrain()}catch{return}
   }
   await new Promise(idle);
   if(reduced()||!alive||document.hidden)return;
   if(morph.running||cache[index])continue;
   const model=cache[index]=catalog[index]();
   await morph.prepareCapture(model.root,scene);
   await renderer.compileAsync(model.root,camera,scene);
  }
 }
 function paint(dt){
  pose(dt);renderModel();
  dirty=false;
 }
 function loop(now){
  requestAnimationFrame(loop);
  if(!alive||!active||document.hidden)return;
  // A quick click on Explore can start the DNA gate while particles
  // are still in flight. Keep preparing the atlas one segment per frame.
  if(at===2&&!reduced()){
   if(!cache[3])prepareRing();
   else if(!surface)cloud.prepare(cache[3].root,3);
  }
  if(morph?.running){
   last=now;
   if(morph.frame(now))return;
   dirty=true;
  }
  const dt=Math.min(.075,(now-last)*.001);
  if(dt<.015)return;
  last=now;
  const run=!paused&&!reduced()&&!drag&&now>delay;
  if(run)t+=dt;
  if(run||dirty||active.transitioning?.()||[pitch,yaw,mag,detail,hover.x,hover.y].some(v=>v.moving))paint(dt);
 }
 requestAnimationFrame(loop);
 el.onpointerdown=e=>{
  if(e.button!==0)return;
  if(morph?.running){morph.finish();paint(0)}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,path:0};el.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  drag.path+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
  yaw.target+=(e.clientX-drag.x)*.011;
  pitch.target=limit(pitch.target+(e.clientY-drag.y)*.011,-1.44,1.44);
  drag.x=e.clientX;drag.y=e.clientY;
 };
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(e.type==='pointerup'&&drag?.path<6&&active.hit){
   const box=el.getBoundingClientRect(),ray=new T.Raycaster();
   ray.setFromCamera(new T.Vector2(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height),camera);
   const index=active.hit(ray);
   if(index!==undefined)el.dispatchEvent(new CustomEvent('slicepick',{detail:index}));
  }
  drag=null;delay=performance.now()+1100;
 };
 return {
  change,beginMorph,restore,resize,renderNow:()=>{morph?.finish();paint(0)},
  select(n){selection=n;dirty=true;if(!alive)paint(.15)},
  get sections(){return active?.sections},
  pause(v){if(v)morph?.finish();paused=v;dirty=true},
  enable(v){alive=v;dirty=true},
  setSplit(n){detail.target=n;dirty=true},
  zoom(d){mag.target=limit(mag.target+d,.65,1.85)},
  move(x,y){if(!drag&&!reduced()){hover.x.target=x*.17;hover.y.target=y*.09}},
  toggleSurface(){morph?.finish();surface=!surface;paint(0);return surface},
  get canvas(){return el}
 };
}



