// Shared controls for Life Atlas and the wildlife field guide.
window.installExhibit=function({area,plate,message,refresh,paused,navigation}){
 const $=s=>document.querySelector(s);
 const host=window.frameElement?.lifeAtlas;
 const sound=host?.sound||$('#sea'),owner=host?.owner||document;
 const audio=$('#audio'),theme=$('#theme'),full=$('#full');
 if(!host)sound.volume=.55;
 function syncAudio(){
  audio.setAttribute('aria-pressed',String(!sound.paused));
  audio.title=(sound.paused?'播放':'暂停')+'背景音乐《生命脉动》';
 }
 async function playSound(){
  try{await sound.play()}
  catch(error){
   syncAudio();
   if(error.name!=='AbortError')message('背景音乐未能播放，请点击右上角重试');
  }
 }
 // Consume the first real click even if it is on the audio control itself.
 // Subsequent clicks must respect a manual pause.
 function firstClick(event){
  if(!event.isTrusted)return;
  document.removeEventListener('click',firstClick,true);
  if(!audio.contains(event.target)&&sound.paused)playSound();
 }
 if(!host)document.addEventListener('click',firstClick,true);
 audio.onclick=()=>sound.paused?playSound():sound.pause();
 function syncFull(){
  const on=!!owner.fullscreenElement;
  $('#full use').setAttribute('href',on?'#collapse':'#expand');
  full.title=on?'退出全屏':'进入全屏';
  full.setAttribute('aria-label',full.title);
 }
 full.onclick=async()=>{
  try{if(owner.fullscreenElement)await owner.exitFullscreen();else await owner.documentElement.requestFullscreen()}
  catch{message('当前浏览器无法进入全屏')}
 };
 sound.addEventListener('play',syncAudio);
 sound.addEventListener('pause',syncAudio);
 owner.addEventListener('fullscreenchange',syncFull);
 syncFull();syncAudio();
 if(host)window.addEventListener('pagehide',()=>{
  sound.removeEventListener('play',syncAudio);
  sound.removeEventListener('pause',syncAudio);
  owner.removeEventListener('fullscreenchange',syncFull);
 });
 const meta=$('meta[name=theme-color]'),dayColor=meta.content;
 function setNight(dark){
  document.body.classList.toggle('night',dark);
  theme.setAttribute('aria-pressed',String(dark));
  theme.title=dark?'返回日光模式':'切换到蓝晒模式';
  $('#theme use').setAttribute('href',dark?'#sun':'#moon');
  meta.content=dark?'#051431':dayColor;
  refresh();
 }
 if(host)setNight(owner.body.classList.contains('night'));
 theme.onclick=async e=>{
  const dark=!document.body.classList.contains('night');
  const apply=()=>{setNight(dark);host?.setNight(dark)};
  if(paused()||!document.startViewTransition){apply();return}
  const bounds=theme.getBoundingClientRect();
  const x=e.clientX||bounds.left+bounds.width/2,y=e.clientY||bounds.top+bounds.height/2;
  const radius=6+Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  const transition=document.startViewTransition(apply);
  try{
   await transition.ready;
   document.documentElement.animate({
    clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']
   },{duration:850,easing:'cubic-bezier(.65,0,.18,1)',pseudoElement:'::view-transition-new(root)'});
  }catch{/* Interruption leaves the new theme in place. */}
 };
 
// Suspended plankton. Pointer motion produces a local current, with a short-lived spiral wake.
function ocean(){
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=$('#water'),ctx=canvas.getContext('2d');
 if(!ctx)return ()=>{};
 const rand=Math.random,tau=2*Math.PI;
 let width,height,dust=[],ripples=[],wake=[],last=0,frameId,mouse=null,inNav=false;
 // A modal sits above every layer of the page. Move the existing pointer
 // canvas with it so a click can continue to ripple across the boundary.
 if(navigation)new MutationObserver(()=>{
  inNav=navigation.open;
  (inNav?navigation:area).append(canvas);
  mouse=null;wake=[];
  resize();
 }).observe(navigation,{attributes:true,attributeFilter:['open']});
 function resize(){
  const changed=width!==canvas.clientWidth||height!==canvas.clientHeight;
  if(!changed){start();return}
  width=canvas.clientWidth;height=canvas.clientHeight;
  const scale=Math.min(window.devicePixelRatio||1,2);
  canvas.width=width*scale;canvas.height=height*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  dust=Array.from({length:Math.floor(Math.min(630,width*height/(plate?2950:4350)))},()=>{
   const x=width*(rand()<.72?.3+rand()*.7:rand());
   const y=rand()*height;
   const ring=rand()<.08;
   return {x,y,phase:rand()*tau,vx:0,vy:0,r:ring?1.5+rand()*3.2:.35+rand()**3*1.45,ring,a:.16+rand()*.44}
  });
  start();
 }
 function start(){cancelAnimationFrame(frameId);last=0;draw(performance.now())}
 function wakeNav(){
  if(inNav&&!frameId){last=performance.now();frameId=requestAnimationFrame(draw)}
 }
 function draw(now){
  frameId=0;
  const dt=Math.min(2,(now-last)/16.67||1);last=now;
  const time=now/1000;
  ctx.clearRect(0,0,width,height);
  const night=document.body.classList.contains('night');
  ctx.strokeStyle=night?'#73daff':'#4d94eb';ctx.fillStyle=night?'#65caff':'#2f78d8';ctx.lineWidth=.8;
  if(!inNav&&!area.classList.contains('quiet'))for(const p of dust){
   const {r,phase}=p;
   if(mouse){
    const x=p.x-mouse.x,y=p.y-mouse.y,d=Math.hypot(x,y);
    if(d<145){
     const force=(1-d/145)**2*.018*dt;
     p.vx+=(x*.6-y)*force;
     p.vy+=(y*.6+x)*force;
    }
   }
   p.vx*=.942;p.vy*=.942;
   p.x+=dt*(p.vx+.13*Math.cos(p.y/140+time*.25+phase));
   p.y+=dt*(p.vy-.045*r+.07*Math.sin(time*.4+phase));
   if(p.y<-8)p.y=height+8;
   if(p.y>height+9)p.y=-6;
   if(p.x<-6)p.x=width+5;
   if(p.x>width+6)p.x=-5;
   const edge=Math.min(1,p.y/(height*.18),(height-p.y)/(height*.15));
   const density=width>760?clamp((p.x/width-.24)*3,.16,1):p.y>height*.56?.2:.9;
   ctx.globalAlpha=clamp(edge*density*p.a*(.83+.17*Math.sin(phase+time)),0,1);
   ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);
   if(p.ring)ctx.stroke();else ctx.fill();
  }
  if(paused()){wake=[];ripples=[];mouse=null}
  for(const q of wake){
   q.life-=dt*.016;q.x+=dt*q.vx;q.y+=dt*q.vy;
   q.vx*=.97;q.vy-=.009;
   ctx.globalAlpha=Math.max(0,q.life*.59);
   ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,tau);ctx.fill();
  }
  wake=wake.filter(q=>q.life>0);
  for(const q of ripples){
   q.t+=dt*.02;
   ctx.globalAlpha=Math.max(0,(1-q.t)*.55);
   ctx.beginPath();ctx.arc(q.x,q.y,108*Math.sqrt(q.t),0,tau);ctx.stroke();
  }
  ripples=ripples.filter(q=>q.t<1);
  const animate=inNav?wake.length||ripples.length:!$('dialog[open]');
  if(!paused()&&!document.hidden&&animate)frameId=requestAnimationFrame(draw);
 }
 function move(e){
  if(paused()||(!inNav&&e.pointerType==='touch'))return;
  const rect=canvas.getBoundingClientRect();
  const prev=mouse;
  mouse={x:e.clientX-rect.left,y:e.clientY-rect.top};
  const x=(mouse.x/width-.5), y=(mouse.y/height-.5);
  if(plate)plate.style.transform='translate('+Math.round(14*x)+'px,'+Math.round(14*y)+'px)';
  // Fill sparse drag samples, keeping a short, continuous wake on slower displays.
  const dx=prev?mouse.x-prev.x:0,dy=prev?mouse.y-prev.y:0;
  const dragging=!!(e.buttons&1);
  const count=dragging?clamp(Math.ceil(Math.hypot(dx,dy)/4),1,12):1;
  for(let i=0;i<count;i++){
   wake.push({x:mouse.x-dx*i/count,y:mouse.y-dy*i/count,
    vx:(rand()-.5)*2,vy:(rand()-.5)*2,r:(dragging?.8:.3)+rand()*1.35,life:1});
  }
  if(wake.length>125)wake.splice(0,wake.length-125);
  wakeNav();
 }
 function down(e){
  if(paused())return;
  const rect=canvas.getBoundingClientRect();
  const x=e.clientX-rect.left,y=e.clientY-rect.top;
  if(inNav||e.pointerType!=='touch')mouse={x,y};
  ripples.push({x,y,t:0});
  wakeNav();
 }
 for(const target of navigation?[area,navigation]:[area]){
  target.addEventListener('pointermove',move);
  target.addEventListener('pointerleave',()=>{mouse=null;if(plate)plate.style.transform='none'});
  target.addEventListener('pointerdown',down);
 }
 document.addEventListener('visibilitychange',start);
 window.addEventListener('resize',resize);
 reduced.addEventListener('change',start);
 document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',start));
 resize();
 return start;
}
 return {sound,owner,setNight,restart:$('#water')?ocean():()=>{}};
};
