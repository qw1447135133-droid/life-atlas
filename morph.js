import * as T from 'three';

// Time is measured from the first painted frame, after the new scene is ready.
const duration=1100;
const timing=`
 uniform float phase;
 // A short pressure wave releases the core first, then the outer layers.
 float releaseAt(vec2 uv){return .064+.14*length(uv-.5);}
 float landAt(vec2 uv){return .65+.125*(uv.x+uv.y);}
`;

const vertex=`
 ${timing}
 uniform sampler2D oldDepth,newDepth,oldImage,newImage;
 uniform mat4 unproject;
 uniform vec2 bounds;
 uniform float radius,burstSeed;
 varying vec3 tint;
 varying float opacity;
 varying vec2 direction;
 varying float stretch;
 // Stable, low-discrepancy probes. Only hit points with actual geometry.
 // Sharing the first probe keeps nearby parts coherent across the change.
 vec3 hit(sampler2D depths,vec2 seed){
  vec2 uv;
  for(int i=0;i<24;i++){
   uv=.5+(seed-.5)*bounds;
   float depth=texture2D(depths,uv).x;
   if(depth<.99999)return vec3(uv,depth);
   seed=fract(seed+vec2(.75487767,.56984029));
  }
  return vec3(.5,.5,1.);
 }
 vec3 viewPoint(vec3 h){
  vec4 p=unproject*vec4(h*2.-1.,1.);
  return p.xyz/p.w;
 }
 void main(){
  vec3 a=hit(oldDepth,position.xy),b=hit(newDepth,position.xy);
  if(a.z>=1.||b.z>=1.){
   gl_Position=vec4(-2.,-2.,0.,1.);gl_PointSize=1.;return;
  }
  float seed=position.z;
  vec3 noise=fract(vec3(17.337,137.51,431.23)*seed+burstSeed);
  float start=releaseAt(a.xy)+.044*noise.x;
  float end=landAt(b.xy)+.034*noise.z;
  float age=clamp((phase-start-.048)/(end-start-.048),0.,1.);
  float u=smoothstep(.03,1.,age);
  // A sharp impulse followed by a longer, softer return. Each point
  // peaks at a different time, so the blast never freezes in midair.
  float kick=1.-smoothstep(0.,.31+.23*noise.z,age);
  float flight=(1.-kick*kick*kick)*(1.-smoothstep(.24+.19*noise.x,1.,age));
  float fadeIn=smoothstep(start,start+.062,phase);
  float fadeOut=1.-smoothstep(end,end+.065,phase);
  opacity=fadeIn*fadeOut;
  vec3 from=viewPoint(a),to=viewPoint(b);
  vec3 p=mix(from,to,u);
  // Nearby fragments leave in jets. Free fragments cross between the
  // jets, with depth, speed and curling direction independent of size.
  float tau=6.2831853;
  float sector=floor(15.*fract(seed*97.3+burstSeed));
  vec3 jet=fract(sin((sector+burstSeed)*vec3(8.13,37.1,51.7))*1234.);
  float loose=step(.56,noise.x);
  float angle=tau*((sector+burstSeed)/15.+.044*(jet.x-.5));
  angle+=mix(.13,tau,loose)*(noise.z-.5);
  float swirl=mix(jet.y,noise.x*2.-1.,loose)-.5;
  angle+=swirl*(age-.26)*2.1+.09*sin(7.*age+jet.x*tau);
  float drift=mix(.38,5.45,noise.y)*(.58+.57*jet.x);
  float depth=mix(2.*jet.z-1.,2.*noise.z-1.,.48+.52*loose);
  vec2 axis=vec2(cos(angle),sin(angle));
  float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
  vec2 spread=vec2(clamp(aspect,.7,1.65),1.);
  p.xy=mix(p.xy,p.xy*mix(.108,.85,loose)+axis*spread*drift,flight);
  // Retargeting can start from a fragment already close to the lens.
  p.z=min(-3.,p.z+flight*(5.4*depth+.72*sin(9.*age+tau*noise.y)));
  gl_Position=projectionMatrix*vec4(p,1.);
  vec2 edge=abs(gl_Position.xy/gl_Position.w);
  opacity*=1.-smoothstep(.04,.58,flight)*smoothstep(.66,1.08,length(edge));
  // A few fast particles stretch along their trajectory at launch.
  direction=normalize(axis*spread*vec2(1./aspect,-1.));
  stretch=1.+3.2*noise.y*noise.y*(1.-loose)*smoothstep(.0,.16,age)*(1.-smoothstep(.16,.5,age));
  vec3 base=mix(texture2D(oldImage,a.xy).rgb,texture2D(newImage,b.xy).rgb,u);
  float v=dot(base,vec3(.3,.5,.2));
  vec3 ink=mix(vec3(.005,.028,.22),vec3(.008,.15,.84),smoothstep(.015,.46,v));
  ink=mix(ink,vec3(.38,.76,1.),smoothstep(.36,1.,v));
  vec3 water=mix(vec3(.002,.042,.56),vec3(.01,.59,1.),noise.x*noise.x);
  tint=mix(ink,water,.22+.38*flight);
  if(noise.y>.93)tint=mix(tint,vec3(.51,.94,1.),.48);
  float size=mix(1.,.44+.74*seed*seed,flight);
  gl_PointSize=clamp(radius*(.61+seed*1.23)*size*stretch*15./-p.z,1.1,24.);
 }`;

const fragment=`
 varying vec3 tint;
 varying float opacity;
 varying vec2 direction;
 varying float stretch;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;
  q+=(stretch-1.)*(q-direction*dot(q,direction));
  float d=dot(q,q);
  float alpha=opacity*(1.-smoothstep(.48,1.,d));
  if(alpha<.02)discard;
  float glint=pow(max(0.,1.-length(q+vec2(.28,.27))),3.);
  gl_FragColor=vec4(tint*(1.09-.29*d-.18*q.y)+.29*glint,alpha);
  #include <colorspace_fragment>
 }`;

// Keep the two surfaces only at the ends of the transition. At mid-flight
// the entire frame consists of individually moving points.
const surfaceFragment=`
 ${timing}
 uniform sampler2D oldImage,newImage,oldDepth,newDepth;
 varying vec2 st;
 void main(){
  float fade=phase<.5 ? 1.-smoothstep(releaseAt(st)+.015,releaseAt(st)+.10,phase)
                     : smoothstep(landAt(st),landAt(st)+.085,phase);
  if(fade<=.001)discard;
  vec4 c=phase<.5?texture2D(oldImage,st):texture2D(newImage,st);
  if(c.a<.01)discard;
  gl_FragDepth=min(1.,.00004+(phase<.5?texture2D(oldDepth,st).x:texture2D(newDepth,st).x));
  gl_FragColor=vec4(c.rgb/c.a,c.a*fade);
  #include <colorspace_fragment>
 }`;

function snapshot(){
 return new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
}

export function createMorph(renderer,camera){
 let source=snapshot(),destination=snapshot(),spare,start=null;
 const scene=new T.Scene();
 const uniforms={
  oldDepth:{value:null},newDepth:{value:null},oldImage:{value:null},newImage:{value:null},
  phase:{value:0},burstSeed:{value:0},bounds:{value:new T.Vector2()},radius:{value:1},
  unproject:{value:camera.projectionMatrixInverse}
 };
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:true,depthWrite:true,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:surfaceFragment
 }));
 plane.frustumCulled=false;plane.renderOrder=-1;scene.add(plane);
 const geometry=new T.BufferGeometry(),max=36000;
 let state=713;
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const seeds=Float32Array.from({length:max*3},random);
 geometry.setAttribute('position',new T.BufferAttribute(seeds,3));
 const points=new T.Points(geometry,new T.ShaderMaterial({
  uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:true
 }));
 points.frustumCulled=false;scene.add(points);
 function draw(output=null){
  renderer.setRenderTarget(output);
  renderer.render(scene,camera);
  renderer.setRenderTarget(null);
 }
 return {
  get running(){return start!==null},
  prepare(){return renderer.compileAsync(scene,camera)},
  prepareCapture(model,lights){
   // Capture shaders use linear colour, unlike the normal screen pass.
   try{
    renderer.setRenderTarget(source);
    return renderer.compileAsync(model,camera,lights);
   }finally{
    renderer.setRenderTarget(null);
   }
  },
  capture(renderModel){
   const {width,height}=renderer.domElement;
   if(start!==null){
    // Retarget the cloud in flight without snapping to either endpoint.
    spare??=snapshot();
    spare.setSize(width,height);
    draw(spare);
    [source,spare]=[spare,source];
   }else{
    source.setSize(width,height);
    renderModel(source);
   }
   destination.setSize(width,height);
  },
  begin(renderModel){
   renderModel(destination);
   uniforms.oldDepth.value=source.depthTexture;
   uniforms.newDepth.value=destination.depthTexture;
   uniforms.oldImage.value=source.texture;
   uniforms.newImage.value=destination.texture;
   uniforms.bounds.value.set(Math.min(1,1.25/camera.aspect),1);
   const span=Math.min(destination.width,destination.height);
   const count=Math.min(max,Math.max(9000,Math.round(span*39)));
   uniforms.radius.value=span*.0047*Math.sqrt(30000/count);
   geometry.setDrawRange(0,count);
   uniforms.burstSeed.value=random();
   uniforms.phase.value=0;
   draw();start=performance.now();
  },
  frame(now){
   if(start===null)return false;
   const t=Math.max(0,(now-start)/duration);
   if(t>=1){start=null;return false}
   uniforms.phase.value=t;draw();return true;
  },
  finish(){start=null}
 };
}
