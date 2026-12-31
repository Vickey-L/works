/* Bounded RAG. The same pipeline drives the local UI and the frozen experiment. */
(function(root){
'use strict';
const retain='保留原问';
const anchors=[
 [/朋友圈|发布后|发出去|发到|社交平台|上传后|传到群|分享后/, '分享后画质下降'],
 [/预览|看着很糊|画质|马赛克|模糊|不清晰|糊了/, '画面模糊，需核对出现环节'],
 [/导出|成片|剪完|剪辑|相册/, '导出视频到手机相册'],
 [/卡在|进度条|走完了|卡死|一直转|停在/, '手机导出卡在最后一步'],
 [/连不上|连不起来|配对|连接不上|无法连接/, '手机无法连接相机'],
 [/热点|搜不到|找不到网络/, '手机搜不到相机热点'],
 [/有声|只有声音|光有声音|只听到声音/, '视频播放时有声音没有画面'],
 [/噪点|暗光|夜景|夜里|夜间/, '夜景噪点与运动拖影'],
 [/近拍|近距离|贴脸|凑近/, '近距离拍摄时失焦'],
 [/多段|批量|一起存|几条/, '多段视频批量导出']
];
const privacy=s=>String(s).replace(/[\r\n\t]+/g,' ').replace(/[\w.+-]+@[\w.-]+/g,'[邮箱]').replace(/\d{7,}/g,'[编号]').replace(/(?:密码|序列号|SN)\s*[:：是]?\s*[a-z\d_-]{4,}/gi,'[编号]').slice(0,280);
const forbidden=/鼓包|进水|水迹|进液|电池|充电|发烫|起雾|过热|发热|火花|冒烟|烧焦|拆机|撬开|格式化|文件丢失|误删|覆盖|修复|恢复数据|损坏|破损|售后|赔偿|保修|维修|免费|退换|丢失|账号|密码|序列号|swollen|smoke|battery|water damage|warranty|format card/i;
const local=()=>{
 if(typeof document==='undefined'||location.hostname!=='127.0.0.1'||location.protocol!=='http:')return null;
 const token=document.querySelector('meta[name="fa-local-session"]')?.content;
 if(!token)return null;
 return async payload=>{
  const res=await fetch('/agent/infer',{method:'POST',headers:{'Content-Type':'application/json','X-FA-Session':token},body:JSON.stringify(payload),mode:'same-origin',redirect:'error',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(24000)});
  if(!res.ok)throw Error('model offline');
  return res.json()
 }
};
const intro=['先确认这一点。','针对这个情况，','可以先这样排查。','请先核对下面的条件。',''];
const ending=['',' 具体操作见下方步骤。',' 请按下方步骤核对结果。'];
function build(agent,device,infer=local(),version=infer?4:2){
 const book=agent.book,ace=device==='ace';
 const label=ace?'Ace Pro 2':'Action 4';
 async function ask(input,state={},mode='hybrid',paused=new Set()){
  const raw=String(input).trim().slice(0,280),q=privacy(raw);
  const {diagnosis:prior,...context}=state;
  let r=await agent.ask(raw,context,mode,paused);
  let extra={draft:'',supported:null,generated:false,llm:r.trace?.some(x=>x.tool.startsWith('Qwen'))||false,tokens:0};
  const trace=[];
  const note=(tool,detail)=>trace.push({tool,detail});
  const call=async p=>{const a=await infer(p);extra.tokens+=a.tokens||0;extra.llm=true;return a.text};
  function finish(memory){
   if(memory){
    memory.stage=memory.wait==='quality'||memory.last==='E11'?'分享与画质':memory.wait==='platform'||memory.wait==='symptom'||/^(E|L0[123])/.test(memory.last)?'素材导出':memory.last?book[memory.last]?.scope||'':'';
    memory.missing=({platform:'导出平台',symptom:'报错或进度状态',quality:'本地成片是否清晰'})[memory.wait]||'';
    r.state={...r.state,diagnosis:memory}
   }
   return {...r,...extra,trace:[...(r.trace||[]),...trace],sources:book[r.id]?.sources||[],memory:memory||null}
  }
  if(version<3||mode!=='hybrid'||r.state.lock||r.state.hazard||r.action==='model'||r.resolved||forbidden.test(q))return finish();
  const useMemory=version===4;
  let prev=useMemory&&prior?.device===device?prior:{};
  const clarify=(text,choices,why)=>({action:'clarify',choices,why,text,query:q,top:[],trace:r.trace,state:{...context}});
  const platform=/苹果|iPhone|ios|ipad/i.test(q)?'iPhone':/安卓|android/i.test(q)?'安卓':/电脑|macbook|windows|studio/i.test(q)?'电脑':'';
  if(/改问|重新开始|换个问题|另一个问题/.test(q)||(platform&&prev.platform&&prev.platform!==platform&&!prev.wait))prev={};
  const busyRisk=r.state.agent?.queue?.length||context.agent?.queue?.length;
  let mem={device,platform:platform||prev.platform||'',last:prev.last||'',tried:[...(prev.tried||[])],turn:(prev.turn||0)+1};
  const last=book[prev.last],failed=/^(?:我|都|刚刚|刚才|已经|也|按你说的|照你说的|全部|每步|照做|照着|试过了?|试了|试完了?|，|、|,|。|\s)*(还是不行|没用|仍没解决|仍然不行|还是不行啊|还是没用|没解决|没有改善|没效果|不管用)[。！!？?]*$/.test(q);
  const done=q.match(/^(?:已经|刚才|我)?(?:试过|做完|试完|已试|完成)(?:了)?第?([1-6一二三四五六])步(?:[，, ]*(?:还是不行|仍没解决|没用|没解决))?[。！!？?]*$/);
  if(r.action==='human'&&!(useMemory&&last&&(failed||done)&&!context.agent?.checking&&!context.hazard&&!context.lock&&!busyRisk))return finish();
  if(useMemory&&last&&/^(P|L|E|C|D|K|B0[124678]|S0[345])/.test(last.id)&&!forbidden.test(last.title)&&!busyRisk&&!paused.has(prev.last)&&(failed||done)&&!context.agent?.checking&&!/风险|暂停|复核/.test(r.why||'')){
   if(done||/每步|全都|全部|都试/.test(q)){
    const ids=done?[Number(done[1])||'零一二三四五六'.indexOf(done[1])]:last.steps.map((_,i)=>i+1);
    mem.tried=[...new Set([...mem.tried,...ids.filter(i=>i<=last.steps.length)])].sort();
   }
   const todo=last.steps.map((_,i)=>i+1).filter(i=>!mem.tried.includes(i));
   if(!todo.length||prev.asked&&failed||done&&prev.tried?.length===mem.tried.length){
    r={...clarify('已记录本轮排查结果。建议带上原始文件或报错，联系官方支持继续核查。',[],'已尝试或无法确定下一步，避免重复排查。'),action:'human'};
   }else{
    mem.asked=true;
    const n=todo[0];
    r=clarify((mem.tried.length?'已记录第 '+mem.tried.join('、')+' 步。':'还不确定你试过哪一步。')+'请确认第 '+n+' 步是否适用。'+last.steps[n-1],['已试第'+n+'步，仍没解决','全部试过了，还是不行','已解决'],'只记录用户确认过的步骤。');
    r.state={...context,last:prev.last};r.revisit=last.id;
   }
   note('已尝试的操作',last.id+' · '+(mem.tried.length?mem.tried.join('、'):'尚未确认'));
   extra.sources=last.sources;return finish(mem)
  }
  if(r.action==='human')return finish();
  if(useMemory&&ace&&!busyRisk&&!context.agent?.checking){
   const startsExport=/导不出|导出不了|没法导出|不能导出|无法导出|导出失败/.test(q)&&!/(电脑|studio|卡|进度|报错|存储|空间|码|闪退|到相册|8k|批量|找不到|灰色)/i.test(q);
   const sharing=/(朋友圈|分享后|发出去|发到群|发布以后|发给朋友)/.test(q)&&/糊|模糊|马赛克|不清晰|画质差/.test(q);
   const followUp=prev.wait==='platform'&&/^(苹果|安卓|电脑|苹果手机|iphone|ios|android|手机|windows|mac)(的|手机|端)?[。！!]?$/i.test(q);
   if(startsExport||followUp){
    if(!mem.platform){
     r=clarify('你在哪台设备上导出视频？',['iPhone','安卓','电脑'],'先确认操作平台，避免混用 App 和 Studio 的步骤。');mem.wait='platform';
    }else{
     r=clarify('在'+mem.platform+'上导出时，看到具体报错，还是一直卡在进度条？',['没有报错，卡在最后','显示空间不足','找不到原文件'],'根据实际提示选择排查步骤。');mem.wait='symptom'
    }
    mem.intent='视频导出';mem.last='';mem.tried=[];note('保存任务条件',mem.intent+' · '+(mem.platform||'待核对平台'));return finish(mem)
   }
   if(prev.wait==='symptom'&&/卡在|进度条|空间不足|找不到原文件|提示|报错|转圈/.test(q)){
    const rewritten=(mem.platform==='电脑'?'电脑 Studio ':'手机 App ')+(/卡在最后|卡在末尾/.test(q)?'导出卡在100%':'导出 '+q);
    r=await agent.ask(rewritten,{},mode,paused);note('接续导出任务',mem.platform+' · '+rewritten);
   }
   if(prev.wait==='quality'&&/^(相册|本地|导出后|没看过|还没查|只有朋友圈|手机相册|分享前|原片)/.test(q)){
    mem.local=/没看|没查/.test(q)?'未检查':/也糊|不清|模糊/.test(q)?'本地成片也糊':/清晰|清楚|只有朋友圈/.test(q)?'本地成片清晰':'未检查';
    r=await agent.ask('导出分享后视频画质模糊，'+q,{},mode,paused);note('接续画质排查',mem.local);
    }else if(sharing&&/本地|相册|导出后/.test(q)&&/很清晰|清楚|清晰|没问题/.test(q)&&!/不清|也糊|不太清/.test(q)){
    mem.local='本地成片清晰';mem.network=/朋友圈/.test(q)?'朋友圈':'';
   }else if(sharing&&!/本地|相册|导出后/.test(q)&&!prev.wait){
    mem.wait='quality';mem.network=/朋友圈/.test(q)?'朋友圈':'';mem.intent='分享后画质下降';mem.last='';mem.tried=[];
   }
  }
  if(r.state.hazard||r.state.lock||['human','model'].includes(r.action))return finish();
  let options=anchors.filter(([p])=>p.test(q)).map(x=>x[1]);
  if(infer&&options.length&&!busyRisk&&!context.agent?.checking&&!r.state.agent?.checking&&!prev.wait){
   options=[...options.slice(0,6),retain];
   try{
    const choice=await call({kind:'rewrite',question:[label,mem.platform,prev.intent,q].filter(Boolean).join(' / ').slice(0,360),choices:options});
    if(!options.includes(choice))throw Error('mismatch');
    extra.rewrite=choice;
    if(choice!==retain){
     const candidate=await agent.ask(q+' '+choice,context,mode,paused);
     // Only use a rerank if supported by the raw route, or by close vocabulary in the user's text.
     const justified=(r.id&&candidate.id===r.id)||(r.action==='out'&&candidate.id&&
        (candidate.top?.[0]?.lex>2)&&!r.state.lock&&!/其他机型|未覆盖/.test(r.why||'')&&q.length>=8);
     if(justified&&candidate.id&&!paused.has(candidate.id)&&!candidate.state.hazard&&!candidate.state.lock&&candidate.action==='answer')r=candidate;
     note('Qwen · 检索改写',choice+(justified?' · 候选核对通过':' · 保留原始判断'));
    }else note('Qwen · 检索改写',retain);
   }catch{note('检索改写未采用','沿用原始问法和机型规则。')}
  }
  if(useMemory&&mem.wait==='quality'){
   r=clarify('先核对分享之前的文件。手机相册里导出的本地视频也糊吗？',['本地成片清晰，只有朋友圈糊','相册里的成片也糊','还没查本地成片'],'区分导出和平台分享，避免先修改拍摄设置。');
   note('待确认',mem.intent+' · 本地成片是否清晰');return finish(mem)
  }
  const card=book[r.id];
  if(!card)return finish(useMemory?{...mem,last:r.state.agent?.card||'',tried:r.state.agent?.card?mem.tried:[]}:null);
  if(mem.last!==r.id){mem.tried=[];mem.platform=platform||((prev.wait||prev.intent==='视频导出')?mem.platform:'');}
  mem.last=r.id;mem.intent=card.title;
  if(busyRisk||paused.has(r.id)||!/^(?:P|S0[345]|L|E|C|D|K|B0[124678])/.test(r.id)||!card.sources?.every(s=>s.section&&s.url.startsWith('https://'))||forbidden.test(card.title))return finish(useMemory?mem:null);
  let evidence=[card.answer,...card.steps].filter(x=>x.length<=190&&!/[\n\r\t]/.test(x)).slice(0,6);
  let grounded='';
  if(r.id==='E11'&&mem.local){
   const branch=mem.local==='本地成片清晰'?card.steps[2]:mem.local==='本地成片也糊'?card.steps[1]:card.answer;
   if(mem.local==='本地成片清晰'&&!/朋友圈/.test(q+String(prev.network||'')))evidence=[card.answer];
   else if(branch){evidence=[branch];r.focus=card.steps.indexOf(branch)+1;r.byTerm=true;}
   grounded=mem.local==='未检查'?'先对比分享前后的文件。':mem.local+'。';
  }else if(r.id==='L03'&&mem.platform){
   grounded='你正在用'+mem.platform+'导出。';
   evidence=[card.answer,...card.steps.slice(0,2)];
  }else if(r.focus&&card.steps[r.focus-1])evidence=[card.steps[r.focus-1],card.answer];
  if(infer&&evidence.length)try{
   const rawDraft=await call({kind:'answer',question:[label,mem.platform,mem.local,q].filter(Boolean).join(' / ').slice(0,360),title:card.title,grounded,evidence});
   extra.draft=rawDraft;
   const fact=evidence.find(s=>(grounded?[grounded]:intro).some(a=>ending.some(b=>a+s+b===rawDraft)));
   extra.supported=!!fact;
   if(!fact)throw Error('not supported');
   extra.generated=true;extra.summary=rawDraft;extra.citedStep=card.steps.indexOf(fact)+1;
   r.text=rawDraft+'\n'+[card.answer,...card.steps,card.check].join('\n');
   note('Qwen · 生成与核对',r.id+' · '+(extra.citedStep?'第 '+extra.citedStep+' 步':'条目结论')+'与资料原文一致，保留完整指引。');
  }catch{note('未采用模型摘要','服务不可用或依据不足，使用已审核的完整指引。')}
  if(paused.has(r.id))return agent.ask(raw,context,mode,paused);
  return finish(useMemory?mem:null)
 }
 return {...agent,ask,version,kind:infer&&version>=3?'llm':agent.kind}
}
root.createDiagnostic=build;if(typeof module!=='undefined')module.exports=build;
})(globalThis);
