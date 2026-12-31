/* FA. Interactive viewfinder. No device or camera access. */
const aceFaces=[
 {label:'夜骑',txt:'夜景有噪点，走动还有拖影怎么办？',alt:'运动相机取景器插画',x:79,y:56},
 {label:'海边',txt:'自拍和近摄，怎么选附加镜头？',alt:'运动相机取景器插画',x:62,y:53},
 {label:'冲浪',txt:'镜头里面有气泡，是起雾了吗？',alt:'运动相机取景器插画',x:74,y:60}
];
let faces=aceFaces;
let face=0, magnify=1, ev=0, guides=false, filmNo=0;
const icoF=(p,w=19)=>'<svg viewBox="0 0 24 24" width="'+w+'" height="'+w+'" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+p+'</svg>';
const corners=()=>'<i></i><i></i><i></i><i></i>';
const finderIcon=icoF('<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3.7"/>',24);
const mesh=icoF('<rect x="1.8" y="4" width="20.4" height="16" rx="1.4"/><path d="M8.6 4v16m6.8-16v16M2 9.5h20M2 14.5h20"/>',22);
function modeButtons(){return faces.map((f,i)=>'<button data-a="scene" data-k="'+i+'" aria-pressed="'+(i===face)+'">'+f.label+'</button>').join('')}
function zoomButtons(){return [1,1.4,2].map(x=>'<button data-a="zoom" data-k="'+x+'" aria-pressed="'+(x===magnify)+'">'+x+'×</button>').join('')}
function samplePic(){return '<img draggable="false" alt="'+faces[face].alt+'" src="'+document.querySelector('#visual').content.querySelectorAll('img')[isDji()?(face===2&&innerWidth<=720?6:3+face):face].getAttribute('src')+'">'}
function viewfinder(){
 return '<section class="hero" aria-label="互动取景器，拖动可切换场景"><div class="scene">'+samplePic()+'</div><div class="scrim"></div><div class="vf"><div class="mask" aria-hidden="true">'+corners()+'</div><div class="graticule"></div>'+
 '<div class="upper hud"><div class="standby"><i></i> STBY <span id="shotno">01 / 03</span></div><div class="simtools"><button data-a="meter" title="取景器使用方式" aria-label="取景器使用方式">EV <output id="evval">0.0</output></button><button data-a="guides" aria-label="构图网格" title="构图网格" aria-pressed="'+guides+'">'+mesh+'</button><button data-a="resetview" aria-label="重置取景器" title="重置取景器">'+icoF('<path d="M4 10a8 8 0 1 1 1.5 7 M4 4v6h6"/>')+'</button></div></div>'+
 '<div class="foc" aria-hidden="true">'+corners()+'<b></b></div>'+
 '<div class="hero-inner"><div class="intro"><div class="eyebrow">'+(isDji()?'DJI OSMO':'INSTA360')+' <span></span> AI 影像助手</div><h1>'+(isDji()?'Action 4':'Ace Pro 2')+'</h1></div>'+
 '<div class="searchwrap">'+form()+'<div id="matches" hidden></div></div>'+
 '<div class="try"><span>试问</span><button data-a="ask" id="sceneAsk" data-k="'+faces[face].txt+'">'+faces[face].txt+'</button>'+sym('send',14)+'</div></div>'+
 '<div class="lower hud"><div class="zoom" role="group" aria-label="取景倍率">'+zoomButtons()+'</div><div class="frames" role="group" aria-label="切换场景">'+modeButtons()+'</div><label class="meter" title="调节场景亮度"><small>−</small><i><input type="range" min="-2" max="2" step=".25" value="'+ev+'" id="exposure" aria-label="调节场景亮度"></i><small>+</small></label></div>'+
 '</div></section>'
}
function updateCamera(){
 const h=$('.hero');if(!h)return;
 h.dataset.shot=face;
 h.classList.toggle('gridded',guides);h.style.setProperty('--ev',Math.pow(2,ev*.52));h.style.setProperty('--mag',magnify);
 const f=faces[face];
 $('#shotno').textContent='0'+(face+1)+' / 03';$('#evval').textContent=(ev>0?'+':'')+ev.toFixed(2).replace(/(\.\d)0$/,'$1');
 $('#exposure').value=ev;$('#sceneAsk').textContent=f.txt;$('#sceneAsk').dataset.k=f.txt;
 $('.simtools [data-a=guides]').setAttribute('aria-pressed',guides);
 h.querySelectorAll('[data-a=scene]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===face));
 h.querySelectorAll('[data-a=zoom]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===magnify));
}
function cameraScene(i){
 if(!$('.hero'))return;
 const prior=face;face=(i+faces.length)%faces.length;
 if(prior!==face){
  const sc=$('.scene');sc.innerHTML=samplePic();
  if(!reduce.matches)sc.animate([{opacity:.44,filter:'blur(5px)',transform:'scale(1.035)'},{opacity:1,filter:'blur(0)',transform:'scale(1)'}],{duration:430,easing:'cubic-bezier(.22,.65,.23,1)'});
 }
 $('.foc').removeAttribute('style');$('.foc').classList.remove('lock');updateCamera();
}
function cameraMount(){
 updateCamera();const vf=$('.vf');if(!vf)return;
 let down;
 vf.addEventListener('pointerdown',e=>{down=e.target.closest('button,label,input,.hero-inner')?null:[e.clientX,e.clientY]});
 vf.addEventListener('pointerup',e=>{
  if(!down)return;
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){cameraScene(face-Math.sign(dx));return}
  if(Math.abs(dx)+Math.abs(dy)>14||e.target.closest('button,label,input,.hero-inner,.hud'))return;
  const r=vf.getBoundingClientRect(),x=Math.max(7,Math.min(93,100*(e.clientX-r.left)/r.width)),y=Math.max(14,Math.min(86,100*(e.clientY-r.top)/r.height));
  const aim=$('.foc'); aim.style.left=x+'%';aim.style.top=y+'%';aim.classList.add('lock');
  if(!reduce.matches){
   aim.animate([{scale:'1.4',opacity:.5},{scale:'1',opacity:1}],{duration:270,easing:'ease-out'});
   $('.scene').animate([{filter:'blur(0)'},{filter:'blur(3px)',offset:.24},{filter:'blur(0)'}],{duration:335})
  }
 });
 vf.addEventListener('pointercancel',()=>{down=null});
 $('.frames').addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();cameraScene(face+(e.key==='ArrowRight'?1:-1));$('.frames [aria-pressed=true]').focus()}});
 $('#exposure').addEventListener('input',e=>{ev=+e.target.value;updateCamera()});
}
function cameraHelp(){pop('FA.　取景器','<h2>试试这些相机操作</h2><p>在页面顶部选择 Ace Pro 2 或 Action 4。点画面设置模拟对焦点。切换下方倍率，拖动曝光刻度调整亮度。用右上角网格辅助构图，圆箭头恢复初始设置。</p><p>点底部场景名称或横向滑动换片，试问会随场景变化。输入问题，按快门或回车开始问答。</p><p>这是交互场景，未开启摄像头，也不会更改相机参数。</p>')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 switch(b.dataset.a){
  case 'scene':cameraScene(+b.dataset.k);break;
  case 'zoom':magnify=+b.dataset.k;updateCamera();break;
  case 'guides':guides=!guides;updateCamera();break;
  case 'meter':cameraHelp();break;
  case 'resetview':guides=false;magnify=1;ev=0;cameraScene(0);break;
 }
});
