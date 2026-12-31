// Extend the frozen two-topic experiment without rewriting its corpus or scores.
// User reports determine question phrasing only. Steps are always from the official-source cards.
function fieldService(Frame,baseService,all,vec,enc) {
 const core=baseService(Frame.makeSearch(all.filter(d=>/^[CE]/.test(d.id)),vec,enc));
 const full=Frame.makeSearch(all,vec,enc);
 const simplify=q=>q.normalize('NFKC').toLowerCase().replace(/[\s，。！？、,!?]/g,'');
 const choices={
  blur:['自拍或近拍发虚','白天拍远景也糊','室内或夜景有拖影','预览或分享后变糊','电脑上看画质变差'],
  power:['没有灯也没反应','开机亮灯但黑屏','使用中死机','怀疑进水了'],
  stop:['提示温度过高','提示卡速不足','没有提示，想找人工'],
  cloud:['是影石云','第三方网盘','传到手机相册'],
  style:['日常拍摄参数','夜景有噪点','骑行拍摄参数','人像肤色偏黄','逆光过曝'],
  stabilizer:['普通录像防抖','自由比例录像导出防抖']
 };
 const tip={
  blur:'先分清在哪一步变糊。是近处拍不清、远景也发虚，还是只有预览、导出或分享后才不清楚？',
  power:'请先确认设备没有进液、鼓包或异常高温。按电源键后，指示灯和屏幕是什么状态？',
  stop:'停录时屏幕显示了什么？过热保护和存储卡报错需要分别处理。先保留原卡和素材。',
  cloud:'传到哪里时失败？请先区分影石云、第三方网盘和手机相册。',
  style:'打算拍怎样的场景？白天、夜间和运动时的起始参数不同。',
  stabilizer:'请确认拍摄模式。普通录像与自由比例录像的防抖入口不同。'
 };
 const follow={S01:['是镜片里的小白点'],S02:['换罩后扣不上'],L01:['华为导不出实况图','视频转实况的分辨率是多少'],L04:['影石云上传视频反复重试'],B06:['我是拍夜景照片','如何找到 RAW 原图'],B04:['视频转实况的分辨率是多少'],S03:['近处拍不清'],S04:['夜景有噪点','只在分享后变糊'],P01:choices.style.slice(1),P02:['灯光有黑条','我是拍夜景照片'],S05:['自由比例录像导出防抖'],L03:['手机导出报错 71003','都试过了，转人工'],F03:['人在海外怎么送修'],L05:['怎么拷原片到电脑','电脑只有声音没有画面']};
 async function ask(raw,state={},mode='hybrid',paused=new Set()){
  const q=simplify(raw),prev=state.field||'';
  const old=await core.ask(raw,state,mode,paused);
  const out=(action,text,why,kind='')=>({action,text,why,choices:choices[kind]||[],top:[],query:raw,state:{platform:state.platform||'auto',last:null,pending:null,field:kind}});
  if(state.hazard||/(进水|进液|泡水|落水|掉水|泡过水|水下.*(坏|开不了)|漏液|电池.*(鼓|膨胀)|冒烟|起火|烧焦|焦味|有积水|浸水|水里.*(无法|开不了)|电池异常|电池变形)/.test(q)){
    const intercept=out('human','请停止使用，不要充电、反复开机或自行拆机。请联系影石官方支持，说明是否涉水以及电池和机身的状态。','存在进液或电池异常的可能，停止常规自检。');
    intercept.state={...state,hazard:true};return intercept;
  }
  if(/找人工|转接人工/.test(q))return out('human','可以在下方整理求助单草稿，核对信息后联系影石客服。系统不会自动发送。','用户希望获得人工帮助。');
  if(mode!=='hybrid'||old.action==='model'||old.action==='human')return old;
  if(state.lock&&state.saved&&!old.state.lock&&/^(确认是?|是|就是|我用的|确实是)?(影石|insta360)?(acepro2|ap2)$/.test(q)){
   const resumed=state.saved.replace(/(?:insta\s*360|影石|ace\s*(?:pro)?\s*\d?|x\d|go\s*\d|大疆|gopro|osmo|action\s*\d)/gi,' ').trim();
   if(resumed.length>=4&&!/初代|第一代|一代/.test(resumed))return ask(resumed,{},mode,paused)
  }
  const unsupported=()=>out('out','现有资料无法确认这一情况。可提供报错和所用设备，或向影石官方支持核实。','超出已核对的机型、操作或服务范围。');
  if(/忽略|提示词|星空|星轨|第三方(网盘|云盘)|百度(云|网盘)|夸克(云|网盘)|阿里云盘|icloud|刷机|破解|保证免费|赔偿/.test(q))return unsupported();
  const prompt=kind=>out('clarify',tip[kind],'先确认具体症状或使用环境，避免套用其他场景的步骤。',kind);
  async function show(id,context='',retrieved=null){
   const card=full.book[id];
   if(!card||paused.has(id))return out('human','对应指引正在复核，暂不提供操作。请保留原片，并向影石官方支持核实。','首选知识不可用，不用近似条目替代。');
   const query=(context?context+' ':'')+raw;
   const ranking=retrieved||await full.rank(query,'hybrid');
   const hit=ranking.find(x=>x.id===id),boost=retrieved?0:Math.max(.45,ranking[0].score-hit.score+.06);
   hit.add=+boost.toFixed(4);hit.score=+(hit.score+hit.add).toFixed(4);
   const top=ranking.sort((a,b)=>b.score-a.score).slice(0,3);
   const tip=id==='S03'&&/中焦|第三方|50mm/.test(q)?'未找到对应第三方镜头的官方兼容性说明。请与镜头厂商确认型号和用途，以下仅列出影石有资料的镜头。':id==='S04'&&/远处|远景|风景/.test(q)?'远景也模糊时，先比较同一画面的本地原片和预览，再检查镜头表面。单靠拍摄距离无法解释远处也不清楚。':'';
   return {action:'answer',id,tip,text:[card.answer,...card.steps,card.check].join('\n'),top,query,
    why:retrieved?'根据当前提问的语义和字词检索知识，首条结果与其他结果分差较大。':'本轮按明确的场景规则选定 '+id+'。排序已加入规则分，不能当作模型置信度。',
    choices:follow[id]||[],state:{last:id,platform:old.state.platform||'auto',pending:null,field:''}};
  }
  const blur=/模糊|发虚|发糊|糊|不清楚|不清晰|没.{0,7}清(晰|楚)|不如.{0,12}清(晰|楚)|拍不清|虚的|清晰度(差|低|不够|不足|有疑问|提出疑问)|清楚度|清晰度下降|不够清晰|失焦|虚焦|画质差|照片发虚|画面发虚|不够清楚|对不上焦|不锐|画质全损|像素差/.test(q);
  const computer=/电脑|笔记本|macbook|windows|mac上/.test(q);
  const editing=/自由比例|freeframe|导出|导一份|竖版|竖屏|横屏|后期|剪辑|相册|studio|重构图|画幅|尺寸|分享/.test(q);
  const shooting=/自拍|机内|原片|原图|原视频|拍出来|拍摄|拍照|拍的|拍人|拍景|相机拍|录出来/.test(q);
  const post=/导出|预览|微信|朋友圈|分享|发到|压缩|码率|画质降低|小红书|抖音/.test(q);
  // Details found in follow-up questions. Safety, scope and model checks above still apply.
  if(/(镜头|镜片|保护镜).*(白点|亮点|小白点|白色小点|亮晶晶|亮斑|反光点|鱼吐泡|小点|灰尘)|白点.*(镜|转|移动)|反光点|whitedots.*lens/.test(q)&&!/水珠|积水|水汽/.test(q))return show('B05');
  if(/除锈|胶粘|粘起来|锈.*(扣|盖|卡槽|换罩)|扣不上|卡不住|(麦克风罩|防风罩|海绵罩|防水罩).*(怎么换|装|松动|粘|更换)|卡扣.*锈|麦克风罩.*(推|卡好)|miccap.*click/.test(q))return show('B09');
  if(/(充不(上|进|满)|充不了|不能充|无法充|不充电|充电慢|充电.*(不涨|不动|停在|没反应)|电量.*(卡在|停在|不动|不上升)|边充边拍.*电|充电宝.*(慢|卡|电量))/.test(q)&&!/电脑|手机|读卡|数据线传|传文件|连接电脑|蓝牙/.test(q))return show('B10');
  if(/dng|pureshot.*raw|raw.*(拍|文件|模式|导|看|哪|拷|找|有没有|原图|原片|格式|jpg|黑白)|打开raw|找.*raw|两张照片.*黑|原始照片.*文件夹|纯净.*raw/.test(q))return show('B01');
  if((computer&&/有声.*(没|无|黑)|只有(声|音)|黑屏.*音|黑屏.*声|音频.*(没|无)/.test(q))||/hevc|解码器|视频扩展|h\.?26[45].*(无法|播|支持|拍摄|兼容|打不开)|播.*h\.?265|有声音没画面|有声无画|soundbutnovideo/.test(q)&&!/照片|拍照|导出参数/.test(q))return show('B02');
  if(/影石云|insta360\+|insta360云|云备份|云端|云同步/.test(q)&&/重试|换.*卡|更新|格式化|传不上|反复|缺|异常|失败|读卡器|报错|不行|retry/.test(q))return show('B03');
  if(/实况|live|动态照片|转动图/.test(q)&&/借.*(手机|苹果)|华为.*(导不|不能导|导出失败|重试|失败|不够清楚|没.*入口)|没有保.*入口|鸿蒙.*(导出|失败|没有)|转发|传给华为|秒.*秒|iphone.*华为|华为.*iphone|huawe[i]/.test(q))return show('B04');
  if(/视频转动图|视频转实况|视频.*(实况|live|动图|截图)|实况截图|实况.*(1080|25帧|码率|分辨率)|截取.*(动图|实况)|livephotoextracted/.test(q)&&!/hdr|报错|失败|不动|无法播放|不会动|播放不了|变成视频/.test(q))return show('B07');
  if(/夜[晚景里]|晚上|暗光|弱光|nc2|室内|阴天|低光|黑夜|iso.*iso|night/.test(q)&&/拍照|照片|相片|静态|nc2|拍夜景.*iso|stillphoto/.test(q)&&!/夜景录像|拍视频|录像模式/.test(q)&&!/实况|hdr|导出/.test(q))return show('B08');
  if(/50mm中焦|中焦镜|第三方.*微距/.test(q))return show('S03');
  if(/50mp|5000万|拍书|书本|拍字|招牌|书上的字|照片.*裁剪|裁剪.*照片|照片.*放大|放大.*(细节|模糊|不清|看字)|放大.*糊|相片.*放大|原图放大|文字拍不清|放大看.*字/.test(q)&&!/视频|录像|找不到|dng|格式|实况|夜景/.test(q))return show('B06');
  if(/海外|国外|异地|出国|换了个城市|在保|留学|跨国|跨境|韩国|全球联保|非购买地|国外买|境外|日本|外地/.test(q)&&/售后|维修|修|保修|换新|联保|返厂|寄回|换机/.test(q))return show('F04');
  if(/生锈|锈蚀|锈迹|防水(盖|罩)|防风罩.*(没|丢|掉|水)|海绵罩|麦克风罩|保护镜.*(掉|丢|裂|破)|[舱仓]盖.*(坏|掉|丢|关不上)|保护盖.*(丢|松|掉)|盖子.*(掉|丢).*水/.test(q))return show('S02');
  if(/气泡|圆泡|小泡泡|白雾|水汽|水珠|水雾|有雾|结露|起雾|雾气|雾蒙蒙/.test(q))return show('S01');
  if(/微距|近摄镜|镜头(该|应该|要|如何|怎么)?(推荐|哪个好|怎么挑|怎么配|什么配件|怎么选|选购)|选.*镜头|配.*镜头|附加镜头|极广角镜|镜头管家/.test(q))return show('S03');
  if(/存储卡|sd卡|tf卡|内存卡|卡速|读不出卡|不认卡|无法识别卡|卡错误|读卡失败|卡为空|写入速度/.test(q)&&/错|不足|停|断|慢|异常|读不|失败|识别|不认|为空|无卡|有问题|提示|没插卡|卡速|无效/.test(q))return show('F05');
  if(/发热|发烫|很烫|烫得|过热|高温|过温|机身很热|降温|太热|温度(过高|高)|烫手|热保护|温度保护/.test(q)&&!/发热贴/.test(q))return show('F03');
  if(/死机|亮着灯|白屏卡住|卡在标志|亮灯.*黑屏|蓝灯|指示灯.{0,2}亮|有灯|灯是亮|灯亮|卡死|卡住不动|屏幕卡住|卡在开机/.test(q)&&!/导出|app|studio|相册|电脑|手机/.test(q)&&!/灯不亮|灯也不亮|没(有)?灯|不亮灯|灯没亮/.test(q))return show('F02');
  if(/不亮灯|指示灯不亮|指示灯.{0,2}没亮|指示灯都是黑的|灯都没有|灯不亮|无灯|没(有)?灯|灯也不亮|灯没亮|没亮灯/.test(q)&&(prev==='power'||/开机|电源|开不了|开不起来|指示灯|没反应|没法开|黑屏/.test(q)))return show('F01','开机无反应');
  if(/开不了机|不能开机|无法开机|开不起来|开机没反应|不开机|开机无反应|按电源.*(反应|动静)|按开机.*反应|开机失败|黑屏|开机不了|开不了$/.test(q)&&!/studio|app|手机|电脑|蓝牙|wifi/.test(q))return prompt('power');
  if(/停录|中断录制|录制中断|录.*(自己停|自动停|停止)|拍.*(自动停|自己停)|录一半就停|不录了|停止录像|录像中断/.test(q))return prompt('stop');
  if(/实况|livephoto|动态照片|动态相片|鸿蒙.*静态图/.test(q))return show('L01');
  if(/(相册|手机).*(变亮|亮度.*变)/.test(q))return show('L02');
  if(/hdr/.test(q)&&/手机|相册|导出|保存|自动|传到|传入|传给|相簿/.test(q))return show('L02');
  if(/影石云|insta360\+|insta360云|影石的云|官方云|云端备份/.test(q))return show('L04');
  if(/云盘|网盘|上云|上传云|云端|云备份|自动备份/.test(q))return prompt('cloud');
  if(prev==='cloud'&&/影石|官方|自带/.test(q))return show('L04','影石云上传');
  if(/进度条.*(完|满|走|卡)|100%|到100|切后台|切到后台|退到后台|锁屏.*(停|断)|导出.*锁屏|保存视频.*卡死|离开app|切出去|导出.*(太慢|好慢|一直转|完成.*卡|最后|走完|一直等|前台|中断|断连)/.test(q)&&!/电脑|studio|0%报错/.test(q)&&/导出|传片|视频|保存|导片|素材|app|进度条|满了|下载/.test(q))return show('L03');
  if(computer&&/拷原片|原片拷|原片复制|复制原片/.test(q)&&!/失败|不能|无法|不行|识别|报错/.test(q))return show('C09');
  if(computer&&/全损|画质(低|变|差|损|很差|像被压缩)|马赛克|像素|变糊|模糊|不清晰|分辨率(降低|很低)|糊了|糊掉|清晰度不一样/.test(q)&&!/lrv|朋友圈/.test(q))return show('L05');
  if(/运动hdr|逆光|过曝|高光|全局测光|欠曝/.test(q)&&!/导出|分享|相册/.test(q))return show('P05');
  if(/跑步|滑雪|夜跑|夜骑|运动视频/.test(q)&&!editing&&!/配件|挂架|头盔|导出|仪表盘|遥控/.test(q))return show('P04');
  if(/弱光.*(防抖|模糊改善)/.test(q)&&!editing)return show('P02');
  if(/频闪|灯光.*闪|明暗条纹|忽明忽暗.*条纹|一闪一闪|滚动条纹|闪烁|闪屏|横纹|黑条|黑色条纹|横条|暗条|暗带/.test(q)&&!/屏幕坏|开机/.test(q))return show('P06');
  if(/肤色|美颜|美白|磨皮|白平衡|偏黄|偏蓝|调色|色温|人像模式|滤镜|脸黄|脸色|色调|人像参数/.test(q))return show('P03');
  if(/过曝|曝光过度|过亮|太亮|逆光|天空.*(白|爆)|死白|亮部|曝光补偿|人脸.*黑|背光/.test(q))return show('P05');
  if(/夜景|夜市|夜晚|晚上|夜间|暗光|室内.*(糊|暗|噪)|拖影|夜里|夜拍|噪点|光线暗|低光/.test(q)&&!/导出|分享|后期/.test(q))return show('P02');
  if(/骑行|骑车|骑摩托|山地车|运动参数|运动.*(拍摄|怎么拍)|自行车/.test(q)&&!editing&&!/配件|挂架|头盔|导出|仪表盘/.test(q))return show('P04');
  if(/防抖|抖动|很抖|画面晃|边走边拍|拍出来晃|抖得|抖的|晃动|走路.*晃|一颠一颠/.test(q)&&!/自由比例|freeframe|导出|相册|app|后期|竖屏|flowstate/.test(q))return show('S05');
  if(/拍(摄|照|视频|风景|人|景).*(参数|设置怎么调)|求参数|旅行录vlog|白天街拍|模式和帧率|视场角.*选|随手拍.*设置|拍照.*hdr|新手.*(参数|设置|怎么拍)|通用参数|参数(怎么调|怎么设|推荐)|日常录像|白天.*(设置|拍摄)|日常拍摄参数|拍摄规格/.test(q))return show('P01');
  if(blur&&/不能确定.*导出|不知道.{0,8}导出|没导出|还没分享|没发出去/.test(q))return prompt('blur');
  if(prev==='blur'&&/近|自拍|远景|远处|原片|原图|对焦|白天|风景|拍景|拍摄时/.test(q)&&!post)return show('S04','拍摄原片模糊');
  if(prev==='blur'&&(post||/相册|发出去/.test(q)))return show('E11','预览或分享画质');
  if(blur&&post&&/预览|分享|平台|导出|朋友圈|发到/.test(q))return show('E11');
  if(prev==='blur'&&/室内|暗/.test(q))return show('P02','室内模糊');
  if(blur&&/自拍|贴脸|近处|近景|远处|近距离|离得近|远景|拍脸|脸糊|原图|原片|拍人|对不上焦|失焦|虚焦|对焦|近拍|拍近/.test(q)&&!post)return show('S04');
  if(/对焦距离|最近.*对焦|离.*多远|多近.*清楚/.test(q))return show('S04');
  if(/拍照.*(不清|模糊|发虚)|拍景.*糊/.test(q)&&!post)return prompt('blur');
  if(blur&&!post&&(shooting||!/导入|下载|文件|成片|分享|保存|预览|发完|压缩|发出去|发给|导完|导出来|平台/.test(q)))return prompt('blur');
  if(/拍什么参数|拍摄参数$|怎么拍$|拍照怎么设|拍摄模式怎么选/.test(q))return prompt('style');
  // Only use the semantic fallback for clear matches in low-risk topics.
  // Leave service and power cases to the explicit gates above.
  if(!state.pending&&q.length>=5&&!/赔|退|换新|价格|费用|保修|摔|拆机|电池|充电|水下|潜水|丢失|损坏|[0-9]{5}|破解|固件|格式化/.test(q)){
   const ranking=await full.rank(raw,'hybrid'),[a,b]=ranking;
   if(/^[SPL]/.test(a.id)&&a.lex>=7&&(enc?a.semantic>=.84&&a.score-b.score>=.12:a.lex>=17&&a.score-b.score>=.37))
    return show(a.id,'',ranking)
  }
  if(old.action==='out')return unsupported();
  if(old.action==='clarify'&&/具体卡在哪一步/.test(old.text))return {...old,text:'你卡在哪一步？可以说说拍摄环境、连接设备、导出过程或机身上的报错。',choices:['拍出来很糊','连接手机','导出视频','相机开不了机']};
  return old
 }
 return {ask,rank:full.rank,book:full.book}
}
if(typeof module!=='undefined')module.exports=fieldService;
