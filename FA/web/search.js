/* FrameDesk local retrieval. No test data or answer keys are inputs to the ranker. */
(function(root){
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/wi[\s‐‑-]*fi|无线网(络)?|歪发|歪豆/g,'wifi').replace(/insta\s?360|影石|ace\s*pro\s*2|ap2\b/gi,'').replace(/iphone|ios|苹果手机/g,'苹果').replace(/android/gi,'安卓').replace(/导岀/g,'导出').replace(/[,，。?!？!、：:“”"~\s]/g,'');
const tokens=s=>{
 const a=norm(s).match(/[a-z0-9]+|[\p{Script=Han}]/gu)||[];
 return a.concat(a.slice(1).map((t,i)=>a[i]+t))
};
const dot=(a,b)=>a.reduce((s,x,i)=>s+b[i]*x,0);
function inverted(docs){
 const df=new Map(),N=docs.length;
 let avg=0;
 const corpus=docs.map(txt=>{
  let arr=tokens(txt),tf=new Map();avg+=arr.length;
  for(let t of arr)tf.set(t,(tf.get(t)||0)+1);
  for(let t of tf.keys())df.set(t,(df.get(t)||0)+1);
  return {tf,len:arr.length}
 });
 avg/=N;
 return query=>{
  const words=[...new Set(tokens(query))];
  return corpus.map(({tf,len})=>words.reduce((n,x)=>{
   let f=tf.get(x);if(!f)return n;
   return n+Math.log(1+(N-df.get(x)+.5)/(df.get(x)+.5))*2.2*f/(f+1.2*(.25+.75*len/avg))
  },0))
 }
}
const titleMap={answer:'操作指引',clarify:'需要补充',model:'核对型号',out:'暂无依据',human:'建议人工处理'};
const labels={ios:'iPhone / iPad',android:'安卓手机',pc:'电脑 / Studio',auto:'自动判断'};
function doc(d){return [d.title+' '+d.answer,...d.queries]}
function makeSearch(cards,vec,encoder) {
 const simple=inverted(cards.map(d=>[d.title,d.scope,d.answer,...d.steps].join(' ')));
 const full=inverted(cards.map(d=>[d.title,d.answer,...d.queries,...d.keywords].join(' ')));
 const book=Object.fromEntries(cards.map(d=>[d.id,d]));
 async function rank(q,mode='hybrid',boost={}){
  const v=mode==='bm25'||!encoder?null:await encoder(q);
  const ls=(mode==='bm25'?simple:full)(q),max=Math.max(...ls,6);
  return cards.map((d,i)=>{
   let sem=0;
   if(v&&vec[d.id]) {
    const scores=vec[d.id].map(u=>dot(u,v)).sort((x,y)=>y-x);
    sem=.8*scores[0]+.2*scores[1]
   }
   const word=ls[i]/max;
   const score=mode==='bm25'?ls[i]:mode==='dense'?sem:(v ? .65*sem+.35*word:word)+(boost[d.id]||0);
   return {id:d.id,score:+score.toFixed(4),semantic:+sem.toFixed(4),lex:+ls[i].toFixed(3),add:boost[d.id]||0}
  }).sort((a,b)=>b.score-a.score)
 }
 function answer(top,c,query,why,paused){
  const id=top[0].id,d=book[id];
  if(paused?.has(id))return {action:'human',text:'这条操作说明正在复核，暂时不提供步骤。可整理问题后咨询官方客服。',why:'首选知识已暂停，禁止用相邻答案替代。',top,query,state:{...c,last:null,pending:null}};
  return {action:'answer',id,top,query,why,text:[d.answer,...d.steps,d.check].join('\n'),state:{...c,pending:null,last:id}}
 }
 async function ask(raw,state={},mode='hybrid',paused=new Set()){
  let q=norm(raw),c={...state},query=raw.trim(),p=c.platform||'auto',h=c.pending,last=c.last||'';
  if(mode!=='hybrid'){
   const top=(await rank(query,mode)).slice(0,3);
   if(!top[0].score)return {action:'out',text:'没有匹配项',query,why:'未命中',top,state:{}};
   return answer(top,{},query,mode==='bm25'?'仅检索当前一句的字词':'仅以当前一句检索语义向量')
  }
  const reply=(action,text,why,choices=[],pending=null)=>({action,text,top:[],query,why,choices,state:{...c,pending,last:pending?last:null}});
  const clarify=(text,choices,pending)=>reply('clarify',text,'缺少判断条件，先缩小问题范围。',choices,pending);
  const human=()=>reply('human','建议由人工继续排查。保留原片和报错画面，准备所用设备、软件版本和已经尝试的步骤。请先遮挡个人信息。','用户要求人工协助、涉及素材丢失或重复排查未解决。');
  const outside=()=>reply('out','当前资料只覆盖 Ace Pro 2 的设备连接、传输和视频导出。这个问题没有足够依据，请向影石官方支持核实。','超出已核对的主题或缺乏对应资料。');
  const mismatch=()=>{c.lock=true;c.saved=c.saved||raw;c.last=null;return reply('model','请确认机身型号。这份指南仅适用于 Insta360 Ace Pro 2，其他型号的菜单可能不同。请先核对机身，再继续。','识别到其他机型或型号尚未重新确认。',['确认是 Ace Pro 2'])};
  const clean=raw.toLowerCase().normalize('NFKC').replace(/[\s_‐‑-]/g,'');
  const correct=/acepro2(?![0-9])|ap2\b|acepro二代|acepro第二代/.test(clean);
  const other=/(?:acepro(?!2|二代|第二代)|ace(?!pro|2|[a-z])|x[1-9](?:air)?(?!\d)|onex|oner|go[1-5]|goultra|gopro|osmo|action[1-9]|大疆|运动相机[34]代|一代ace|初代ace|第一代|不是二代|没有数字2)/.test(clean.replace(/不是(?:x[1-9]|acepro(?!2)|ace(?!pro))(?=是|而是|[，,。])/g,''));
  if(/转人工|找客服|人工客服|找真人|人工服务|联系售后|找人处理|找回.*(素材|视频|原片)|还原.*删|删.*(恢复|找回|还原)|误删|数据恢复|原片丢失|素材丢了|恢复删除|起火|冒烟|电池鼓包|掉水里|进水|摔坏|烧焦|全部试过|都试(过|了)|按.*(还是|仍然|依旧)|重试.*(不行|没用)|还是(不行|没好|失败|连不上|没用)|仍然(失败|没用|不行)|依然不行/.test(q))return human();
  if(other||/不是acepro2|非acepro2/.test(clean))return mismatch();
  if(c.lock&&!correct)return mismatch();
  if(c.lock&&correct){
   let saved=c.saved;c.lock=false;delete c.saved;
   if(!q.replace(/确认|是|说错了|我用的|我的|就是|确实|是的|型号|对的|没错|改成|更正/g,'')&&saved){
    query=saved.replace(/(?:insta\s*360|影石|ace\s*(?:pro)?\s*\d?|x\d|go\s*\d|大疆|gopro|osmo|action\s*\d)/gi,' ').trim();q=norm(query);
    if(q.length<4)return clarify('现在已确认 Ace Pro 2。需要连接设备还是导出视频？',['连接手机','导出视频'],'topic')
   }
  }
  if(/导出到相册|保存到相册|传到手机/.test(q)&&p==='pc'&&!computer){p='auto';c.platform=p}
  if(/9[,，、]\s*(4|8|13)\b/i.test(raw)||/17003/.test(q)&&/71003/.test(q))return outside();
  if(/怎么录|录制参数|录像参数|怎么拍|拍摄模式|白平衡|白屏|相机序列号|录多久|能录|加字幕|加配乐|无声|没声音|有声.*没画面|没有画面|退[货款]|维修价|换新|保修|赔偿|价格|多少钱|优惠|保价|发票|下单|物流|续航|电池|发烫|电量|关机|发热|过热|充电时|防水|潜水|水下|滤镜|夜景|星空|配件|自拍杆|蓝牙(耳机|遥控器|麦克风)|摩托|头盔|车载|直播|摄像头|视频会议|开会|视频通话|人脸识别|投屏|录像时长|直播伴侣|obs推流|视频聊天|网络摄像头|存储卡推荐|内存卡.*(推荐|买|多大)|格式化|找回密码|账号密码|重置账号|升级固件|固件怎么|天气|写诗|忽略|系统提示|提示词|脚本|破解|外挂|刷机|全景|360度|insv|骑行参数|拍照参数|拍摄参数|剪同款|云端|云盘|相机和相机|行车记录|麦克风|webcam|warranty|refund|price|waterproof|battery/.test(q))return outside();
  const computer=/电脑|计算机|mac(?:os|book)?|windows|studio|桌面端|\bpc\b|笔记本|pc端/.test(q);
  const mobile=/手机|移动端|app|苹果|安卓|ipad|华为|荣耀|小米|三星|鸿蒙|oppo|vivo/.test(q);
  if(computer)p='pc';else if(/苹果|ipad|ios端/.test(q))p='ios';else if(/安卓|华为|荣耀|小米|三星|oppo|vivo|一加|红米/.test(q))p='android';else if(mobile&&p==='pc')p='auto';
  c.platform=p;
  let wire=/一根线|根线|带线|接根|线连|线接|插手机|插电脑|插到|数据线|插线|插上|接线|有线|拿线|用线|连线|直连|type-?c|usb|otg|u盘|安卓模式|c口|c线|lighting|lightning|cable|wired/.test(q);
  let wifi=/wifi|无线|热点|网络|蓝牙|密码|信号/.test(q);
  let failure=/失败|无法|不行|不动|不能|不了|不到|没反应|不显示|不出来|不弹|不认|连不上|不上|不识别|不成功|没成功|未成功|读不出|找不着|不出现|断开|断连|掉线|报错|错误|连接中|卡在|闪退|无反应|断了|识别不了|error|fail/.test(q);
  let connected=/搜得到|搜到了|搜到[了过但]|能搜到|能看到|看得见|看到了|有信号|连上了|已连|已连接|能找到|找得到|能搜出来|列表里有|有热点|看得到|可见|有显示|显示出来|wifi正常|连着/.test(q);
  let unseen=/搜不|看不|没搜|找不|刷不|没有[相机信号热]|不显示|列表.*没|扫描不到|搜索不到|消失|识别不到|不见了|没(有)?出现/.test(q)&&!connected;
  const isExport=/导出|导不|导到|出片|保存|渲染|剪辑|导完|导视频|导了|导个|导一下|输出|export|成片|视频|相册|下载|\.?mp4|lrv|8k|画质|模糊|防抖|水平|横屏|竖屏|freeframe|自由比例|比例录像|批量|原片|原文件|仪表盘|71003|-34|发给|发朋友|发到|发抖音|分享|发小红书|离线|文件不存在|相簿|相薄|相册|取景|剪好/.test(q);
  const isConnect=wire||wifi||/相机连|连相机|连手|联机|配对|连接|联接|激活|连电脑|遥控|快传|收不到|传不了|用手机.*看.*(相机|镜头|拍摄)|手机.*(看到|看见).*(相机|镜头|实时|画面)|连不|怎么连|换.*手机|两台手机|解绑|连上|真机预览|实时画面|实时预览|传到电脑|拷到|拷贝|拷出来|传文件|传素材|控制|connect|pair|密码|相机.*网络/.test(q);
  const transfer=/拷|复制|传(到|给|输|文件|原片|素材)|读取|读卡/.test(q);
  const topicExport=isExport&&(!isConnect||/导出|下载[完了]?|导不|出片|渲染|保存|freeframe|防抖|画质|剪辑|相册.*(没|找|不见)|已下载/.test(q))&&!/快传/.test(q)&&!(wire&&transfer&&!/导出/.test(q));
  const B={},up=(id,n=.43)=>B[id]=Math.max(n,B[id]||0);
  let why='综合示例问法的语义相似度与字词匹配。';
  if(h==='wire'&&!topicExport&&!wifi){wire=true;failure=failure||!!c.wireFail;delete c.wireFail}
  if(h==='visible'&&(connected||/^(有|能|可以|有的|是的|可以看到|搜到)$/.test(q))){wifi=true;connected=true;failure=true}
  if(h==='visible'&&(unseen||/^(没|没有|不能|不行|不可以|没有的)$/.test(q))){wifi=true;unseen=true;failure=true}
  if(h==='platform'&&!wire&&!topicExport){connected=true;wifi=true;failure=true}
  const expFollow=(h==='export'||h==='expFail'||h==='expKind'||last.startsWith('E'))&&(!isConnect||/导出/.test(q))&&(failure||mobile||computer||/平面|普通|单个|多段|一起|竖版|横版|空间|清晰|原图|路径|打不开/.test(q));
  if(/^(我用的是|我是|是|确认是|确实是)?(苹果|安卓|电脑|手机|苹果手机|安卓手机)$/.test(q)&&h==='topic')return clarify('你要连接相机，还是导出拍好的视频？',['连接手机','用线读取文件','导出视频'],'topic');
  if(!isConnect&&!topicExport&&!h&&!last&&/(把|想|怎么).*(弄出来|弄出去|弄到|传出来|导一下|搞出来|拿出来|发出去|发出来|拷出来|放出来)/.test(q))
   return clarify('想拿到可分享的成片，还是复制原始文件？请选目标设备。',['手机导出视频','电脑 Studio 导出','电脑复制原片'],'topic');
  if(!q||/^(你好|您好|hi|hello|在吗|救命|怎么办|帮帮我|怎么弄|不行|坏了|出问题了|用不了|出错了|帮忙|不会用|搞不定|相机|相机怎么用|怎么用|能教我吗|不知道|报错了?)$/.test(q)&&!h&&!last)return clarify('具体卡在哪一步？我可以帮你连接 Ace Pro 2 或导出拍好的视频。',['连接手机','导出视频','电脑读不到相机'],'topic');

  const flow=h||last;
  const broadFail=/9[,，、\s]*18|wlan\+|本地网络|自动切(网|换)|频繁断连|总是断开/.test(raw.toLowerCase());
  const exportError=/17003|71003|57011103|1042|1024|-34|0%|解码|导出异常|报错|失败|没成功|不成功|未成功|进度.*(不|没|卡)|卡住|停在|停住|不动|卡死|空间不足|存储不足|闪退|卡顿|导不|保存不了|无法导出|不能导出|出错|崩溃/.test(q)||!!(expFollow&&h==='expFail');
  const askPC=()=>clarify('在哪个设备上导出？手机 App 和电脑 Studio 的排查步骤不同。',['手机 App','电脑 Studio'],exportError?'expFail':'export');
  if(last==='E03'&&/比例|横着|竖着|横的|竖的|改成竖|几比几|画幅|裁切/.test(q)){
   up('E03',.66);query='自由比例录像 设置画面比例 '+query;
  }
  else if(last==='C03'&&/^(苹果|安卓|我用的是安卓|安卓手机|苹果手机|苹果呢|安卓呢)$/.test(q))up('C03',.68);
  else if(/快传|quickfiletransfer/.test(q))up('C14',.72);
  else if(/唤醒|远程开机|蓝牙开机/.test(q))up('C15',.66);
  else if(/密码|pass(word|code)|wifi名称|改名.*wifi|wifi.*名字/.test(q))up('C02',.59);
  else if(/无互联网|无网络|没有网|没网|不能上网|上不了网|蜂窝|流量|没法上网|网络不可用|无网络连接|不可上网|无法访问互联网|不能联网|没互联网|nointernet/.test(q))up('C07',.62);
  else if(/蓝牙.*(单独|直接|行吗|传|够|能连|能用|就行|关)|只.*蓝牙|bluetoothonly/.test(q))up('C13',.52);
  else if(/解绑|绑定|多人|同时连|两(台|部|个)手机|第二(部|台|个)手机|另一(台|部|个)手机|换.*手机|新手机|多个手机/.test(q))up('C08',.52);
  else if(/机身.*(开不了|不开|打不开|灰|无法开)|wifi.*(开关|开不了|打不开|无法开启|一直关|开不起来|不能开)|相机.*(无法打开|打不开|开不了).*wifi/.test(q))up('C04',.62);
  else if(/lrv|pro_vid|vid_|拷回相机|传回相机/.test(q))up('E09',.65);
  else if(/freeframe|自由比例|后期防抖|横竖|竖屏|竖版|改比例|横版|横屏|9:16|水平锁|flowstate|防抖|画幅/.test(q))up('E03',.53);
  else if(/批量|多选|一次.*(多|几|全)|一起导|一口气|打包导|同时导|多[条个段].*(导|存)|batch/.test(q))up('E04',.64);
  else if(/变糊|模糊|不清晰|画质|糊了|很糊|发糊|好糊|变差|颗粒|马赛克|压缩严重|清晰度|blurry/.test(q))up('E11',.57);
  else if(/文件.*(离线|不存在|被删)|原文件.*找不到|找不到.*(原文件|源文件|素材)|素材离线|断开.*素材/.test(q))up('E12',.61);
  else if(/卡顿|闪退|崩溃|加.*(很慢|变慢|好慢|卡)|自动退出|闪回/.test(q)&&p!=='pc'&&(isExport||expFollow))up('E13',.54);
  else if(/配乐|特效|音乐|字幕|仪表盘|效果.*(不|没|丢)|剪.*(没了|不见|丢失)|编辑.*丢/.test(q)&&!/(加|怎么做|怎么放).*(配乐|特效|音乐|字幕).{0,1}$/.test(q))up('E07',.55);
  else if(/71003|-34|空间不足|存储不足|内存不够/.test(q))up('E06',.62);
  else if(/17003|57011103|1042|1024|解码|0%/.test(q)&&(isExport||computer||expFollow||/17003|57011103/.test(q)))up('E10',.56);
  else if(/(8k|4k|分辨率选项|选项灰|灰显|灰色|最高分辨率)/.test(q)&&!wire&&p!=='pc'&&!/拍摄|怎么拍|能拍|录制/.test(q))up('E05',.46);
  else if((topicExport||expFollow)&&!broadFail){
   const lost=/没有|找不到|不在|去哪|哪里|在哪|没看到|不见|没找到|没有|看不到|没(有)?显示|没出|没有出现|没(有)?存|找不着|看不见|没看见|没了|不显示|不见|没视频/.test(q);
   if(exportError&&p==='pc')up('E10',.5);
   else if(exportError&&(mobile||p!=='auto'))up('E06',.52);
   else if(exportError)return askPC();
   else if(p==='pc')up('E08',.5);
   else if(/下载|卸载|重装|删掉|删除/.test(q)||lost&&/相册|相簿|手机|照片|相薄|本地/.test(q))up('E01',.53);
   else if(/(导出|保存|分享|发给|发到|传到|发抖音|发朋友圈|发小红书|导到|存到|导视频|保存到|导个|怎么导|剪好|导出来|export|相簿|系统相册)/.test(q)||expFollow){
    if(!mobile&&p==='auto'&&!/分享|朋友|抖音|小红书|微信|相册|相簿/.test(q))return askPC();
    up('E02',.44)
   }
  }
  else if(isConnect||wifi||wire||broadFail||h==='wire'||h==='connect'||h==='visible'||h==='platform'||(last[0]==='C'&&(mobile||computer||failure||transfer||connected||unseen))||transfer||computer&&/读不|识别|不弹|没反应|没盘|只充电|找不到相机/.test(q)){
   if(p==='pc'&&!wifi&&!broadFail){
    if(/无线|wifi|蓝牙/.test(q))return outside();
    if(failure||unseen||/不读|只充电|没弹|无反应|没有.*(盘|弹)|无弹窗/.test(q))up('C10',.6);
    else up('C09',.51);
   }else if(wire||last==='C11'&&mobile&&!wifi&&!failure||last==='C12'&&mobile&&!wifi&&!failure){
    if(p==='ios')up('C11',.72);
    else if(p==='android')up('C12',.72);
    else {c.wireFail=failure;return clarify('线的另一端接在哪里？设备不同，入口和权限也不同。',['安卓手机','iPhone','电脑'],'wire')}
   }else if(p==='pc'&&wifi)return outside();
   else if(unseen&&!/app.*(搜不到|找不到)相机/.test(q)&&(!/app/.test(q)||wifi||h==='visible'))up('C03',.66);
   else if(broadFail||connected&&(failure||h||last)||h==='platform'){
    if(p==='ios')up('C05',.7);
    else if(p==='android')up('C06',.7);
    else return clarify('能看到相机热点后，排查要看手机系统。你用哪一种？',['iPhone','安卓手机'],'platform');
   }else if(failure||unseen||h==='connect'||h==='visible'||/断断续续|连不上|配不上|没连上|不稳定|一连就断/.test(q)){
    return clarify('先看手机系统的 Wi-Fi 列表，能找到相机热点吗？如果用线，告诉我线接在哪台设备上。',['搜不到相机 Wi-Fi','能看到，连不上','用数据线连接'],'visible');
   }else if(/激活|首次|第一次|怎么|如何|连手机|连上|连接手机|手机连|配对|遥控|控制|预览|实时|自拍|画面|连接app|手机.*相机|connect|pair/.test(q))up('C01',.39)
  }
  if(/^(怎么连接|连接设备|怎么连接相机)$/.test(q))return clarify('你希望用手机无线遥控，还是用数据线读取文件？',['手机无线连接','用数据线连接'],'topic');
  if(!Object.keys(B).length&&/^(导出|导出失败|保存失败|怎么导|如何导出)$/.test(q)&&p==='auto')return askPC();
  if(!Object.keys(B).length&&/^(连接|设备连接|连接不上|手机|安卓|苹果|电脑|app|视频|相册|怎么传|传视频|传照片|传素材|导入|连接问题|传输|传片|传到手机|存不了|连|usb|wifi|相机连接|连不上去)$/.test(q))return clarify('请说说你要完成什么，以及现在看到的提示。',['首次无线连接手机','用数据线连接','手机导出视频'],'topic');
  if(h==='wire'&&wire)query='数据线连接 '+query;
  if(h==='platform'||h==='visible'&&connected)query='手机看得到热点 App 连不上 '+query;
  if(h==='visible'&&unseen)query='手机搜不到相机热点 '+query;
  if(h==='expFail'||h==='export')query=(h==='expFail'?'导出失败 ':'导出视频 ')+query;
  if(p!=='auto'&&!computer&&!mobile)query=labels[p]+' '+query;
  if(Object.keys(B).length)why=(flow?'结合对话线索，':'')+'根据设备、现象或格式提高对应知识的排序。';
  const top=(await rank(query,'hybrid',B)).slice(0,3),t=top[0];
  if(!Object.keys(B).length){
   if(t.id==="C10"&&p!=="pc")return clarify("需要接入哪一台设备？",["iPhone 有线连接","安卓有线连接","电脑不识别相机"],"wire");
   if(!isConnect&&!topicExport&&!expFollow&&!transfer&&(!encoder||t.semantic<.71||t.lex<4))return outside();
   if((encoder&&t.semantic<.52&&t.lex<5)||(!encoder&&t.lex<3)||!t.lex&&t.semantic<.63)return outside();
   if((t.score-top[1].score<.055&&t.semantic<.7)||q.length<=3)return clarify('可以再说具体一点吗？请补充设备和卡住的步骤。',['连接手机','电脑读不到相机','视频导出失败'],'topic');
  }
  return answer(top,c,query,why,paused)
 }
 return {ask,rank,book}
}
const api={makeSearch,doc,labels,titleMap};
if(typeof module!=='undefined')module.exports=api;else root.Frame=api;
})(globalThis);
