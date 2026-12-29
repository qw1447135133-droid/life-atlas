import * as T from 'three';

// Points are stored in the local coordinates of each moving part. A shared
// colour/depth pass retains the original shading, masks, and data highlights.
const TAU=2*Math.PI;
const vertexShader=`
uniform sampler2D colourMap, depthMap;
uniform float heightPx, kind;
attribute float seed;
varying vec3 pigment;
void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 vec4 clip=projectionMatrix*eye;
 vec3 ndc=clip.xyz/clip.w;
 vec2 uv=ndc.xy*.5+.5;
 float d=texture2D(depthMap,uv).x;
 vec4 base=texture2D(colourMap,uv);
 float gap=(ndc.z*.5+.5-d)*eye.z*eye.z*10.;
 if(base.a<.025 || gap>.065 || (gap<-.085 && kind!=2.) || any(greaterThan(abs(ndc.xy),vec2(1.)))){
  gl_Position=vec4(-2.,-2.,0.,1.);gl_PointSize=1.;return;
 }
 float rand=fract(seed*179.541);
 float scale=length(modelMatrix[0].xyz);
 gl_Position=clip;
 float light=clamp(dot(base.rgb,vec3(.32,.54,.14)),0.,1.);
 float hi=pow(light,.59);
 vec3 navy=vec3(.006,.021,.107);
 vec3 blue=vec3(.005,.108,.67);
 vec3 ice=vec3(.43,.80,1.);
 vec3 ink=mix(navy,blue,smoothstep(.03,.65,hi));
 ink=mix(ink,ice,smoothstep(.56,1.,hi));
 float cyan=smoothstep(.19,.60,base.g-base.r)*smoothstep(.28,.78,base.g);
 float cobalt=smoothstep(.26,.64,base.b-base.r);
 ink=mix(ink,vec3(.001,.092,.94),cobalt*.72);
 ink=mix(ink,vec3(.0,.94,1.),cyan);
 if(rand<.06)ink=mix(ink,vec3(.013,.18,.95),.54);
 if(rand>.975)ink+=vec3(.19,.42,.53);
 if(kind==3.)ink=mix(ink,base.rgb,.74);
 if(kind==2.)ink=mix(ink,base.rgb,.52);
 pigment=ink*(.82+.33*fract(seed*927.));
 float size=.58+1.05*fract(32.8*seed);
 float projection=heightPx*scale/(-eye.z);
 gl_PointSize=clamp(size*projection*.059,1.13,11.);
}`;
const fragmentShader=`
varying vec3 pigment;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float d=dot(p,p);
 if(d>1.)discard;
 float shine=pow(max(0.,1.-length(p+vec2(.25,.31))),3.);
 vec3 c=pigment*(1.07-.41*d-.16*p.y)+shine*.18;
 gl_FragColor=vec4(c,1.-smoothstep(.58,1.,d));
 #include <colorspace_fragment>
}`;

function sampleMesh(mesh,density,random,vertices,seeds){
 const {geometry:g,matrix:m}=mesh;
 const p=new T.Vector3();
 const put=()=>{vertices.push(p.x,p.y,p.z);seeds.push(random())};
 const stochastic=x=>Math.floor(x+random());
 if(mesh.isInstancedMesh){
  const mx=new T.Matrix4();
  const ball=g.type==='SphereGeometry';
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,mx);
   const a=mx.elements,r=Math.hypot(a[0],a[1],a[2]),h=Math.hypot(a[4],a[5],a[6]);
   const n=stochastic(density*TAU*r*(ball?2*r:h));
   for(let j=0;j<n;j++){
    const u=TAU*random(),v=2*random()-1,k=ball?Math.sqrt(1-v*v):1;
    p.set(k*Math.cos(u),ball?v:v*.5,k*Math.sin(u)).applyMatrix4(mx).applyMatrix4(m);
    put();
   }
  }
  return;
 }
 const {position}=g.attributes,indices=g.index?.array;
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),cross=a.clone();
 const read=(v,i)=>v.fromBufferAttribute(position,indices?indices[i]:i).applyMatrix4(m);
 const n=indices?.length||position.count;
 for(let i=0;i<n;i+=3){
  read(a,i);read(b,i+1).sub(a);read(c,i+2).sub(a);
  const area=cross.crossVectors(b,c).length()*.5;
  const count=stochastic(area*density);
  for(let k=0;k<count;k++){
   let u=random(),v=random();
   if(u+v>1){u=1-u;v=1-v}
   p.copy(a).addScaledVector(b,u).addScaledVector(c,v);
   put();
  }
 }
}

export function createCloudPass(renderer,scene,camera){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const uniforms={colourMap:{value:target.texture},depthMap:{value:target.depthTexture},heightPx:{value:0},kind:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:true});
 // A translucent depth wash keeps recessed anatomy legible through the dots.
 const wash=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D colourMap;uniform float kind;varying vec2 st;
   void main(){
    vec4 c=texture2D(colourMap,st);
    float light=dot(c.rgb,vec3(.32,.54,.14));
    vec3 shadow=mix(vec3(.003,.021,.135),c.rgb,.52);
    gl_FragColor=vec4(shadow,c.a*mix(.72,.21,smoothstep(.0,.87,light)));
    #include <colorspace_fragment>
   }`
 }));
 wash.layers.set(1);wash.frustumCulled=false;wash.renderOrder=-10;
 scene.add(wash);
 const prepared=new WeakSet();
 function prepare(root,kind){
  if(prepared.has(root))return;
  let state=1991;
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const batches=new Map();
  root.traverse(obj=>{
   if(!obj.isMesh)return;
   // Keep map lettering crisp and let ray hits go to the original meshes.
   if(obj.material.isMeshBasicMaterial&&obj.material.transparent){obj.layers.enable(1);return}
   if(!batches.has(obj.parent))batches.set(obj.parent,{vertices:[],seeds:[]});
   const {vertices,seeds}=batches.get(obj.parent);
   obj.updateMatrix();
   let density=[1620,1270,1380,1830][kind];
   if(obj.userData.section!==undefined)density*=.7;
   if(obj.material.transparent)density*=.14;
   sampleMesh(obj,density,random,vertices,seeds);
  });
  for(const [part,{vertices,seeds}] of batches){
   if(!seeds.length)continue;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,1));
   const cloud=new T.Points(geo,mat);
   cloud.layers.set(1);
   cloud.renderOrder=-1;
   cloud.raycast=()=>{};
   cloud.frustumCulled=false;
   part.add(cloud);
  }
  prepared.add(root);
 }
 function render(root,kind,output=null){
  prepare(root,kind);
  const {width,height}=renderer.domElement;
  target.setSize(width,height);
  uniforms.heightPx.value=height;
  uniforms.kind.value=kind;
  renderer.setRenderTarget(target);
  renderer.render(scene,camera);
  renderer.setRenderTarget(output);
  camera.layers.set(1);
  renderer.render(scene,camera);
  camera.layers.set(0);
  renderer.setRenderTarget(null);
 }
 return {prepare,render};
}

