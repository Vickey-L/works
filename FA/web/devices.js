// Each camera has its own retriever, transcript, review flags and feedback.
let device=location.hash.toLowerCase()==='#action4'?'dji':'ace';
const engines={},sessions={};
const isDji=()=>device==='dji', modelName=()=>isDji()?'Action 4':'Ace Pro 2';
const brandName=()=>isDji()?'大疆':'影石',fullName=()=>isDji()?'DJI Osmo Action 4':'Insta360 Ace Pro 2';
const activeCards=()=>isDji()?actionData.cards:cards;
const supportURL=()=>isDji()?'https://www.dji.com/cn/support/product/osmo-action-4':'https://onlinemanual.insta360.com/acepro2/zh-cn/';
const djiFaces=[
 {label:'雪地',txt:'逆光拍人脸黑怎么办？',alt:'运动相机取景器插画'},
 {label:'骑行',txt:'拍骑行视频全是风声怎么解决？',alt:'运动相机取景器插画'},
 {label:'夜景',txt:'夜骑开了防抖还是拖影',alt:'运动相机取景器插画'}
];
const djiFilters=[['all','全部'],['D','连接与导出'],['K','拍摄与收音'],['J','设备与保养'],['off','暂停中']];
const djiExamples=[['connect','连接 DJI Mimo',['D01','D05','D06','D07']],['export','传输与剪辑',['D08','D11','D12','D15']]].map(([icon,label,ids])=>[icon,label,ids.map(id=>actionData.cards.find(c=>c.id===id).queries[0])]);
const djiGroups=[
 ['小红书提问',['Mimo 拼接多段视频，导出 4K 还是糊','相机没下过水，镜头反复起雾怎么办？','还没激活怎么已经在保中？','演唱会舞台太暗，参数怎么调？','4K50 拍脚下的花还是糊，要开 HDR 吗？','Mimo 传视频慢，是用蓝牙下载吗？']],
 ['拍摄与收音',['K25','K26','K08','K14','K20','K21']],
 ['连接与直播',['D04','D09','D10','D22','D18','D20']],
 ['设备与保养',['J21','J04','J10','J11','J12','J14']]
];
function syncDevice(){
 document.body.dataset.model=device;
 document.querySelectorAll('[data-a=model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===device));
 document.title='FA. — '+fullName()+' 影像助手';
 $('#footerModel').textContent=modelName();
 faces=isDji()?djiFaces:aceFaces;
}
function mentionedModel(q){
 const s=q.normalize('NFKC').toLowerCase().replace(/[\s_-]/g,'');
 const d=/(action|oa|ac)4(?![0-9]|pro)/.test(s),a=/(acepro2|ap2)(?!\d)/.test(s);
 if((d&&a)||/(?:action|oa)[1-356789]|pocket\d|gopro|acepro[13]|action4pro/.test(s))return '';
 if(a)return 'ace';
 if(d||(/(?:dji)?mimo/.test(s)&&!/insta360|影石|ace/.test(s)))return 'dji';
 return '';
}
function switchDevice(next){
 if(next===device||!['ace','dji'].includes(next))return;
 sessions[device]={state,chat,box,notes,paused,category,filter,libQ,face,magnify,guides,ev,failOnly};
 reset();clearTimeout(previewTimer);clearTimeout(keyTimer);seq++;run++;
 device=next;
 ({state={},chat=[],box='',notes=[],paused=new Set(),category=0,filter='all',libQ='',face=0,magnify=1,guides=false,ev=0,failOnly=false}=sessions[next]||{});
 engine=engines[next];syncDevice();
 try{history.replaceState(null,'',isDji()?'#action4':'#acepro2')}catch{}
 go(nav,true);
}
addEventListener('hashchange',()=>switchDevice(location.hash.toLowerCase()==='#action4'?'dji':'ace'));
function actionHome(){
 return '<section class="fromRed"><div class="row section"><h2>大家遇到了什么？</h2>'+btn('research','查看调研记录 '+sym('go',15))+'</div><p>从 '+(actionData.review.initial+actionData.review.added)+' 篇小红书笔记和 '+actionData.review.forum+' 则大疆社区讨论中整理问题，操作步骤按大疆官方资料核对。</p><div id="fieldpanel">'+actionPanel()+'</div></section>'
}
function actionPanel(){
 return '<div class="tabs fieldtabs" aria-label="按场景浏览">'+djiGroups.map(([name],i)=>btn('category',name,i,'pill'+(i===category?' chosen':''))).join('')+'</div><div class="questions">'+djiGroups[category][1].map(key=>{const q=book[key]?.queries[0]||key;return btn('ask',esc(q)+sym('go',16),q,'topic')}).join('')+'</div>'
}
function actionRefs(posts){
 return posts.map(x=>'<article class="reference"><small>'+esc(x.key+'　'+x.platform+' · '+x.level)+'</small><h3>'+esc(x.tag)+'</h3><p>'+esc(x.note)+'</p>'+
  (x.comments?'<p><strong>回复线索　</strong>'+esc(x.comments)+'</p>':'')+
  '<p class="decision"><strong>核对结果　</strong>'+esc(x.decision)+'</p><div class="row">'+btn('start','试问「'+esc(x.example)+'」 '+sym('send',15),x.example)+'</div><div class="row">'+
  x.topics.map(id=>btn('card',esc(id+' · '+book[id].title),id)).join('')+'</div></article>').join('')
}
function actionEvidence(id){
 const ids=({blur:['K03','K04','K08','D13','K26','K27'],transfer:['D08','D11'],power:['J05','J08'],wire:['D09','D10','D12'],link:['D04','D05'],water:['J11','J12'],lowLight:['K08'],process:['D08','D16','D21'],stop:['J10'],risk:['J20']})[id]||[id];
 const posts=actionData.posts.filter(p=>p.topics.some(k=>ids.includes(k)));
 return posts.length?'<details><summary>社区问题线索 · '+posts.length+' 则</summary><small>用户描述与回复仅提供线索。长讨论只核对了部分评论，仅展示匿名改述。</small>'+actionRefs(posts)+'</details>':''
}
function actionResearch(){
 const {initial,forum,revisited,added}=actionData.review;
 const fresh=actionData.posts.filter(p=>p.level.startsWith('同词补检'));
 const first=actionData.posts.filter(p=>p.platform==='小红书'&&!fresh.includes(p));
 const discussions=actionData.posts.filter(p=>p.platform==='大疆社区');
 const missing=actionData.omitted;
 const blanks=[...fresh,...missing].filter(x=>x.level.includes('空白')).length;
 const archived=missing.length?'<details class="auditSkip"><summary>仅查阅，未列入问答 · '+missing.length+' 篇</summary>'+missing.map(x=>'<section><small>'+esc(x.key+'　'+x.level)+'</small><h3>'+esc(x.tag)+'</h3><p>'+esc(x.note)+' '+esc(x.comments)+'</p><p>'+esc(x.decision)+'</p>'+'</section>').join('')+'</details>':'';
 const nav=[['latest','同词补检',added],['original','首轮笔记',initial],['forum','大疆社区',forum]].map(([id,name,n])=>btn('jumpNotes',name+' '+n,id)).join('');
 pop('Action 4 · 问题调研','<h2>评论里的办法，哪些能用？</h2><p>首轮搜索「大疆action4 求助」查看 26 条标题，打开 11 篇，保留 '+initial+' 篇。原结果发生变化，按相同检索词和笔记编号去重后，另读 '+revisited+' 篇，标为「同词补检」。无法确认它们就是首轮剩余的笔记。</p>'+
 '<p>补检中 '+(revisited-blanks)+' 篇可见评论，'+blanks+' 篇评论区显示空白。标注的评论数来自平台，长讨论只抽读了部分回复。回复只用于提炼问题，操作按官方资料复核。试问会开启新对话。</p>'+
 '<div class="auditNav">'+nav+'</div>'+archived+'<h3 id="audit-latest" class="auditTitle">同词补检 · '+added+' 篇可试问</h3>'+actionRefs(fresh)+
 '<h3 id="audit-original" class="auditTitle">首轮笔记 · '+initial+' 篇</h3>'+actionRefs(first)+
 '<h3 id="audit-forum" class="auditTitle">大疆社区 · '+forum+' 则</h3><p>仅核对了公开索引中的正文与回复，未能完整打开原帖。仅保留问题改述。</p>'+actionRefs(discussions));
}
function actionEvaluation(){
 const s=actionData.stats, list=s.results.filter(t=>!failOnly||!t.pass||actionData.firstgot[t.id]!==t.expect);
 const label=x=>titleMap[x]||x;
 return head('评测台','Osmo Action 4 · '+s.n+' 组模拟对话 · 历史评测，重放使用当前模式',btn('fail',failOnly?'显示全部':'查看错题','','outline'))+
 '<section class="actionScores">'+[['首次测试',s.first],['调整后复测',s.ok],['关闭向量检索',s.lexical]].map(([t,n])=>'<div><small>'+t+'</small><b>'+n+'<span> / '+s.n+'</span></b></div>').join('')+'</section>'+
 '<p class="muted">取最后一轮，核对命中的知识编号或处理动作。首次测试后按错题调整，再用同一组问题复测。关闭向量后仍保留规则和字词检索。以上结果无法推算实际用户的解决率。</p>'+
 '<div class="actionReview">'+(list.map(t=>'<div><small>'+esc(t.id)+'</small><div><b>'+esc(t.turns.join(' → '))+'</b><p>预期 '+esc(label(t.expect))+'　首测 '+esc(label(actionData.firstgot[t.id]))+'　复测 <span class="'+(t.pass?'good':'wrong')+'">'+esc(label(t.got))+'</span></p></div>'+btn('actPlay','重放 '+sym('go',14),t.id)+'</div>').join('')||'<p>没有符合条件的题目。</p>')+'</div>'
}
