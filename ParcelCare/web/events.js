document.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(!el){
   if(e.target===$('dialog')){
     const {left,right,top,bottom}=e.target.getBoundingClientRect();
     if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)closeModal()
   }
   return
 }
 const {act,go:pg,id,change}=el.dataset;
 if(pg){
   if(pg===current&&!$('dialog').open){window.scrollTo({top:0,behavior:smooth()});return}
   return go(pg)
 }
 if(id!=null)return choose(+id);
 if(change)return advance(change);
 if(!act)return;
 if(act==='feedback')return rateReply(+el.dataset.turn,el.dataset.rating);
 if(act==='exportFeedback')return exportFeedback();
 if(act==='retryExample')return tryExample(el.dataset.demo);
 if(act.startsWith('fold-')){
   const key=act.slice(5);
   reveal(key,false);
   const trigger=$('.hero [aria-controls="extra-'+key+'"]');
   trigger.focus({preventScroll:true});
   $('.hero').scrollIntoView({block:'center',behavior:smooth()});
   return
 }
 const action={
   close:closeModal,guide,english,dashboard:openDashboard,replay:()=>replayCase(13),order:listOrders,track,details,human:()=>human(false,chat[el.dataset.turn]?.r?.draft||''),merchant:()=>human(true),ticket:()=>ticket(),
   create:()=>{o.ticket||='CS-'+o.orderId.slice(3);refresh();ticket()},
   shopCreate:()=>{o.shop||='SH-'+o.orderId.slice(3);refresh();ticket(true)},
   control:()=>control(),refund,cancel:()=>{if(!o.shipped&&o.status==='active'){o.status='canceled';refresh(t('已发起保障费退款'))}},
   claim:()=>report(),evidence:()=>report(true),progress,pay,
   rules:()=>modal(t('模拟保障条款 · PC-1.0'),docs()),restore:()=>go('money',false),
   reset:()=>modal(t('重置演示'),`<p>${t('会清除页面中的报案、工单、对话和新建订单，并还原初始样例。')}</p><div class="actions">${btn('reload',t('确认重置'))}${btn('close',t('取消'),'ghost')}</div>`),
   reload:()=>location.reload(),
   clear:()=>{clearChat();paintChat();$('#ask').value='';$('#suggest').innerHTML=''},
   try:()=>{choose(orders.findIndex(x=>x.orderId==='PC-1025'));ask(sample)},
   prompt:()=>ask(el.textContent),suggestion:()=>ask(el.dataset.question)
 };
 if(action[act])action[act]()
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='chatForm')return ask($('#ask').value);
 if(e.target.id!=='report')return;
 const supp=e.target.dataset.supp==='true';
 if(supp?o.claim!=='supplement':!eligible(o))return;
 const note=e.target.querySelector('textarea').value.trim();
 if(!note){e.target.querySelector('textarea').focus();return}
 o.note=note;o.noteAuto=note===noteExample(supp)?(supp?'supp':'first'):null;o.claim=supp?'review':'submitted';
 (o.log??=[]).push(supp?'已补交材料，转人工审核':{lost:'已提交丢件报案',damaged:'已提交破损报案',delivered:'已提交签收未收到报案'}[o.event]);
 refresh();progress()
});
document.addEventListener('change',e=>{
 if(e.target.id==='sampleIndex')return replayCase(+e.target.value);
 if(e.target.id==='price'||e.target.id==='cover'){
   if(e.target.id==='price'){amount=Number(e.target.value);cover=false;$('#opt').innerHTML=option()}
   else cover=e.target.checked;
   $('#bill').innerHTML=bill();
   if(!reduceMotion())$('.total strong').animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:185});
 }
});
document.addEventListener('input',e=>{
 if(e.target.type==='range')recalc();
 if(e.target.id==='ask'){
   const raw=e.target.value.trim();
   const pred=lang==='zh'&&!/不想|别|不要|不用|不需要|没要求|没有|没发错|并非|找回|不是|只想|无需|先不|不打算|不考虑|也不|不对|搞错|不再/.test(raw)?ParcelSuggest.predict(raw):null;
   $('#suggest').innerHTML=pred?`<button data-act="suggestion" data-question="${esc(pred.question)}" class="link">${ic('sparkle',15)}试着问　${esc(pred.question)}</button>`:''
 }
});
history.replaceState({page:'home'},'');
window.addEventListener('popstate',evt=>go(evt.state?.page||'home',true,true));
go('home');
