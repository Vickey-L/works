const $=q=>document.querySelector(q);
const esc=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const cash=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'});
const num=x=>x.toLocaleString('en-US');
const pct=(x,y,d=1)=>y?(100*x/y).toFixed(d)+'%':'—';
const btn=(a,t,k='primary')=>`<button class="${k}" data-act="${a}">${t}</button>`;
const link=(n,t)=>`<button class="link" data-go="${n}">${t}${ic('arrow',15)}</button>`;
const kv=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`;
const qFee=amt=>Math.max(99,Math.floor((Math.round(amt*100)*2+50)/100))/100;
let windows,stat,cs,sample,actionText;
function updateLabels(){
 windows={lost:[7,30,t('运输丢件'),t('超过最晚预计送达日'),t('物流截图')],damaged:[0,7,t('运输破损'),t('签收后'),t('外包装照片、商品受损照片')],delivered:[2,7,t('签收未收到'),t('签收后'),t('物流截图、查找说明')]};
stat={active:t('已出单'),pending:t('待出单'),failed:t('出单失败'),refunded:t('保障费已退'),none:t('未加购'),canceled:t('已退保')};
cs={submitted:t('已报案'),supplement:t('待补件'),review:t('审核中'),approved:t('审核通过'),paid:t('赔款已到账'),rejected:t('未通过审核')};
sample=t('我已经被扣了保险费，但是订单中没有看到保单，现在包裹丢了还能赔吗？');
actionText={claim:t('提交报案'),details:t('保障详情'),evidence:t('补交材料'),order:t('切换订单'),human:t('转人工'),refund:t('申请退保'),progress:t('查看报案'),merchant:t('联系商家'),ticket:t('查看工单'),control:t('模拟下一步')};
}
updateLabels();
function order(i,status,event,days,more={}){
  const o={orderId:'PC-'+i,amount:189,claim:'none',shipped:true,minutes:0,refundDays:0,status,event,days,...more};
  o.policyId=['active','canceled'].includes(status)?'JPUS-'+i+'-A':'';
  o.tracking=o.shipped?'JP83'+i+'61US':'';
  o.fee=status==='none'?0:qFee(o.amount);
  return o
}
const orders=[
 order(1024,'active','lost',8),
 order(1025,'pending','lost',9,{minutes:20160}),
 order(1026,'active','damaged',3,{claim:'supplement',log:['已提交破损报案','商品受损照片模糊，需补交近照']}),
 order(1027,'active','delivered',2),
 order(1028,'failed','transit',null,{refundDays:2}),
 order(1029,'active','transit',null,{shipped:false}),
 order(1030,'none','damaged',1),
 order(1031,'active','lost',6),
 order(1032,'active','damaged',8)
];
let o=orders[0],current='home',counter=2000,chat=[],last=null,timer,cover=false,amount=189;
$('.brand').innerHTML=logo+'ParcelCare';
updateChrome();
function toast(message){clearTimeout(timer);$('#toast').textContent=message;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),2900)}
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth=()=>reduceMotion()?'instant':'smooth';
function modal(title,html){
  const dialog=$('dialog'),isOpen=dialog.open;
  $('#modal').innerHTML=`<div class="modtop"><h2 id="modalTitle" tabindex="-1">${title}</h2><button class="x" data-act="close" aria-label="${t('关闭')}">${ic('close',18)}</button></div><div class="modbody">${html}</div>`;
  if(!isOpen)dialog.showModal();
  dialog.scrollTop=0;
  $('#modalTitle').focus({preventScroll:true});
  if(!reduceMotion())$('.modbody').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
}
function closeModal(){if($('dialog').open)$('dialog').close()}
let sessionEpoch=0,waiting=false;
function clearChat(){sessionEpoch++;waiting=false;chat=[];last=null}
function go(page,top=true,fromHistory=false,relocale=false){
  const pageViews={home,checkout,money:business,eval:evaluation,about};
  if(!Object.hasOwn(pageViews,page))return;
  clearTimeout(timer);$('#toast').classList.remove('on');$('#toast').textContent='';
  const changing=current!==page;
  if(changing&&!fromHistory)history.pushState({page},'');
  closeModal();current=page;
  if(page==='checkout'&&!relocale)cover=false;
  document.querySelectorAll('nav button').forEach(el=>{
    const on=el.dataset.go===page;el.classList.toggle('active',on);
    if(on)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
  });
  const main=$('#page');
  main.dataset.view=page;
  main.innerHTML=page==='home'?home():`<div class="wrap content">${pageViews[page]()}</div>`;
  document.querySelectorAll('.camera').forEach(el=>el.setAttribute('aria-label',tr('银黑色 Hikari 35 便携相机与浅蓝包装','Hikari 35 compact camera in silver and black with its blue box','シルバーとブラックのHikari 35と水色のパッケージ')));
  if(page==='home')paintChat();
  if(page==='money')recalc();
  if(top)window.scrollTo({top:0,behavior:'instant'});
  if(!reduceMotion()&&changing)main.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:285,easing:'cubic-bezier(.22,.8,.25,1)'})
}
function choose(i){o=orders[i];clearChat();go('home')}
function refresh(message){clearChat();go('home',false);if(message)toast(message)}
function reveal(kind,focus=true){
 const region=document.getElementById('extra-'+kind);
 if(!region)return;
 const show=focus&&(!region.classList.contains('expanded')||region.getBoundingClientRect().top<$('.sitebar').offsetHeight);
 document.querySelectorAll('.expand').forEach(el=>{
    const active=el===region&&show;
    el.inert=!active;el.classList.toggle('expanded',active);
    document.querySelectorAll('[aria-controls="'+el.id+'"]').forEach(t=>t.setAttribute('aria-expanded',String(active)));
 });
 if(show&&focus){
   // Anchor to the stable hero when one detail section closes as the next opens.
   const y=$('.hero').getBoundingClientRect().bottom+scrollY;
   window.scrollTo({top:Math.max(0,y-Math.max($('.sitebar').offsetHeight+8,Math.min(innerHeight*.20,160))),behavior:smooth()});
   region.querySelector('h2').focus({preventScroll:true})
 }
}
function shipping(x){
  const days=x.days+' day'+(x.days===1?'':'s');
  return !x.shipped?t('等待商家发货'):x.event==='lost'?tr('超出最晚预计送达日 '+x.days+' 天',days+' overdue','配達予定日から'+x.days+'日経過'):x.event==='transit'?t('跨境运输中'):tr('已签收 '+x.days+' 天',x.days?'Delivered '+days+' ago':'Delivered today',x.days?x.days+'日前に配達済み':'本日配達済み')
}
function ticketInfo(x){return x.ticket?tr('工单 '+x.ticket+' 已创建，等待人工核查。','Ticket '+x.ticket+' is awaiting review.','お問い合わせ '+x.ticket+' は担当者の確認待ちです。'):tr('保留扣费记录和物流截图，由专员核查。','Keep your payment receipt and a tracking screenshot for our support team.','支払い記録と追跡画面の画像を保管し、担当者にご相談ください。')}
function statusText(x){return cs[x.claim]||(x.status==='active'?(x.shipped?t('已出单 · 已揽收'):t('已出单 · 未揽收')):stat[x.status])}
function eligible(x){const w=windows[x.event];return !!(x.shipped&&x.status==='active'&&x.claim==='none'&&w&&Number.isInteger(x.days)&&x.days>=w[0]&&x.days<=w[1])}
function state(x){
  const w=windows[x.event],risk=x.ticket?'ticket':'human';
  if(x.status==='pending')return [stat.pending,t('暂时查不到保单'),x.minutes>30||w?ticketInfo(x):t('付款成功，正在等待出单结果。超过 30 分钟请转人工。'),x.minutes>30||w?risk:'control'];
  if(x.status==='none')return [t('商家售后'),t('未加购包裹保障'),t('仍可向商家反馈物流、破损或商品问题。'),'merchant'];
  if(['failed','canceled'].includes(x.status))return [stat[x.status],t('保障费退款中'),tr(cash(x.fee)+' 将按原路退回，预计 3–5 个工作日。已等待 '+x.refundDays+' 个工作日。','Your '+cash(x.fee)+' refund should arrive in 3–5 business days. Business days elapsed: '+x.refundDays+'.',cash(x.fee)+'を元のお支払い方法に返金します。目安は3〜5営業日です。現在'+x.refundDays+'営業日が経過しています。'),x.refundDays>5?risk:'details'];
  if(x.status==='refunded')return [t('退款完成'),t('保障费已退回'),tr('已原路退还 '+cash(x.fee)+'。商品订单仍可联系商家处理。',cash(x.fee)+' has been refunded to your original payment method. You can still contact the seller.',cash(x.fee)+'を元のお支払い方法に返金しました。ご注文については販売店にお問い合わせください。'),'merchant'];
  if(x.claim!=='none')return [caseId(x),cs[x.claim],{submitted:t('材料已收到。请等待人工审核，无需重复报案。'),supplement:tr('请在通知后 7 天内补交'+missing(x)+'。','Please add '+missing(x)+' within 7 days of the notice.','通知から7日以内に'+missing(x)+'を追加してください。'),review:t('专员正在核对材料，请在原报案中查看进度。'),approved:t('审核已通过，款项尚未到账。'),paid:t('本次报案处理完成，可查看记录。'),rejected:t('材料无法证实运输损失，如有异议可申请复核。')}[x.claim],x.claim==='supplement'?'evidence':x.claim==='rejected'?risk:'progress'];
  if(!x.shipped)return [stat.active,t('等待商家发货'),t('承运商首次揽收后开始保障运输风险。揽收前可退保。'),'refund'];
  if(!w)return [t('运输中'),t('包裹运输中'),t('承运商已揽收。跨境运输期间可在这里查看物流变化。'),'control'];
  if(x.days>w[1])return [w[2],t('已过自助报案期'),tr('当前为'+w[3]+'第 '+x.days+' 天，可联系专员复核。','It’s day '+x.days+' '+w[3]+'. You can request a manual review.',w[3]+x.days+'日目です。担当者に確認を依頼できます。'),risk];
  if(x.days<w[0])return [w[2],tr('还需等待 '+(w[0]-x.days)+' 天','Check back in '+(w[0]-x.days)+' day'+(w[0]-x.days===1?'':'s'),'申請開始まであと'+(w[0]-x.days)+'日'),tr(w[3]+'第 '+w[0]+' 天起可报案。请先核实物流情况。','You can file from day '+w[0]+' '+w[3]+'. Check tracking first.',w[3]+w[0]+'日目以降に申請できます。配送状況をご確認ください。'),'control'];
  return [w[2],x.event==='lost'?tr('包裹已逾期 '+x.days+' 天',x.days+' days overdue','配達予定日から'+x.days+'日経過'):x.event==='damaged'?t('商品到货破损'):t('显示签收，未收到'),x.event==='lost'?t('仍未收到相机？现在可以提交丢件报案。'):tr(w[3]+'第 '+x.days+' 天，可在第 '+w[1]+' 天结束前报案。','Today is day '+x.days+' after delivery. File by the end of day '+w[1]+'.',w[3]+x.days+'日目です。'+w[1]+'日目まで申請できます。'),'claim']
}
const caseId=x=>'CL-'+x.orderId.slice(3);
const missing=x=>({damaged:t('清晰的商品受损近照'),lost:t('完整的物流截图'),delivered:t('详细的查找说明')}[x.event]);
function home(){
 const [tag,title,desc,action]=state(o);
 const heading=title.replace(/(\d+ 天)/,'<span class="unit">$1</span>');
 const detailLink=`<button data-act="details" aria-controls="extra-details" aria-expanded="false" class="bare">${t('保障详情')}${ic('chevron',16)}</button>`;
 const mainAction=action==='details'?`<button class="primary" data-act="details" aria-controls="extra-details" aria-expanded="false">${t('查看退款详情')}</button>`:btn(action,actionText[action]);
 const support=eligible(o)?tr('本单报案需要'+windows[o.event][4]+'。','To file, you’ll need '+windows[o.event][4].replace('、',' and ')+'.','申請には'+windows[o.event][4]+'が必要です。'):t('我可以根据这笔订单，帮你确认下一步。');
 return `<div class="wrap">
 <div class="orderbar"><div class="row"><b>${t('我的包裹')}</b><span class="orderselect">${o.orderId}</span></div><div class="row orderTools"><button class="link" data-act="order" aria-haspopup="dialog">${t('切换订单')}${ic('down',13)}</button>${btn('control',ic('play',16)+t('推进流程'),'link control')}</div></div>
 <section class="hero">
 <div class="heroCopy">
 <button class="route" data-act="track" aria-controls="extra-track" aria-expanded="false" aria-label="${t('东京至旧金山，查看物流轨迹')}"><span>${t('东京')}</span><i></i>${ic('plane',24)}<i></i><span>${t('旧金山')}</span>${ic('chevron',15)}</button>
 <h1>${heading}</h1><p>${desc}</p>
 <div class="actions">${mainAction}${action==='details'?btn('human',t('转人工')+' '+ic('chevron',16),'bare'):detailLink}</div>
 ${o.ticket?btn('ticket',t('查看工单')+' '+o.ticket+ic('chevron',15),'link ticket'):''}
 </div>
 <figure class="studio">${camera}<figcaption><b>Hikari 35</b> ${t('便携相机')} <span>${t('银黑色')}</span></figcaption></figure>
 </section>
 <section class="expand" id="extra-track" inert><div>${trackContent()}</div></section>
 <section class="expand" id="extra-details" inert><div>${detailContent()}</div></section>
 </div>
 <section class="assistantBand"><div class="wrap chat">
 <div class="chatLead"><h2>${star}${t('AI 售后助手')}</h2><p>${esc(support)}</p><div class="helperActions">${btn('human',ic('headset',16)+t('转人工'),'link')}${btn('clear',ic('reset',14)+t('重新对话'),'link clear')}</div></div>
 <div class="chatMain">
 <div id="history" role="log" aria-label="${t('与售后助手的对话')}" aria-live="polite"></div>
 <div class="compose">
 <form id="chatForm"><input type="text" autocomplete="off" maxlength="300" id="ask" aria-label="${t('咨询售后助手')}" placeholder="${t('问问这笔订单的保障或售后…')}" aria-describedby="notice"><button class="send" aria-label="${t('发送问题')}">${ic('send',22)}</button></form>
 <div id="suggest"></div>
 <div class="questions">${prompts().map(q=>btn('prompt',esc(q),'question')).join('')}</div>
 <small id="notice">${chatNotice()}</small></div>
 </div></div></section>
 <section class="wrap facts"><h2>${t('订单与保障')}</h2>
 <div class="factGrid">
 <div><span>${t('商品实付')}</span><strong>${cash(o.amount)}</strong><small>Hikari 35 ${t('便携相机')} × 1</small></div>
 <div><span>${t('保障费')}</span><strong>${o.status==='none'?t('未加购'):cash(o.fee)}</strong><small>${o.policyId||stat[o.status]}</small></div>
 <div><span>${t('保障状态')}</span><strong>${statusText(o)}</strong>${detailLink}</div>
 <div><span>${t('配送进度')}</span><strong>${o.shipped?(o.event==='lost'?t('物流逾期'):o.event==='transit'?t('运输中'):t('已签收')):t('待揽收')}</strong><button class="bare" data-act="track" aria-controls="extra-track" aria-expanded="false">${t('物流轨迹')}${ic('chevron',16)}</button></div>
 </div><div class="serviceLinks">${btn('merchant',t('商家基础售后')+ic('chevron',15),'link')}${btn('rules',t('查看模拟条款')+ic('chevron',15),'link')}</div>
 </section>`
}
function product(x){return `<figure class="purchaseImage">${camera}<figcaption><b>Hikari 35 ${t('便携相机')}</b><small>${t('银黑色　·　日本发货　·　数量 1')}</small></figcaption></figure>`}
function prompts(){
  if(o.status==='pending')return o.shipped?[sample,t('支付成功就代表有保障吗？'),t('需要保留什么材料？')]:[t('支付成功就代表有保障吗？'),t('我的保单还没出，怎么办？'),t('怎么联系人工客服？')];
  if(o.status==='none')return [t('我没买保障，能找谁？'),t('包裹保障包括哪些情况？'),t('保障费怎么算？')];
  if(o.status!=='active')return [t('退款什么时候到账？'),o.status==='failed'?t('出单失败怎么办？'):t('保障费退了吗？'),t('怎么联系人工客服？')];
  if(o.claim!=='none')return [o.claim==='supplement'?t('补件要交什么？'):t('我的理赔进度怎么样？'),t('要重新报案吗？'),t('多久能拿到赔款？')];
  if(!o.shipped)return [t('能取消保障吗？'),t('保障什么时候生效？'),t('保障费怎么算？')];
  return [{lost:t('包裹一直没到，现在能报案吗？'),delivered:t('显示签收却没收到，怎么办？'),damaged:t('收到时发现运输破损，怎么报案？'),transit:t('物流不动了，能报案吗？')}[o.event],t('报案需要哪些材料？'),t('最多能赔多少钱？')];
}
