// After the second independent run, preserve the last task for two narrow follow-up families.
function service(engine){
 async function ask(q,state={},mode='hybrid',paused=new Set()){
  let reform=q;
  // A destination change takes precedence over the inferred previous device.
  if(state.platform==='pc'&&/导出到相册|保存到相册|传到手机/.test(q.normalize('NFKC').toLowerCase().replace(/insta\s?360|影石|ace\s*pro\s*2|ap2\b/gi,'').replace(/[,，。?!？!、：:“”"~\s]/g,'')))state={...state,platform:'auto'};
  if(mode==='hybrid'&&!state.lock&&!/重来|换个|改问|另一个|不批量|单独|单个|一条|单条|误删|不可用|删除|文件不存在|转人工|修复|找不到原片/.test(q)){
   if(state.last==='E08'&&/存哪|存到哪|保存在哪|放哪|放到哪|去哪里找|在哪找|导出记录|保存位置|保存路径|哪个文件夹|找不到成片|保存目录/.test(q)&&!/手机|相册|app/i.test(q))reform='电脑 Studio 已导出成片，查找保存路径。'+q;
   if(state.last==='E04'&&/8\s*k|一[起块]|同时|多段|多条|这几|这些|一批|全部|全选/i.test(q)&&!/电脑|studio|报错|失败/i.test(q))reform='手机批量导出多段视频。'+q;
  }
  if(mode==='hybrid'&&/无线连|无线接|改用无线|换成无线|改用\s*wi-?fi/i.test(q)){
   reform=reform.replace(/无线(?=连|接)/g,'Wi-Fi');
   if(/改用|换成|换用|切换/.test(q)){
    state={...state,last:null,pending:null};
    if(!/失败|连不上|报错|电脑|不行/.test(q))reform='怎么连接手机 '+reform;
   }
  }
  if(mode==='hybrid'&&/(初代|第一代|一代机|不是[第]?二代|就是一代|买的一代|是一代)/.test(q)&&!/(不是初代|不是一代|不是第一代)/.test(q))reform='第一代 '+q;
  const r=await engine.ask(reform,state,mode,paused);
  if(['C11','C12'].includes(r.id)){
   r.choices=['改用手机无线连接'];
   if(/遥控|控制拍摄|控制相机|实时预览/.test(q)){
    r.text='有线连接只能读片。要用手机遥控，请切换至无线连接。\n'+r.text;
    r.tip='有线连接只能读片。要用手机遥控，请切换至无线连接。';
   }
  }
  if(mode==='hybrid'&&r.action!=='model'&&r.action!=='human'){
   const plain=q.toLowerCase().replace(/[\s,，。]/g,'');
   if((/开不了机|不能开机|无法开机|打不开相机|开不起来|开机没反应|无法启动/.test(plain)&&!/wifi|wi-fi|热点|蓝牙|唤醒/.test(plain))||/飞书|微信连不上|从(app|手机).*到电脑|app.*传.*电脑|手机.*传.*到电脑|相机变砖|拆机/.test(plain)){
    return {action:'out',text:'当前资料没有覆盖这一操作。请保留原有文件和设备状态，向影石官方支持核实。',query:q,why:'当前场景没有经过核对的操作依据。',top:[],state:{platform:'auto'}};
   }
  }
  if(reform!==q&&r.action==='answer')r.why='保留上一轮的任务，将省略的操作补回检索词。';
  return r
 }
 return {...engine,ask}
}
if(typeof module!=='undefined')module.exports=service;
