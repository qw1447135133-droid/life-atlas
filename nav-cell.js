import * as T from 'three';

const {PI,sin,cos,sqrt}=Math;
const vec=(...v)=>new T.Vector3(...v);
function mesh(parent,geometry,material,order=0){
 const m=new T.Mesh(geometry,material);
 m.renderOrder=order;parent.add(m);return m;
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function solid(color,opts={}){
 return new T.MeshStandardMaterial({color,roughness:.38,...opts});
}
function tube(parent,points,width,material){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),points.length*2,width,7,false),material);
}
function beads(parent,items,mat,order=0){
 const dots=new T.InstancedMesh(new T.SphereGeometry(1,12,9),mat,items.length);
 const matrix=new T.Matrix4();
 items.forEach(([p,r],i)=>dots.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(p)));
 dots.renderOrder=order;parent.add(dots);
}

// Smoothly varying ridges in object space. Derive the normal of the deformed
// membrane at each vertex so highlights stay on the moving surface.
const shellVertex=`
 uniform float time;
 varying vec3 N,V,P;
 float radius(vec3 p){
  float a=dot(p,vec3(5.,3.,-4.))+time*.72;
  float b=dot(p,vec3(-3.,6.,4.))-time*.47;
  return 1.+.024*sin(a)*cos(b)+.017*sin(b*1.8+.8*cos(a))+.007*cos(a*3.+b)+.0035*sin(b*3.-a*2.);
 }
 vec3 surface(vec3 p){ p=normalize(p);return p*radius(p); }
 void main(){
  vec3 n=normalize(position);
  vec3 u=normalize(cross(n,abs(n.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.)));
  vec3 v=cross(n,u);
  vec3 p=surface(n);
  vec3 dx=surface(n+.003*u)-surface(n-.003*u);
  vec3 dy=surface(n+.003*v)-surface(n-.003*v);
  P=p;N=normalMatrix*normalize(cross(dx,dy));
  vec4 mv=modelViewMatrix*vec4(p,1.);V=-mv.xyz;
  gl_Position=projectionMatrix*mv;
 }`;
const shellFragment=`
 varying vec3 N,V,P;
 uniform vec2 pointer;
 uniform float time;
 void main(){
  vec3 v=normalize(V),n=normalize(N);
  float facing=abs(dot(n,v));
  float edge=pow(1.-min(facing,1.),2.);
  float border=pow(1.-min(facing,1.),6.);
  vec3 ref=reflect(-v,n);
  vec3 light=normalize(vec3(-.76+pointer.x*.68,.9-pointer.y*.5,.22));
  float l=max(dot(ref,light),0.);
  float highlight=pow(l,14.)*.31+pow(l,94.)*.45;
  float bounce=pow(max(dot(ref,normalize(vec3(.86,-.42,-.28))),0.),18.)*.45;
  float grain=.5+.5*sin(dot(P,vec3(18.,23.,15.))+time+2.*sin(13.*P.x-17.*P.z));
  float shine=highlight+bounce;
  vec3 col=mix(vec3(.65,.84,1.),vec3(.12,.4,.84),min(1.,edge*1.6));
  float band=exp(-pow(abs(facing-.24)*13.,2.));
  col=mix(col,vec3(.94,.99,1.),min(1.,shine*1.75+border*.81+band*.44));
  float a=.035+edge*.76+shine*.82+grain*.058;
  #ifdef FLIP_SIDED
   col=mix(vec3(.94,.98,1.),vec3(.37,.67,.98),min(1.,edge*1.6+grain*.14));
   a=.54+.36*edge;
  #endif
  gl_FragColor=vec4(col,min(1.,a));
 }`;
function membrane(cell,uniforms){
 const geo=new T.SphereGeometry(1,144,96);
 for(const side of [T.BackSide,T.FrontSide]){
  const m=mesh(cell,geo,new T.ShaderMaterial({side,uniforms,transparent:true,depthWrite:false,
    vertexShader:shellVertex,fragmentShader:shellFragment}),side===T.BackSide?-5:10);
  m.scale.set(1,.97,.93);
 }
}
function film(color,density){
 return new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(color)},density:{value:density}},
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 N,V;
   void main(){
    vec4 local=vec4(position,1.);
    #ifdef USE_INSTANCING
     local=instanceMatrix*local;
    #endif
    vec4 p=modelViewMatrix*local;
    N=normalMatrix*normal;V=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 N,V;uniform vec3 tint;uniform float density;
   void main(){
    vec3 n=normalize(N),v=normalize(V);
    float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
    vec3 light=normalize(vec3(-.55,.76,.42));
    float diffuse=max(dot(n,light),0.);
    float s=pow(max(dot(reflect(-v,n),light),0.),18.);
    vec3 color=mix(tint*(.34+1.28*diffuse),vec3(.65,.95,1.),min(1.,rim+s));
    gl_FragColor=vec4(color,min(1.,density+.74*rim+.65*s));
    #include <colorspace_fragment>
   }`
 });
}

// A distinct nucleolus and looping chromatin enclosed by a blue nuclear envelope.
function nucleus(cell,rand){
 const g=group(cell,.105,.046,.17);
 const envelope=mesh(g,new T.SphereGeometry(.374,72,48),film(0x2666ec,.37),4);
 envelope.scale.y=.965;
 const core=mesh(g,new T.SphereGeometry(.344,56,36),solid(0x0b37ba,{roughness:.57}));
 core.scale.y=.96;
 mesh(g,new T.SphereGeometry(.105,40,24),solid(0x041a75)).position.set(.081,.02,.265);
 const strands=[];
 for(let i=0;i<118;i++){
  const a=rand()*6.28,b=rand()*6.28,c=rand()*6.28;
  const path=[];
  for(let k=0;k<=105;k++){
   const u=k/105*3;
   const phi=a+u+.12*sin(8*u+c)+.045*cos(27*u+a)+.018*sin(43*u);
   const lat=1.43*sin(b+u*1.61)+.09*sin(10*u+a)+.046*cos(23*u+b)+.023*sin(38*u+a);
   const r=.35+.012*sin(u*8+c);
   path.push(vec(cos(phi)*cos(lat)*r,sin(lat)*r*.96,sin(phi)*cos(lat)*r));
  }
  for(let k=1;k<path.length;k++)strands.push(path[k-1],path[k]);
 }
 const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(strands),
  new T.LineBasicMaterial({color:0xa8ecff,transparent:true,opacity:.43,depthWrite:false}));
 lines.renderOrder=2;g.add(lines);
 return g;
}

// Curved, folded sheets wrap behind the nucleus. Each has a rolled lip
// and a row of ribosomes, all positioned on the same parametric surface.
function reticulum(cell,rand){
 const g=group(cell,.09,.04,.01),dots=[];
 const lip=solid(0xc1e6ff),sheet=solid(0x77aaff,{side:T.DoubleSide});
 for(let j=0;j<5;j++){
  const sample=(u,v)=>{
   const a=1.35+j*.13+u*(4.32-j*.34);
   v*=sqrt(Math.max(0,1-(2*u-1)**6));
   const wave=.03*sin(6*a+v*2)+.023*cos(10*a-.4*j+v*2.4)+.012*cos(17*a+v+j*.67);
   const r=.4+.069*j+wave+.034*cos(PI*v);
   return vec(r*cos(a),.81*r*sin(a),-.03+.043*sin(a*5-j*.58)+v*.225-.046*j);
  };
  const geo=new T.PlaneGeometry(1,1,100,12),pos=geo.attributes.position,edge=[];
  for(let i=0;i<pos.count;i++){
   const u=i%101/100,v=1-Math.floor(i/101)/6,p=sample(u,v);
   pos.setXYZ(i,p.x,p.y,p.z);
   if(v===1)edge.push(p);
  }
  geo.computeVertexNormals();mesh(g,geo,sheet);
  tube(g,edge,.009,lip);
  for(let i=0;i<39;i++){
   const p=sample((i+rand())/39,1);p.z+=.012;
   dots.push([p,.005+rand()*.005]);
  }
 }
 beads(g,dots,solid(0x123dba));
}

function mitochondria(cell){
 const shell=film(0x508ff5,.34),folds=solid(0xa4d2ff),base=solid(0x3673dd);
 const positions=[[-.46,.53,.19,.55],[.36,.58,-.24,-.67],[-.59,-.39,.13,-.69],[.54,-.45,.23,.56],[.52,.06,-.51,-1.12],[-.26,-.44,-.5,.47]];
 return positions.map(([x,y,z,angle],i)=>{
  const g=group(cell,x,y,z);g.rotation.set(i%2?.25:-.22,i%3*.27-.19,angle);
  const geo=new T.SphereGeometry(1,40,24),p=geo.attributes.position;
  for(let k=0;k<p.count;k++){
   const u=p.getX(k);
   p.setXYZ(k,u*.20,p.getY(k)*.09+.037*u*u,p.getZ(k)*.091);
  }
  geo.computeVertexNormals();
  mesh(g,geo,shell,3);
  const inner=mesh(g,geo,base);inner.scale.set(.9,.78,.64);inner.position.z=-.016;
  const points=[];
  for(let k=0;k<=90;k++){
   const u=k/90*1.68-.84,s=sqrt(1-u*u);
   points.push(vec(.195*u+.005*sin(11*u),.037*u*u+.054*s*Math.tanh(1.8*sin(u*21+i)),.048*s+.004*cos(u*20)));
  }
  tube(g,points,.009,folds);
  return g;
 });
}

export function createNavigationCell(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.1,20);
 camera.position.z=4.58;
 const cell=group(scene);
 const uniforms={time:{value:0},pointer:{value:new T.Vector2()}};
 let state=813;
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 membrane(cell,uniforms);
 const center=nucleus(cell,rand);
 reticulum(cell,rand);
 const bodies=mitochondria(cell);
 const spheres=[];
 for(let i=0;i<104;i++){
  const a=rand()*PI*2,z=rand()*1.72-.86,r=(.78+rand()*.14)*sqrt(1-z*z);
  spheres.push([vec(r*cos(a),r*sin(a),z*.88),.006+.041*rand()**4]);
 }
 beads(cell,spheres,film(0x569ced,.34),5);
 const light=new T.DirectionalLight(0xf6fdff,2.75);
 const rim=new T.DirectionalLight(0xaadfff,3.3);rim.position.set(1,2,-1);
 scene.add(light,rim,new T.HemisphereLight(0xf3fbff,0x5486d6,1.6));
 return {
  resize(){
   const size=Math.min(900,Math.round(canvas.clientWidth*Math.min(devicePixelRatio*1.5,2.25)));
   if(size&&size!==canvas.width)renderer.setSize(size,size,false);
  },
  draw(x,y,t){
   uniforms.time.value=t;uniforms.pointer.value.set(x,y);
   light.position.set(-3+3*x,4-2*y,3);
   cell.rotation.set(y*.62+.06*sin(.95*t),x*.72+.1*sin(.68*t),.028*sin(.57*t),'YXZ');
   cell.position.set(.036*x,-.032*y+.014*sin(1.1*t),0);
   cell.scale.setScalar(1+.009*sin(1.32*t));
   center.rotation.y=.095*sin(t*.68);
   center.position.z=.17+.022*sin(t*.84);
   bodies.forEach((b,i)=>{
    b.rotation.x=.36*sin(t*.74+i*2.1);
    b.rotation.y=.29*cos(.53*t+i*2.6);
   });
   renderer.render(scene,camera);
  }
 };
}
