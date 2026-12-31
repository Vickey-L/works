/* Only the loopback DeepSeek launcher supplies the short-lived session token. */
const cloudToken = globalThis.location?.protocol==='http:' && location.hostname==='127.0.0.1'
  && globalThis.document?.querySelector('meta[name="fa-cloud"]')?.content;
let cloudEnabled=!!cloudToken;
// Store only an opt-out, never a key, prompt, model result or session token.
if(cloudToken)try{cloudEnabled=sessionStorage.getItem('fa.localOnly')!=='1'}catch{cloudEnabled=false}
const cloudRows=[];
const cloudStats={requests:0,accepted:0,tokens:0,reported:0};
const cloudReasons={
 private:'疑似包含隐私信息，未发往云端',local:'本轮由本机处理，未发往云端',
 replay:'演示重放仅在本机运行',auth:'密钥未通过验证，请关闭启动窗口，重新启动并输入密钥',
 balance:'DeepSeek 账户余额不足',limit:'DeepSeek 请求过于频繁，稍后再试',
 busy:'已有请求处理，未发往云端',timeout:'DeepSeek 请求超时，未自动重试',
 service:'DeepSeek 暂时不可用',network:'连接中断，请检查网络和启动窗口',
 format:'云端没有返回完整回答',evidence:'云端回答未通过依据核对',
 request:'云端暂不接受这一请求',invalid:'请求参数异常，未发往云端'
};
function pastedSecret(q){
 return /(?:^|[^a-z0-9])sk[-_][a-z0-9_-]{6,}|(?:api[ _-]?key|bearer|密钥|秘钥)\s*[:：= ]+\s*\S{8,}/i.test(q.normalize('NFKC'))
}
function cloudNote(){
 if(!cloudToken)return '';
 return '<div id="cloudnote" class="cloudnote">'+(cloudEnabled?'DeepSeek 云端 · 按量计费':'快速检索 · 仅本机')+btn('selectMode',cloudEnabled?'切回本机':'启用云端（计费）',cloudEnabled?'0':'1')+'</div>'
}
function cloudPicker(){
 const s=cloudStats;
 return '<div class="diagpicker"><b>问答模式</b><p>本机先查资料。启用云端后，符合条件的本轮问题、机型、排查条件与一条知识会发往 DeepSeek，按实际用量计费。请勿输入个人信息。切换只影响后续提问。</p>'+
 ['快速检索','DeepSeek 云端'].map((name,i)=>btn('selectMode',name,String(i),cloudEnabled===!!i?'solid':'outline')).join(' ')+
 '<p>本页已请求生成 '+s.requests+' 次，采用 '+s.accepted+' 次。'+s.reported+' 次返回了用量，共 '+s.tokens+' tokens。刷新后重置，未采用的回答也可能计费。'+external('https://api-docs.deepseek.com/zh-cn/quick_start/pricing/','计费说明')+'</p>'+
 (cloudRows.length?btn('cloudLog','导出本页试用记录 ↓','','outline')+'<p>只含机型、条目编号、处理方式、回退原因、计时、用量和反馈选项，不含对话原文。</p>':'')+'</div>'
}
function cloudGate(q,r,context,localOnly){
 if(localOnly)return 'replay';
 q=q.normalize('NFKC');
 if(pastedSecret(q)||/api[ _-]?key|bearer\s|token\s*[=:]|password|passwd|密码|口令|秘钥|密钥|序列号|身份证|地址|电话|手机号|邮箱|验证码|账号|订单号|护照|微信号|银行卡|(?:^|\W)(?:s\/?n|serial[- ]?(?:number|no\.?))\s*[:：=]?\s*[\w-]{4,}|@\s*[\w.-]+\.[a-z]{2,}|(?:\d[\s()\-]*){7,}|https?:\/\/|[A-Za-z0-9_-]{24,}/i.test(q))return 'private';
 const doc=book[r.id];
 if(r.action!=='answer'||!doc||r.resolved||paused.has(r.id)||!doc.sources?.length||
    !/^(?:[CELPDK]\d\d|S0[345]|B0[124678])$/.test(r.id)||
    [r.state,context].some(x=>x?.hazard||x?.lock||x?.agent?.queue?.length||x?.agent?.checking)||
    /鼓包|冒烟|进水|漏液|电池|充电|焦味|进液|泡水|浸水|水迹|发烫|起雾|过热|发热|烧焦|拆机|硬撬|格式化|删除|误删|找回|覆盖|丢失|损坏|破损|数据恢复|售后|赔偿|保修|检修|维修|退换|免费|付款|费用|报修|客服|swoll|smoke|overheat|battery|water damage|warranty|format card|refund|repair|disassembl/i.test(q+doc.title))return 'local';
 return ''
}
async function cloudAnswer(q,r,context,localOnly){
 const gate=cloudGate(q,r,context,localOnly);
 if(gate)return {ok:false,reason:gate,skipped:true};
 const m=r.memory||{},controller=new AbortController(),timer=setTimeout(()=>controller.abort(),21500);
 diagWait('DeepSeek 正在结合资料回答…');
 cloudStats.requests++;
 try{
  const response=await fetch('/agent/deepseek',{method:'POST',redirect:'error',cache:'no-store',signal:controller.signal,
   headers:{'Content-Type':'application/json','X-FA-Session':cloudToken},
   body:JSON.stringify({device,question:q,card:r.id,context:{platform:m.platform||'',local:m.local||'',tried:m.tried||[]}})});
  if(!response.ok)return {ok:false,reason:'network'};
  const x=await response.json(),doc=book[r.id],tokens=x.usage?.total_tokens;
  if(Number.isSafeInteger(tokens)&&tokens>=0){cloudStats.tokens+=tokens;cloudStats.reported++}
  if(!x.ok)return {ok:false,reason:Object.hasOwn(cloudReasons,x.reason)?x.reason:'format',tokens};
  const evidence=[doc.answer,...doc.steps][x.focus];
  if(x.card!==r.id||!Number.isInteger(x.focus)||!evidence||typeof x.quote!=='string'||x.quote.trim().length<Math.min(8,evidence.length)||!evidence.includes(x.quote)||
     typeof x.answer!=='string'||!x.answer.trim()||x.answer.length>180||/[<>]/.test(x.answer)||paused.has(r.id))return {ok:false,reason:'evidence',tokens};
  cloudStats.accepted++;
  return {ok:true,answer:x.answer,quote:x.quote,focus:x.focus,tokens}
 }catch(err){return {ok:false,reason:err.name==='AbortError'?'timeout':'network'}}
 finally{clearTimeout(timer)}
}
function cloudUsage(c){
 return Number.isSafeInteger(c.tokens)&&c.tokens>=0?' · '+c.tokens+' tokens':''
}
function cloudReport(r){
 const c=r.cloud;
 if(!c||c.ok)return '';
 return '<div class="diagmem cloudfallback">本机回答 · '+esc(cloudReasons[c.reason])+cloudUsage(c)+'</div>'
}
function cloudContent(card,c){
 const ref=card.id+' · '+(c.focus?'步骤 '+c.focus:'结论');
 return '<div class="diagsrc">DeepSeek Flash'+cloudUsage(c)+'　'+btn('card',esc(ref)+'　查依据 ↗',card.id)+'</div>'+
 '<p class="lead">'+esc(c.answer)+'</p><details class="diagmore"><summary>核对引用、完整指引与复验方法</summary>'+
 '<blockquote class="cloudquote">'+esc(c.quote)+'</blockquote>'+content(card,c.focus,false,'DeepSeek 引用')+'</details>'
}

function logCloudTurn(r,deviceName,elapsed){
 const c=r.cloud;
 const row={turn:cloudRows.length+1,device:deviceName,card:r.id||'',action:r.action,
  route:c.skipped?'local':c.ok?'deepseek-flash':'fallback',reason:c.reason||'',
  elapsedMs:Math.round(elapsed),totalTokens:Number.isSafeInteger(c.tokens)?c.tokens:null,feedback:''};
 cloudRows.push(row);
 c.row=row
}
function exportCloudLog(){
 if(!cloudToken||!cloudRows.length)return;
 download(JSON.stringify({version:1,model:'deepseek-flash',rows:cloudRows},null,2),'FA_DeepSeek_本页试用.json','application/json')
}
