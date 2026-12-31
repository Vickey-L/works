/* Same in both camera views. No model output is parsed as HTML. */
function guidedContent(card,r){
 if(r.cloud?.ok)return cloudContent(card,r.cloud);
 if(!r.generated)return content(card,r.focus,r.byTerm);
 const citation=card.id+' · '+(r.citedStep?'步骤 '+r.citedStep:'结论');
 const summary='<div class="diagsrc">本机 Qwen　'+btn('card',esc(citation)+'　查依据 ↗',card.id)+'</div><p class="lead">'+esc(r.summary)+'</p>';
 const detail=content(card,r.focus,r.byTerm);
 return summary+(r.citedStep?'<details class="diagmore"><summary>查看完整指引与复验方法</summary>'+detail+'</details>':detail.slice(detail.indexOf('<ol>')))
}
function memoryLine(r){
 const m=r.memory;
 if(!m)return '';
 const fields=[m.platform,r.id?'':m.intent||m.stage,r.generated?'':m.local,m.tried?.length?'已试第 '+m.tried.join('、')+' 步':'',m.missing?'待确认 '+m.missing:''].filter(Boolean);
 if(!fields.length)return '';
 return '<div class="diagmem">'+esc(fields.join('　/　'))+'</div>'
}
function experimentEntry(){
 if(!globalThis.faExperiment)return '';
 return '<div class="labJump"><div><small>FA. LAB　 /　V1 — V4</small><strong>同一批新问题，四种问答方案</strong></div>'+btn('compare','查看四版对照　↗','','outline')+'</div>'+versionHistory()
}
function showExperiment(){
 const url=URL.createObjectURL(new Blob([globalThis.faExperiment],{type:'text/html;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),120000)
}
function confirmedSteps(){
 const ledger=new Map();
 for(const x of chat){
  const m=x.r.memory;
  if(m?.tried?.length&&m.last&&book[m.last])ledger.set(m.last,m.tried)
 }
 return [...ledger].map(([id,ns])=>id+' 第 '+ns.join('、')+' 步').join('，')||'请补充';
}
function diagWait(label){
 document.getElementById('diagwait')?.remove();
 if(!label)return;
 const el=document.createElement('div');el.id='diagwait';el.setAttribute('role','status');el.textContent=label;
 document.body.append(el)
}
let cameraPipelines=null;
function selectMode(enhanced){
 cloudEnabled=!!cloudToken&&enhanced;
 if(cloudToken)try{
  if(enhanced)sessionStorage.removeItem('fa.localOnly');else sessionStorage.setItem('fa.localOnly','1')
 }catch{}
 if($('#cloudnote'))$('#cloudnote').outerHTML=cloudNote();
 if(!cameraPipelines)return;
 const next=enhanced&&!cloudToken?cameraPipelines.qwen:cameraPipelines.quick;
 Object.assign(engines,next);engine=engines[device];
 $('#status').textContent=cloudEnabled?'DeepSeek · 云端':engine.kind==='llm'?'Qwen · 本机 RAG':full?'本地 AI 就绪':'字词检索模式';
 $('#status').classList.toggle('online',full)
}
function modePicker(){
 if(cloudToken)return cloudPicker();
 if(!cameraPipelines||cameraPipelines.qwen.ace.kind!=='llm')return '';
 return '<div class="diagpicker"><b>本轮问答模式</b><p>快速模式保留检索、多轮记忆和风险分流。增强模式再用 Qwen 生成有依据的摘要，通常需要多等几秒。切换仅影响后续提问。</p>'+['快速检索','Qwen 增强'].map((name,i)=>btn('selectMode',name,String(i),((engine.kind==='llm')===!!i)?'solid':'outline')).join(' ')+'</div>'
}
function versionHistory(){
 const x=globalThis.faHistory;
 if(!x)return '';
 const label=k=>({out:'超出范围',human:'人工协助',clarify:'继续追问',model:'确认机型'}[k]||k);
 return '<details class="labHistory"><summary>查看完整版历史评测与修复记录</summary><p>四个版本首测均命中 24/28 组。另一批独立复验中，快速检索与本机增强模式均命中 16/20 组。下面分开展示新题结果与同题回归。</p>'+
 '<div class="histRow"><b>本机增强</b><b>末轮</b><b>逐轮</b><b>多轮全过</b></div>'+x.rows.map(t=>'<div class="histRow"><span>'+esc(t.label)+'</span><span>'+esc(t.end)+'</span><span>'+esc(t.pass)+'</span><span>'+esc(t.chain)+'</span></div>').join('')+
 '<p>以下错例参与过修复。同题通过不能说明真机操作成功，点击原问可开启新对话重试。</p>'+
 x.diff.map((t,i)=>'<div class="histCase"><small>'+esc((t.device==='ace'?'Ace Pro 2':'Action 4')+' · '+t.key+'　'+label(t.before)+' → '+label(t.after)+'　'+(t.passed?'已通过':'待复核'))+'</small>'+btn('caseStudy',esc(t.ask)+(t.turns.length>1?'　含前文':'')+' ↗',String(i))+'</div>').join('')+'</details>'
}
