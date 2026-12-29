import './exhibit.js';
import {dataFlow} from './data-flow.js';
import {createViewer} from './models.js';
import {hasBrain,loadBrain} from './brain.js';
import {createNavigationCell} from './nav-cell.js';
import {lengths,partners,total} from './synthesis.js';
import {paintGate,gateDuration,swapAt} from './sequencing-gate.js';
import {runner,Spring,nearestAngle,limit} from './yhmx/kinetics.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pad=n=>String(n).padStart(2,'0');
const icons={
 dial:'<g transform="rotate(35 12 12)"><path d="M7 1c0 11 10 11 10 22M17 1C17 12 7 12 7 23M7.5 4h9M9 8h6m-6 8h6m-7.5 4h9"/></g>',
 leaf:'<path d="M4.5 18C1 6 11 5 21 3c-1 11-2 19-14 17M3 22 16 9M10 15V9m0 6h6"/>',
 book:'<path d="M2 6h8l2-2h9v14l-2 2H2ZM2 10h19M6 14h7"/>',
 network:'<circle cx="5" cy="14" r="3"/><circle cx="14" cy="5" r="3"/><circle cx="19" cy="18" r="3"/><path d="m7 12 5-5m-4 8 8 2M15 8l3 7"/>',
 camera:'<path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/>',
 scan:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M7 10l3 3 4-5 3 5H7"/>',
 fast:'<path d="m5 5 6.5 7L5 19m8-14 6.5 7-6.5 7"/>',
 cube:'<path d="m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10"/>',
 surface:'<path d="M12 2 2 10l10 12 10-12ZM2 10h20M8 10l4-8 4 8-4 12Z"/>',
 cloud:'<path stroke-width="3" d="M12 3h0M7.5 5.5h0M16.5 5.5h0M3 8h0M12 8h0M21 8h0M7.5 10.5h0M16.5 10.5h0M3 13h0M12 13h0M21 13h0M7.5 15.5h0M16.5 15.5h0M12 18h0M3 18h0M21 18h0M12 22h0"/>',
 keys:'<rect x="1" y="5" width="22" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1M8 15h8"/>',
 layers:'<path d="M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 drag:'<ellipse cx="12" cy="12" rx="5.6" ry="10"/><path d="M2 9q-3 6 10 6t10-6m-2 8 3-3-4-1M12 7v3"/>',
 arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',back:'<path d="M3 12h18M10 5l-7 7 7 7"/>',
 reset:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',up:'<path d="m6 15 6-6 6 6"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',pic:'<path d="M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4"/><circle cx="16" cy="9" r="1"/>',
 home:'<path d="M2 11 12 2l10 9m-3-3v13H5V8m5 13v-8h4v8"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-11v2"/>'
};
const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[id]+'</svg>';
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const topics=[
 ['GENOME','基因组学','人类基因组计划','DNA · 双螺旋','碱基配对','双链分离'],
 ['SPATIAL','时空组学','蝾螈脑空间表达图谱','蝾螈脑切片 · 09','蝾螈脑空间表达图谱','切片展开'],
 ['SYNBIO','生命智造','Sc2.0 酵母基因组计划','酿酒酵母 · 出芽','酵母染色体图谱','展开细胞']
];
const seq='AGTCCATGCTAGGCATCTGAAGC',pair={A:'T',T:'A',C:'G',G:'C'};
const chosen=[11,4,1];
let section=0,lab=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let spread=0,quiet=false;
const root=$('#atlas'),scene=$('#view'),wheel=$('#wheel'),marine=$('#marine'),panel=$('#panel');
const reduced=()=>paused;
const viewer=createViewer(scene,reduced);
const flow=dataFlow($('#flow'),seq);
const clock=()=>$('time').textContent=new Date().toTimeString().slice(0,8);
clock();setInterval(clock,1000);
const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
let rail=$('#rail');
rail.innerHTML=topics.map((t,i)=>'<button data-topic="'+i+'"><b>'+pad(i+1)+'</b>'+t[1]+'</button>').join('');
function tag(){
 const x=Math.min($('#universe').clientWidth*.223,innerWidth*.305-134),y=-$('#universe').clientHeight*.235;
 $('.locator path').setAttribute('d','M0 0 L'+x*.69+' '+y+' H'+x);
 Object.assign($('.tag').style,{left:x+'px',top:y+'px'});
}
function trace(){
 const night=document.body.classList.contains('night');
 const cv=$('#trace canvas'),ctx=cv.getContext('2d'),w=cv.width=680,h=cv.height=120;
 ctx.strokeStyle=night?'#ceefff88':'#1e282c88';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.moveTo(0,88);ctx.lineTo(w,88);ctx.stroke();
 const list=section===0?seq:section===1?'123456789':lengths.map((_,i)=>pad(i+1));
 if(section===0){
  for(const [j,k] of [...'ACGT'].entries()){
   ctx.beginPath();ctx.strokeStyle=(night?['#e4f8ff','#67c5ff','#38ffe3','#7398f7']:['#0c2547','#0069ff','#00b3df','#79a0e1'])[j];ctx.lineWidth=2.5;
   for(let x=0;x<w;x++){
    let a=x/w*seq.length,y=85-1.7*Math.sin(a*4+j);
    const p=Math.floor(a);
    for(let n=p-1;n<=p+1;n++)if(seq[n]===k)y-=(54+18*Math.sin(n*1.87))*Math.exp(-((a-n-.5)**2)*15);
    ctx.lineTo(x,y);
   }
   ctx.stroke();
  }
 }else if(section===1){
  const peak=Math.max(...viewer.sections.map(s=>s.signal));
  viewer.sections.forEach(({signal},i)=>{const h=signal/peak*76;ctx.fillStyle=i===chosen[1]?'#0088ff':night?'#96ceff':'#195592';ctx.fillRect(76*i+7,87-h,55,h)});
 }else{
  lengths.forEach((v,i)=>{
   const h=80*v/Math.max(...lengths);
   ctx.fillStyle=partners.includes(i+1)?'#075ff5':'#6692c8';
   ctx.fillRect(42.5*i+10,87-h,22,h);
  });
 }
 ctx.font='bold 21px monospace';ctx.textAlign='center';ctx.fillStyle=night?'#cae4ff':'#445054';
 [...list].forEach((l,i)=>ctx.fillText(l,680*(i+.5)/list.length,114));
 $('#trace span').textContent=['DNA  /  23 BP    +    模拟序列','AXOLOTL  /  09 层    +    模拟信号','S288C  /  16 条核染色体'][section];
}
$('#trace').addEventListener('click',e=>{
 if(!e.detail)return;
 const {left,width}=$('#trace').getBoundingClientRect(),count=[seq.length,9,lengths.length][section];
 chosen[section]=limit(Math.floor((e.clientX-left)/width*count),0,count-1);
});
function syncSpread(n){
 const slider=$('#spread');
 if(section===1)flow.refresh();
 spread=n;slider.value=n;slider.parentElement.style.setProperty('--progress',n+'%');
 $('#amount').textContent=n+'%';viewer.setSplit(n/100);
 all('[data-go=split] span').forEach(el=>el.textContent=n>0?'合并结构':lab&&section===2?'分离环段':topics[section][5]);
}
let pendingTopic=null;
function cancelPending(){
 if(!pendingTopic)return;
 pendingTopic=null;
 rail.removeAttribute('aria-busy');
 if($('#feedback').textContent==='正在载入蝾螈脑切片…')$('#feedback').textContent='';
}
function display(i=section,mode=lab,study=false){
 cancelPending();
 const initial=!root.hasAttribute('data-id');
 if((i+3)%3===1&&!hasBrain()){
  const token=pendingTopic={study};
  rail.setAttribute('aria-busy','true');
  if(initial){
   $('h1').textContent=topics[1][0];
   $('.topic strong').textContent=topics[1][1];$('.topic span').textContent=topics[1][2];
  }
  clearTimeout(toast);
  $('#feedback').textContent='正在载入蝾螈脑切片…';
  loadBrain('high').then(()=>{
   if(token===pendingTopic)display(1,mode,study);
  },()=>{
   if(token!==pendingTopic)return;
   cancelPending();
   if(initial)display(0,false);
   say('切片载入失败，请再次点击时空组学');
  });
  return;
 }
 const switchTopic=mode===lab&&(i+3)%3!==section;
 section=(i+3)%3;lab=mode;
 const data=topics[section];
 root.dataset.id=section;root.classList.toggle('lab',lab);
 $('.intro').hidden=lab;$('#trace').hidden=lab;$('#console').hidden=!lab;$('.bench').hidden=!lab;
 highlightPage();
 $('h1').textContent=data[0];
 $('.topic strong').textContent=data[1];$('.topic span').textContent=data[2];
 $('.tag').textContent=data[3];
 all('#rail button').forEach((b,n)=>{b.classList.toggle('active',section===n);b.setAttribute('aria-pressed',String(section===n))});
 const morph=viewer.change(section===2&&lab?3:section,switchTopic);
 viewer.restore();syncSpread(lab&&section===1?67:0);
 viewer.select(-1);flow.refresh();
 if(lab)showData();else trace();
 if(morph){
  scene.getAnimations().forEach(animation=>animation.cancel());
  viewer.beginMorph();
 }
 tag();
 if(study)showPanel('papers');
 if(!initial&&!reduced()){
  for(const [i,node] of [...(lab?$('#console'):$('.intro')).children].entries()){
   node.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:490,delay:38*i,fill:'backwards',easing:'cubic-bezier(.2,.8,.23,1)'});
  }
  if(!morph)scene.animate([{opacity:0,scale:'.89',rotate:'-7deg'},{opacity:1,scale:'1',rotate:'0deg'}],{duration:750,easing:'cubic-bezier(.13,.8,.27,1)'});
 }
}
window.addEventListener('resize',()=>{tag();trace()});
function ambient(now){
 requestAnimationFrame(ambient);
 if(quiet||running||document.hidden||$('dialog[open]'))return;
 const n=chosen[section];
 flow.frame(now,!reduced(),section,lab,n,section===1?viewer.sections[n]:null,spread/100);
}
const route=()=>location.hash==='#synbio'?2:location.hash==='#spatial'?1:0;
window.addEventListener('hashchange',()=>{
 cancelGate?.();close();display(route(),false);
 if(location.hash==='#field')openField();
});
scene.addEventListener('slicepick',event=>{
 if(!section||running)return;
 chosen[section]=event.detail;
 if(!lab)go('lab');
 else{pick(event.detail);if(section===1&&spread===0)syncSpread(67)}
});
root.addEventListener('pointermove',e=>viewer.move(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5));


const studies=[
 {name:'人类基因组计划',year:'1999',id:'HGP',url:'https://www.genomics.cn/hgp21/index.aspx',
  title:'从 1% 开始，读懂生命的序列',
  copy:'1999 年，华大为代表中国参与人类基因组计划而成立。中国承担了这项国际合作中 1% 的测序任务。把宏大的基因组拆到最小的字母单位，就能看到遗传信息如何沿 DNA 双链排列。',
  facts:[['1999','中国加入计划'],['1%','中国承担的测序任务'],['6 国','共同参与']],
  note:'在序列视图里选择一个字母，同时查看另一条链上的互补碱基。23 对碱基为演示构造，配色只用来标识位置。'},
 {name:'蝾螈脑再生时空图谱',year:'2022',id:'STEREO-SEQ',url:'https://www.bgi.com/news/2022090401',
  title:'蝾螈如何再生脑组织？',
  copy:'杭州华大生命科学研究院牵头的团队用 Stereo-seq 追踪墨西哥钝口螈脑内的细胞变化。研究发现，受损区域附近的神经干细胞会转变为新的细胞亚群，随后产生神经元。这个过程与脑发育时神经元的形成过程相似。',
  facts:[['6','发育时期'],['7','再生时间点'],['Science','发表期刊']],
  note:'三维模型与九个水平切面根据 <a href="https://zenodo.org/records/4595016" target="_blank" rel="noopener">UNAM 蝾螈脑 MRI 图谱 ↗</a>（Lazcano 等，<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>）重建。切片编号对应空间高度。青色点仅模拟表达分布，未使用华大研究的实测数据。'},
 {name:'人工合成酵母基因组计划',year:'2011',id:'Sc2.0',url:'https://www.genomics.cn/news/info_itemid_6867.html',
  title:'酿酒酵母的 16 条染色体',
  copy:'2011 年，Sc2.0 国际合作计划启动，研究团队将目光投向酿酒酵母的全部 16 条核染色体。华大与合作单位共同承担了其中的 2、7、13 号，合计约 300 万个碱基，约占项目总合成量的四分之一。',
  facts:[['16 条','计划覆盖的核染色体'],['3 条','华大与合作单位承担'],['约 25%','占项目总合成量']],
  note:'图谱依据 <a href="https://hgdownload.soe.ucsc.edu/goldenPath/sacCer3/bigZips/sacCer3.chrom.sizes" target="_blank" rel="noopener">UCSC · sacCer3 ↗</a> 的参考长度绘制。环段便于对比长短，细胞剖面和中心的染色质形态均为艺术示意。图中长度与实际合成量口径不同。'}
];
function showData(){
 const i=section;
 $('#console h2').textContent=topics[i][4];
 $('.serial').innerHTML='<b>'+pad(i+1)+'</b> / '+(i===1?'AXOLOTL':studies[i].id)+'<em>'+['模拟数据','模拟表达','S288C 参考基因组'][i]+'</em>';
 const d=$('.data');
 if(i===0)d.innerHTML='<div class="pairs">'+[...seq].map((a,j)=>'<button data-pos="'+j+'" aria-label="位点 '+(j+1)+'，'+a+' 配对 '+pair[a]+'"><b>'+a+'</b><i></i><b>'+pair[a]+'</b></button>').join('')+'</div><div class="ends"><span>01</span><span>12</span><span>23</span></div>';
 if(i===1){
  const max=Math.max(...viewer.sections.map(s=>s.signal));
  d.innerHTML='<div class="spatialMap"><canvas width="490" height="310"></canvas><div>'+viewer.sections.map(({signal},j)=>'<button data-pos="'+j+'" aria-label="第 '+(j+1)+' 层，'+signal+' 个高亮信号点">'+pad(j+1)+'<i style="width:'+signal/max*80+'%"></i></button>').join('')+'</div></div>';
 }
 if(i===2)d.innerHTML='<div class="chromosomes">'+lengths.map((v,j)=>'<button data-pos="'+j+'" class="'+(partners.includes(j+1)?'partner':'')+'" aria-label="'+(j+1)+' 号染色体，参考长度 '+v+' bp"><i style="height:'+v/Math.max(...lengths)*70+'%"></i>'+pad(j+1)+'</button>').join('')+'</div><div class="chr-key"><span>当前选择</span><span>华大合作项目 · 02 / 07 / 13</span></div>';
 pick(chosen[i]);
}
function pick(n){
 const i=section;
 chosen[i]=n;
 all('.data [data-pos]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
 viewer.select(n);flow.refresh();
 let metric,caption,numbers,note;
 if(i===0){
  metric=seq[n]+' – '+pair[seq[n]];caption='第 '+pad(n+1)+' 对碱基';
  numbers=['23 bp','序列长度',((seq.match(/[GC]/g)||[]).length/seq.length*100).toFixed(1)+'%','GC 占比'];
  note='点击字母定位互补碱基。青色标出了当前碱基对，拖动滑杆可以分离两条链。';
 }else if(i===1){
  const {image,signal,z}=viewer.sections[n];
  const ctx=$('.spatialMap canvas').getContext('2d');
  ctx.clearRect(0,0,490,310);
  const h=426*image.height/image.width;
  ctx.drawImage(image,32,(310-h)/2,426,h);
  ctx.font='bold 21px monospace';ctx.fillStyle='#a5d8ff';ctx.textAlign='center';
  for(const [axis,x,y] of [['A',24,163],['P',466,163],['R',245,24],['L',245,302]])ctx.fillText(axis,x,y);
  metric=pad(n+1)+' / 09';caption='当前切片';
  numbers=[(z>0?'+':'')+z+' mm','图谱 Z 坐标',String(signal),'模拟信号点'];
  note='点击模型或层号，查看墨西哥钝口螈脑的水平切面。青色点表示模拟表达信号，柱长对应点数。';
 }else{
  const v=lengths[n];
  metric='Chr '+pad(n+1);caption='染色体编号';
  numbers=[v.toLocaleString('en-US'),'参考长度 / bp',(100*v/total).toFixed(2)+'%','核基因组占比'];
  note=(partners.includes(n+1)?'华大与合作单位共同承担了这条染色体的合成。':'这条染色体属于 Sc2.0 国际合作计划。')+'点击柱条或环段比较参考长度，数值不代表实际合成量。';
 }
 $('.readout strong').textContent=metric;$('.readout small').textContent=caption;
 $('.numbers').innerHTML=numbers.map((v,j)=>j%2?'':'<div><b>'+v+'</b><small>'+numbers[j+1]+'</small></div>').join('');
 $('.explain').textContent=note;
}
function showPanel(id){
 const s=studies[section],host=$('#section');
 host.dataset.page=id;
 if(id==='papers'){
  host.innerHTML='<div class="serial">RESEARCH ARCHIVE <em>研究档案</em></div><div class="paperNav">'+studies.map((paper,k)=>'<button data-study="'+k+'" class="'+(section===k?'active':'')+'">'+paper.year+' · '+paper.id+'</button>').join('')+'</div><h2>'+s.title+'</h2><h3>'+s.name+'</h3><p>'+s.copy+'</p><div class="facts">'+s.facts.map(([v,c])=>'<div><b>'+v+'</b><small>'+c+'</small></div>').join('')+'</div><p class="muted">'+s.note+'</p><div class="ends"><button data-go="lab" class="action">探索图谱 '+icon('arrow')+'</button><a href="'+s.url+'" target="_blank" rel="noopener">华大原文 ↗</a></div>';
 }else if(id==='about'){
  host.innerHTML='<div class="serial">LIFE ATLAS / 01</div><h2>关于生命图谱</h2><p>围绕华大生命科学研究院公开研究方向创作的独立前端作品。三个场景把不同尺度的生命信息放进同一套交互中，分别展示碱基配对、蝾螈脑空间表达与合成生物学。</p><p>本项目不隶属于华大。分子结构、组织切片与动物图像均为示意。研究档案内可追溯各项公开数据的出处。</p><p class="muted">实时模型由 Three.js 渲染。切页时，DNA 双链盘绕成测序孔。细胞导航以三维细胞模型和双螺旋串联六个栏目。弹簧动效使用了 <a href="https://github.com/Yhmx6/YHMX" target="_blank" rel="noopener">YHMX</a> 的 MIT 授权代码。生物图鉴参考了同一仓库的影像记录取景器，以分层写实场景呈现四种哺乳动物和它们的栖息地。</p><button data-go="papers" class="action">阅读研究档案 '+icon('arrow')+'</button>';
 }else{
  host.innerHTML='<div class="serial">CONTROL GUIDE</div><h2>操作指南</h2><p>拖动模型自由旋转，用右侧加减号缩放。在图谱中点击序列、切片或染色体，查看模型怎样响应。</p>'+[['←  →','切换研究方向'],['T','打开栏目导航'],['C','展开或合并模型'],['V','切换 3D 点云与表面网格'],['R','重置视角'],['S','保存当前图版'],['Esc','关闭窗口或返回总览']].map(([key,name])=>'<div class="guideRow">'+name+'<kbd>'+key+'</kbd></div>').join('')+'<button data-go="about" class="read">关于作品 '+icon('arrow')+'</button>';
 }
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
const navs=[
 ['home','主题总览','home'],['papers','研究档案','book'],['lab','数据图谱','network'],
 ['marine','生物图鉴','leaf'],['about','关于作品','info'],['guide','操作指南','keys']
];
const face=$('#dialFace'),core=$('#core'),ring=$('#helix');
// The hit area never rotates. Render only while the modal is visible.
const cell=core.querySelector('.cell-body');
const cellCanvas=cell.querySelector('canvas');
function cellFallback(){
 cell.classList.remove('ready');
 const image=cell.querySelector('img');
 if(!image.hasAttribute('src'))image.src=image.dataset.src;
}
const cellX=new Spring(0,2.15,.69),cellY=new Spring(0,2.15,.69);
let cellModel,cellTime=0,cellElapsed=0;
const followCell=runner(dt=>{
 if(!wheel.open||running||document.hidden||reduced()||!cellModel)return false;
 cellElapsed+=dt;
 if(cellElapsed<1/(cellX.moving||cellY.moving?60:30)-.002)return true;
 dt=cellElapsed;cellElapsed=0;cellTime+=dt;
 const x=cellX.step(dt),y=cellY.step(dt);
 cellModel.draw(x,y,cellTime);
 core.style.setProperty('--near-x',x*1.9+'%');
 core.style.setProperty('--near-y',y*1.9+'%');
 core.style.setProperty('--far-x',-x*1.5+'%');
 core.style.setProperty('--far-y',-y*1.5+'%');
 return true;
});
function showCell(){
 if(!wheel.open||document.hidden)return;
 try{
  cellModel??=createNavigationCell(cellCanvas);
  cellModel.resize();
  cellModel.draw(cellX.value,cellY.value,cellTime);
  cell.classList.add('ready');
  if(!reduced())followCell();
 }catch(error){
  cellFallback();
  console.warn('使用静态细胞插画',error);
 }
}
new ResizeObserver(showCell).observe(core);
cellCanvas.addEventListener('webglcontextlost',()=>{
 followCell.stop();
 cellFallback();
});
cellCanvas.addEventListener('webglcontextrestored',()=>requestAnimationFrame(showCell));
document.addEventListener('visibilitychange',showCell);
function trackCell(e){
 if(reduced()||!e.isPrimary)return;
 const box=core.getBoundingClientRect();
 const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
 const distance=Math.hypot(x,y,box.width*.49);
 cellX.target=x/distance;cellY.target=y/distance;
 followCell();
}
function settleCell(){
 cellX.target=cellY.target=0;
 if(!reduced()&&wheel.open){followCell();return}
 followCell.stop();cellX.snap();cellY.snap();
 cellElapsed=0;
 for(const prop of ['--near-x','--near-y','--far-x','--far-y'])core.style.removeProperty(prop);
}
wheel.addEventListener('pointermove',trackCell);
wheel.addEventListener('pointerdown',trackCell);
wheel.addEventListener('pointerleave',settleCell);
wheel.addEventListener('pointercancel',settleCell);
wheel.addEventListener('pointerup',e=>{if(e.pointerType==='touch')settleCell()});
wheel.addEventListener('close',settleCell);
const spin=new Spring(0,3.2,.81);
let slot=0,grip=null;
// Sample both strands on a unit circle. The nodes and the drag gesture use
// the same coordinates even when a narrow screen stretches the ring.
function strand(a,side){
 const r=392+side*21*Math.sin(12*a);
 return polar(r,a-Math.PI/2).map(v=>v.toFixed(2)).join(' ');
}
const around=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*Math.PI*2/n)).join('');
ring.innerHTML='<defs><linearGradient id="helix-tint" gradientUnits="userSpaceOnUse" x1="0" y1="-395" x2="0" y2="-310">'+
 '<stop stop-color="currentColor" stop-opacity=".86"/><stop offset="1" stop-color="currentColor" stop-opacity=".27"/>'+
 '</linearGradient></defs><g stroke="url(#helix-tint)">'+
 [-1,1].map(side=>'<path d="M'+around(576,a=>strand(a,side)+' ')+'Z"/>').join('')+
 '<path opacity=".62" d="'+around(216,a=>'M'+strand(a,1)+'L'+strand(a,-1))+'"/></g>';
const cursor=$('#helix-tint');
$('#sectors').innerHTML=navs.map(([id,name,key],i)=>{
 const [x,y]=polar(39.2,(i*60-90)*Math.PI/180);
 return '<button data-slot="'+i+'" data-go="'+id+'" style="left:'+(50+x)+'%;top:'+(50+y)+'%"><i>'+icon(key)+'</i>'+name+'</button>';
}).join('');
const nodes=all('#sectors button');
function highlight(angle){
 cursor.setAttribute('gradientTransform','rotate('+angle+')');
}
const turn=runner(dt=>{highlight(spin.step(dt));return spin.moving});
function dial(n,snap=false){
 slot=(n+nodes.length)%nodes.length;
 for(const [i,b] of nodes.entries())b.classList.toggle('active',i===slot);
 core.dataset.go=navs[slot][0];
 core.setAttribute('aria-label','进入'+navs[slot][1]);
 spin.target=nearestAngle(spin.value,slot*60);
 if(reduced()||snap){turn.stop();highlight(spin.snap())}else turn();
}
face.addEventListener('focusin',e=>{
 if(e.target.hasAttribute('data-slot'))dial(+e.target.dataset.slot);
});
face.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 grip={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
};
face.onpointermove=e=>{
 if(!grip){
  const b=e.target.closest('[data-slot]');
  if(b&&+b.dataset.slot!==slot)dial(+b.dataset.slot);
  return;
 }
 if(e.pointerId!==grip.id)return;
 if(!grip.moved){
  if(Math.hypot(grip.x-e.clientX,grip.y-e.clientY)<9)return;
  face.setPointerCapture(e.pointerId);
  grip.moved=true;
 }
 const rect=face.getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5;
 if(Math.hypot(x,y)>.1)dial(Math.round(Math.atan2(x,-y)*3/Math.PI));
};
face.onpointerup=e=>{
 if(grip?.id!==e.pointerId)return;
 const moved=grip.moved;grip=null;
 if(moved){e.preventDefault();go(navs[slot][0])}
};
face.onpointerleave=()=>{if(!grip?.moved)grip=null};
face.onpointercancel=()=>grip=null;
wheel.addEventListener('close',()=>{grip=null;turn.stop()});
function close(){
 for(const d of all('dialog[open]'))d.close();
}
function tools(open){
 $('#tools').hidden=!open;$('footer [data-go=tools]').setAttribute('aria-expanded',String(open));
}
let toast;
function say(s){
 $('#feedback').textContent=s;clearTimeout(toast);toast=setTimeout(()=>$('#feedback').textContent='',2300);
}
function download(){
 viewer.renderNow();
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
 cv.width=1720;cv.height=1500;
 ctx.fillStyle='#eff6ff';ctx.fillRect(0,0,1720,1500);
 ctx.fillStyle='#3689ff';ctx.beginPath();ctx.arc(930,620,357,0,2*Math.PI);ctx.fill();
 const scale=Math.min(1670/scene.width,1180/scene.height);
 const w=scene.width*scale,h=scene.height*scale;
 ctx.drawImage(scene,860-w/2,680-h/2,w,h);
 ctx.fillStyle='#082450';ctx.font='bold 28px Martian';ctx.fillText('LIFE ATLAS     /     0'+(section+1),75,87);
 ctx.font='900 127px Anybody';ctx.fillText(topics[section][0],65,1380);
 const detail=lab?[$('.readout small').textContent,$('.readout strong').textContent,$('.numbers').innerText.replace(/\s+/g,' ')].join('   /   '):topics[section][2];
 ctx.font='bold 28px Arial';ctx.fillText(topics[section][1]+'   /   '+detail,76,1445,1550);
 ctx.textAlign='right';ctx.font='bold 25px Arial';
 if(section===1){
  ctx.font='20px Arial';ctx.fillText('MRI 3D  ·  doi.org/10.5281/zenodo.4595016',1645,120);
  ctx.font='bold 25px Arial';
 }
 ctx.fillText(section===1?'Lazcano et al.  ·  UNAM Axolotl Atlas  /  CC BY 4.0  /  模拟表达':section===2?(lab?'UCSC  ·  sacCer3  /  参考长度':'Sc2.0  /  酿酒酵母示意'):'独立交互作品  /  概念示意',1645,86);
 if(section===0){
  ctx.font='bold 31px Martian';
  [...seq].forEach((base,i)=>{
   ctx.fillStyle=lab&&i===chosen[0]?'#0069ff':'#082450';
   ctx.fillText(base,1645-29*(seq.length-1-i),1377);
  });
 }
 const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='LifeAtlas-'+topics[section][0]+'.png';a.click();
}
let running=false,cancelGate,menuFromField=false;
function gate(fn){
 if(running)return;
 if(reduced()){fn();return}
 const cv=$('#iris'),ctx=cv.getContext('2d');
 // Modal dialogs sit above document stacking contexts. Keep the same
 // canvas over the outgoing menu and the incoming gallery across the swap.
 const stage=cv.parentElement,host=stage.parentElement;
 function placeStage(){
  const target=$('dialog[open]')||host;
  if(stage.parentElement!==target)target.append(stage);
 }
 placeStage();
 const enteringField=fn===openField;
 let start,done=false,frame,releasePhoto;
 if(enteringField){
  viewer.enable(false);
  // Do not replace four canvas textures while the gate is moving.
  field.revealed=new Promise(resolve=>{releasePhoto=resolve});
  marine.classList.add('preparing');
  mountField();
 }
 running=true;
 cv.hidden=false;
 cv.style.opacity=0;
 function finish(){
  cancelAnimationFrame(frame);
  cv.hidden=true;cv.width=cv.height=1;
  if(stage.parentElement!==host)host.append(stage);
  if(enteringField){
   delete field.revealed;
   requestAnimationFrame(releasePhoto);
   marine.classList.remove('preparing');
   if(!marine.open)retireField();
   viewer.enable(!$('dialog[open]'));
  }
  running=false;cancelGate=null;
 }
 cancelGate=finish;
 function render(now){
  start??=now;
  const t=Math.min(1,(now-start)/gateDuration);
  const dpr=Math.min(devicePixelRatio,1.75,Math.sqrt(3200000/(innerWidth*innerHeight)));
  const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  try{
   paintGate(ctx,w,h,t);
   if(t>=swapAt&&!done){done=true;fn();placeStage()}
  }catch(error){
   finish();
   if(!done)fn();
   throw error;
  }
  cv.style.opacity=Math.min(1,t/.102,(1-t)/.065);
  if(t<1)frame=requestAnimationFrame(render);
  else finish();
 }
 frame=requestAnimationFrame(render);
}
const field=marine.querySelector('iframe');
const header=$('#atlas > header'),homeAnchor=header.nextElementSibling;
function highlightPage(page=marine.open?'marine':lab?'lab':'home'){
 for(const button of header.querySelectorAll('nav [data-go]')){
  const active=button.dataset.go===page;
  button.classList.toggle('active',active);
  if(active)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current');
 }
}
function syncFieldTheme(){
 if(!marine.open)return;
 const dark=document.body.classList.contains('night');
 // Update the photo before the parent captures the theme transition.
 if(field.setFieldNight)field.setFieldNight(dark);
 else field.contentWindow.postMessage(dark?'field:night':'field:day','*');
}
const exhibit=window.installExhibit({area:root,navigation:wheel,message:say,refresh:()=>{trace();syncFieldTheme()},paused:reduced});
field.lifeAtlas=exhibit;
field.addEventListener('load',syncFieldTheme);
let releaseField;
function warmPhoto(){
 if(field.startHD){field.startHD();return}
 if(location.protocol==='file:'||exhibit.firstPhoto||field.resumeField||document.body.classList.contains('night'))return;
 const photo=$('#field-first')||new Image();
 if(photo.complete&&photo.src&&!photo.naturalWidth){photo.remove();return}
 photo.fetchPriority='high';
 photo.onerror=()=>{photo.remove();if(exhibit.firstPhoto===photo)delete exhibit.firstPhoto};
 if(!photo.src)photo.src='assets/field-chiru.webp';
 exhibit.firstPhoto=photo;
}
for(const button of all('[data-go=marine]')){
 button.addEventListener('pointerenter',()=>{
  if(!navigator.connection?.saveData)warmPhoto();
 });
 button.addEventListener('pointerdown',warmPhoto);
}
function mountField(previewOnly=false){
 clearTimeout(releaseField);
 field.previewOnly=previewOnly;
 if(!previewOnly)warmPhoto();
 if(!field.hasAttribute('srcdoc')&&!field.hasAttribute('src')){
  const packed=$('#marine-source');
  if(packed){
   const bytes=Uint8Array.fromBase64?.(packed.textContent)??Uint8Array.from(atob(packed.textContent),c=>c.charCodeAt(0));
   field.srcdoc=new TextDecoder().decode(bytes);
  }else field.src='marine.html';
 }
}
// Let the browser rasterize the first viewfinder while the opaque atlas is
// on screen. Avoid hidden downloads on constrained networks and small devices.
function stageField(){
 const net=navigator.connection;
 if(document.hidden||running||reduced()||net?.saveData||/2g|3g/.test(net?.effectiveType)||
    navigator.deviceMemory<4||field.resumeField||$('dialog[open]')||field.hasAttribute('src')||field.hasAttribute('srcdoc'))return;
 if(location.protocol==='file:'&&!$('#marine-source'))return;
 marine.inert=true;
 marine.classList.add('staged');
 // The hosted edition already fetches the first photo on fast connections.
 // Reuse it on capable devices without adding a request to the local build.
 const first=$('#field-first');
 if(first&&navigator.deviceMemory>=8&&!document.body.classList.contains('night')){
  exhibit.firstPhoto=first;
 }
 mountField(true);
 releaseField=setTimeout(retireField,90000);
}
function openField(){
 if(marine.open){field.focus();return}
 close();
 mountField();
 // Move the actual header into the modal so its controls remain focusable.
 marine.insertBefore(header,field);
 highlightPage('marine');
 marine.inert=false;
 marine.showModal();
 marine.classList.remove('preparing','staged');
 field.resumeField?.();
 syncFieldTheme();
 field.focus();
}
function retireField(){
 if(marine.open)return;
 marine.classList.remove('staged');
 marine.inert=false;
 delete field.startHD;
 delete field.previewOnly;
 delete field.resumeField;
 delete field.setFieldNight;
 delete exhibit.firstPhoto;
 for(const attr of ['src','srcdoc'])field.removeAttribute(attr);
}
window.addEventListener('message',event=>{
 if(!marine.open||event.source!==marine.querySelector('iframe').contentWindow)return;
 if(event.data==='field:home')close();
 if(event.data==='field:clean'||event.data==='field:restore')marine.classList.toggle('immersive',event.data==='field:clean');
});
function setPause(on){
 paused=on;viewer.pause(on);
 if(on)settleCell();
 $('#tools [data-go=pause]').setAttribute('aria-pressed',String(!on));
 exhibit.restart();
}
setPause(paused);
function go(key){
 if(marine.open&&key==='marine'){field.focus();return}
 if(marine.open&&key==='papers')marine.close();
 if(!root.hasAttribute('data-id')&&['surface','export','split','reset','plus','minus'].includes(key))return;
 if(pendingTopic&&['home','lab','papers','marine','dial','guide','about'].includes(key)){
  const initial=!root.hasAttribute('data-id');
  cancelPending();
  if(key==='lab'){close();display(1,true);return}
  if(initial)display(0,false);
 }
 if(!['pause','quiet'].includes(key))tools(false);
 if(key==='close')return close();
 if(key==='home'||key==='lab'){
  if(marine.open||(wheel.open&&menuFromField)){
   gate(()=>{
    close();
    // Preserve the prior section, zoom and selection on a round trip.
    if(lab!==(key==='lab'))display(section,key==='lab');
   });
   return;
  }
  close();if(lab!==(key==='lab'))gate(()=>display(section,key==='lab'));
  else if(key==='home')display(0,false);
  return;
 }
 if(key==='dial'){menuFromField=marine.open;const current=marine.open?3:lab?2:0;close();wheel.showModal();dial(current,true);core.focus({focusVisible:false});showCell()}
 if(['guide','papers','about'].includes(key)){wheel.close();showPanel(key)}
 if(key==='marine'){gate(openField);return}
 if(key==='pause')setPause(!paused);
 if(key==='quiet'){
  quiet=!quiet;root.classList.toggle('quiet',quiet);flow.refresh();exhibit.restart();
  $('#tools [data-go=quiet]').setAttribute('aria-pressed',String(quiet));
 }
 if(key==='surface'){
  const surface=viewer.toggleSurface(),next=surface?'3D点云':'表面网格';
  const btn=$('#tools [data-go=surface]');
  btn.querySelector('span').textContent=next;
  btn.querySelector('i').innerHTML=icon(surface?'cloud':'surface');
  btn.title='切换到'+next;
  if(!panel.open)say(surface?'表面网格':'3D点云');
 }
 if(key==='split')syncSpread(spread?0:100);
 if(key==='reset'){viewer.restore();syncSpread(0)}
 if(key==='plus'||key==='minus')viewer.zoom(key==='plus'?.12:-.12);
 if(key==='export')download();
}
document.addEventListener('click',e=>{
 if(running){e.preventDefault();return}
 const el=e.target.closest('[data-go],[data-pos],[data-topic],[data-study]');
 if(el?.dataset.go==='tools')return tools($('#tools').hidden);
 if(!e.target.closest('#tools'))tools(false);
 if(e.target.matches('dialog:not(#marine)'))return close();
 if(!el)return;
 if(el.dataset.go)go(el.dataset.go);
 if(el.hasAttribute('data-pos'))pick(+el.dataset.pos);
 if(el.hasAttribute('data-topic')&&(pendingTopic||+el.dataset.topic!==section))display(+el.dataset.topic);
 if(el.hasAttribute('data-study'))display(+el.dataset.study,lab,true);
});
$('#spread').oninput=e=>syncSpread(+e.target.value);
all('dialog').forEach(d=>d.onclose=()=>{
 if(d===panel&&pendingTopic?.study)cancelPending();
 if(d===marine&&!marine.open){
  root.insertBefore(header,homeAnchor);
  highlightPage();
  marine.classList.remove('immersive');
  if(location.hash==='#field')history.replaceState(null,'',location.pathname+location.search);
  // Briefly retain the decoded scene, then release its large canvas buffers.
  if(field.resumeField)releaseField=setTimeout(retireField,90000);
  else retireField();
 }
 viewer.enable(!$('dialog[open]'));
});
new MutationObserver(()=>viewer.enable(!$('dialog[open]'))).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input')&&e.key!=='Escape')return;
 if(running){e.preventDefault();return}
 const k=e.key.toLowerCase(),dir=k==='arrowright'?1:k==='arrowleft'?-1:0;
 if(wheel.open){
  const step=dir||(k==='arrowdown'?1:k==='arrowup'?-1:0);
  if(step){e.preventDefault();dial(slot+step);nodes[slot].focus()}
  if(k==='enter'&&!e.target.closest('.close')){e.preventDefault();go(navs[slot][0])}
  return;
 }
 if($('dialog[open]'))return;
 if(dir&&e.target.hasAttribute('data-pos')){
  e.preventDefault();
  const list=all('.data [data-pos]'),n=(+e.target.dataset.pos+dir+list.length)%list.length;
  pick(n);list[n].focus();return;
 }
 if(dir){e.preventDefault();display((pendingTopic?1:section)+dir);return}
 if(k==='escape'){if(!$('#tools').hidden)tools(false);else if(lab)go('home');return}
 const cmd={s:'export',t:'dial',r:'reset',v:'surface',c:'split','?':'guide'}[k];
 if(cmd)go(cmd);
});
let last=0;
document.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||panel.open||marine.open||running||performance.now()-last<830||Math.abs(e.deltaY)<12)return;
 if(wheel.open)dial(slot+Math.sign(e.deltaY));
 else if(innerHeight>600&&document.documentElement.scrollHeight<=innerHeight+1)display((pendingTopic?1:section)+Math.sign(e.deltaY));
 last=performance.now();
},{passive:true});

display(route());requestAnimationFrame(ambient);
if(location.hash==='#field')openField();
else if('requestIdleCallback' in window)setTimeout(()=>requestIdleCallback(stageField),400);




