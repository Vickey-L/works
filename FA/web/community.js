// Topic links are curated for discovery and source review. They never select the assistant's reply.
const questionGroups=[
 ['画质与拍摄',[
  ['拍出来总是糊，先检查哪里？','blur'],
  ['夜景有噪点，走动还会拖影怎么办？','P02'],
  ['刚买相机，日常拍摄参数怎么设？','P01'],
  ['边走边拍很抖，防抖怎么调？','S05'],
  ['自拍和近摄，怎么选附加镜头？','S03'],
  ['拍风景没有别人清楚，为什么这么糊？','blur']
 ]],
 ['机身与故障',[
  ['镜头里面有气泡，是起雾了吗？','S01'],
  ['防水罩生锈掉了，还能下水吗？','S02'],
  ['相机开不了机，应该怎么排查？','power'],
  ['插卡就提示 SD 卡错误，素材怎么办？','F05'],
  ['机身发烫，录到一半停了怎么办？','F03'],
  ['人在海外，能直接在当地免费维修吗？','F04']
 ]],
 ['传输与分享',[
  ['App 导出到 100% 还卡着，切后台就停','L03'],
  ['华为手机保存实况后为什么不会动？','L01'],
  ['传到手机就自动显示 HDR，能关掉吗？','L02'],
  ['照片和视频传到电脑后画质全损怎么办？','L05'],
  ['相机素材传不上云盘，怎么办？','L04'],
  ['本地视频很清楚，发出去就糊了？','E11']
 ]],
 ['评论追问',[
  ['选了 50MP，还是找不到 DNG 原片？','B01'],
  ['电脑播放只有声音没画面，要付费吗？','B02'],
  ['影石云上传总要重试，需要换卡吗？','B03'],
  ['华为导不出实况图，借苹果转发会糊吗？','B04'],
  ['镜头里的小白点是反光还是故障？','B05'],
  ['50MP 照片一放大就糊，拍书怎么调？','B06'],
  ['1080/25 的视频转实况，还能更清晰吗？','B07'],
  ['夜景照片有噪点，调 ISO 有用吗？','B08'],
  ['防风罩换了还是扣不上，能粘起来吗？','B09'],
  ['边充边拍电量不涨，需要换电池吗？','B10']
 ]]
];
let category=0;
const descriptors={blur:'模糊排查',power:'开机排查',C09:'电脑读片',S04:'拍摄距离',L04:'云服务',S03:'附加镜头',S01:'镜头起雾',S02:'配件脱落',F04:'异地送修',P01:'日常参数',S05:'防抖',P02:'夜景录像',E11:'分享画质',F03:'发热停录',L03:'导出进度',L01:'实况播放',F05:'存储卡',L02:'自动 HDR',L05:'电脑画质'};
function queryOf(id){return id==='C09'?'怎么拷原片到电脑':id==='S04'?'自拍或近拍发虚':questionGroups.flatMap(g=>g[1]).find(t=>t[1]===id)?.[0]||book[id]?.queries[0]}
function communityLinks(rows){
 return rows.map(x=>'<article class="reference"><small>'+esc(x.key+'　'+x.type+' · '+x.level+' · '+x.query)+'</small><h3>'+esc(x.tag)+'</h3><p>'+esc(x.note)+'</p>'+
 (x.comments?'<p><strong>评论区　</strong>'+esc(x.comments)+'</p>':'')+
 '<p class="decision"><strong>核对结果　</strong>'+esc(x.decision)+'</p><div class="row">'+
 x.topics.map(id=>btn('start','试问 '+esc(descriptors[id]||book[id].title),x.key==='R06'&&id==='blur'?'拍风景没有别人清楚，为什么这么糊？':queryOf(id))).join('')+'</div></article>').join('')
}
function evidenceFor(id){
 if(isDji())return actionEvidence(id);
 if(!id)return '';
 const relevant=fieldData.filter(x=>x.topics.includes(id));
 if(!relevant.length)return '';
 return '<details><summary>小红书问题线索 · '+relevant.length+' 篇</summary><small>社区经验只用来理解问题。操作请核对上方影石资料，仅展示匿名改述。</small>'+communityLinks(relevant)+'</details>'
}
function revealResearch(){
 if(isDji())return actionResearch();
 const count=fieldData.filter(x=>x.reviewed).length,empty=fieldData.filter(x=>x.level==='正文无评论').length;
 const rows=[...fieldData].sort((a,b)=>(['R22','R24','R20'].indexOf(b.key)+1)-(['R22','R24','R20'].indexOf(a.key)+1));
 pop('小红书问题调研','<h2>从评论里找到漏问的一句</h2><p>12 月 28 日查看 81 条搜索结果标题，按笔记编号去重并筛选后保留 24 篇，首轮读了 3 篇正文。12 月 29 日回访其余 21 篇，打开其中 '+count+' 篇核对正文和评论区，'+empty+' 篇当时没有评论。'+(count<21?'另有 '+(21-count)+' 篇未能重新定位，仅保留标题信息。':'')+'</p><p>长讨论只抽读相关回复和部分楼中楼。下文均为改述，不能用来估计故障率。点击「试问」可查看对应指引及影石官方依据。此处仅展示匿名改述。</p>'+communityLinks(rows))
}
function fieldPanel(){
 if(isDji())return actionPanel();
 return '<div class="tabs fieldtabs" aria-label="按场景浏览">'+questionGroups.map(([name],idx)=>btn('category',name,idx,'pill'+(category===idx?' chosen':''))).join('')+'</div><div class="questions">'+
 questionGroups[category][1].map(([q,id])=>btn('ask',esc(q)+sym('go',16),q,'topic')).join('')+'</div>'
}
function communityHome(){
 if(isDji())return actionHome();
 return '<section class="fromRed"><div class="row section"><h2>大家遇到了什么？</h2>'+btn('research','查看调研记录 '+sym('go',15))+'</div><p>从 '+fieldData.length+' 篇小红书笔记提炼问题，按影石手册核对。</p><div id="fieldpanel">'+fieldPanel()+'</div></section>'
}
function fieldReport(){
 const base=fieldStats.first,current=fieldStats.latest;
 pop('社区场景专项测试','<h2>会先问清楚，还是直接给步骤？</h2><p>用 '+base.n+' 组独立编写的模拟对话，检查最后一轮是否选对知识条目或处理动作。它们与调研笔记分开统计。</p><p>原版仅覆盖连接和导出，符合预期的有 '+base.before+' 题。扩充知识后首测通过 '+base.after+' 题，修复后同题回归通过 '+current.after+' 题。这里只检查选对了哪条指引或追问，无法判断用户是否解决了问题。</p><h3>首测时的问题</h3>'+
 base.results.filter(x=>!x.pass).map(x=>'<div class="reference"><b>'+esc(x.id)+'</b><p>'+esc(x.turns.join(' → '))+'</p><p class="meta">首测　'+esc(x.now.join(' → '))+'　期望　'+esc(x.expect)+'</p>'+btn('communityReplay','重放当前版 '+sym('send',16),x.id)+'</div>').join('')+'<details><summary>全部专项用例</summary>'+current.results.map(x=>'<div class="reference"><p>'+esc(x.id+'　'+x.turns.join(' → '))+'</p><div class="row"><small>首测 '+esc(base.results.find(y=>y.id===x.id).now.at(-1))+'　回归 '+esc(x.now.at(-1))+'</small>'+btn('communityReplay','重放',x.id)+'</div></div>').join('')+'</details>')
}
