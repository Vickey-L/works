/* Release routing is separate from the four frozen systems. */
(function(root){
'use strict';
function proposal(raw,device,state){
 const s=raw.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/是不是/g,'是否');
 if(state.hazard||state.lock||state.agent?.queue?.length||state.agent?.checking||
    /(?:另外|顺便|还有一个|转人工|真人|客服|报修|拆机|丢失|损坏|误删|删除|找不到原片|格式化|覆盖|电池|发烫|烟|进水|进液|掉水|重置|开不了|序列号|密码|不想|不是|不用|不要|不需要|没下载|还没下载|并非)/.test(s))return;
 if(/穿越机|飞控板|飞行控制器|飞控调参|无人机固件|音乐软件会员|音乐会员|音乐平台会员|歌曲会员|视频会员|会员.{0,5}(?:包年|月付|年付)/.test(s)&&!/相机|机身|影石云|insta360\+|运动相机|mimo|挂载|航拍视频/.test(s))
  return ['目前知识库只覆盖这两款运动相机，无法提供其他产品或订阅服务的操作依据。','out','咨询对象不属于当前相机'];
 if(device==='ace'){
  if(/照片|拍照|静态图/.test(s)&&/夜|暗处|暗光|低光|弱光/.test(s)&&/颗粒|噪点|涂抹|噪声|噪多/.test(s)&&!/录像|视频|dng|raw|导出|分享|失焦/.test(s))
   return ['晚上拍出来的照片全是噪点，怎么调','B08','区分静态照片噪点与视频曝光'];
  if(/下载|缓存/.test(s)&&/相册|相簿|照片库/.test(s)&&/没有|找不到|看不到|搜不到|看不见|没找到|没出现|不显示|没看到/.test(s)&&!/报错|无法下载|失败|闪退|没下载|云盘|电脑|studio/.test(s))
   return ['下载到了 App 相册里没有视频','E01','已下载，目标位置是系统相册'];
  if(/(?:厘米|公分|毫米|cm|mm|最近.*距离|最短.*距离)/.test(s)&&/对焦|近拍|最近|距镜头|镜头前|靠近|贴近/.test(s)&&/虚|失焦|模糊|糊|对焦|不清晰|最短/.test(s)&&!/镜头罩|微距镜|增距镜|附加镜|配件/.test(s))
   return ['最近对焦距离到底是多少','S04','近摄距离与焦点'];
 }else{
  if(/mp4|已拷|拷出|下载后|导出后|播放/.test(s)&&/声音|有声|音频/.test(s)&&/黑屏|无画|没画|没有画|看不到画|只听|只能听/.test(s)&&!/还没拷|无法拷|没拷出|不能拷贝/.test(s))return ['下载后黑屏只有声音','D15','文件已传出，按本地播放异常排查'];
  if(/实时|图传|预览|取景/.test(s)&&/手机|mimo/.test(s)&&/黑一|黑屏|发黑|卡顿|一卡一|花屏|没画面|不显示|看不见/.test(s)&&!/机身也黑|机身黑屏|相机也黑|相机黑屏/.test(s))
   return ['相机上看着正常，Mimo 图传黑屏','D07','核对手机端实时画面异常'];
  if(/(?:4|16)[:：/比](?:3|9)/.test(s)&&/几帧|多少帧|帧数|帧率|fps|最高.*帧/.test(s)&&/视频|录像|4k|2\.7k|1080/.test(s)&&!/延时|慢动作|防抖|直播|裁切/.test(s))
   return [raw.replace(/(4|16)\s*[:：/]\s*(3|9)/g,'$1比$2')+' 录像帧率','K02','统一画幅与帧率表达'];
  const wireless=state.last==='D08'||state.diagnosis?.last==='D08';
  if(wireless&&/蓝牙|无线|wifi|wi-fi|下载|传输|传片/.test(s)&&/慢|全程|速度|靠蓝牙|用蓝牙|半天|加速|提速/.test(s)&&!/麦克风|耳机|直播/.test(s))
   return ['Mimo 无线下载很慢，是用蓝牙传视频吗','D21','沿用无线传片任务，核对传输方式'];
  if(/手机|mimo/.test(s)&&/素材|录像|视频|片子|照片|原片|相片/.test(s)&&/无线|mimo|wifi/.test(s)&&/传到|下载到|怎么.*下载|如何.*下载|传到|存到/.test(s)&&!/慢|装|连不上|报错|失败|断|有线|数据线|蓝牙|剪辑|模糊|糊|找不到|打不开/.test(s))
   return ['怎么把片子无线传到手机里','D08','区分下载素材与安装应用'];
  if(!state.field&&/一直|好几|多次|反复|几回|经常|几次|总是|总连/.test(s)&&/手机|mimo/.test(s)&&/连不上|连接失败|无法连接|配对失败|连接不上/.test(s)&&!/热点|wifi|wi-fi|系统|看得到|搜到|找不到|权限|蓝牙|线|网络|断开|断连|麦克风|提示|直播|激活|鸿蒙|mic/.test(s))
   return ['手机连不上','clarify','先确认系统能否看到相机网络'];
 }
}
function browserPicker(){
 if(typeof document==='undefined'||location.hostname!=='127.0.0.1'||location.protocol!=='http:')return null;
 const token=document.querySelector('meta[name="fa-local-session"]')?.content;
 if(!token)return null;
 return async p=>{
  const res=await fetch('/agent/plan',{method:'POST',mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{'Content-Type':'application/json','X-FA-Session':token},body:JSON.stringify(p),signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error('planner unavailable');
  return (await res.json()).pick
 }
}
function release(engine,cards,device,infer,planner){
 const make=typeof module!=='undefined'?require('./agent.js'):root.createFAAgent;
 const diag=typeof module!=='undefined'?require('./diagnostic.js'):root.createDiagnostic;
 const base=make({engine,cards,planner:null});
 
 const plan=planner===undefined?browserPicker():planner;
 const main=diag(make({engine,cards,planner:plan}),device,infer,4);
 async function ask(raw,state={},mode='hybrid',paused=new Set()){
  const cache=new Map();
  const memoPlan=plan?async opt=>{
   const key=JSON.stringify([opt.kind,opt.choices]);
   if(!cache.has(key))cache.set(key,plan(opt));
   return cache.get(key)
  }:null;
  const current=plan?diag(make({engine,cards,planner:memoPlan}),device,infer,4):main;
  // “两种 ISO 都试过了” is a scoped observation. Other handoff and hazard terms stay intact.
  const input=String(raw);
  const scoped=device==='ace'&&!state.hazard&&!state.lock&&!state.agent?.checking&&
   /(?:参数|补偿|曝光|白平衡|iso|网络|的网|wifi|wi-fi)(?:我|也|已经)?都试(?:过|了)/i.test(input)&&
   !/所有|全部|操作|方法|步骤|人工|售后|客服|冒烟|进液|报修|误删|找回/.test(input);
  if(scoped)raw=input.replace(/都试过了?|都试了/g,'已尝试');
  const p=proposal(String(raw),device,state);
  let r;
  if(p&&mode==='hybrid'){
   // Keep the original question for the device, hazard and handoff checks.
   const first=await base.ask(raw,state,mode,paused);
   if(['out','answer','clarify'].includes(first.action)&&!first.state.hazard&&!first.state.lock&&!first.state.agent?.queue?.length){
    if(p[1]==='out')return {action:'out',text:p[0],why:p[2],choices:[],top:[],query:raw,state:{},sources:[],generated:false,llm:false,trace:[{tool:'核对产品范围',detail:p[2]}]};
    if(paused.has(p[1]))return base.ask(p[0],state,mode,paused);
    const refined=await current.ask(p[0],state,mode,paused);
    if((refined.id||refined.action)===p[1]||refined.action==='human'){
     r=refined;r.trace.unshift({tool:'核对当前任务',detail:p[2]+'。'+p[0]});
     r.rewrite=p[0];
    }
   }
  }
  if(!r)r=await current.ask(raw,state,mode,paused);
  if(scoped)r.trace.push({tool:'核对尝试范围',detail:'已试过部分参数或网络，不能推断已完成全部操作。'});
  return r;
 }
 return {...main,ask,release:'4.2'}
}
root.createRelease=release;
if(typeof module!=='undefined')module.exports=release;
})(globalThis);
