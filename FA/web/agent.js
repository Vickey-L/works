/* FA. — a bounded, local support agent.
 * Only the field engine can authorize a guide. No generated instructions,
 * persistent history, outbound tool calls, or arbitrary URLs are supported.
 */
(function (root) {
'use strict';
const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s，。！？、,!?…]+/g,'');
const checkLabel='怎么确认是否解决？', failedLabel='仍没解决', doneLabel='已解决';
const nextLabel='继续下一问';
const verification={
 B01:['已在电脑找到原片','如何拷原片到电脑'],
 B02:['原始 MP4 已经能播放','电脑上点开的是 LRV 文件','其他播放器仍然黑屏'],
 B03:['相机提示 SD 卡错误','上传仍然失败'],
 B04:['只在手机相册里实况不会动','视频转实况的分辨率是多少'],
 B05:['镜头内有水雾','仍能看到固定白点'],
 B06:['我是拍夜景照片','白天原片也糊','原片清楚，分享后才糊'],
 B07:['华为导不出实况图','手机相册里的实况不会动'],
 B08:['夜间噪点少了，灯光还有黑条','白天原片也糊','夜景拖影改善了'],
 S04:['距离拉开后，近景和远景都清楚了','仅夜间拍摄有拖影','原片清楚，分享后才糊','各种距离的原片都失焦'],
 E11:['只有预览画面不清楚','分享前原片就糊了','成片已经清楚','所有本地文件仍不清楚'],
 L05:['电脑上点开的是 LRV 文件','本地 MP4 清楚，分享后才糊','不同软件的原片都失焦'],
 L03:['手机导出报错 71003','手机相册里已经能完整播放','导出后 App 闪退','反复卡在最后一步'],
 C03:['现在能看到热点，还是连不上','相机 Wi-Fi 开关是灰色的','App 已经连接'],
 C04:['开关打开了，手机还搜不到热点','开关仍是灰色'],
 C09:['电脑上只有 LRV 和 MP4','电脑插线后只会充电','拷贝的原片已经能播放'],
 C12:['能读文件，想用手机遥控','App 相册里能看到素材'],
 C11:['能读文件，想用手机遥控','App 相册里能看到素材'],
 E01:['下载到了 App，怎么保存到手机相册？','已在手机相册找到成片'],
 E09:['本地 MP4 清楚，分享后才糊','原始 MP4 已经能播放'],
 P02:['夜间噪点少了，灯光还有黑条','白天原片也糊','夜景拖影改善了'],
 S05:['自由比例录像怎么导出防抖？','稳定性改善了'],
 F01:['现在灯亮但屏幕全黑','依然完全没有反应'],
 F03:['停录提示卡速不足','仍有过热提示','在海外怎么送修？']
};
// Only route through a second published example from the active device book.
// A missing or withdrawn guide is never replaced by a similarly named guide.
const djiPaths={
 D21:{'下载已完成，只有剪辑输出慢':'D16','改用电脑拷贝原片':'D11'},
 D22:{'有动态，但三拼不够清晰':'K26'},
 J21:{'只是熄屏，计时还在走':'J16','按顶部拍摄键又录了':'J17'},
 J23:{'确认是未激活的新机':'D01'},
 K24:{'稳定光源下也有黑条':'K09','想检查录到的人声':'K20'},
 K25:{'先确认下水条件':'J11','想调机内白平衡':'K10'},
 K26:{'三拼的时长变短':'D22','原片也是灰色的':'K11'},
 K27:{'远处清晰了，色彩发灰':'K11'},
 D01:{'还没安装 DJI Mimo':'D02','激活时搜不到相机热点':'D05'},
 D02:{'装好了，怎样配对？':'D03','装好了，还是连不上相机':'D04'},
 D03:{'手机搜不到相机热点':'D05','能看见热点却连不上':'D04','连接后手机取景黑屏':'D07'},
 D04:{'手机搜不到相机热点':'D05','提示密码错误':'D06','连接后手机取景黑屏':'D07'},
 D05:{'能看见热点却连不上':'D04','提示密码错误':'D06'},
 D06:{'密码对了但还是连不上':'D04'},
 D07:{'只在播放下载的视频时黑屏':'D15'},
 D08:{'Mimo 相册一直转圈':'D14','想用安卓手机插线传':'D09','想用苹果手机插线传':'D10'},
 D09:{'改用 Mimo 无线下载':'D08'},
 D10:{'改用 Mimo 无线下载':'D08'},
 D11:{'电脑只充电，不显示磁盘':'D12','电脑上看到 LRF 文件':'D13','复制到电脑后打不开':'D15'},
 D12:{'电脑能识别了，怎么拷原片？':'D11'},
 D13:{'想把原始 MP4 拷到电脑':'D11','原始 MP4 打不开':'D15','想用 Mimo 编辑原片':'D16'},
 D14:{'改用电脑备份原片':'D11'},
 D15:{'只在手机实时取景时黑屏':'D07','电脑上看到 LRF 文件':'D13'},
 D16:{'怎么先下载原片到手机？':'D08','想核对 MP4 和 LRF 的区别':'D13'},
 D17:{'想用 Mimo 直播':'D18'},
 D18:{'直播列表里没有我的平台':'D19','直播总断线':'D20'},
 D19:{'推流途中断线':'D20'},
 J01:{'插卡后相机提示无卡':'J02'},
 J04:{'想接外部电源录像':'J08'},
 J05:{'绿灯亮着但画面全黑':'J06'},
 J10:{'停录提示卡速不足':'J02'},
 J11:{'在海边拍完怎么清洗？':'J12'},
 J16:{'开机绿灯亮但一直黑屏':'J06'},
 K01:{'拍运动想开防抖':'K13','自拍时脸被拉长了':'K04','想拍夜景':'K07'},
 K02:{'想直接生成慢放视频':'K16'},
 K03:{'近拍清晰了，但人脸变形':'K04','只有夜骑时拖影':'K08'},
 K04:{'整幅地平线是歪的':'K14','脸不变形了，近拍仍发虚':'K03'},
 K05:{'只在近距离拍摄时发虚':'K03','夜间行走有拖影':'K08'},
 K07:{'只有运动时有重影':'K08','暗部有涂抹感':'K05'},
 K08:{'灯光下还有明暗条纹':'K09','画面太暗':'K07'},
 K10:{'录出来颜色发灰':'K11'},
 K11:{'普通色彩下肤色偏黄':'K10','逆光时人脸发黑':'K12'},
 K13:{'只在夜里运动时拖影':'K08','想让地平线保持水平':'K14'},
 K14:{'改用普通视频防抖':'K13'},
 K16:{'普通视频也听不到人声':'K20'},
 K20:{'想直连 DJI Mic 2':'K21','我的麦克风是第一代 DJI Mic':'K22'},
 K21:{'我用的是第一代 DJI Mic':'K22'},
 K22:{'我用的是 DJI Mic 2':'K21'}
};
// Only known button selections are expanded. Typed symptoms still go through the gate.
const reframes={
 '现在能看到热点，还是连不上':'手机现在能看到相机 Wi-Fi，App 连不上',
 '开关打开了，手机还搜不到热点':'手机搜不到相机 Wi-Fi 热点',
 '只有预览画面不清楚':'App 预览画面不清楚',
 '分享前原片就糊了':'近距离和远距离都要检查，原片不清楚',
 '电脑上点开的是 LRV 文件':'卡里有 LRV 和 MP4，哪个才是正片',
 '电脑上只有 LRV 和 MP4':'卡里有 LRV 和 MP4，哪个才是正片',
 '能读文件，想用手机遥控':'手机无线连接相机实时取景怎么配对',
 '导出后 App 闪退':'手机 App 导出视频闪退',
 '现在灯亮但屏幕全黑':'开机指示灯亮但是一直黑屏',
 '夜间噪点少了，灯光还有黑条':'拍灯光有黑条，怎么防频闪',
 '白天原片也糊':'白天原片失焦',
 '下载到了 App，怎么保存到手机相册？':'手机 App 视频如何导出到手机相册'
};
const resolved=/^(已解决|好了|解决了|已搞定|搞定了|可以了|可以用了|成功了|已经好了|已经解决了|现在好了|问题解决了|好使了|谢谢[你]?|谢谢[你]?解决了)$/;
const progressed=/已在电脑找到原片|改善了|都清楚了|已在手机相册找到|已经清楚|已经能(完整)?播放|已经连接|相册里能看到素材/;
const failed=/^(仍没解决|还是不行|还是不行啊|试了不行|仍然不行|未解决|没用|没用啊|没解决|依然不行|还有问题|没有改善|试过了|还是一样|还是没用|不行|不管用|怎么办才好|依旧没解决|试了没用|照做了没用|不见好转|还是糊|还是很糊|依然很糊|还是连不上|仍然没解决)$/;
const insist=/^(其他播放器仍然黑屏|上传仍然失败|仍能看到固定白点)$|^各种距离的原片都失焦$|^所有本地文件仍不清楚$|^不同软件的原片都失焦$|^反复卡在最后一步$|^开关仍是灰色$|^依然完全没有反应$|^仍有过热提示$/;
const next=/^(继续下一问|下一问|下一个问题|下一题|继续下一个|继续第二个问题|还有一个呢|另一个呢|第二个呢)$/;
const probe=/^(怎么确认是否解决|怎么判断成功|怎么确认|如何确认|怎么看有没有好|怎么检查|怎么知道成功了|怎么验证|接下来呢|完成了然后呢|然后呢|下一步呢|下一步)$/;
const completed=(q,listed)=>resolved.test(q)||(listed&&progressed.test(q));
const taskLabel=r=>({model:'核对机型',human:'建议人工处理',clarify:'需要补充条件',out:'暂无依据',answer:r.id||'指引'})[r.action];
const physical=/^F0[1235]$|^S0[12]$|^B(05|09|10)$|^J(0[2356789]|1[0-4]|19|20|21|22)$/;
const allowedFocus=/^(B0[124678]|P0[1-6]|S0[345]|L0[1-5]|E0[234579]|E11|C0[135679]|C1[124]|D0[1-9]|D1[0-8]|K0[1-9]|K1\d|K2[012467]|D2[12])$/;
const officialSource=(card,dji)=>card&&card.sources?.length&&card.sources.every(s=>{
 try {
  const u=new URL(s.url);
  const host=dji?/^(?:(?:www|support|repair)\.dji\.com|dl\.djicdn\.com)$/i:/^(?:[\w-]+\.)*insta360\.com$/i;
  return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&host.test(u.hostname)&&!!s.section?.trim();
 } catch {return false}
});
// Use only an explicit term with a unique supporting step. Multiple targets
// are deliberately left to the existing flow. Never hide or reorder steps.
function uniqueStep(subject,steps){
 const terms=['视场角','人脸','线性','运动广角','拍照片','普通拍照','8k','4k','hdr','iso','曝光补偿','白平衡','快门速度','防抖','防频闪','原片','码率','dng','raw','h.265','h.264','纯净夜景','实况图','云空间','预览文件','蓝牙','usb','读卡器','otg','前台','后台','lrf','低光增强','抗闪烁','弱光增稳','地平线标定','降风噪','预录制','直连','麦克风','自定义模式'];
 const query=clean(subject).replace(/视场角|视角/g,'视场角').replace(/h26([45])/g,'h.26$1');
 const normalized=steps.map(s=>clean(s).replace(/线性|运动广角/g,v=>'视场角'+v).replace(/h26([45])/g,'h.26$1'));
 const hits=new Set();
 for(const term of terms){
  if(!query.includes(term))continue;
  const first=normalized.findIndex(s=>s.includes(term));
  if(first!==-1&&!normalized.slice(first+1).some(s=>s.includes(term)))hits.add(first)
 }
 return hits.size===1?[...hits][0]:-1
}
function envPlanner(){
 if(typeof document==='undefined'||typeof location==='undefined'||location.protocol!=='http:'||location.hostname!=='127.0.0.1')return null;
 const secret=document.querySelector('meta[name="fa-local-session"]')?.content;
 if(!secret)return null;
 return async payload=>{
  const response=await fetch('/agent/plan',{method:'POST',mode:'same-origin',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-FA-Session':secret},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('Local planner unavailable');
  return (await response.json()).pick
 }
}
function createFAAgent({engine,cards,planner=envPlanner()}){
 if(!engine?.ask||!engine?.rank)throw Error('FA. requires the search service');
 const book=engine.book||Object.fromEntries(cards.map(c=>[c.id,c]));
 const dji=!!book.D01,brand=dji?'大疆':'影石';
 const official=c=>officialSource(c,dji);
 const checks=id=>dji?Object.keys(djiPaths[id]||{}):verification[id]||[];
 async function ask(raw,state={},mode='hybrid',paused=new Set()){
  const query=String(raw).trim().slice(0,280);
  if(mode!=='hybrid')return {...await engine.ask(query,state,mode,paused),trace:[]};
  const q=clean(query),{agent:previous={},...context}=state;
  const trace=[],log=(tool,detail)=>trace.push({tool,detail});
  const flags={queue:[...(previous.queue||[])],visited:[...(previous.visited||[])].slice(-5)};
  let prior=previous.card||context.last,subject=query,r,tool='inspect',budget=8;
  const reply=(action,text,why,choices=[],extra={})=>({action,text,why,choices,query,top:[],state:{platform:context.platform||'auto',...extra}});
  const handoff=(why='已有步骤未能解决问题。')=>reply('human','建议由'+brand+'客服继续排查。请保留原片、报错和已尝试的操作。下方可整理人工求助单，核对后自行发送。',why);
  const unavailable=()=>handoff('这条指引已暂停或缺少完整官方来源，暂不采用相似条目。');
  const end=()=>{
   if((r.id||flags.card)&&(!official(book[r.id||flags.card])||paused.has(r.id||flags.card))){r=unavailable();delete flags.card;}
   if(r.action==='human'||r.action==='model'){
    flags.queue=[];delete flags.card;
    log('暂停自检',r.state.hazard?'检测到潜在风险，仅保留人工支持。':r.why);
   }else if(r.action==='clarify')log('收集结果',r.why);
   if(flags.queue.length&&!r.state.lock&&!r.state.hazard&&r.action!=='human'){
    r.choices=[nextLabel,...(r.choices||[]).filter(x=>x!==nextLabel)];
    const info='另有 '+flags.queue.length+' 个问题待处理，可点「'+nextLabel+'」。';
    if(r.id)r.tip=[r.tip,info].filter(Boolean).join(' ');
    else if(!r.text.includes(nextLabel))r.text+=' '+info;
   }
   r.state={...r.state,agent:flags};
   return {...r,trace}
  };
  // Branch on tool results. No model or user text can name or invoke arbitrary tools.
  while(budget-->0){
   switch(tool){
    case 'inspect': {
     r=await engine.ask(query,context,mode,paused);
     log('核对机型与风险',r.state.hazard?'停止常规操作':r.state.lock?'需重新确认机型':'已检查机型、风险词与上轮状态');
     if(r.state.hazard||r.state.lock||r.action==='model')return end();
     if(/鼓包|冒白烟|烧糊味|有焦味|泡在水里|电池.*(漏|变形|胀)|机身.*(进水|进液)|battery.*(swoll|smok|leak)/.test(q)
         ||dji&&/冒烟|焦味|异味|焦糊|电池.{0,15}(?:卡住|拔不出|抠不出|拿不出|取不出|硬撬|撬开|破损|开裂)|(?:拆|撬).{0,6}(?:金属卡板|电池卡板)|(?:机身|仓内|电池仓).{0,6}水迹/.test(q)){
      r=reply('human','请先停止使用，不要充电、开机或拆机。请联系'+brand+'官方支持。','可能涉及进液或电池异常。',[],{hazard:true});
      return end();
     }
     if(previous.queue?.length&&next.test(q)){
      subject=flags.queue.shift();log('接续问题','重新核对剩余问题及当前知识状态。');
      r=await engine.ask(subject,{},mode,paused);tool='review';break;
     }
     if(prior&&book[prior]){
      const listed=checks(prior).includes(query);
      if(completed(q,listed)){
       log('核对反馈','用户反馈本轮已完成。');
       if(flags.queue.length){
        subject=flags.queue.shift();log('接续问题','继续排查下一个问题。');r=await engine.ask(subject,{},mode,paused);tool='review';break;
       }
       r=reply('clarify','收到。如果还有其他问题，可以直接描述新的情况。','本轮操作已结束，未记录到本地文件。',['拍摄参数怎么设？','如何用手机导出视频？']);r.resolved=true;
       return end()
      }
      if(listed&&insist.test(q)){r=handoff('复验后问题仍在，停止重复自检。');return end()}
      if(listed||probe.test(q)||failed.test(q)){
       if(!official(book[prior])||paused.has(prior)){r=unavailable();return end()}
       if(listed){
        const target=dji?djiPaths[prior][query]:null;
        if(target&&(!official(book[target])||paused.has(target))){r=unavailable();return end()}
        subject=target?book[target].queries[0]:reframes[query]||query;
        log('核对反馈',prior+' · 已收到新的检查结果。');
        r=await engine.ask(subject,{platform:context.platform||'auto'},mode,paused);
        if(target&&r.id&&r.id!==target){r=unavailable();return end()}
        if(r.id===prior&&previous.checking){r=handoff('重复出现同一问题，已停止循环。');return end()}
        tool='review';break;
       }
       if(previous.checking&&failed.test(q)){r=handoff('复验后问题仍在，停止重复自检。');return end()}
       if(failed.test(q)&&physical.test(prior)&&!checks(prior).length){r=handoff();return end()}
       const c=book[prior],opts=checks(prior);
       log('核对效果',prior+' · 读取该指引的验收条件。');
       flags.card=prior;flags.checking=true;
       r=reply('clarify',c.check+' 现在的结果是？','根据上轮指引核对结果，避免重复建议。',[...opts,doneLabel,failedLabel],{last:prior});
       return end()
      }
     }
     if(r.action==='human')return end();
     tool='split';break
    }
    case 'split': {
     // Explicit boundaries keep dependent qualifiers such as “选择 8K 也行吗” intact.
     const parts=query.split(/(?:[？?；;]\s*|[，,。]\s*(?=另外|还有|再问|顺便)|(?:另外还想问|再问一下|顺便问一下))/)
       .map(s=>s.trim().replace(/^(另外|还有|再问|顺便)(一个问题|想问|请问)?[，,、：:\s]*/,'')).filter(s=>clean(s).length>=4);
     if(parts.length>=2&&parts.length<=3&&!context.lock){
      const independent=[];
      for(const part of parts){
       const a=await engine.ask(part,{},mode,paused);
       if(a.state.hazard||a.action==='model'||a.action==='human'){r=a;return end()}
       if(a.id||a.action==='clarify'&&a.state.field)independent.push({part,a});
      }
      const seen=new Set(independent.map(x=>x.a.id||x.a.state.field));
      if(seen.size===parts.length){
       independent.sort((x,y)=>Number(physical.test(y.a.id))-Number(physical.test(x.a.id)));
       ({part:subject,a:r}=independent[0]);flags.queue=independent.slice(1).map(x=>x.part);
       log('安排排查顺序',independent.map(x=>taskLabel(x.a)).join(' → '));
      }
     }
     tool='review';break
    }
    case 'review': {
     if(r.action==='model'||r.action==='human'||r.state.lock||r.state.hazard)return end();
     if(r.action==='out'){log('核对适用范围','未找到足以支持操作的依据。');return end()}
     if(r.action==='clarify'){
      if(planner&&['blur','style',...(dji?['transfer','wire']:[])].includes(r.state.field)&&r.choices?.length>=2){tool='plan';break}
      return end()
     }
     log(r.top.some(x=>x.semantic>0)?'语义与字词检索':'字词与场景检索',r.top.map(x=>x.id).slice(0,3).join(' · ')+(r.top.some(x=>x.add>0)?'（含规则加权）':''));
     if(!official(book[r.id])||paused.has(r.id)){r=unavailable();return end()}
     const c=book[r.id];
     log('检查引用',r.id+' · '+c.sources.length+' 处'+brand+'官方资料，条目可用。');
     flags.card=r.id;flags.visited.push(r.id);
     if(planner&&allowedFocus.test(r.id)&&c.steps.length>=2&&!(dji&&/丢失|找不回|覆盖|格式化|误删|没备份|未备份|找不到原片|只剩lrf/.test(q)))tool='plan';
     else tool='verify';
     break
    }
    case 'plan': {
     const steps=r.id?book[r.id].steps:r.choices;
     const opts=steps.slice(0,6);
     try{
      const redacted=subject.replace(/[\w.+-]+@[\w.-]+/g,'[邮箱]').replace(/\d{7,}/g,'[编号]').replace(/(?:密码|序列号|SN)\s*[:：是]?\s*[a-z\d_-]{4,}/gi,'[编号]');
      const pick=await planner({question:redacted,kind:r.id?'step':'clarify',choices:opts});
      if(!Number.isInteger(pick)||pick<0||pick>=opts.length)throw Error('Invalid choice');
      if(r.id){
       const exact=uniqueStep(subject,opts);
       r.byTerm=exact>=0&&exact!==pick;
       r.focus=1+(r.byTerm?exact:pick);
       log('Qwen · 对照步骤',r.byTerm?'模型选了第 '+(pick+1)+' 步。核对提问里的关键词后，改为标记第 '+r.focus+' 步。全部步骤仍按原顺序展示。':'第 '+r.focus+' 步与提问较相关，仍按原顺序核对。')
      }
      else {r.choices=[opts[pick],...steps.filter(x=>x!==opts[pick])];log('Qwen · 选择追问','优先核对「'+opts[pick]+'」，仍需用户确认。')}
     }catch{log('本机模型未采用','保留原来的指引和顺序。')}
     if(!r.id)return end();
     tool='verify';break
    }
    case 'verify': {
     r.choices=[...new Set([...(r.choices||[]),checkLabel])];
     log('准备复验',checks(r.id).length?'可按实际结果切换排查路径。':'可核对效果或整理求助单。');
     return end()
    }
   }
  }
  r=handoff('已达到本轮工具调用上限。');return end()
 }
 return {...engine,ask,kind:planner?'llm':'local'}
}
root.createFAAgent=createFAAgent;
if(typeof module!=='undefined')module.exports=createFAAgent;
})(globalThis);
