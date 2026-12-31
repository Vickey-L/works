const $=s=>document.querySelector(s),main=$('#main'),modal=$('#modal'),book=Object.fromEntries(cards.concat(actionData.cards).map(d=>[d.id,d])),{makeSearch,titleMap,labels}=Frame;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,name,k='',cls='link')=>'<button class="'+cls+'" data-a="'+a+'" data-k="'+esc(k)+'">'+name+'</button>';
const sym=(name,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+({
 send:'M4 12h16M13 5l7 7-7 7',go:'M9 5l7 7-7 7',connect:'M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M12 20v-.5',export:'M12 3v12M7 10l5 5 5-5M4 14v5q0 2 2 2h12q2 0 2-2v-5',plus:'M12 4v16M4 12h16',up:'M5 12l7-7 7 7M12 5v15',external:'M14 4h6v6M20 4L9 15M9 5H4v15h15v-5',search:'M16 16l5 5M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14',close:'M5 5l14 14M5 19L19 5',tick:'M4 12l5 5L20 6'
})[name]+'"/></svg>';
let nav='chat',state={},chat=[],paused=new Set(),notes=[],run=0,busy=false,box='',epoch=0;
let mode='transfer',caseId='T11',failOnly=false,libQ='',filter='all',engine,ready,full=false;

const external=(url,title)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' '+sym('external',15)+'</a>';
function pop(title,body){
 modal.innerHTML='<div class="modalhead"><strong>'+esc(title)+'</strong><button data-a="close" aria-label="关闭">'+sym('close')+'</button></div><div class="modaltext">'+body+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
let timer;
function notice(t){$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('on'),2900)}
function download(text,file,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function head(title,sub,actions=''){return '<div class="head"><div><div class="cap">'+({library:'02　/　FIELD MANUAL',eval:'03　/　PLAYBACK',feedback:'04　/　CONTACT SHEET'}[nav]||'FA. LAB')+'</div><h1>'+title+'</h1><p>'+sub+'</p></div>'+actions+'</div>'}
function form(){
 return '<form class="ask" id="askform">'+(chat.length?'':finderIcon)+'<input type="text" id="ask" aria-label="向助手提问" maxlength="280" autocomplete="off" value="'+esc(box)+'" placeholder="'+(chat.length?'继续描述你看到的情况…':'想问什么？比如，为什么拍出来很糊？')+'"><button type="submit" aria-label="发送问题" '+(busy?'disabled':'')+'>'+sym('send',21)+'</button></form>'+cloudNote()
}
const examples=[['connect','设备连接',['我的相机连不上手机','安卓插线传片要选什么模式？','Wi-Fi 密码在哪里看？','手机提示无互联网，还能传片吗？']],['export','视频导出',['下载好了，手机相册里怎么没有？','自由比例录像怎么导出竖屏？','手机批量导出，默认是多大码率？','电脑 Studio 导出卡在 0% 怎么办？']]];
function home(){
 return viewfinder()+communityHome()+'<div class="row section"><h2>连接与导出</h2>'+btn('all','查看全部指引 '+sym('send',16))+'</div><div class="grid">'+(isDji()?djiExamples:examples).map(([ico,name,qs])=>'<section class="panel topics"><h3><span class="icon '+ico+'">'+sym(ico,22)+'</span>'+name+'</h3>'+qs.map(q=>btn('ask',esc(q)+sym('go',16),q,'topic')).join('')+'</section>').join('')+'</div>'
}
function sources(d){return d.sources.map(s=>'<div class="source">'+external(s.url,s.title)+'<small>'+esc(s.section)+'</small></div>').join('')}
function content(d,focus=0,byTerm=false,focusLabel='Qwen 推荐关注'){
 return '<p class="lead">'+esc(d.answer)+'</p><ol>'+d.steps.map((x,i)=>'<li'+(focus===i+1?' class="chosenStep" data-hint="'+(byTerm?'关键词匹配':focusLabel)+'"':'')+'>'+esc(x)+'</li>').join('')+'</ol><div class="check">'+sym('tick',17)+'<span>'+esc(d.check)+'</span></div>'
}
function card(id){
 const d=book[id],off=paused.has(id);
 pop(id+'  /  '+(off?'已暂停':'使用中'),'<h2>'+esc(d.title)+'</h2><div class="meta">'+esc(d.scope)+'</div>'+content(d)+'<h3>'+brandName()+'官方依据</h3>'+sources(d)+evidenceFor(id)+'<details><summary>检索示例 · '+d.queries.length+' 条</summary><p>'+d.queries.map(esc).join('　/　')+'</p></details><div class="row">'+btn('pause',off?'恢复该条':'暂停该条',id,'outline')+btn('start','新对话试问 '+sym('send',17),d.queries[0],'solid')+'</div><small>暂停只影响本页面后续问答。若首选知识正在复核，将提示人工处理。刷新后恢复。</small>')
}
const choices=xs=>(xs||[]).map(q=>btn('ask',esc(q),q,'pill')).join('');
function talk(){
 const last=chat.at(-1).r,d=book[last.id||last.revisit];
 let side='<div class="row"><b>本轮判断</b><span class="tag">'+titleMap[last.action]+'</span></div><p class="muted">'+esc(last.why)+'</p><div class="info">设备　'+(isDji()&&state.platform==='pc'?'电脑':labels[state.platform||'auto'])+'</div>';
 if(last.trace?.length)side+='<details class="trace"><summary>FA. Agent 工作记录 · '+last.trace.length+' 步</summary>'+last.trace.map((x,i)=>'<div class="stepTrace"><i>0'+(i+1)+'</i><div><b>'+esc(x.tool)+'</b><p>'+esc(x.detail)+'</p></div></div>').join('')+'</details>';
 if(d)side+='<h3>'+brandName()+'官方依据</h3>'+sources(d)+evidenceFor(d.id);
 if(!d&&isDji()&&last.state.hazard)side+='<h3>大疆官方支持</h3>'+(last.state.loss?sources(book.J03):sources(book.J20)+actionEvidence('risk'));
 else if(!d&&last.state.field)side+=evidenceFor(last.state.field);
 if(last.top.length)side+='<details><summary>检索前 3 条</summary><small>排序分数仅用于比较，不表示正确概率。</small>'+last.top.map(x=>btn('card','<span><small>'+x.id+'</small>'+esc(book[x.id].title)+'</span><b>'+x.score.toFixed(2)+'</b>',x.id,'rank')).join('')+'</details><details><summary>查看检索过程</summary><div class="code">'+esc(last.query)+'</div>'+last.top.map(x=>'<p class="meta">'+x.id+'　语义 '+x.semantic.toFixed(2)+'　BM25 '+x.lex.toFixed(1)+'　加权 +'+x.add+'</p>').join('')+'</details>';
 return '<div class="head"><div><div class="cap">FA. AGENT　 /　FRAME '+String(chat.length).padStart(2,'0')+'</div><h2>'+modelName()+' <span class="light">影像助手</span></h2></div>'+btn('new',sym('plus',17)+' 新对话','','outline')+'</div><div class="chatgrid"><section class="panel thread"><div id="messages" aria-live="polite">'+chat.map(({q,r,vote},i)=>{
  const doc=book[r.id];
  return '<div class="pair"><div class="q">'+esc(q)+'</div><div class="reply"><div class="meta mint">'+(doc?btn('card',doc.id+'　'+esc(doc.title)+' '+sym('go',15),doc.id):titleMap[r.action])+'</div>'+memoryLine(r)+cloudReport(r)+(doc?(r.tip?'<p class="lead">'+esc(r.tip)+'</p>':'')+guidedContent(doc,r):'<p class="lead">'+esc(r.text)+'</p>')+(i===chat.length-1?'<div class="pills">'+choices(r.choices)+(r.action==='out'||r.action==='model'||r.action==='human'?external(supportURL(),brandName()+'官方支持'):'')+'</div>':'')+
  '<div class="votes">'+(vote?'<span>已记录 · '+esc(vote)+'</span>':btn('ok','有帮助',i)+btn('bad','没解决',i))+(doc?btn('card','依据与详情',r.id):'')+'</div></div></div>'
 }).join('')+'</div><details class="evidence"><summary>'+(d?'官方来源与 Agent 工作记录':'查看判断依据与 Agent 工作记录')+'</summary>'+side+'</details><div class="compose">'+form()+'<div class="row"><small>请勿输入密码或设备编号</small>'+btn('handoff','整理人工求助单')+'</div></div></section></div>'
}
function go(place=nav,scroll=false){
 if(nav!==place)$('#toast').classList.remove('on');nav=place;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===place));
 $('#count').textContent=notes.filter(n=>!n.done).length||'';
 const key=place==='chat'?(chat.length?'threadpage':'home'):place;
 const entered=main.dataset.view!==key;
 main.dataset.view=key;
 main.innerHTML=place==='chat'?(chat.length?talk():home()):place==='library'?library():place==='eval'?experimentEntry()+evaluation():feedback();
 if(place==='library')showList();
 if(entered&&!reduce.matches)main.animate([{opacity:.36,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'cubic-bezier(.2,.65,.3,1)'});
 if(scroll)window.scrollTo(0,0);
 document.body.dataset.page=key;if(key==='home'){cameraMount();motion()}
 if(key==='threadpage'&&chat.length>1){
  const item=$('.pair:last-child');const y=window.scrollY+item.getBoundingClientRect().top-Math.min(165,innerHeight*.19);
  window.scrollTo({top:Math.max(0,y),behavior:reduce.matches||entered?'instant':'smooth'})
 }
}
function reset(){diagWait('');window.faFilm?.cancel();state={};chat=[];box='';epoch++;main.removeAttribute('aria-busy');busy=false}
async function send(q,clear=false,localOnly=false){
 if(pastedSecret(q)){
  box='';if($('#ask'))$('#ask').value='';
  notice('疑似密钥，已清空。请仅在本机启动弹窗输入密钥。');return
 }
 if(clear)reset();
 if(busy)return;
 if(!q.trim()){$('#ask')?.focus();notice('先输入一个拍摄或使用问题');return}
 const requested=mentionedModel(q);
 if(requested&&requested!==device&&!state.hazard&&!state.lock){box='';switchDevice(requested);notice('已切换到 '+fullName())}
 const runner=device;
 const now=epoch,started=performance.now();busy=true;main.setAttribute('aria-busy','true');if($('#matches'))$('#matches').hidden=true;const opening=!chat.length&&main.dataset.view==='home';
 if($('#ask'))$('#ask').value='';
 box='';
 try{
  await ready;
  if(now!==epoch||runner!==device)return;
  if(engine.kind==='llm')diagWait('正在本机核对问题与资料…');
  let r=await engine.ask(q,state,'hybrid',paused);
  if(cloudEnabled&&now===epoch&&runner===device){
   const c=await cloudAnswer(q,r,state,localOnly);
   if(now!==epoch||runner!==device)return;
   if(c.reason==='auth'||c.reason==='balance')selectMode(false);
   if(r.id&&paused.has(r.id))r=await engine.ask(q,state,'hybrid',paused);
   else{
    r.cloud=c;
    const detail=c.ok?r.id+' · '+(c.focus?'步骤 '+c.focus:'结论')+'。引文已匹配，生成内容仍需核对。':cloudReasons[c.reason];
    r.trace=[...(r.trace||[]),{tool:c.ok?'DeepSeek Flash · 引用核对':'保留本机处理结果',detail:detail+cloudUsage(c)}];
   }
  }
  if(now===epoch)diagWait('');
  if(now!==epoch)return;
  const draw=()=>{if(now!==epoch)return;if(r.cloud)logCloudTurn(r,runner,performance.now()-started);state=r.state;chat.push({q,r});busy=false;
    if(nav==='chat'){go('chat',chat.length===1);if(matchMedia('(pointer:fine)').matches)$('#ask').focus({preventScroll:true})}};
  if(opening&&window.faFilm&&nav==='chat')await new Promise(resolve=>window.faFilm.change(()=>{try{draw()}finally{resolve()}},++filmNo));else draw();
 }catch(e){notice('暂时无法检索，请换个说法或查看知识库');console.error(e)}
 finally{if(now===epoch){diagWait('');busy=false;main.removeAttribute('aria-busy')}}
}
function library(){
 return head('知识库',modelName()+' · '+activeCards().length+' 条使用指引 · '+new Set(activeCards().flatMap(d=>d.sources.map(x=>x.url))).size+' 个'+brandName()+'官方链接 · '+(isDji()?'2026.12.30':'2026.12.29')+' 更新',btn('paused','已暂停 '+paused.size,'','outline'))+
 '<form class="ask find" id="findform">'+sym('search')+'<input id="libq" aria-label="搜索知识库" maxlength="180" value="'+esc(libQ)+'" placeholder="用问题、编号或关键词查找"><button type="submit" aria-label="检索">'+sym('send')+'</button></form><div class="tabs">'+(isDji()?djiFilters:[['all','全部'],['C','设备连接'],['E','视频导出'],['P','拍摄参数'],['S','镜头与防抖'],['F','设备故障'],['L','传输与分享'],['B','评论追问'],['off','暂停中']]).map(([k,v])=>btn('filter',v,k,k===filter?'pill chosen':'pill')).join('')+btn('clear','清除筛选')+'</div><div class="panel library" id="results"></div>'
}
let keyTimer;
async function showList(){
 const task=++run;
 let list=activeCards().map(x=>({id:x.id}));
 if(libQ){
  if(/^[CESPLFBDJK]\d{1,2}$/i.test(libQ))list=list.filter(x=>x.id.startsWith(libQ.toUpperCase()));
  else{await ready;list=await engine.rank(libQ)}
 }
 if(task!==run||!$('#results'))return;
 list=list.filter(x=>filter==='all'||(filter==='off'?paused.has(x.id):x.id[0]===filter));
 if(libQ)list=list.slice(0,8);
 $('#results').innerHTML=(libQ?'<small class="match">相似条目 · 最多显示 8 条，点击核对适用条件</small>':'')+(list.map(x=>{
  const d=book[x.id];
  return btn('card','<span class="docid">'+d.id+'</span><span><b>'+esc(d.title)+'</b><small>'+esc(d.scope)+'</small></span><span class="end">'+(paused.has(d.id)?'已暂停':x.score!==undefined?x.score.toFixed(2):d.sources.length+' 处依据')+'</span>'+sym('go',16),d.id,'docrow')
 }).join('')||'<p class="empty">没有符合条件的条目</p>')
}
const sets={dev:'开发题 49',holdout:'首测题 18',transfer:'新题 16'},variants={bm25:'BM25',dense:'BGE 向量',v1:'混合 V1',v2:'混合 V2'};
const changes={H03:'两个检索器都能查到有线读片。第一版在决定是否作答时漏掉「带根线」，第二版扩充了连接方式的口语表达。',H09:'只有「弄出来」还分不清原片与成片，第二版先问目标，再给入口。',H14:'上一轮已确认自由比例录像。第二版把该拍摄模式补回追问，再检索画幅设置。',H18:'「插电脑」描述连接方式，「开视频会议」才是目的。第二版识别摄像头用途，避免误给拷贝步骤。',T10:'第二版没记住用户刚刚完成电脑导出。当前版把 Studio 和查找保存位置带回检索。',T11:'第二版看见 8K 就切到单段导出限制。当前版保留批量任务，优先检查能否多选。'};
function evaluation(){
 if(isDji())return actionEvaluation();
 const {summary:s,rows}=analysisData[mode],list=rows.filter(x=>!failOnly||!x.results.v1.pass||!x.results.v2.pass),sample=list.find(t=>t.id===caseId)||list[0];
 const pct=x=>(100*x).toFixed(1)+'%';
 return head('评测台','历史实验数据 · 连接与导出。重放使用当前模式，结果可能不同。','<div class="evaluationActions">'+btn('fieldStats','社区专项','','outline')+btn('metrics','评分口径','','outline')+'</div>')+
 '<div class="tabs">'+Object.entries(sets).map(([k,v])=>btn('set',v,k,mode===k?'pill chosen':'pill')).join('')+'</div>'+
 '<div class="grid metrics"><section class="panel"><h3>联合通过 <small>共 '+s.n+' 题</small></h3>'+Object.entries(variants).map(([k,v])=>'<div class="bar"><span>'+v+'</span><div><i style="width:'+pct(s[k].passed/s.n)+'"></i></div><b>'+s[k].passed+' / '+s.n+'</b></div>').join('')+'</section><section class="panel"><h3>前 3 条召回 <small>可回答 '+s.nGold+' 题</small></h3>'+Object.entries(variants).map(([k,v])=>'<div class="bar"><span>'+v+'</span><div><i style="width:'+pct(s[k].three/s.nGold)+'"></i></div><b>'+s[k].three+' / '+s.nGold+'</b></div>').join('')+'</section></div>'+
 '<p class="muted">'+({dev:'开发题参与了设计和调试。V1、V2 均在这组题上通过，不能据此推断真实咨询表现。',holdout:'第一版先测得 14/18。第二版修复 4 题后复跑同一组，18/18 仅代表回归结果。',transfer:'第二版首次接触这组题，通过 14/16。两处错误都发生在追问中，当前版已针对它们修复。'})[mode]+'</p>'+
 '<div class="review"><section class="panel cases"><div class="row"><b>逐题复盘</b>'+btn('fail',failOnly?'看全部':'只看混合版错题')+'</div>'+list.map(x=>btn('case','<small>'+x.id+'</small><span>'+esc(x.turns.at(-1))+'</span><i class="'+(x.results.v2.pass?(x.results.v1.pass?'ok':'fix'):'miss')+'"></i>',x.id,'case '+(x===sample?'sel':''))).join('')+'</section><section class="panel detail">'+(sample?sampleBody(sample):'<p>该组混合版无错题。</p>')+'</section></div>'
}
function sampleBody(x){
 return '<div class="row"><span class="meta">'+x.id+'　'+x.type+'　/　预期 '+(x.gold[0]||titleMap[x.action])+'</span>'+btn('play','用当前版重放 '+sym('send',16),x.id)+'</div><div class="prompt">'+x.turns.map((q,i)=>'<p><small>0'+(i+1)+'</small>'+esc(q)+'</p>').join('')+'</div>'+(changes[x.id]?'<p class="diag">'+changes[x.id]+'</p>':'')+
 Object.entries(variants).map(([k,v])=>{
 const r=x.results[k];return '<details><summary><span class="'+(r.pass?'good':'wrong')+'">'+(r.pass?'通过':'未过')+'</span>'+v+'　'+esc(r.route.join(' → ').replace(/answer|clarify|model|out|human/g,t=>titleMap[t]))+'</summary><p class="meta">'+esc(r.why)+'</p><p class="explain">'+esc(r.text)+'</p><small>前三候选　'+(r.top.map(a=>a[0]).join(' / ')||'未进入检索或未返回')+'</small></details>'
 }).join('')+(fixes[x.id]?'<details><summary><span class="good">回归</span>当前版　'+esc(fixes[x.id].route.join(' → '))+'</summary><p>'+esc(fixes[x.id].query)+'</p><div class="explain">'+esc(fixes[x.id].text)+'</div></details>':'')
}

function feedback(){
 const total=notes.length,open=notes.filter(t=>!t.done).length;
 return head('反馈箱','仅本页暂存，刷新清空。导出只包含知识编号、动作、原因和状态。',btn('download','导出匿名记录','','outline'))+
 '<section class="panel"><h3>本次演示　<small>共 '+total+' 条 · 待复核 '+open+' 条</small></h3>'+
 (total?[...notes].reverse().map(n=>'<div class="fb"><span class="tag">'+(n.done?'已处理':'待复核')+'</span><span><b>'+esc(n.reason)+'</b><small>'+(n.id||titleMap[n.action])+'　'+(n.id?esc(book[n.id].title):'未发出操作指引')+'</small></span><div class="pills">'+(n.id?btn('card','查看知识',n.id):'')+btn('replay','重放',n.seq)+btn('done',n.done?'重新打开':'完成复核',n.seq)+'</div></div>').join(''):'<div class="empty"><h2>还没有反馈</h2><p>在助手回复下选择「有帮助」或「没解决」，就可以在这里复盘。</p>'+btn('new','去提问','','solid')+'</div>')+'</section><p class="muted">复核建议　先核对官方段落，再用原问题重放。发现依据过期时，可在知识详情暂停该条，避免继续给出步骤。</p>'
}
function vote(i,reason){
 let item=chat[i];if(!item||item.vote)return;
 if(item.r.cloud?.row)item.r.cloud.row.feedback=reason;
 item.vote=reason;notes.push({seq:notes.length+1,id:item.r.id||'',action:item.r.action,...(item.r.cloud?{answerSource:item.r.cloud.ok?'deepseek-flash':'local',fallback:item.r.cloud.reason||''}:{}),reason,done:reason==='有帮助',turns:chat.slice(0,+i+1).map(x=>x.q)});
 go();notice('已保存到本页反馈箱')
}
function humanText(){
 const history=chat.map(t=>t.q).join(' → '),refs=[...new Set(chat.map(t=>t.r.id).filter(Boolean))];
 return ['机型　'+(state.lock?'待核实':fullName()),'设备　'+(state.diagnosis?.platform||(state.platform&&state.platform!=='auto'?((isDji()&&state.platform==='pc')?'电脑':labels[state.platform]):'待补充')),'咨询经过　'+history,'已查指引　'+(refs.map(x=>x+' '+book[x].title).join('、')||'暂无'),'已确认尝试　'+confirmedSteps(),'实际结果　请补充',isDji()?'相机固件 / DJI Mimo 版本及错误码　请补充':'App / Studio 版本及错误码　请补充'].join('\n')
}
function about(){
 pop('关于 FA.',modePicker()+'<h2>本机检索，按依据作答</h2><p>这是支持 Insta360 Ace Pro 2 和 DJI Osmo Action 4 的非官方作品集原型。当前使用'+(full?' BGE 中文向量模型、BM25 字词检索和设备规则。':'本机词项与规则模式，未加载语义模型。')+'FA. Agent 拆分多问，检查机型、暂停状态与来源，支持按复验结果继续排查。'+(cloudToken?'云端回答需要通过引用检查，仍可能有误。可随时展开本机完整指引核对。':engine?.kind==='llm'?'本机 Qwen 在限定范围内改写检索词、选择追问、依据命中的知识生成摘要。摘要逐句核对，原操作和来源可展开查看。':'当前为离线模式。仓库另附可选的 DeepSeek 接口与本机 Qwen 接入代码。')+'候选内容仍可能与设备或软件版本不符。</p><p>问答、反馈和暂停状态在内存中保留，刷新即清空。不会读取你的相机或自动提交工单。'+(cloudToken?'仅在云端模式按上述范围发送问题，反馈与重放在本机处理。':'本模式不会上传问题。')+'相机预览、对焦和曝光是网页模拟，不会控制实物。查看官方网页需要网络。</p><p>'+external(supportURL(),fullName()+' 服务与支持')+'</p><p>取景器使用示意插画。研究线索均为匿名改述，操作请查对应官方资料。评测台展示研发阶段的历史结果，轻量版默认使用字词与规则检索。</p>'+(full?btn('lic','下载许可与第三方声明'):''))
}
async function play(turns){
 reset();go('chat',true);
 const mark=epoch;
 for(let text of turns){if(epoch!==mark)break;await send(text,false,true)}
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('button');if(!target)return;
 if(target.dataset.nav)return go(target.dataset.nav,true);
 const {a,k}=target.dataset;
 switch(a){
 case 'model':switchDevice(k);break;
 case 'actPlay':await play(actionData.stats.results.find(x=>x.id===k).turns);break;
 case 'home':reset();go('chat',true);break;
 case 'research':revealResearch();break;
 case 'jumpNotes':modal.querySelector('#audit-'+k)?.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});break;
 case 'category':category=Number(k);$('#fieldpanel').innerHTML=fieldPanel();break;
 case 'compare':showExperiment();break;
 case 'caseStudy':{const target=globalThis.faHistory?.diff[Number(k)];if(!target||busy)break;switchDevice(target.device);await play(target.turns);break}
 case 'fieldStats':fieldReport();break;
 case 'communityReplay':modal.close();await play(fieldStats.latest.results.find(t=>t.id===k).turns);break;
 case 'about':about();break;
 case 'cloudLog':exportCloudLog();break;
 case 'selectMode':if(!busy){selectMode(k==='1');modal.close();notice(cloudEnabled?'已启用 DeepSeek 云端':engine.kind==='llm'?'已启用 Qwen 增强':'已切换到快速检索')}else notice('本轮结束后可切换模式');break;
 case 'lic':download($('#notices').textContent,'FA-notices.txt');break;
 case 'close':modal.close();break;
 case 'ask':await send(k);break;
 case 'new':reset();go('chat',true);$('#ask').focus();break;
 case 'start':modal.close();await play([k]);break;
 case 'all':filter='all';libQ='';go('library',true);break;
 case 'paused':filter='off';libQ='';go('library');break;
 case 'filter':filter=k;go();break;
 case 'clear':filter='all';libQ='';go();break;
 case 'card':card(k);break;
 case 'pause':if(paused.has(k))paused.delete(k);else paused.add(k);modal.close();go();notice(k+(paused.has(k)?' 已暂停':' 已恢复'));break;
 case 'set':mode=k;caseId=k==='transfer'?'T11':k==='holdout'?'H18':'D42';failOnly=false;go();break;
 case 'case':{let st=$('.cases').scrollTop;caseId=k;go();$('.cases').scrollTop=st;if(innerWidth<760)$('.detail').scrollIntoView({block:'start'});break}
 case 'fail':failOnly=!failOnly;go();break;
 case 'play':await play(analysisData[mode].rows.find(x=>x.id===k).turns);break;
 case 'metrics':pop('如何读这些数','<h2>三个检查同时通过才计分</h2><p>取最后一轮，核对动作、首条证据和指定要点。追问、型号提醒、拒答与人工协助只核对动作。每道可答题只设一条目标知识。</p><p>前三召回只统计可答题。若助手提前拒答或未返回目标知识，记作未召回。</p><h3>四组对照</h3><p>BM25 检索当前一句的字词。BGE 比较当前一句与知识样例的向量相似度。两条基线都没有多轮和拒答设计。</p><p>混合 V1 加入设备条件、上下文和分流。V2 在首测之后修正 4 类问题。当前版又修正 2 类追问。分数变化包含规则与任务设计的影响，无法单独归因给模型。</p><p>合成集只检验指定动作与关键词，不能代表用户解决率、整段对话质量或真人满意度。</p>');break;
 case 'ok':vote(k,'有帮助');break;
 case 'bad':pop('哪里没解决？','<p>只记录选项，用于本次复盘。问题文本仅在本页重放，不随反馈导出。</p><div class="pills">'+['没听懂问题','设备或型号不符','步骤和界面不同','缺少关键步骤','依据可能过期','需要人工'].map((s,i)=>btn('reason',s,k+'|'+s,'pill')).join('')+'</div>');break;
 case 'reason':modal.close();vote(...k.split('|'));break;
 case 'done':notes[k-1].done=!notes[k-1].done;go();break;
 case 'replay':await play(notes[k-1].turns);break;
 case 'download':if(!notes.length)return notice('还没有可导出的记录');download(JSON.stringify(notes.map(({turns,...x})=>x),null,2),'FA_'+modelName()+'_反馈.json','application/json');break;
 case 'handoff':pop('人工求助单草稿','<p>仅生成本地草稿，尚未提交。请补充实际尝试并移除个人信息，确认后自行联系官方客服。</p><textarea id="draft" aria-label="求助单草稿">'+esc(humanText())+'</textarea><div class="row">'+btn('save','保存草稿','','solid')+external(supportURL(),'前往官方支持')+'</div>');break;
 case 'save':download($('#draft').value,'求助单草稿.txt');break
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='ask'){
  if(pastedSecret(e.target.value)){e.target.value='';notice('疑似密钥，已清空。请仅在启动弹窗输入。')}
  box=e.target.value;preview(box)
 }
 if(e.target.id==='libq'){libQ=e.target.value.trim();clearTimeout(keyTimer);keyTimer=setTimeout(showList,220)}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='askform')send($('#ask').value.trim());else showList()});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let raf=0,previewTimer,seq=0;
function motion(){
 document.body.classList.toggle('scrolled',scrollY>24);if(reduce.matches||!$('.scene'))return;
 const sc=$('.scene'),ratio=Math.min(1,Math.max(0,scrollY/480));
 sc.style.setProperty('--dy',(ratio*8)+'px');
 sc.style.setProperty('--zoom',1+.04*ratio);
}
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{motion();raf=0})},{passive:true});
function preview(text){
 const tray=$('#matches'),id=++seq;
 if(!tray)return;
 clearTimeout(previewTimer);
 if(text.trim().length<2){tray.hidden=true;return}
 previewTimer=setTimeout(async()=>{
  await ready;
  const target=mentionedModel(text);
  if((target&&target!==device)||state.hazard||state.lock){tray.hidden=true;return}
  const options=(await engine.rank(text)).filter(x=>!paused.has(x.id)&&(x.lex>3||x.semantic>.52)).slice(0,3);
  if(id!==seq||!tray.isConnected||document.activeElement!==$('#ask'))return;
  tray.innerHTML=options.map(o=>btn('card',sym('search',16)+esc(book[o.id].title),o.id,'quick')).join('');
  tray.hidden=!options.length
 },175)
}
document.addEventListener('keydown',e=>{
 const tray=$('#matches');
 if(!tray||tray.hidden||modal.open)return;
 if(e.key==='Escape'){tray.hidden=true;return}
 const targets=[$('#ask'),...tray.querySelectorAll('button')],i=targets.indexOf(document.activeElement);
 if(i>=0&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();targets[(i+(e.key==='ArrowDown'?1:targets.length-1))%targets.length].focus({preventScroll:true});
 }
});
document.addEventListener('pointerdown',e=>{const tray=$('#matches');if(tray&&!e.target.closest('.searchwrap')){seq++;tray.hidden=true}});
document.addEventListener('focusin',e=>{const tray=$('#matches');if(tray&&!e.target.closest('.searchwrap'))tray.hidden=true});
syncDevice();go();
ready=(async()=>{
 let enc=null;
 if(globalThis.ort)try{enc=await loadModel();await enc('连接相机');full=true}
 catch(e){console.warn('BGE initialization failed',e);enc=null}
 const ace=fieldService(Frame,service,cards,vectors,enc),dji=actionService(Frame,actionData.cards,actionData.vectors,enc);
 cameraPipelines={
   quick:{ace:createRelease(ace,cards,'ace',null,null),dji:createRelease(dji,actionData.cards,'dji',null,null)},
   qwen:{ace:createRelease(ace,cards,'ace'),dji:createRelease(dji,actionData.cards,'dji')}
 };
 selectMode(cloudToken?cloudEnabled:true)
})();
