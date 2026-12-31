const localService=!!document.querySelector('meta[name="pc-local-session"]');
const sessionStats=[];
function chatNotice(){
 const availability=localService?tr('本机 Qwen ＋ 规则校验','Local Qwen + policy checks','ローカルQwenと規約チェック'):tr('离线检索与订单规则','Offline search and order rules','オフライン検索と注文ルール');
 return availability+tr(' · 请勿输入个人信息',' · No personal data, please.',' · 個人情報は入力しないでください')
}
function sourceInfo(r){
 const names={
  get_order_status:tr('读取订单与物流','Check order and tracking','注文と配送を確認'),
  get_policy_details:tr('查看出单及保障','Read policy details','証券と補償の確認'),
  check_claim_eligibility:tr('核对报案条件','Check filing window','申請条件を確認'),
  get_required_documents:tr('核对材料清单','List required evidence','必要資料の確認'),
  create_ticket_draft:tr('准备工单草稿','Draft a support ticket','問い合わせの下書き')
 };
 const mode=r.mode==='local'?tr('本机 Qwen · 订单规则复核','Local Qwen · Checked against order rules','ローカルQwen・注文ルールで確認'):r.mode==='fallback'?tr('模型不可用 · 已切换到规则','Model unavailable · Rules used','モデルを利用できないためルールで処理'):tr('本地规则与知识库','Local rules and knowledge base','ローカルルールとナレッジベース');
 const list=localDocs().filter(x=>r.refs?.some(y=>y.id===x.id));
 const steps=(r.tools||[]).filter(k=>Object.hasOwn(names,k));
 const idLine=list.map(v=>v.id).join(' / ');
 return `<details class="refs"><summary>${ic('book',14)} ${tr('查看依据','Sources and checks','根拠と確認内容')}${idLine?' · '+idLine:''}</summary><small>${mode}</small>${steps.length?'<div class="toolTrail">'+steps.map(k=>'<span title="'+esc(k)+'">'+esc(names[k])+'</span>').join('')+'</div>':''}${list.map(v=>'<p><b>'+v.id+' · '+esc(v.title)+'</b><br>'+esc(v.body)+'</p>').join('')}</details>`
}
function replyFeedback(turn){
 const row=chat[turn]?.stat;
 if(!row)return '';
 const opts={helpful:tr('有帮助','Helpful','役に立った'),wrong:tr('答非所问','Off topic','質問と違う'),stuck:tr('仍不清楚下一步','Still unsure','手順が不明')};
 return Object.entries(opts).map(([code,label])=>`<button data-act="feedback" data-turn="${turn}" data-rating="${code}" aria-pressed="${row.rating===code}">${label}</button>`).join('')
}
function rateReply(i,value){
 const row=chat[i]?.stat;
 if(!row||!['helpful','wrong','stuck'].includes(value))return;
 row.rating=row.rating===value?null:value;
 const bar=$('#feedback-'+i);if(bar)bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rating===row.rating)));
 toast(row.rating?tr('反馈已记录在本次演示中','Feedback recorded for this session','このデモに評価を記録しました'):tr('已撤回反馈','Feedback removed','評価を取り消しました'))
}
function exportFeedback(){
 if(!sessionStats.length)return;
 const data={scope:'local prototype session',responses:sessionStats};
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 link.download='ParcelCare-session.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function paintChat(){
 const h=$('#history');if(!h)return;
 $('.chat').classList.toggle('inChat',!!chat.length);
 h.setAttribute('aria-busy',String(waiting));$('.send').disabled=waiting;
 h.innerHTML=chat.map(({q,r},i)=>{
   const cta=r&&actionText[r.action]?`<button data-act="${r.action}" data-turn="${i}" class="link">${actionText[r.action]}${ic('chevron',15)}</button>`:'';
   const text=r?`<span lang="${uiLanguages[r.lang]?.[0]||document.documentElement.lang}">${esc(r.text)}</span>${sourceInfo(r)}${cta}<div class="rating" id="feedback-${i}">${replyFeedback(i)}</div>`:`<span class="pendingText">${tr('正在核对订单与条款…','Checking the order and policy…','注文と規約を確認中…')}</span>`;
   return `<div class="exchange"><div class="user">${esc(q)}</div><div class="talk">${text}</div></div>`
 }).join('');
 h.scrollTop=h.scrollHeight
}
async function ask(q){
 q=q.trim();if(!q||waiting)return;
 const epoch=sessionEpoch, locale=lang, order={...o}, start=performance.now();
 const turn={q:q.replace(/(?:\d[ -]*){6,}/g,tr('[已隐藏数字]','[numbers hidden]','[数字を非表示]')).replace(/\S+@\S+/g,'[…]')};
 waiting=true;chat.push(turn);$('#ask').value='';$('#suggest').innerHTML='';paintChat();
 const box=$('.chatMain');
 if(box.getBoundingClientRect().bottom>innerHeight-25||box.getBoundingClientRect().top<80)box.scrollIntoView({block:'center',behavior:smooth()});
 if(matchMedia('(pointer:fine)').matches)$('#ask').focus({preventScroll:true});
 let result;
 try{
   result=await PCAgent.ask(q,order,last,locale);
   if(!result||typeof result.text!=='string')throw Error('Missing reply')
 }catch{
   result={text:tr('暂时无法核实这笔订单，请查看保障详情或联系人工。','Unable to confirm this order. Check protection details or contact support.','注文を確認できません。補償の詳細をご覧いただくか担当者にご相談ください。'),refs:[],action:'human',mode:'fallback',tools:[],intent:'unknown',lang}
 }
 if(epoch!==sessionEpoch)return;
 waiting=false;last=result;turn.r=result;
 turn.stat={locale,mode:result.mode,intent:result.intent,action:result.action,tools:result.tools||[],refs:(result.refs||[]).map(d=>d.id),elapsedMs:Math.round(performance.now()-start),rating:null};
 sessionStats.push(turn.stat);
 if(current!=='home')return;
 paintChat();
 const tail=$('.exchange:last-child');if(tail&&!reduceMotion())tail.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
}
