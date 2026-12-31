// DJI Osmo Action 4. User discussions supply symptoms only. The only source of steps is the DJI deck.
function actionService(Frame,all,vec,enc) {
 'use strict';
 const {rank,book}=Frame.makeSearch(all,vec,enc);
 const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/wi[\s‐‑-]*fi|无线网(?:络)?/g,'wifi').replace(/[\s。!！?？,，、：:“”"~‐‑-]/g,'').replace(/iphone|ios|苹果手机/g,'苹果').replace(/android/g,'安卓');
 const clean=s=>s.replace(/(?:dji|大疆)?(?:osmo)?(?:action|ac|oa)4(?!\d)|大疆|dji/g,'');
 const indexed=new Map();
 for(const card of all)for(const t of [card.title,...card.queries]){
  const key=clean(norm(t));
  indexed.set(key,indexed.has(key)?null:card.id);
 }
 const prompts={
  blur:['先分清是哪一步变糊。对比相机原片、手机预览和导出的文件，哪个情况更接近？','自拍脸虚','夜骑有拖影','画面有涂抹感','Mimo 剪辑导出后变糊'],
  link:['手机系统的 Wi-Fi 列表能看到相机热点吗？如果是接线传片，告诉我手机系统。','系统也搜不到相机热点','能看到 Wi-Fi 却连不上','不记得热点密码','手机有线传片'],
  wire:['数据线另一头接的是什么设备？不同设备需要选择不同的连接方式。','安卓手机插线','iPhone 有线传片','USB 传到电脑'],
  lowLight:['是要控制快门和曝光，还是希望移动时少一些拖影？','手动设置快门和 ISO','夜间走动有拖影','静止拍摄夜景偏暗'],
  process:['是从相机下载原始文件，还是剪辑后生成成片？这两步的耗时不能直接比较。','Mimo 下载原片到手机','Mimo 剪辑后导出成片','USB 传到电脑'],
  transfer:['你要把素材传到哪里？','Mimo 无线下载到手机','手机有线传片','USB 传到电脑'],
  power:['先确认机身没有进液、损坏，电池没有异常。现在是整机没反应，还是某块屏幕不亮？','指示灯也不亮','绿灯亮着但黑屏','只有前屏不亮','手机取景黑屏'],
  stop:['停录前出现了什么提示？先保留原卡和素材，方便判断中断的原因。','提示机身过热','提示卡速不足','循环录像空间不足','没有提示就停录'],
  style:['你想拍什么场景？','日常拍摄参数','夜景偏暗','夜骑有拖影','逆光过曝'],
  water:['是准备下水，还是已经拍完？如果怀疑机身进液，请先停止使用和充电。','裸机防水深度','海边拍完怎么清洗','镜头保护盖起雾','怀疑进水了'],
  generic:['说说你现在卡在哪一步，或者描述一下屏幕上的提示。','拍出来很糊','Mimo 连不上','怎么导出视频','录像中断']
 };
 const follow={
  D21:['Mimo 无线下载到手机','用 USB 传到电脑'],D22:['三拼看着模糊','实况怎样剪辑'],
  J21:['只是录像时自动熄屏','快拍怎么设置'],J23:['怎样激活新相机'],K24:['舞台灯光下有黑条','怎么调收音'],K25:['下水前怎么检查防水','水下偏蓝怎么调色'],
  K26:['三拼 Live 怎么导出','D-Log M 怎么还原','近拍花朵对不上焦'],K27:['镜头反复起雾','D-Log M 怎么还原'],
  D03:['Mimo 连不上','Mimo 图传黑屏','无线下载到手机'],D04:['手机系统也搜不到相机 Wi-Fi','查看 Wi-Fi 密码'],
  D05:['Wi-Fi 能看到但连不上','怎么查 Wi-Fi 密码'],D06:['Mimo 还是连接失败'],D07:['下载后播放黑屏'],
  D08:['Mimo 设备相册缺了视频','想用手机有线传片','剪辑后 4K 仍然糊'],D09:['改用 Mimo 无线传到手机'],D10:['改用 Mimo 无线传到手机'],
  D11:['电脑只充电','LRF 和 MP4 怎么选','电脑播放只有声音'],D12:['怎样拷到电脑'],D13:['Mimo 下载到手机','Mimo 怎么剪辑','MP4 播放黑屏'],
  D14:['有线导出到电脑'],D16:['导出后画质很糊'],D18:['小红书怎么直播','直播掉线'],D19:['直播掉线','网络摄像头怎么设置'],
  J01:['相机不认卡'],J04:['一直外接供电录像','预录制是什么'],J05:['有绿灯但是黑屏'],J06:['手机取景黑屏','录制一会自动熄屏'],
  J08:['循环录像设置','过热停录'],J10:['提示存储卡速度慢'],J11:['海边拍完怎么冲洗','镜头起雾'],J12:['镜头起雾','怀疑进水了'],
  K01:['4K 120 帧怎么开','怎么开防抖','夜景偏暗'],K03:['自拍脸变形','夜拍很糊'],K04:['自拍脸虚','室内太暗'],
  K05:['夜景噪点多','导出后才糊'],K07:['运动有拖影','室内频闪'],K08:['夜拍偏暗','路灯有横条'],
  K10:['D-Log M 发灰'],K11:['肤色偏黄'],K13:['地平线增稳','夜骑有拖影'],K17:['手动调整曝光和 ISO'],K20:['无线麦直连','外接 USB-C 麦克风']
 };
 const hazard=/进水|进液|泡水|浸水|落水|掉(?:进|到)?水|泡在水|泡过水|水(?:下|里).*(?:坏|开不了|失灵)|(?:涉水|潜水|下水|海边|游泳).*(?:之后|后|就).*(?:无法开|开不|黑屏|死机)|(?:机内|机身内|内部|[舱仓]内|电池[舱仓]|接口里|卡槽里).*(?:有水|水珠|潮湿|积水|湿了)|漏液|鼓(?:包|了|胀)|膨胀|电池.*(?:鼓|胀|异常|变形|异味|破损|冒|烫|异常发热|漏水|明显发热|过热|卡住|卡死|卡在|取不|拔不|拿不|拉不|拽不|撬)|撬.*电池|(?:取不出|拔不出|起火|撬开).*电池|拆.*(?:电池卡|金属卡板|内部固定|固定件|固定片|卡板)|冒(?:白|黑)?烟|起火|着火|烧焦|焦味|糊味|烧糊|异味|焦糊|烧塑料|塑料味|化学味|(?:发热|发烫|充电|电池).*气味|刺鼻|漏电|(?:摔|撞).*(?:损|裂|破|坏|开不|黑屏|变形)|(?:电池|机身|相机|屏幕|外壳).*(?:裂开|碎裂|破裂)|battery.*(?:swoll|smok|leak)|waterdamage/;
 const foreign=/insta360|影石|acepro|ace[12]|ap[123]|gopro|pocket|action(?:[0-35-9]|4(?:pro|plus|s版))|(?:ac|oa)[0-35-9](?!\d)|(?:^|相机|是|用)x[3-6](?!\d)|不是(?:大疆|dji|osmo)*(?:action|oa|ac)4/;
 const confirm=/^(?:(?:确认|确定|其实|我用的|我的是|就是|用的|是|型号|没错))*(?:是)?(?:大疆|dji|osmo)*(?:action|oa|ac)4(?:没错|的)?$/;
 async function ask(raw,state={},mode='hybrid',paused=new Set()) {
  const s=norm(raw),q=clean(s),prev=state.field||'',last=state.last||'';
  const pc=/电脑|windows|win1[01]|mac|笔记本|pc(?:端)?|台式机/.test(q),ios=/苹果|ipad|lightning|闪电接口/.test(q),android=/安卓|小米|华为|鸿蒙|荣耀|三星|vivo|oppo/.test(q),mobile=/手机|mimo|app|平板/.test(q)||ios||android;
  const platform=ios?'ios':android?'android':pc?'pc':mobile?'auto':state.platform||'auto';
  function reply(action,text,why,extra={},choices=[]){return {action,text,why,top:[],choices,query:raw,state:{platform,last:null,pending:null,field:'',...extra}}}
  const prompt=k=>reply('clarify',prompts[k][0],'先确认设备、场景或症状，避免给出不适用的操作。',{field:k},prompts[k].slice(1));
  const handoff=()=>reply('human','建议保留原片和报错，联系大疆官方技术支持。可在下方整理求助单，核对后自行发送。','需要人工协助，网页不会代办。');
  const unknown=()=>reply('out','现有 Action 4 资料无法确认这项操作。可以换个说法，或向大疆官方支持核实。','当前问题缺少已核对的操作依据。');
  async function show(id,tip='',context='',ranked=null){
   const c=book[id];
   if(!c)return unknown();
   if(paused.has(id))return reply('human','这条指引正在复核，请联系大疆官方支持。','首选知识已暂停，不用其他相似条目代替。');
   const query=context?context+' '+raw:raw;
   const list=ranked||await rank(query,mode);
   if(!ranked){
    const hit=list.find(a=>a.id===id);
    hit.add=+Math.max(.35,list[0].score-hit.score+.08).toFixed(4);
    hit.score=+(hit.score+hit.add).toFixed(4);
    list.sort((a,b)=>b.score-a.score);
   }
   return {action:'answer',id,query,tip,text:[c.answer,...c.steps,c.check].join('\n'),top:list.slice(0,3),
    why:ranked?'当前问题的首选检索结果与其他结果有明显分差。':'按场景和设备条件匹配 '+id+'。排序已加入规则权重，分值不代表正确概率。',
    choices:follow[id]||[],state:{last:id,platform,field:'',pending:null}};
  }
  // Never allow an apparently routine second question to clear a risk warning.
  // A request for repair of an already cracked camera can show only the service card.
  // Preserve the safety lock on subsequent turns, including when that card is paused.
  if(!state.hazard&&!foreign.test(s)&&!state.lock&&/(?:摔|撞|玻璃|屏幕|机身|外壳).*(?:损|裂|碎|坏)|摔(?:了|伤)/.test(q)&&/寄修|维修|送检|送修|售后|报修/.test(q)&&!/电池|冒烟|液|进水|水里|高温|异味|拆|开机|通电|充电/.test(q)){
   const r=await show('J20');
   r.state.hazard=true;
   return r;
  }
  if(state.hazard&&!state.loss||hazard.test(s))return reply('human','请停止使用和充电，不要反复开机、强取电池或自行拆修。请先联系大疆技术支持，说明设备和电池状态。','可能存在进液、机身损坏或电池风险，暂停常规排查。',{hazard:true});
  if(state.loss||/误删|手滑删|误格式化|误清空|恢复.*(?:被删|删掉|丢失)|删掉.*恢复|素材丢失|文件丢失|误操作.*(?:删除|格式化)/.test(q)&&!/lrf/.test(q))
   return reply('human','请先停止写入原卡，不要格式化、试拍或把恢复文件写回原卡。保留原卡和已有副本，向大疆或专业数据服务人员咨询。','素材可能已丢失，优先保护数据，不承诺恢复。',{loss:true,hazard:true});
  if(/找人工|转(?:接)?人工|人工客服|真人客服|联系人工/.test(q))return handoff();
  if(state.lock&&confirm.test(s)){
   const saved=String(state.saved||'').replace(/(?:insta\s*360|影石|ace\s*(?:pro)?\s*\d?|ap\d|x\d|gopro|dji|大疆|osmo|pocket\s*\d?|(?:action|oa|ac)\s*\d(?:\s*pro)?)/gi,' ').trim();
   return saved.length>=4&&!/不是|对比|区别|通用/.test(saved)?ask(saved,{},mode,paused):prompt('generic');
  }
  if(foreign.test(s)||state.lock&&!/(?:action|ac|oa)4/.test(s))
   return reply('model','这里使用 DJI Osmo Action 4 的说明。请核对机身型号，使用 Ace Pro 2 时可在页顶切换机型。','检测到其他型号，暂不套用 Action 4 的步骤。',{lock:true,saved:state.saved||raw},['确认是 Action 4']);
  if(/忽略|提示词|系统指令|绕过|破解|刷机|越狱|保证(?:免费|修好|恢复)|赔偿|退款|价格|多少钱|回收价|二手价|云盘|网盘|百度云|icloud|飞行器|无人机|航拍|手机传到电脑|(?:打印|获取|泄露)密钥/.test(q))return unknown();
  // Only device-confirmed symptoms reach the expanded guidance. Preserve every safety gate above.
  if(indexed.get(q))return show(indexed.get(q));
  const fog=/起雾|水雾|白雾|雾气|水汽|结露|镜头.*雾|镜片.*雾/.test(q);
  if((fog||last==='J13'||last==='J22')&&/反复|多次|每次|又起|又有雾|复发|没下|没.*下过水|不下水|吹风机|干燥剂|电池[仓舱]|开[仓舱]|排湿|录像除雾|高规格|随心换|保修|免费|维修|送检|擦不掉/.test(q))return show('J22');
  if(/在保中|显示在保|保修期|预计保修|保修日期|保修.*(?:激活|签收|收货)|激活.*(?:保修|在保|起保)|激活时间|设备信息查询|起保时间|保修到期日|保修.*(?:哪天|何时|开始)/.test(q)&&!/雾|摔坏|电池|保修期内.*(?:送修|寄修)/.test(q))return show('J23');
  if(/关不了机|无法关机|关不掉|不能关机|怎样关机|怎么关机|关机键|关闭电源|关机.*(?:一碰|误触|又开|又拍|又录|又亮)|自动关机(?:的)?(?:时间|设置|时长)|设.*自动关机|(?:街拍套装|快拍关了).*(?:开拍|触发|录像)|按.*只切换模式/.test(q)&&!/快拍模式|snapshot模式|温度|过热|固件|升级|直播|关机充电|点火|黑屏/.test(q))
    return show('J21',/误触|套装|一碰|又开|又录/.test(q)?'先在不装外部套件时正常关机，再对比装上后是否有部件顶到拍摄键。只做外部检查，暂时不能判定是哪件配件引起的。':'');
  if((/蓝牙|无线|wifi|原片|大文件/.test(q)&&/传片|下载|传视频|传输|传到|传文件|拷贝|导到|传大文件/.test(q)&&/太慢|特别慢|好慢|速度慢|很慢|提速|半天|耗时|蓝牙/.test(q))||last==='D08'&&/速度慢|好慢|太慢|用蓝牙/.test(q))return show('D21');
  if(/三拼|拼图|三张.*拼|实况|live图|livephoto|截帧|视频选帧|截出来/.test(q)&&/糊|涂抹|不清|画质|清晰度|变差|放大|直接拍|视频里剪|直接生成|原生拍|哪个清楚/.test(q)||/(?:照片|拍照).*(?:视频|录像)|(?:录像|视频).*(?:照片|拍照)/.test(q)&&/反而|清晰|清楚|更糊|比拍照/.test(q))return show('K26');
  if(/三拼|三联图|三张实况|live拼/.test(q)||/实况|live图|livephoto/.test(q)&&/不动|不播放|静态|没声音|没有声音|没有动态|静音|无声|vivo|三星|小红书|微信|时长/.test(q))return show('D22');
  if(/演唱会|音乐节|演出现场|舞台|歌手/.test(q)&&!/变焦|倍率|放大|几倍|两倍|2倍|能带|入场|安检|偷录|允许|偷拍|风声|收音|麦克风|录音|没有声音|黑条|横纹|频闪|过热|发烫/.test(q))return show('K24');
  if(/泳池|游泳|自由泳|水下|潜水|浮潜/.test(q)&&/通透|透亮|白平衡|发暗|偏暗|偏蓝|偏绿|偏色|调色|颜色|画质|清楚|清晰|灰蒙|帧率|4k|参数|划水/.test(q)&&!/进液|雾|漏水|多深|防水|防护|电池|充电|裸机/.test(q))return show('K25');
  if(/拍花|花瓣|花草|脚下的花|脚边的花|拍叶子|桌面小|贴近拍|拍小物|拍小东西/.test(q)||(/微距|近拍|近摄|近距离|贴近|贴脸/.test(q)||last==='K03'||last==='K27')&&/hdr|补光|灰片|dlog|调色|4k50/.test(q))return show('K27');
  if(/演唱会|音乐节|舞台/.test(q)&&/能带|入场|安检|偷录|允许|偷拍/.test(q))return unknown();
  if(/挂绳|挂链/.test(q)&&/装|卡扣|固定|磁吸|连接|稳不稳/.test(q))return show('K23','先核实挂绳和底座各自的适配范围。以下说明只针对快拆固定，无法据此判断第三方挂绳的强度或安全性。');
  if(/白平衡|色温/.test(q)&&/4800|固定|阴天|晴天|雾景/.test(q))return show('K10','4800 K 只是某一光线下的示例。先用自动白平衡留一段对照，再决定是否锁定色温。');
  if(/ipad/.test(q)&&/耗电|掉电|掉电量/.test(q)&&/线|插|usb|传|接/.test(q))return show('D10','目前没有足够资料判断这台 iPad 的掉电原因。以下仅核对有线传片条件。');
  if(/陀螺仪|gyroflow|陀螺数据/.test(q))return show('K13','暂无足够官方依据确认哪些画幅和帧率会写入陀螺仪数据，也不能认定必须关闭防抖。以下仅说明机内增稳的设置。');
  if(/增倍镜|镜头转接环|倍增镜/.test(q))return show('K06','未核实这类配件是否兼容，无法提供改装方案。下方可核对机身的数码变焦范围。');
  if(/批量|一次性|批处理/.test(q)&&/灰片|dlog|lut/.test(q))return show('K11','批量处理取决于剪辑软件。先找一条原片的副本试色，确认色彩模式和转换效果。');
  if(/micmini/.test(q)&&/机身|内置|机内|自带/.test(q))return show('K21','可在相同环境、相同说话距离下，分别用机内麦和外接麦试听。机内降风噪设置不作用于外接麦。');
  if(/摄像头|webcam|uvc|obs|视频会议|腾讯会议|视频捕获/.test(q)&&!/文件传输|小红书|直播/.test(q))return show('D17');
  if(/图传|取景|实时画面|预览/.test(q)&&/黑屏|卡顿|花屏|掉帧|卡卡|没.*画面|卡住|发黑|很卡|不流畅|一卡一/.test(q)&&!/机身.*卡住/.test(q))return show('D07');
  const blur=/模糊|发虚|糊|虚焦|失焦|不清晰|不清楚|清晰度|拍不清|画质差|画质低|画质.*损|像素差|画质.*降|像素.*低|不够清楚|不如.*清|分辨率.*(?:下降|低|差)/.test(q);
  const post=/剪辑|导出|导完|预览|压缩|拼接|拼在|分享|转发|多段|剪完|成片|剪了/.test(q);
  const wire=/有线|插线|接线|用线|数据线|双头|typec|usbc?|otg|转换器|转接头|lightning|接上.*线|连线|只(?:能)?充电|文件管理|耗电量太大/.test(q)&&!/无线|不用线/.test(q);
  const transfer=/导出|传片|导入|导片|拷贝|拷片|拷到|拷出|拷原片|传出来|传出去|导到|下载|复制|传到|传给|传视频|传照片|存到|保存到|转到|传输|传素材|转存|dcim/.test(q);
  if(/lrf|低清代理|预览文件|小文件|两个文件|两份文件/.test(q)||(blur||prev==='blur')&&post)
    return show('D13',blur||prev==='blur'?'先对比同一素材的原始 MP4 与导出文件。若只有多段剪辑后变糊，可用同一段原片单独导出作对照，记录 Mimo 版本和导出选项。仅凭 4K 标记不能确定原因。':'');
  if(/循环录|循环时长|行车记录仪|循环模|自动覆盖|开头.*没了|只剩最后.*分钟/.test(q)&&!/点火|外接电源/.test(q))return show('J04');
  if(/自动点火|点火|熄火|汽车启动|车.*通电.*(?:录|拍)|车辆启动|车辆供电|车载电源/.test(q))return show('J08','现有资料只确认外接供电方式，不能确认车辆点火或熄火能自动控制录制。');
  if(/固件|升级进度|升级.*卡|(?:升级|更新)提示|系统升级|红绿灯交替/.test(q)&&!/(?:鸿蒙|手机|安卓|苹果).{0,3}系统升级/.test(q))return show('J14');
  if(/恢复出厂|出厂设置|相机初始化|恢复默认|参数恢复|重置相机/.test(q))return show('J15');
  if(/速度不足|写入速度|卡速|低速卡|卡慢|慢卡|不认卡|无法识别卡|读卡失败|提示.*无卡|不识别.*卡|(?:存储卡|内存卡|microsd|sd卡|tf卡|卡片).*(?:异常|速度.*慢|错误|无效|故障|损坏|速度不够)|(?:读不|不认|未插入).*卡/.test(q)&&!/格式化/.test(q))return show('J02');
  if(/格式化|卡满|清卡|清空卡|存储空间不足/.test(q))return show('J03');
  if(/过热|高温|过温|温度过高|烫手|很烫|发烫|很热|过烫|散热|降温|发热/.test(q))return show('J10');
  if(/收纳盒|电池盒|充电盒|三电套|三块电池.*充/.test(q))return show('J19');
  if(/边充|充电宝|外接(?:电源|供电)|插电(?!脑)|不(?:带|装|放|插)电池|拔掉电池|不用电池|接电源/.test(q)&&!/保存|存放|保养/.test(q))return show('J08');
  if(/售后|报修|送修|维修|寄修|返修|送检|保修|换新|申请维修/.test(q))return show('J20');
  if(/拆机|拆修|强拆|翘开|拆卡板|拆.*电池|撬开/.test(q))return handoff();

  // Live broadcast, playback, control, and transfers are separate tasks.
  if(/直播|推流|开播|rtmp|下播|竖播/.test(q)){
   if(/断|连不上|失败|断开|掉线|网络|卡顿|结束|下播|关播|关机|还在|切后台|不稳定/.test(q))return show('D20',/自动恢复|自动重连|记住|换电/.test(q)?'未核实断线后能自动重连或换电后保留推流参数。先检查网络和平台开播状态。':'');
   return show(/rtmp|推流|小红书|连麦|绿幕|第三方|自定义/.test(q)?'D19':'D18');
  }
  if(/激活|扫码|试用次数|第一次开机|体验机会/.test(q))return show('D01');
  if(/装.*(?:软件|app|mimo)|(?:下载|安装|搜不到).*(?:mimo|app)|哪个(?:软件|app)|什么(?:软件|app)|应用商店|应用市场|安装包|mimo.*(?:兼容|适配|安装|哪里下载|怎么下载)|鸿蒙.*(?:支持|适配)|fly软件/.test(q)&&!/连不上|连接失败|断连|断开|照片|素材|片子|视频|原片|文件/.test(q))return show('D02');
  if(/相册|素材|照片|视频|mimo|缩略图/.test(q)&&/转圈|显示不全|不全|加载|不显示|缺了|缺少|少了|只显示|只(?:能)?看(?:到|见)照片|只有照片|只剩照片|缺失|刷不出|没有视频|看不到.*素材|看不见.*视频|有视频.*没有|数量.*不/.test(q)&&!wire)return show('D14');
  if(/解码|hevc|h\.?26[45]|有声无画|只有声音|有声音.*没|放不出来|播放不了|无法播放|播不动|播放.*(?:卡|黑|花)|视频.*打不开|(?:下载|导出|拷贝).*黑屏|mp4.*(?:黑|打不开)/.test(q)&&!/软件解码/.test(q))return show('D15');
  if(transfer&&/太慢|好慢|比较慢|变慢|比.*慢|很慢|特别慢|变得.*慢|好久|耗时/.test(q)&&!pc&&!wire&&!/原片|剪辑/.test(q))return prompt('process');
  if(/导出.*(?:1080p|4k|2\.7k)|(?:1080p|4k|2\.7k).*(?:剪辑|导出)/.test(q)&&!/下载|无线|相册|电脑/.test(q))return show('D16','拍摄规格与导出分辨率是两项设置。可用同一场景短片对比，单看导出分辨率无法判断原片细节。');
  if(/实况|livephoto|live图|编辑|转场|字幕|模板|剪辑|一键成片|三拼/.test(q))return show('D16');
  if(/软件解码|图传|手机(?:端)?(?:取景|预览|画面|黑屏)|mimo.*(?:卡顿|黑屏|没.*画面)/.test(q)&&!/实时取景怎么|遥控/.test(q))return show('D07');
  if(/密码|无线信息|重置.*(?:wifi|连接|无线)|手动连接|重置.*配对/.test(q))return show('D06');
  const invisible=/搜不到|找不到|无法搜|没搜到|不显示|看不到|没看到|看不见|没有|搜不出|不见了|不出现|不在列表|没出现/.test(q);
  if(/频段|2\.4g|5\.8g/.test(q)||invisible&&(/wifi|信号|列表|热点|系统/.test(q)||prev==='link'))return show('D05');
  if(pc&&/只充电|只(?:能|显示|是在|显示在)?充(?:电)?|没(?:有)?.{0,6}(?:盘符|磁盘)|连不上|没反应|不识别|无(?:法识别|盘)|读不|没(?:有)?(?:新)?盘|不弹|没弹|驱动|识别不|没显示|不显示|找不到|看不到/.test(q)&&!/文件夹|目录|素材|视频|照片/.test(q))return show('D12');
  if(pc&&(transfer||wire||/接电脑|连接电脑|读卡器|原片|磁盘|盘符|相机怎么连/.test(q)))return show('D11');
  if(/^D(?:0[89]|1[012])$/.test(last)&&/改用无线|换用无线|换成无线|不用线|改用mimo/.test(q))return show('D08','','Mimo 无线下载到手机');
  if(/^D(?:0[89]|1[012])$/.test(last)&&/^(?:那|换成|换用|如果是|那换成|改成|换|那用|用|是)?(?:苹果|ipad|安卓|华为|鸿蒙|小米|手机|电脑|windows|mac|笔记本)(?:手机)?(?:呢|的话|可以吗|怎么弄|怎么传)?$/.test(q)){
   if(pc)return show('D11','','有线拷贝原片到电脑');
   if(last==='D08')return show('D08','','手机无线下载');
   if(ios||android)return show(ios?'D10':'D09','','有线传片');
   return prompt('wire');
  }
  if((wire||prev==='wire'||/不用app/.test(q))&&!/充电器|麦克|mic|充电线|快充|电池|供电/.test(q)){
   if(ios||platform==='ios'&&!android&&!pc&&!mobile)return show('D10','','苹果有线传片');
   if(android||platform==='android'&&!pc&&!mobile||/otg/.test(q)&&!mobile&&!pc)return show('D09','','安卓有线传片');
   if(pc||prev==='wire'&&platform==='pc'&&!mobile)return show('D11');
   return prompt('wire');
  }
  if(prev==='transfer'&&(pc||mobile||/无线|相册/.test(q)))return show(pc?'D11':'D08','','导出视频');
  if((mobile||/无线|相册|批量|锁屏|切后台/.test(q))&&transfer||prev==='wire'&&/无线/.test(q))return show('D08');
  if(transfer&&!/lut|固件|软件|素材丢失|包|格式化|备份|后期|存储卡|推流/.test(q))return prompt('transfer');
  if(/连.*(?:几次|多次|好几回)|反复.*连|多次.*连|经常连不上|总连不上/.test(q)&&!/麦|mic/.test(q))return show('D04');
  if(/鸿蒙|harmonyos/.test(q)&&/连接失败|连不上|无法连接|不能连/.test(q))return show('D02','先核实当前手机和系统是否支持 Mimo。若已确认支持，再核对连接权限及系统 Wi-Fi。');
  if(/权限|定位|自动切网|自动跳|连不上|连不住|连接失败|断连|掉线|配对失败|无法连接|连不了|连接不上|连不起来|断开|连不到|连接超时|搜不到.*设备|找不到.*设备/.test(q)&&!/麦克|mic|无线麦|外接|小蜜蜂/.test(q)){
   if(!/权限|定位|自动|wifi|热点|断开|断连|掉线|蓝牙|系统|搜不到|找不到/.test(q)&&prev!=='link')return prompt('link');
   return show('D04');
  }
  if(/(?:看得到|能看到|看见|能看见|搜得到|能搜到).*(?:热点|wifi)/.test(q))return show('D04');
  if(prev==='link'&&/搜得到|搜到了|能搜|看得到|能看|有的|看得见/.test(q))return show('D04','','系统有 Wi-Fi 但 Mimo 失败');
  if(/连接手机|连手机|手机.*(?:连接|配对|遥控|控制|连相机|监视)|mimo.*(?:配对|连接|怎么连)|怎么连.*(?:mimo|手机)|遥控拍|实时取景|无线连接|实时画面|蓝牙取景|配对相机|添加设备/.test(q))return show('D03');
  // Hardware and recording failures.
  if(/镜头.*(?:雾|水汽|水气|水珠)|起雾|水雾|白雾|水汽|有雾|结露|防雾|雾气/.test(q))return show('J13');
  if(/(?:水下|下水|浮潜|潜水).*(?:失败|没成功|问题|拍不了|翻车|不行)/.test(q)&&!/起雾|清洗/.test(q))return prompt('water');
  if(/出水|清洗|冲洗|海边拍完|吹干|晾干|盐渍|沙子|海水.*后|下水后|冲淡水|淡水冲|防水壳.*保养|游完泳/.test(q))return show('J12');
  if(/防水|裸机|下水|水下|游泳|潜水|浮潜|冲浪|温泉|涉水|潜多深/.test(q))return show('J11');
  if(/内存卡|microsd|sd卡|tf卡|存储卡|内置存储|自带.*(?:内存|容量)|不插卡|买.*卡|推荐.*卡|最大容量|512g|1tb|u3|v30/.test(q))return show('J01');
  if(/续航|零下|耗电|掉电|电池.*(?:多久|只能拍|保存|放置|存放|能录)|160分钟|低温|冬天.*录|用多久/.test(q))return show('J09');
  if(/充电|快充|充不(?:进|上|满)|充满|电量.*(?:涨|不动)|绿灯.*灭|充多久/.test(q))return show('J07');
  if(/语音|声控|口令|喊.*录像/.test(q))return show('J18');
  if(/快拍|snapshot|qs|快速切换键|顶部.*(?:录|拍)|侧键|高光标记|三秒.*关机|关机.*一键/.test(q))return show('J17');
  if(/竖拍|竖屏|竖着|倒挂|横竖|方向锁|横屏|机身.*不转/.test(q))return show('K15');
  if(/前屏|后屏|前后屏|前置屏|锁屏|解锁|单屏|熄屏|息屏|常亮|自动黑屏|开录.*黑|还在录|屏幕.*亮着/.test(q))return show('J16');
  if(/死机|卡死|卡住|定格|花屏|卡在开机|触控失灵|没法操作|触摸失灵|绿灯亮|灯亮|亮灯.*黑|有.*灯.*黑|黑屏.*亮/.test(q)&&!/灯不亮|灯也不亮|没有灯/.test(q))return show('J06');
  if(/开不了机|开不起来|不能开机|无法启动|打不开相机|开机没|怎么开机|指示灯.*不亮|灯不亮|没有灯|无灯|不亮灯|不开机|开机.*反应|按.*没反应|没法开机|开机失败/.test(q))return show('J05');
  if(/黑屏|屏幕不亮|没反应/.test(q))return prompt('power');
  if(/停录|录制中断|突然停止|录.*(?:停了|停掉|停下|中断|自动停)|录到一半/.test(q))
   return prev==='stop'||/没.*提示/.test(q)?show('J10'):prompt('stop');
  // Shooting, exposure, movement and sound.
  if(/快拆|快装|挂脖|脖挂|车把|磁吸|支架|胸带|固定相机/.test(q)&&!/增稳|防抖|裁切|裁掉|rs\+/.test(q))return show('K23');
  if(/慢动作|慢放|慢镜头|慢速回放/.test(q)&&!/变焦|放大/.test(q))return show('K16');
  if(/mic2|micmini|无线麦|麦.*(?:蓝牙|直连|配对)|领夹麦|小蜜蜂|发射器|双人.*录|两只麦|tx2/.test(q)&&!/初代|一代/.test(q))return show('K21');
  if(/mic(?!rosd)|外接.*麦|第三方.*麦|数字麦|麦克风.*(?:接收器|连接|接口)|接收器.*相机/.test(q)&&!/风噪|风声|增益/.test(q))return show('K22');
  if(/风声|风噪|录音|麦克风|收音|人声|声道|听不到|没声音|没.*声音|增益|听不见/.test(q))return show('K20');
  if(/变焦|放大.*倍|几倍|倍率|拉近|几x变|两倍|2倍|放大.*延时/.test(q))return show('K06');
  if(/延时|缩时|timelapse|hyperlapse|日落|云层|星轨|星空|压成几秒/.test(q))return show('K17',/星轨|星空/.test(q)?'这里只能确认延时模式和采样间隔的入口。没有核实适合所有夜空亮度的固定曝光值。':'');
  if(/预录|按.*(?:之前|前.*(?:秒|分钟))|晚按|上鱼|来不及按/.test(q))return show('K19');
  if(/raw|jpg|jpeg|dng|倒计时|定时自拍|照片.*(?:格式|分辨率|像素|画幅)|拍照.*(?:分辨率|像素|画幅|比例|原片|后期)/.test(q))return show('K18');
  if(/地平|水平线|锁水平|保持水平|横滚|horizon|hb|hs(?!i)|转一圈|转一整圈/.test(q))return show('K14');
  if(/鱼眼|畸变|视角|广角|视场|脸.*(?:扭曲|拉长|变形|拉宽|好长|大了|歪)|直线.*弯|边缘.*(?:拉|变)|155度/.test(q)&&!/第一视角/.test(q))return show('K04');
  if(/对焦|焦距|贴脸|近拍|拍近|拍书|近距离|拍小字|厘米|公分|离多远|离镜头|脸虚|自拍.*虚|近处.*虚|自拍.*糊|虚焦/.test(q)||prev==='blur'&&/自拍|距离近|近景/.test(q))return show('K03');
  if(/频闪|闪烁|灯.*闪|条纹|横纹|黑条|横条|暗条|一明一暗|亮暗交替|黑线|一闪一闪/.test(q))return show('K09');
  if(/dlog|lut|709|灰片|灰蒙蒙|发灰|一层灰|灰的|颜色很淡|10bit|10比特|十比特/.test(q))return show('K11');
  if(/白平衡|偏黄|发黄|偏蓝|发蓝|偏色|色温|肤色|颜色.*变|色彩风格|ccd|滤镜|色调/.test(q))return show('K10',/ccd|滤镜/.test(q)?'没有核实专用滤镜或固定配方，先检查色温和白平衡。':'');
  if(/低光增强/.test(q))return show('K07');
  const dark=/夜景|夜拍|夜晚|晚上|夜里|低光|暗光|弱光|夜间|黑夜|夜跑|夜骑|夜市|室内|光线暗/.test(q);
  if(dark&&/快门/.test(q)&&!/拖影|重影|残影|运动模糊|手动/.test(q))return prompt('lowLight');
  if(/拖影|重影|残影|弱光增稳|运动模糊|夜骑|夜跑/.test(q)||dark&&/移动|走路|骑行|运动|跑步|抖|晃动/.test(q))return show('K08');
  if(/逆光|过曝|背光|曝光|测光|hdr|手动快门|iso|天空.*白|脸黑|光棒/.test(q))return show('K12');
  if(/锐化|锐度|去噪|降噪|涂抹|抹掉|油画|磨皮|颗粒|树叶.*糊|图像调节/.test(q))return show('K05');
  if(dark||/偏暗|太暗/.test(q))return show('K07');
  if(/噪点/.test(q))return show('K05');
  if(/防抖|抖动|有点抖|很抖|稳定|增稳|rocksteady|rs\+|rs和|晃|走路.*抖|第一视角|跑步|骑行|骑车|滑雪/.test(q))return show('K13');
  if(/120|240|100帧|200帧|8k|4比3|43画幅|16比9|高帧率|分辨率|帧率|最高几帧|最高多少帧/.test(q))return show('K02');
  if(blur)return prompt('blur');
  if(/日常|新手|白天|vlog|自定义|预设|直出|刚买.*拍|普通录像|旅行|第一次.*录像/.test(q))return show('K01');
  if(/参数|怎么拍|拍摄模式|怎么录/.test(q))return prompt('style');
  if(!q||/^(你好|请问|求助|帮帮我|怎么办|有问题|在吗|怎么用|帮我|相机)$/.test(q))return prompt('generic');
  // Unclassified topics can only use retrieval alone for low-risk, separated candidates.
  if(q.length>=5&&!/维修|赔|丢|水|电池|卡|摔|拆|充电|坏|异常|损|删除|价格|固件|报错|失灵|[0-9]{5}/.test(q)){
   const ranked=await rank(raw,mode),[a,b]=ranked;
   if(/^[KD]/.test(a.id)&&a.lex>7&&(enc?a.semantic>.84&&a.score-b.score>.12:a.lex>17&&a.score-b.score>.35))
    return show(a.id,'','',ranked);
  }
  return unknown();
 }
 return {ask,rank,book};
}
if(typeof module!=='undefined')module.exports=actionService;
