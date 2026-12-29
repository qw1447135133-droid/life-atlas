import * as T from 'three';
import {Spring} from './yhmx/kinetics.js';

let request;
export const hasBrain=()=>window.lifeAtlasBrain instanceof Uint8Array;
export function loadBrain(priority='low'){
 if(hasBrain())return Promise.resolve();
 if(request)return request;
 const file=document.createElement('script');
 file.src=document.querySelector('script[data-slices]')?.dataset.slices||'assets/spatial.js';
 file.fetchPriority=priority;
 request=new Promise((resolve,reject)=>{
  file.onload=file.onerror=()=>{
   file.remove();
   request=null;
   if(hasBrain())resolve();
   else reject(new Error('Spatial model unavailable'));
  };
  document.head.append(file);
 });
 return request;
}

// UNAM Axolotl Atlas v2.0, Lazcano et al., CC BY 4.0. See licenses/Axolotl.txt.
const W=248,H=120,unit=.035;
const {sin,cos}=Math;
// Trace the open edges of a horizontal cut. Adjacent slabs have the same
// boundary in reverse order, so symmetric relaxation keeps the seam closed.
function contours(v,indices,height){
 const y=Math.fround(height*unit),next=new Map();
 for(let i=0;i<indices.length;i++){
  const a=indices[i],b=indices[i%3===2?i-2:i+1];
  if(v[3*a+1]===y&&v[3*b+1]===y)next.set(a,b);
 }
 const loops=[];
 while(next.size){
  const ids=[],start=next.keys().next().value;
  let a=start;
  do{
   ids.push(a);
   const b=next.get(a);
   if(b===undefined)throw new Error('Open atlas contour');
   next.delete(a);a=b;
  }while(a!==start);
  const n=ids.length;
  for(const axis of [0,2]){
   // Smooth sub-voxel steps without collapsing small islands and holes.
   const weight=n<12 ? .09 : .24;
   let p=ids.map(i=>v[3*i+axis]);
   for(let pass=0;pass<2;pass++){
    p=p.map((x,i)=>x+weight*(p[(i+n-1)%n]+p[(i+1)%n]-2*x));
   }
   ids.forEach((id,i)=>{v[3*id+axis]=p[i]});
  }
  loops.push(ids.map(i=>new T.Vector2(v[3*i],v[3*i+2])));
 }
 return loops;
}

function cutGeometry(loops,ctx){
 // Each disconnected piece can have its own cavities. Group by containment,
 // independent of which side of the cut supplied the vertex winding.
 const outline=new Path2D();
 const u=p=>(p.x/unit+W/2)*3, v=p=>(p.y/unit+H/2)*3;
 const parts=loops.map(points=>{
  const path=new Path2D();
  for(const p of points)path.lineTo(u(p),v(p));
  path.closePath();outline.addPath(path);
  return {points,path,area:Math.abs(T.ShapeUtils.area(points)),holes:[],depth:0};
 }).sort((a,b)=>b.area-a.area);
 const positions=[],uv=[],indices=[];
 for(let i=0;i<parts.length;i++){
  const part=parts[i],p=part.points[0];
  for(let j=i-1;j>=0;j--){
   const parent=parts[j];
   if(!ctx.isPointInPath(parent.path,u(p),v(p)))continue;
   part.depth=parent.depth+1;
   if(part.depth%2)parent.holes.push(part.points);
   break;
  }
 }
 for(const {points,holes,depth} of parts){
  if(depth%2)continue;
  const offset=positions.length/3;
  for(const face of T.ShapeUtils.triangulateShape(points,holes)){
   for(const i of face)indices.push(offset+i);
  }
  for(const loop of [points,...holes])for(const p of loop){
   positions.push(p.x,0,p.y);
   uv.push(.5+p.x/(W*unit),.5-p.y/(H*unit));
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);
 return {geometry:geo,outline};
}

function sectionMap(bytes,z,index,loops){
 const image=document.createElement('canvas');
 image.width=W*3;image.height=H*3;
 const c=image.getContext('2d');
 const raster=c.createImageData(W,H);
 const spots=[];
 let state=1942+z*17;
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 for(let p=0;p<bytes.length;p++){
  if(!bytes[p])continue;
  const x=p%W,y=p/W|0;
  const edge=!bytes[p-1]||!bytes[p+1]||!bytes[p-W]||!bytes[p+W];
  const f=Math.min(1,Math.max(0,(bytes[p]-117)/115));
  const tone=[9+153*f*f,43+166*f*f,105+143*f];
  raster.data.set([...tone,255],4*p);
  // Decorative, deterministic signal locations, never measured expression.
  const field=sin(x*.135+sin(y*.1)*2.8+z*.11)+cos(y*.18+sin(x*.14)+z*.12);
  if(!edge&&random()<.11&&field>.78)spots.push([x,y]);
 }
 const raw=document.createElement('canvas');raw.width=W;raw.height=H;
 raw.getContext('2d').putImageData(raster,0,0);
 const {geometry,outline}=cutGeometry(loops,c);
 c.save();c.clip(outline,'evenodd');
 c.fillStyle='#173c88';c.fillRect(0,0,image.width,image.height);
 c.drawImage(raw,0,0,image.width,image.height);
 c.fillStyle='#00ffff';c.shadowColor='#0099ff';c.shadowBlur=3;
 for(const [x,y] of spots){
  c.beginPath();c.arc(x*3+1.5,y*3+1.5,1.75+random()*1.15,0,Math.PI*2);c.fill();
 }
 c.restore();
 c.strokeStyle='#52ceff';c.lineWidth=3.6;c.lineJoin='round';c.stroke(outline);
 const map=new T.CanvasTexture(image);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 // The cropped volume starts at voxel 32. Atlas spacing is 40 µm.
 const heightMM=((z+32)*.04-3.08).toFixed(2);
 return {index,image,map,geometry,signal:spots.length,z:heightMM,bytes,width:W,height:H,spots};
}

export function tissue(){
 const packed=window.lifeAtlasBrain;
 const root=new T.Group(),layers=[],sections=[];
 const dv=new DataView(packed.buffer,packed.byteOffset,packed.byteLength);
 let ptr=0;
 const u32=()=>{ptr+=4;return dv.getUint32(ptr-4,true)};
 const take=n=>{const p=ptr;ptr+=n;return p};
 function cap(layer,section,y){
  const mat=new T.MeshBasicMaterial({map:section.map,side:T.DoubleSide});
  const face=new T.Mesh(section.geometry,mat);face.position.y=y;
  face.userData.section=section.index;
  layer.add(face);return face;
 }
 for(let j=0;j<10;j++){
  const lo=u32(),hi=u32(),mid=u32(),count=u32(),nf=u32();
  const xyz=take(6*count),norm=take(3*count),occlusion=take(count),idx=take(nf*6);
  const raster=packed.subarray(ptr,ptr+W*H);ptr+=W*H;
  const geo=new T.BufferGeometry(),v=new Float32Array(3*count),n=new Float32Array(3*count),colors=new Float32Array(3*count);
  for(let k=0;k<count;k++){
   const p=3*k,q=xyz+2*p;
   const x=dv.getUint16(q,true)/256,y=dv.getUint16(q+2,true)/256,z=dv.getUint16(q+4,true)/256;
   v.set([((W-1)/2-y)*unit,(z-mid)*unit,((H-1)/2-x)*unit],p);
   n.set([-dv.getInt8(norm+p+1)/126,dv.getInt8(norm+p+2)/126,-dv.getInt8(norm+p)/126],p);
   const a=packed[occlusion+k]/255;
   const rim=Math.max(0,1-Math.min(hi-z,z-lo)/2);
   colors.set([(.74-.32*rim)*a*a,(.845-.17*rim)*a*a,.96*a+.035],p);
  }
  const index=new Uint16Array(nf*3);
  for(let i=0;i<nf*3;i++)index[i]=dv.getUint16(idx+i*2,true);
  if(j>0)contours(v,index,lo-mid);
  if(j<9)sections.push(sectionMap(raster,hi,j,contours(v,index,hi-mid)));
  geo.setIndex(new T.BufferAttribute(index,1));
  geo.setAttribute('position',new T.BufferAttribute(v,3));
  geo.setAttribute('normal',new T.BufferAttribute(n,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const group=new T.Group();root.add(group);group.userData.section=Math.min(j,8);
  const shell=new T.MeshStandardMaterial({vertexColors:true,metalness:.09,roughness:.55,side:T.DoubleSide});
  group.add(new T.Mesh(geo,shell));
  if(j>0)cap(group,sections[j-1],(lo-mid)*unit);
  let top;
  if(j<9){
   top=cap(group,sections[j],(hi-mid)*unit);
  }
  layers.push({group,shell,top,mid,shift:new Spring(0,2.1,.85),pull:new Spring(0,2,.85)});
 }
 const mode=new Spring(0,1.45,.87);
 return {root,sections,get tilt(){return .65-.49*mode.value},get pitch(){return .97-.37*mode.value},scale:1.04,
  hit(ray){
   const object=ray.intersectObject(root,true)[0]?.object;
   return object?.userData.section??object?.parent.userData.section;
  },
  transitioning:()=>mode.moving||layers.some(l=>l.shift.moving||l.pull.moving),
  update(t,e,selection,dt){
   mode.target=selection<0?0:1;
   const lab=mode.step(dt);
   root.rotation.y=.12+.12*sin(t*.31)+.13*lab;
   const focus=selection<0?4:selection;
   layers.forEach(({group,shell,top,mid,shift,pull},i)=>{
    const selected=i===focus;
    shift.target=i>focus?1:i===focus?0:-.46;
    pull.target=selected?1:0;
    const boost=pull.step(dt);
    const gap=(1-lab)*.013+.32*e;
    const lift=shift.step(dt)*(.29*(1-lab)+1.36*e);
    group.position.y=(mid-48)*unit+(i-4.5)*gap+lift;
    group.position.z=boost*(.21*(1-lab)+1.2*e);
    group.position.x=-boost*.43*e;
    shell.color.setRGB(1-.978*boost,1-.72*boost,1);
    if(top)top.material.color.setRGB(.83+.17*boost,.88+.12*boost,1);
   });
  }
 };
}

