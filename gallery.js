'use strict';
const art = s => 'assets/field-'+s.key+'.webp';
// Geometry in the original 1536 × 1024 camera frame. Ground and subject share
// their projection at the feet. The nearest occluders have a separate matte.
const species=[
 {id:'chiru',name:'藏羚羊',latin:'Pantholops hodgsonii',tax:59538,family:'牛科',place:'高原草甸',
 rect:[439,119,974,828],horizon:707,fur:1.1,
 silhouette:'M455 119 Q438 153 467 341 Q430 298 445 346 L459 365 454 376 459 387 456 421 Q449 448 470 451 C473 513 494 539 525 568 Q540 611 580 618 L587 655 585 690 592 716 590 767 585 788 573 798 563 814 591 816 588 821 622 822 627 802 631 806 636 798 630 714 648 624 Q772 646 835 610 L879 670 Q894 697 883 723 L856 791 843 803 832 816 865 817 872 801 877 805 881 795 Q889 753 923 684 Q948 708 946 792 L937 814 928 826 960 828 966 804 971 807 964 709 963 663 Q930 630 926 605 L944 563 950 589 Q983 552 966 497 C935 407 838 433 765 441 Q719 446 657 427 Q620 415 575 433 Q550 431 534 368 Q552 348 548 324 Q544 318 527 337 L510 347 C514 280 560 148 530 119 C550 173 497 254 491 344 L484 342 C481 273 451 171 455 119 Z M597 604 Q607 631 603 677 L610 715 610 784 599 799 604 775 601 716 592 664 Z M853 607 Q906 653 926 681 Q885 650 853 607Z',
 near:'M0 572 L45 619 86 569 109 588 59 676 164 636 184 672 80 757 162 722 28 938 87 966 163 932 280 1024 H0Z M1130 1024 Q1230 958 1363 823 L1400 814 1300 962 1496 788 1536 777 V1024Z',
 points:[['长角',467,251,-1,.16,'雄性藏羚羊的双角向上伸展，角身可见一道道横向棱脊。'],['被毛',840,501,1,.37,'背部的细密绒毛与腹部较浅的毛色形成对比。'],['前蹄',610,812,-1,.81,'前肢末端的深色蹄尖抵在草甸上。']]},
 {id:'panda',name:'大熊猫',latin:'Ailuropoda melanoleuca',tax:9646,family:'熊科',place:'山地竹林',
 rect:[529,187,1007,798],horizon:574,fur:3.5,
 silhouette:'M703 249 C687 225 752 147 749 222 Q787 207 830 234 C867 153 927 276 861 280 Q877 310 873 348 L897 400 C919 422 974 527 949 581 Q1013 655 1004 743 Q996 805 929 796 L870 791 800 781 672 782 Q568 823 536 761 Q509 693 586 560 Q563 508 652 376 L667 351 Q642 307 703 249Z',
 near:'M0 470 Q79 486 133 668 L73 670 0 558Z M0 674 Q247 744 357 870 Q179 823 0 754Z M0 781 Q140 842 116 926 L290 1024 H0Z M1178 948 Q1300 856 1467 790 Q1489 682 1536 662 V1024 H1300 L1402 855Z',
 points:[['耳廓',855,244,1,.1,'两只圆耳分列头顶两侧，深色外缘衬出头部的轮廓。'],['眼斑',710,303,-1,.33,'眼睛周围的深色斑块沿两颊向下延伸。'],['前掌',765,549,1,.7,'两只前掌一上一下，夹住细长的竹枝。']]},
 {id:'pangolin',name:'中华穿山甲',latin:'Manis pentadactyla',tax:143292,family:'穿山甲科',place:'亚热带林地',
 rect:[208,229,1403,675],horizon:610,fur:1,
 silhouette:'M209 615 C229 528 254 480 324 426 L350 404 392 358 392 366 433 322 485 283 486 287 554 250 554 257 Q604 231 636 229 L630 235 Q673 227 731 242 L724 246 Q760 245 813 274 L801 272 Q851 294 877 318 L868 317 925 363 913 358 962 403 953 400 986 440 979 438 1041 485 Q1090 519 1145 537 C1259 566 1377 585 1403 675 Q1361 655 1303 640 C1184 615 1052 644 932 563 Q942 629 894 638 L808 645 Q810 620 856 606 L815 550 791 551 Q786 617 742 624 L646 623 Q653 595 702 584 L696 534 Q634 513 591 511 Q592 601 545 637 L477 655 480 643 443 650 Q447 608 499 602 L487 546 Q412 614 387 622 L375 616 373 634 Q330 622 349 592 Q392 566 405 525 Q368 526 250 634 Q199 648 209 615Z',
 near:'M0 697 Q133 695 190 818 Q347 824 550 1024 H0Z M962 1024 L1111 882 1260 908 Q1380 789 1536 790 V1024Z',
 points:[['鳞片',632,356,-1,.09,'背上的鳞片逐层向后覆盖，边缘像瓦片一样相互交叠。'],['吻部',241,599,-1,.55,'头部逐渐收窄，鼻端接近倒木表面。'],['尾部',1194,590,1,.24,'鳞片从背部延伸至尾尖，尾部逐渐收细。']]},
 {id:'macaque',name:'猕猴',latin:'Macaca mulatta',tax:9544,family:'猴科',place:'山地河谷',
 rect:[511,175,1154,811],horizon:684,fur:3,
 silhouette:'M601 324 Q596 301 610 259 Q601 228 614 217 C636 182 697 153 753 207 Q778 213 765 264 Q773 289 813 310 Q840 339 886 460 Q907 526 874 561 Q900 644 869 702 Q902 722 1013 702 Q1135 705 1154 793 Q1130 802 1094 789 L1076 759 Q1035 737 978 749 L835 753 746 793 Q635 837 683 779 L704 757 631 754 Q670 789 616 792 Q540 842 551 722 Q483 622 536 540 Q491 493 539 448 L569 382 Q575 343 601 324Z',
 near:'M0 683 Q115 630 145 700 L66 714 157 845 169 972 Q302 880 331 1024 H0Z M1436 870 Q1489 859 1536 894 V1024 H1402Z',
 points:[['眼睛',650,243,1,.09,'深色眼睛周围的短毛与面颊长毛形成清晰的分界。'],['手指',636,577,-1,.49,'手指顺着弯曲的膝盖垂下，放大可以观察指节。'],['尾部',1015,720,1,.69,'尾巴从身体后方延伸到岩石表面，向末端逐渐收细。']]}
];
// Sleep poses share the habitat but have different contours, contact shadows
// and inspection anchors. Coordinates refer to the full night photograph.
const sleeping={
 chiru:{
  rect:[401,328,1051,831],fur:1.8,
  silhouette:'M427 773 C362 642 455 577 538 589 C557 476 641 358 706 328 C621 403 574 512 562 606 L568 601 C594 512 706 412 790 377 C695 444 614 526 595 603 C805 582 963 589 1025 696 Q1073 801 1026 818 Q996 830 968 822 Q946 834 896 824 L753 824 Q700 839 695 823 L521 826 Q454 828 449 816 Q382 819 427 773Z',
  points:[['长角',597,457,-1,.17,'双角随着低垂的头部向后倾斜，月光勾勒出角身的横棱。'],['被毛',875,664,1,.41,'背部的绒毛在月光下显出一圈银色轮廓。'],['前肢',506,802,-1,.84,'前肢折在胸前，头部轻轻枕在前腿上。']]},
 panda:{
  rect:[356,464,1198,794],fur:3.6,
  silhouette:'M401 650 C351 614 389 531 436 572 Q462 530 520 509 C511 469 555 448 592 485 C704 471 829 447 972 490 C1095 527 1183 617 1198 713 Q1140 721 1066 782 Q977 791 892 763 L896 732 803 764 Q682 802 524 785 Q457 795 369 762 Q335 701 401 650Z',
  points:[['耳廓',563,503,1,.16,'侧卧时，两只圆耳一高一低，耳缘的细毛清晰可见。'],['眼斑',507,667,-1,.36,'闭合的眼睛藏在黑色眼斑里，脸颊贴着前掌。'],['前掌',688,743,1,.79,'两只前掌收拢，托住侧枕的头部。']]},
 pangolin:{
  rect:[415,247,1047,691],fur:1.2,
  silhouette:'M446 498 Q439 450 478 399 L485 391 514 345 517 350 568 300 561 311 630 268 620 279 707 247 701 253 801 251 784 255 Q858 257 880 278 L866 276 Q939 298 958 326 L950 324 Q1000 360 1008 387 L999 380 Q1037 425 1036 445 L1029 435 1047 509 1040 502 Q1051 597 985 637 C893 701 597 710 461 645 C407 617 401 539 446 498Z',
  points:[['鳞片',797,348,-1,.13,'弓起的背部覆盖着层层相叠的鳞片，边缘映出月光。'],['吻部',602,553,-1,.68,'收拢身体后，细长的吻部贴在卷起的尾巴内侧。'],['尾部',813,596,1,.71,'宽厚的尾部沿着身体外侧弯曲，包住腹部和四肢。']]},
 macaque:{
  rect:[487,284,1150,811],fur:3,
  silhouette:'M535 444 Q489 350 597 300 L639 289 Q647 276 679 305 C810 283 890 442 900 539 Q917 641 861 708 C932 739 1049 663 1150 791 Q1141 812 1096 791 C1039 729 954 780 812 760 Q763 790 701 797 Q613 837 562 780 L554 728 Q500 647 525 565 Q451 522 535 444Z',
  points:[['眼睛',630,405,1,.12,'猕猴闭着双眼，头侧靠在交叠的前臂上。'],['手指',643,538,-1,.52,'弯曲的手指自然垂落，前臂环抱着膝盖。'],['尾部',1005,735,1,.76,'尾巴沿着岩面向身后伸展，尾尖略微弯曲。']]}
};
const day=species.map(s=>({...s,key:s.id}));
const night=species.map(s=>({...s,...sleeping[s.id],key:s.id+'-night'}));
let choices=window.frameElement?.lifeAtlas?.owner.body.classList.contains('night')?night:day;
let current=choices[0],requested=0;
document.body.classList.toggle('night',choices===night);
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),num=n=>String(n).padStart(2,'0');
const paths={
 hide:'M3 3l18 18M9 5Q16 3 22 12l-3 4M5 7l-3 5q5 9 14 6M10 10a3 3 0 0 0 4 4',
 eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 left:'M20 12H4l7-7M4 12l7 7',right:'M4 12h16l-7-7m7 7-7 7',open:'M5 19 19 5M6 5h13v13',
 close:'M6 6l12 12M18 6 6 18',up:'M5 15l7-7 7 7',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 grid:'M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18',reset:'M3 4v6h6m-6 0a9 9 0 1 1 2 8',
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 save:'M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6'
};
const iris='<circle cx="12" cy="12" r="10"/>'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 12 12)" d="M8 2.84 15.85 8.52" />').join('');
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[k]?'<path d="'+paths[k]+'"/>':iris)+'</svg>';
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const stage=$('#scene'),animal=$('#animal'),habitat=$('#habitat'),plants=$('#plants'),labels=$('#labels'),detail=$('#detail'),tray=$('#tray'),split=$('#split'),grid=$('#grid'),shutter=$('#shutter');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,mode='raw',pins=true,zoom=1,dx=0,dy=0,mx=0,my=0,tx=0,ty=0,splitAt=.5,selected=-1;
let w,h,size,cy,phone,captionTop,captionMin,bounds,frame=0,tween=0,toast,loading=0;
const set=(el,x,y,W,H)=>Object.assign(el.style,{width:W+'px',height:H+'px',transform:'translate3d('+x+'px,'+y+'px,0)'});
function message(text){$('#notice').textContent=text;clearTimeout(toast);toast=setTimeout(()=>$('#notice').textContent='',1800)}
const photos=new Map();
function imageFor(s,priority='high'){
 if(!photos.has(s.key)){
  const img=(s===day[0]&&window.frameElement?.lifeAtlas?.firstPhoto)||new Image();
  img.fetchPriority=priority;
  img.addEventListener('error',()=>photos.delete(s.key),{once:true});
  if(!img.src)img.src=art(s);
  photos.set(s.key,img);
 }
 if(priority==='high')photos.get(s.key).fetchPriority='high';
 return photos.get(s.key);
}
function anticipate(button,getSpecies){
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!navigator.connection?.saveData)imageFor(getSpecies(),'low');
 });
}
const film=$('#film');
const previews=JSON.parse($('#field-previews').textContent);
species.forEach((s,i)=>{
 const b=document.createElement('button');b.title=s.name+' ('+(i+1)+')';b.setAttribute('aria-label',s.name);
 for(const pose of [day[i],night[i]]){
  const thumb=new Image();thumb.draggable=false;thumb.alt='';thumb.src=previews[pose.key];
  thumb.hidden=pose!==choices[i];b.append(thumb);pose.thumb=thumb;
 }
 const number=document.createElement('b');number.textContent=num(i+1);b.append(number);b.onclick=()=>change(i);
 anticipate(b,()=>choices[i]);film.append(b);
});
anticipate($('.prev'),()=>choices[(index+choices.length-1)%choices.length]);
anticipate($('.next'),()=>choices[(index+1)%choices.length]);
function annotations(){
 const points=current.points;
 $('#leaders').innerHTML=points.map(()=>'<path/>').join('');
 $('#marks').innerHTML=points.map(([label,,,side],i)=>
 '<button class="point" aria-label="观察'+label+'" data-part="'+i+'"></button><button class="label" data-part="'+i+'">'+(side===1?label+'<b>+</b>':'<b>+</b>'+label)+'</button>').join('');
 all('[data-part]').forEach(b=>b.onclick=()=>inspect(+b.dataset.part));
}
const W=1536,H=1024,ground=$('#ground');
const planes=[habitat,ground,animal,plants];
// Film previews and full images share camera coordinates and hit targets.
// Only the backing buffers change resolution when the full image arrives.
function canvas(width,height){
 return typeof document==='undefined'?new OffscreenCanvas(width,height):Object.assign(document.createElement('canvas'),{width,height});
}
let plate=null,cx,mid,k,region;
// Adapt the field of view at its periphery only. The animal, its footprint
// and its immediate surroundings retain a uniform photographic scale.
let landscape,foliage,extent;
function projectTerrain(){
 const L=Math.ceil(Math.max(0,(w/2+42)/k-cx)),R=Math.ceil(Math.max(0,(w/2+42)/k+cx-W));
 const T=Math.ceil(Math.max(0,(cy+32)/k-mid)),B=Math.ceil(Math.max(0,(h-cy+32)/k+mid-H));
 const moonSky=phone&&current===night[3];
 const key=[L,R,T,B,moonSky].join('/');
 if(extent?.key===key)return;
 // A hidden viewer may have last been shown in a different orientation.
 // Fit the preview now and let the worker rebuild the full terrain at the
 // new aspect ratio, keeping the selected animal and camera coordinates.
 if(extent&&window.frameElement?.revealed&&!shutter.disabled&&
    current.thumb.naturalWidth&&plate!==current.thumb){
  prepare(current.thumb,current);
  change(index);
 }
 const U=W+L+R,V=H+T+B;
 extent={key,L,T,U,V,R,B,moonSky};
 drawTerrain(plate,current,extent,landscape,foliage,habitat,ground,plants);
}
function drawTerrain(plate,current,{L,R,T,B,U,V,moonSky},landscape,foliage,habitat,ground,plants){
 const W=1536,H=1024,density=(plate.naturalWidth||plate.width)/W,pixels=n=>Math.ceil(n*density);
 const [l,t,r,b]=current.rect;
 const expand=(src,dst,vertical,a,b,from,to)=>{
  const len=vertical?H:W,ctx=dst.getContext('2d',{willReadFrequently:true});
  function draw(start,end,lo,hi){
   const a=pixels(start),b=pixels(end),u=pixels(lo),v=pixels(hi);
   if(b===a||v===u)return;
   if(vertical)ctx.drawImage(src,0,a,src.width,b-a,0,u,dst.width,v-u);
   else ctx.drawImage(src,a,0,b-a,src.height,u,0,v-u,dst.height);
  }
  const left=v=>Math.round(v+a*(1-(1-v/from)**2));
  const right=v=>Math.round(a+v+b*((v-to)/(len-to))**2);
  const step=density<1?16:4;
  for(let i=0;i<from;i+=step){const j=Math.min(from,i+step);draw(i,j,left(i),left(j))}
  draw(from,to,from+a,to+a);
  for(let i=to;i<len;i+=step){const j=Math.min(len,i+step);draw(i,j,right(i),right(j))}
 };
 const temp=canvas(pixels(U),pixels(H));
 expand(landscape,temp,false,L,R,l-26,r+26);
 habitat.width=ground.width=plants.width=pixels(U);habitat.height=ground.height=plants.height=pixels(V);
 // In tall frames extend the dark sky above the moon so its disc stays round.
 expand(temp,habitat,true,T,B,moonSky?24:t-24,b+40);
 // Project the near layer through the exact same lens, including portrait
 // extensions. Only its camera offset changes with depth.
 temp.getContext('2d').clearRect(0,0,temp.width,temp.height);
 expand(foliage,temp,false,L,R,l-26,r+26);
 expand(temp,plants,true,T,B,moonSky?24:t-24,b+40);
 // Roll the edge into soft focus outside the subject's focal plane, particularly
 // for the extra headroom and foreground in a vertical viewfinder.
 function soften(vertical,start,end,radius){
  if(density<1||Math.abs(start-end)<24)return;
  const photo=habitat.getContext('2d');
  const layer=canvas(Math.ceil(U/3),Math.ceil(V/3));
  const blur=layer.getContext('2d',{willReadFrequently:true});
  blur.scale(layer.width/U,layer.height/V);
  blur.filter='blur('+radius+'px)';
  blur.drawImage(habitat,-radius*2,-radius*2,U+radius*4,V+radius*4);
  const fade=vertical?blur.createLinearGradient(0,start,0,end):blur.createLinearGradient(start,0,end,0);
  fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
  blur.filter='none';blur.globalCompositeOperation='destination-in';
  blur.fillStyle=fade;blur.fillRect(0,0,U,V);
  photo.drawImage(layer,0,0,U,V);
 }
 if(T>95)soften(true,moonSky?T+22:T+t-26,Math.max(0,T-100),Math.min(22,T/22));
 if(B>85)soften(true,T+b+34,T+b+Math.min(310,130+B*.25),Math.min(23,B/23));
 if(L>70)soften(false,L+l-80,L*.6,5);
 if(R>70)soften(false,L+r+54,U-R*.6,5);
 const g=ground.getContext('2d',{willReadFrequently:true});
 g.drawImage(habitat,0,0);
 g.scale(density,density);
 const line=T+current.horizon;
 const fade=g.createLinearGradient(0,line-20,0,line-7);
 fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
 g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,U,V);
 g.globalCompositeOperation='source-over';
 // The body and its contact shadows share one camera transform below the
 // horizon, so the entire footprint can retain the original texture.
 g.save();g.translate(L,T);
 g.beginPath();g.rect(l-24,current.horizon,r-l+48,b+30-current.horizon);g.clip();
 g.drawImage(plate,0,0,W,H);g.restore();
}

// The same compositor runs in a worker for HD photos and inline for small
// previews and browsers without transferable canvases. Keep it self-contained
// so the interactive single-file edition needs no external worker script.
function separatePhoto(photo,s){
 const width=photo.naturalWidth||photo.width,height=photo.naturalHeight||photo.height;
 const density=width/1536,pixels=n=>Math.ceil(n*density);
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const surface=()=>canvas(width,height);
 function matte(path,blur,margin=0){
  const cv=surface(),c=cv.getContext('2d',{willReadFrequently:true});
  c.scale(density,density);
  c.lineJoin='round';
  c.filter='blur('+blur*density+'px)';c.fill(path);
  if(margin){c.lineWidth=2*margin;c.stroke(path)}
  return cv;
 }
 function cut(dest,source,mask){
  dest.width=mask.width;dest.height=mask.height;
  const c=dest.getContext('2d',{willReadFrequently:true});
  c.drawImage(source,0,0,dest.width,dest.height);
  c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);
  c.globalCompositeOperation='source-over';
 }
 // Remove the complete occluder before filling the scenery. Each level pulls
 // colour only from unmasked neighbours. The reverse pass restores fine detail
 // where available without dragging a column of identical pixels into the gap.
 function reveal(c,mask){
  c.save();c.globalCompositeOperation='destination-out';c.drawImage(mask,0,0);c.restore();
  const levels=[c];
  while(levels.at(-1).canvas.width>2){
   const src=levels.at(-1).canvas,dst=canvas(Math.ceil(src.width/2),Math.ceil(src.height/2));
   const ctx=dst.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(src,0,0,dst.width,dst.height);
   levels.push(ctx);
  }
  // The coarsest level still contains a fraction of transparent pixels.
  const last=levels.at(-1);
  last.globalCompositeOperation='destination-over';
  last.fillStyle='#243747';last.fillRect(0,0,2,2);
  while(levels.length>1){
   const src=levels.pop().canvas,dst=levels.at(-1);
   dst.globalCompositeOperation='destination-over';
   dst.drawImage(src,0,0,dst.canvas.width,dst.canvas.height);
   dst.globalCompositeOperation='source-over';
  }
 }
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 // The path is a soft prior. Recover fine hairs and narrow horns from the
 // actual colour difference, then unmix the old background from translucent
 // pixels. At rest the layers reconstruct the source photograph.
 function refineAnimal(photo,s,mask,background){
  const [l,t,r,b]=s.rect;
  const pad=s.id==='macaque'?104:32;
  const area=[pixels(l-pad),pixels(t-32),pixels(r-l+2*pad),pixels(b-t+64)];
  const ctx=animal.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(photo,0,0);
  const image=ctx.getImageData(...area),fg=image.data;
  const scenery=background.getImageData(...area),bg=scenery.data;
  const prior=mask.getContext('2d').getImageData(...area).data;
  const edge=matte(region,3,3).getContext('2d').getImageData(...area).data;
  for(let row=0;row<image.height;row++){
   const y=(area[1]+row)/density;
   const contact=ramp(y,s.horizon-9,s.horizon);
   // Keep the sky gradient level through the two thin gaps left by the horns.
   if(s.key==='chiru'&&y<320){
    const offset=row*image.width-area[0];
    for(let x=420;x<=566;x++){
     const f=(x-420)/146,blend=ramp(x,420,440)*(1-ramp(x,548,566))*(1-ramp(y,258,320));
     for(let a=0;a<3;a++){
      const i=4*(offset+x)+a;
      const sky=fg[4*(offset+420)+a]*(1-f)+fg[4*(offset+566)+a]*f;
      bg[i]+=(sky-bg[i])*blend;
     }
    }
   }
   // Continue the riverbank horizontally behind the knees. Sampling across
   // the horizon here would mix white water and rock into a grey streak.
   const river=s.id==='macaque'?ramp(y,520,570)*(1-contact):0;
   if(river){
    for(const step of [4,-4]){
     const start=row*image.width*4+(step>0?0:(image.width-1)*4);
     let i=start;
     const stop=i+step*Math.floor(image.width*.5);
     while(i!==stop&&!edge[i+3])i+=step;
     if(i===stop||Math.abs(i-start)<82*4)continue;
     i-=15*step;
     for(let j=0;j<65;j++){
      const to=i+j*step,from=i-(j+2)*step;
      const blend=river*ramp(j,0,8)*(1-ramp(j,42,64));
      for(let a=0;a<3;a++)bg[to+a]+=(fg[from+a]-bg[to+a])*blend;
     }
    }
   }
   for(let i=4*row*image.width,end=i+4*image.width;i<end;i+=4){
    if(prior[i+3]===255)continue;
    const g=prior[i+3]/255;
    const dr=fg[i]-bg[i],dg=fg[i+1]-bg[i+1],db=fg[i+2]-bg[i+2];
    const contrast=Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db));
    if(!g&&(!contrast||contact===1)){fg[i+3]=0;continue}
    const sharp=s.id==='chiru'&&y<(s.key==='chiru'?320:578);
    const diff=ramp(contrast,sharp?8:10,sharp?54:72);
    const confidence=Math.max(ramp(g,.48,.98),diff*(.55+.45*ramp(g,0,.43)));
    // Minimum coverage for a physically representable foreground colour.
    const minAlpha=Math.max(dr/(dr>0?256-bg[i]:-1-bg[i]),dg/(dg>0?256-bg[i+1]:-1-bg[i+1]),db/(db>0?256-bg[i+2]:-1-bg[i+2]));
    const alpha=Math.max(confidence,minAlpha);
    // Keep the colour of remote highlights and river foam on the scenery
    // plane. Do not let stray contrast alone seed disconnected foreground.
    const fringe=ramp(edge[i+3],3,river?210:121);
    const support=Math.max(ramp(g,.05,.72),fringe*ramp(contrast,sharp?7:12,sharp?28:48));
    fg[i+3]=255*(alpha*support*(1-contact)+g*contact);
    if(alpha>0&&alpha<1&&contact<1){
     const correction=(1/alpha-1)*(1-contact);
     fg[i]+=dr*correction;fg[i+1]+=dg*correction;fg[i+2]+=db*correction;
    }
   }
  }
  if(s.id==='macaque'||s.key==='chiru')background.putImageData(scenery,area[0],area[1]);
  ctx.clearRect(0,0,animal.width,animal.height);
  ctx.putImageData(image,area[0],area[1]);
 }
 const shape=new Path2D(s.silhouette),close=new Path2D(s.near);
 const mask=matte(shape,s.fur,0);
 const region=shape;
 const animal=surface();
 const foliage=surface();
 cut(foliage,photo,matte(close,10,7));
 const landscape=surface();
 const c=landscape.getContext('2d',{willReadFrequently:true});
 c.drawImage(photo,0,0);
 // Erase leaves separately from the animal so they never enter its matte.
 reveal(c,matte(close,4,1));
 try{
  const clearance=s.id==='macaque'?30:s.id==='panda'?18:12;
  reveal(c,matte(shape,1.5,clearance));
  if(density===1)refineAnimal(photo,s,mask,c);
  else cut(animal,photo,mask);
 }catch(error){
  if(error.name!=='SecurityError')throw error;
  cut(animal,photo,mask);
 }
 return [landscape,foliage,animal];
}
function runWorker({data:{photo,s,view}}){
 const buffers=separatePhoto(photo,s);
 if(view){
  const terrain=[canvas(1,1),canvas(1,1),canvas(1,1)];
  drawTerrain(photo,s,view,buffers[0],buffers[1],...terrain);
  buffers.push(...terrain);
 }
 const layers=buffers.map(cv=>cv.transferToImageBitmap());
 photo.close();
 self.postMessage({layers,view},layers);
}
let workerURL,cancelPhoto;
async function separateHD(photo,s,token){
 if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return null;
 let input,worker;
 try{
  input=await createImageBitmap(photo);
  if(token!==loading)return null;
  const source=()=>[canvas,drawTerrain,separatePhoto].map(fn=>fn.toString()).join('\n')+'\nself.onmessage='+runWorker.toString();
  workerURL??=URL.createObjectURL(new Blob([source()],{type:'text/javascript'}));
  worker=new Worker(workerURL);
  const {key,id,rect,silhouette,near,fur,horizon}=s;
  return await new Promise(resolve=>{
   cancelPhoto=()=>resolve(null);
   worker.onmessage=e=>resolve(e.data);
   worker.onerror=e=>{e.preventDefault();resolve(null)};
   worker.onmessageerror=cancelPhoto;
   const view=current===s&&extent&&extent.U*extent.V<6000000?extent:null;
   worker.postMessage({photo:input,s:{key,id,rect,silhouette,near,fur,horizon},view},[input]);
  });
 }catch{return null}
 finally{
  input?.close();
  if(worker){worker.terminate();cancelPhoto=null}
 }
}
function paintLayer(dest,source){
 dest.width=source.width;dest.height=source.height;
 dest.getContext('2d',{willReadFrequently:true}).drawImage(source,0,0);
 source.close?.();
}
function prepare(photo,s,result){
 region=new Path2D(s.silhouette);
 landscape?.close?.();foliage?.close?.();
 let subject;
 [landscape,foliage,subject]=result?.layers||separatePhoto(photo,s);
 paintLayer(animal,subject);
 extent=result?.view||null;
 if(extent)[habitat,ground,plants].forEach((dest,i)=>paintLayer(dest,result.layers[i+3]));
 animal.setAttribute('aria-label',s.name);
 plate=photo;
}
async function change(n){
 cancelPhoto?.();
 const token=++loading;
 const next=requested=(n+choices.length)%choices.length,s=choices[next];
 const frameEl=window.frameElement;
 const photo=frameEl?.previewOnly?null:imageFor(s);
 if(photo&&plate===photo){shutter.disabled=false;reset();return}
 shutter.disabled=true;
 const thumb=s.thumb;
 function display(image,result){
  const relight=current.id===s.id&&current!==s;
  prepare(image,s,result);index=next;current=s;
  $('#profile strong').textContent=s.name;$('#latin').textContent=s.latin;$('#number').textContent=num(index+1);
  $('#habitatName').textContent=s.place;
  [...film.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  annotations();resize();reset();
  if(!relight&&!reduced.matches&&frameEl?.closest('[open]'))for(const el of [stage,labels,$('.caption')])el.animate([{opacity:.62},{opacity:1}],{duration:170,easing:'ease-out'});
 }
 try{
  // The embedded previews are available even if the network stalls. Never
  // let late downloads replace a newer selection or reset a user's zoom.
  if(!thumb.naturalWidth)await thumb.decode().catch(()=>{});
  if(token!==loading)return;
  if(thumb.naturalWidth&&plate!==thumb)display(thumb);
  if(!photo){
   // The idle pass uses only the inline thumbnail. Stop drawing the hidden
   // viewfinder after its styles have been rasterized once.
   const dialog=frameEl.closest('dialog');
   requestAnimationFrame(()=>requestAnimationFrame(()=>dialog.classList.remove('staged')));
   frameEl.startHD=()=>{
    delete frameEl.startHD;
    frameEl.previewOnly=false;
    change(requested);
   };
   if(!frameEl.previewOnly)frameEl.startHD();
   else if(frameEl.lifeAtlas?.firstPhoto&&window.OffscreenCanvas&&window.Worker){
    const start=frameEl.startHD;
    frameEl.lifeAtlas.firstPhoto.decode().then(()=>{
     if(frameEl.startHD===start&&choices===day)start();
    }).catch(()=>{}); // The regular entry path can retry a failed preload.
   }
   return;
  }
  await photo.decode();
  if(token!==loading)return;
  const result=await separateHD(photo,s,token);
  // Keep the thumbnail interactive until a late full-size update is safe.
  if(token===loading&&frameEl?.revealed)await frameEl.revealed;
  if(token!==loading){result?.layers.forEach(layer=>layer.close());return}
  if(plate===thumb){prepare(photo,s,result);resize()}
  else display(photo,result);
  shutter.disabled=false;
 }catch(e){
  if(token!==loading)return;
  photos.delete(s.key);
  if(plate!==thumb&&thumb.naturalWidth)display(thumb);
  shutter.disabled=true;
  message('高清图载入失败，点击底片重试');
 }
}
function resize(){
 // display:none can retain the iframe viewport but collapse its footer to
 // zero. Keep the last measured crop until resumeField can measure again.
 if(!innerWidth||!innerHeight||!document.documentElement.getClientRects().length||
    window.frameElement?.getClientRects().length===0)return;
 w=innerWidth;h=innerHeight;
 phone=matchMedia('(max-width:800px) and (orientation:portrait), (max-aspect-ratio:3/4)').matches;
 const top=Math.min(h*.21,Math.max(65,h*.098+36)),base=$('footer').getBoundingClientRect().top||h*.82;
 captionTop=base;captionMin=top;
 const [l,t,r,b]=current.rect;
 cx=(l+r)/2;mid=(t+b)/2;
 cy=(top+base)*.5;
 const fraction=phone?(index===2?.91:.86):(index===2?.75:.69);
 k=Math.min(w*fraction/(r-l),(base-top)*(phone?.82:.94)/(b-t),Math.max(h/H*1.21,w/W*1.08));
 if(phone&&current===night[3]){
  cx+=26;
  k=Math.min(k,w*.74/(r-l));
 }
 if(!phone&&current===night[index]&&index<2){
  // Leave more of the original peaks and bamboo canopy above a reclining animal.
  mid-=Math.min(index===0?64:94,Math.max(0,(base-cy-22)/k-(b-t)/2));
 }
 size=Math.max(r-l,b-t)*k;
 if(plate)projectTerrain();
 constrain();render();
}
function constrain(){
 const [l,t,r,b]=current.rect;
 const lim=zoom-1;
 dx=clamp(dx,-(r-l)*k*.64*lim,(r-l)*k*.64*lim);
 dy=clamp(dy,-(b-t)*k*.64*lim,(b-t)*k*.64*lim);
}
function render(){
 if(!plate||!extent)return;
 const z=k*zoom,power=Math.min(1,k)*Math.min(1,h/570);
 const px=mx*power,py=my*power;
 const x=w*.5-cx*z+dx+px*10,y=cy-mid*z+dy+py*6;
 // The middle plane is one rigid camera frame, including feet and cast shadows.
 const {L,T,U,V}=extent;
 const travel=1/Math.sqrt(zoom);
 const rects=[
  [x-L*z-px*22*travel,y-T*z-py*13*travel,U*z,V*z],
  [x-L*z,y-T*z,U*z,V*z],
  [x,y,W*z,H*z],
  [x-L*z+px*17*travel,y-T*z+py*10*travel,U*z,V*z]
 ];
 const cutAt=splitAt*w;
 planes.forEach((el,i)=>{
  const [X,Y,width,height]=rects[i];
  set(el,X,Y,width,height);
  if(el!==animal)el.style.clipPath=mode==='compare'?'inset(0 0 0 '+Math.max(0,cutAt-X)+'px)':'';
 });
 bounds={x,y,z,rects};
 split.style.left=cutAt+'px';
 labels.hidden=!pins||mode==='compare'||zoom>1.05||selected!==-1;
 if(!labels.hidden&&$('#marks').children.length){
  const [l,t,r,b]=current.rect;
  current.points.forEach(([,rx,ry,dir,height],i)=>{
   const ax=x+rx*z,ay=y+ry*z;
   const lx=phone?w*(dir<0?.19:.81):w/2+dir*Math.min(w*.36,Math.max(w*.265,(r-l)*k*.5+w*.107));
   const above=i===0||(i===1&&index<2);
   const ly=phone?clamp(cy+(above?-1:1)*((b-t)*k*.5+32),captionMin,captionTop-24):clamp(cy+(height-.5)*Math.min(h*.7,Math.max(size,h*.56)),captionMin,captionTop-20);
   const end=lx-dir*(phone?18:30);
   const point=$('#marks').children[i*2],title=point.nextElementSibling;
   point.style.left=ax+'px';point.style.top=ay+'px';title.style.left=lx+'px';title.style.top=ly+'px';
   $('#leaders').children[i].setAttribute('d','M'+ax+' '+ay+' L'+(end-dir*Math.min(w*.066,Math.abs(ax-end)*.4))+' '+ly+' H'+end);
  });
 }
 $('#scale').textContent=$('output').textContent=zoom.toFixed(1)+'×';$('input').value=zoom;
 document.body.classList.toggle('magnified',zoom>1.05);
 stage.style.cursor=zoom>1?'grab':'crosshair';
}
function follow(){
 frame=0;mx+=(tx-mx)*.116;my+=(ty-my)*.116;
 render();
 if(Math.abs(mx-tx)+Math.abs(my-ty)>.002)frame=requestAnimationFrame(follow);
}
function aim(x,y){
 tx=x;ty=y;if(!frame)frame=requestAnimationFrame(follow);
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'&&!reduced.matches&&!e.buttons&&!$('dialog[open]'))aim(e.clientX/w*2-1,e.clientY/h*2-1);
});
document.documentElement.addEventListener('pointerleave',()=>aim(0,0));
function dismiss(){selected=-1;detail.hidden=true}
function reset(){cancelAnimationFrame(tween);dismiss();zoom=1;dx=dy=0;splitAt=.5;split.firstElementChild.setAttribute('aria-valuenow','50');render()}
function moveTo(z,X,Y){
 cancelAnimationFrame(tween);
 const previous=[zoom,dx,dy],start=performance.now();
 function step(now){
  const t=reduced.matches?1:1-Math.pow(1-clamp((now-start)/430,0,1),3);
  zoom=previous[0]+(z-previous[0])*t;dx=previous[1]+(X-previous[1])*t;dy=previous[2]+(Y-previous[2])*t;
  constrain();render();if(t<1)tween=requestAnimationFrame(step);
 }
 step(start);
}
function inspect(i){
 toggleTray(false);selected=i;
 const [name,rx,ry,,,note]=current.points[i];
 detail.hidden=false;$('#detail strong').textContent=name;$('#detail p').textContent=note;
 moveTo(2.35,(cx-rx)*k*2.35,(mid-ry)*k*2.35);
}
$('#detail button').onclick=()=>{dismiss();moveTo(1,0,0)};
function magnify(z,x=w/2,y=cy){
 cancelAnimationFrame(tween);dismiss();z=clamp(z,1,3);
 dx+=(x-w/2-dx)*(1-z/zoom);dy+=(y-cy-dy)*(1-z/zoom);
 zoom=z;constrain();render();
}
function focusAt(x,y){
 const af=$('#af');af.hidden=false;af.style.left=x+'px';af.style.top=y+'px';
 af.getAnimations().forEach(a=>a.cancel());
 af.animate([{scale:1.6,opacity:0},{scale:1,opacity:1,offset:.26},{opacity:1,offset:.7},{opacity:0}],{duration:860}).onfinish=()=>af.hidden=true;
 if(!reduced.matches){
  const near=animal.getContext("2d").isPointInPath(region,(x-bounds.x)/bounds.z,(y-bounds.y)/bounds.z);
  const layer=near?animal:habitat;
  const base=getComputedStyle(layer).filter;
  layer.animate([{filter:(base==='none'?'':base)+' blur(2.6px)'},{filter:base}],{duration:330,easing:'ease-out'});
 }
}
const fingers=new Map();let swipe=null,dist=0;
stage.onpointerdown=e=>{
 if(e.button!==0)return;
 toggleTray(false);stage.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 swipe=fingers.size===1?[e.clientX,e.clientY]:null;
 if(fingers.size===2){dist=distance();aim(0,0)}
};
function distance(){const [a,b]=fingers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
stage.onpointermove=e=>{
 const last=fingers.get(e.pointerId);if(!last)return;
 fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size===2){
  const [a,b]=fingers.values(),d=distance();
  if(dist)magnify(zoom*d/dist,(a[0]+b[0])/2,(a[1]+b[1])/2);
  dist=d;
 }else if(zoom>1){
  cancelAnimationFrame(tween);dx+=e.clientX-last[0];dy+=e.clientY-last[1];constrain();render();
 }else if(swipe&&e.pointerType==='touch'&&!reduced.matches){
  aim(clamp((e.clientX-swipe[0])/60,-1,1),clamp((e.clientY-swipe[1])/80,-1,1));
 }
};
stage.onpointerup=e=>{
 fingers.delete(e.pointerId);
 if(e.pointerType==='touch')aim(0,0);
 if(!swipe)return;
 const X=e.clientX-swipe[0],Y=e.clientY-swipe[1];
 swipe=null;
 if(zoom===1&&Math.abs(X)>55&&Math.abs(X)>Math.abs(Y)*1.35)change(index-Math.sign(X));
 else if(Math.hypot(X,Y)<6)focusAt(e.clientX,e.clientY);
};
stage.onpointercancel=e=>{fingers.delete(e.pointerId);swipe=null;aim(0,0)};
stage.addEventListener('wheel',e=>{
 e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);
},{passive:false});
stage.ondblclick=e=>magnify(zoom===1?2:1,e.clientX,e.clientY);
$('.prev').onclick=()=>change(index-1);$('.next').onclick=()=>change(index+1);
function toggleTray(on){tray.hidden=!on;$('#tools').setAttribute('aria-expanded',on)}
$('#tools').onclick=()=>toggleTray(tray.hidden);
$('#plus').onclick=()=>magnify(zoom+.25);$('#minus').onclick=()=>magnify(zoom-.25);
$('input').oninput=e=>magnify(+e.target.value);
$('#reset').onclick=$('#scale').onclick=reset;
$('#gridToggle').onclick=e=>{grid.hidden=!grid.hidden;e.currentTarget.setAttribute('aria-pressed',!grid.hidden)};
$('#pin').onclick=e=>{pins=!pins;e.currentTarget.setAttribute('aria-pressed',pins);render()};
function setMode(m){
 mode=m;stage.className=m;split.hidden=m!=='compare';
 all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mode===m));render();
}
all('[data-mode]').forEach(el=>el.onclick=()=>setMode(el.dataset.mode));
const grip=split.firstElementChild;
function compare(x){splitAt=clamp(x,0,1);grip.setAttribute('aria-valuenow',Math.round(splitAt*100));render()}
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);toggleTray(false)};
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))compare(e.clientX/w)};
grip.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();compare(splitAt+(e.key==='ArrowLeft'?-.05:.05))}};
grip.ondblclick=()=>compare(.5);
function clean(on){
 toggleTray(false);document.body.classList.toggle('clean',on);$('#show').hidden=!on;
 parent.postMessage(on?'field:clean':'field:restore','*');
}
$('#hide').onclick=()=>clean(true);$('#show').onclick=()=>clean(false);
const sheet=$('#sheet'),preview=$('#preview');
$('#profile').onclick=()=>{
 const s=current;toggleTray(false);
 $('#sheet small').textContent='MAMMALIA  /  '+num(index+1);
 $('#sheet h2').textContent=s.name;$('#sheet em').textContent=s.latin;
 $('#sheet p').textContent='哺乳纲　/　'+s.family+'　·　'+s.place;
 $('#sheet div').innerHTML=s.points.map(([name])=>'<button>'+name+icon('open')+'</button>').join('');
 all('#sheet div button').forEach((el,i)=>el.onclick=()=>{sheet.close();inspect(i)});
 $('#sheet a').href='https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id='+s.tax;
 sheet.showModal();
};
$('#sheet>button').onclick=()=>sheet.close();
$('#again').onclick=()=>preview.close();
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});

// Reuse the current screen coordinates at export resolution, leaving the camera controls out.
shutter.onclick=()=>{
 toggleTray(false);
 const canvas=$('#preview canvas'),s=current,factor=Math.min(2,2400/Math.max(w,h));
 const band=Math.max(76,h*.095),night=document.body.classList.contains('night');
 canvas.width=Math.round(w*factor);canvas.height=Math.round((h+band)*factor);
 const c=canvas.getContext('2d');c.scale(factor,factor);
 const {rects}=bounds;
 c.fillStyle='#0b2038';c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 planes.forEach((layer,i)=>{
  if(mode==='solo'&&layer!==animal)return;
  c.save();
  if(mode==='compare'&&layer!==animal){c.beginPath();c.rect(w*splitAt,0,w,h);c.clip()}
  const blur=mode==='depth'&&(layer===habitat||layer===plants)?6:0;
  c.filter=blur?'blur('+blur*factor+'px)':'none';
  c.drawImage(layer,...rects[i]);c.restore();
 });
 c.restore();
 c.fillStyle=night?'#051730':'#fff';c.fillRect(0,h,w,band);
 c.fillStyle=night?'#def5ff':'#0d2750';c.font='bold '+band*.31+'px sans-serif';
 c.fillText(s.name,w*.045,h+band*.46);
 c.font='italic '+band*.22+'px Georgia';c.fillText(s.latin,w*.045,h+band*.79,w*.56);
 c.textAlign='right';c.font='500 '+band*.14+'px Martian,monospace';
 c.fillStyle=night?'#8ddfff':'#164fd0';c.fillText('LIFE ATLAS  /  '+num(index+1),w*.955,h+band*.46,w*.36);
 c.font=band*.15+'px sans-serif';c.fillText(s.place+'  ·  AI 写实模拟',w*.955,h+band*.78);
 if(!reduced.matches)stage.animate([{opacity:.1},{opacity:1}],{duration:270});
 preview.showModal();
};
$('#save').onclick=()=>{
 try{
  $('#preview canvas').toBlob(blob=>{
   if(!blob)return message('图版生成失败');
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download='Life-Atlas-'+current.key+'.png';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
 }catch{preview.close();message('请从单文件离线版或本机网址保存图版')}
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return;
 const k=e.key.toLowerCase();
 if(k==='escape'){
  e.preventDefault();
  if(!$('#show').hidden)clean(false);
  else if(!tray.hidden)toggleTray(false);
  else if(zoom>1||!detail.hidden)reset();
  else parent.postMessage('field:home','*');
  return;
 }
 if(e.target.matches('input'))return;
 if(k==='arrowleft'||k==='arrowright'){e.preventDefault();change(index+(k==='arrowleft'?-1:1))}
 if(/^[1-4]$/.test(k))change(+k-1);
 if(k==='h')clean($('#show').hidden);
 if(k==='r')reset();
 if(k==='g')$('#gridToggle').click();
 if(k==='c')setMode(mode==='compare'?'raw':'compare');
 if(k==='l')setMode(mode==='depth'?'raw':'depth');
 if(k==='v')setMode(mode==='solo'?'raw':'solo');
 if(k==='s')shutter.click();
 if(k==='+'||k==='=')magnify(zoom+.25);
 if(k==='-')magnify(zoom-.25);
});
window.addEventListener('resize',resize);
function setFieldNight(dark){
 const target=dark?night:day;
 if(choices===target)return;
 choices=target;
 document.body.classList.toggle('night',dark);
 day.forEach((s,i)=>{s.thumb.hidden=dark;night[i].thumb.hidden=!dark});
 if(sheet.open)sheet.close();
 if(preview.open)preview.close();
 change(requested);
}
window.addEventListener('message',event=>{
 if(event.source!==parent)return;
 if(event.data==='field:day'||event.data==='field:night')setFieldNight(event.data==='field:night');
});
if(window.frameElement?.lifeAtlas){
 window.frameElement.setFieldNight=setFieldNight;
 window.frameElement.resumeField=()=>{
  if(!$('#show').hidden)clean(false);
  resize();
 };
}
resize();setMode('raw');change(0);
document.fonts.ready.then(resize);
