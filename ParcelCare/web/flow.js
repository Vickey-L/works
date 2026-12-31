function docs(en=false){
 return localDocs(en?'en':lang).map(d=>`<details><summary>${d.id}　${esc(en?d.titleEn:d.title)}</summary><p>${esc(en?d.bodyEn:d.body)}</p></details>`).join('')
}
function details(){
 if(current==='home'){closeModal();reveal('details')}
 else modal(t('保障详情'),docs())
}
function track(){closeModal();reveal('track')}
function endLink(kind){
 return btn('fold-'+kind,t('收起')+ic('down',16),'link fold')
}
function detailContent(){
 const a=state(o)[3],out=o.status==='active';
 return `<div class="peek"><div class="between"><h2 tabindex="-1">${t('保障详情')}</h2>${endLink('details')}</div>
 <div class="detailGrid"><div>${kv(t('模拟订单'),o.orderId)}${kv(t('出单状态'),stat[o.status])}${kv(t('保单号'),o.policyId||'—')}</div>
 <div>${kv(t('保障费'),cash(o.fee))}${kv(t('赔付上限'),out?cash(o.amount):'—')}${kv(t('物流记录'),shipping(o))}</div></div>
 <p class="muted">${t('上限按商品实付计算，不含运费和税费。原路退还保障费不影响商品款。具体赔付须由人工审核。')}</p>
 <div class="actions">${a!=='details'?btn(a,actionText[a]):btn('control',t('查看退款流程'))}${btn('merchant',t('商家基础售后'),'ghost')}${btn('rules',t('全部保障条款')+' '+ic('chevron',15),'bare')}</div></div>`
}
function trackContent(){
 const stages=[[t('日本东京'),t('商家已收到订单')]];
 if(o.shipped)stages.push([t('首次揽收'),t('承运商已接收包裹')],[t('跨境运输'),t('东京至旧金山')]);
 if(o.event==='lost')stages.push([t('尚无签收记录'),shipping(o)]);
 if(['damaged','delivered'].includes(o.event))stages.push([t('美国旧金山'),shipping(o)+t('，请核对代收情况。')]);
 return `<div class="peek"><div class="between"><h2 tabindex="-1">${t('物流轨迹')}</h2>${endLink('track')}</div><p class="muted">${t('模拟运单')}　${o.tracking||t('待揽收')}</p><ol class="stages">${stages.map(([t,v])=>'<li><b>'+t+'</b><small>'+v+'</small></li>').join('')}</ol></div>`
}
function listOrders(){
 modal(t('切换订单'),`<p class="muted">${t('每笔订单保留本次演示进度，切换时会清空对话。')}</p>${orders.map((x,i)=>`<button class="choice ${x===o?'here':''}" data-id="${i}"><b>${x.orderId}</b><span>${state(x)[1]}<small>${statusText(x)}　·　${shipping(x)}</small></span>${ic(x===o?'check':'chevron')}</button>`).join('')}${link('checkout',t('模拟一笔新订单'))}`)
}
function checkout(){
 return `<div class="checkout">
 <div class="preview" id="item">${product(amount)}</div>
 <section class="purchase"><span class="kicker">${t('日本发货　/　配送至美国')}</span><h1>${t('模拟结算')}</h1>
 <label class="between priceLabel"><span>${t('商品实付金额')}</span><span class="pricePicker"><select id="price" aria-label="${t('调整商品实付金额')}">${[19,20,39,189,500,501].map(a=>'<option value="'+a+'" '+(amount===a?'selected':'')+'>'+cash(a)+'</option>').join('')}</select>${ic('down',14)}</span></label>
 <div id="opt">${option()}</div>
 <div id="bill" aria-live="polite">${bill()}</div></section></div>`
}
function option(){
 const ok=amount>=20&&amount<=500;
 return `<label class="optin"><b>${t('加购包裹保障')}</b><strong>${ok?'+ '+cash(qFee(amount)):t('不可选')}</strong><input type="checkbox" id="cover" ${cover?'checked':''} ${ok?'':'disabled'}></label>
 <p>${ok?t('按商品实付的 2% 收费，最低 $0.99。'):t('本次商品实付不在 $20–500 范围内，无法加购。')}${t('出单后从首次揽收起，保障运输丢件、签收未收到及运输破损。')}</p>
 <p class="muted">${t('赔付上限为商品实付，需人工审核。延误、商品质量、买错和关税不在保障范围内。未加购仍可联系商家退换货。')}</p>
 ${btn('rules',t('查看保障条款')+ic('chevron',15),'link')}`
}
function bill(){
 const f=cover?qFee(amount):0;
 return `<div class="sub">${kv(t('商品实付'),cash(amount))}${kv(t('运费'),cash(12))}${kv(t('包裹保障'),cover?cash(f):t('未加购'))}</div>
 <div class="total between">${t('合计 USD')} <strong>${cash(amount+12+f)}</strong></div>${btn('pay',t('模拟支付')+' '+cash(amount+12+f),'primary full')}<small>${t('仅作演示，不会扣款。未计税费，付款后另行确认出单。')}</small>`
}
function pay(){
 if(current!=='checkout')return;
 orders.unshift(order(++counter,cover?'pending':'none','transit',null,{amount,shipped:false,minutes:1}));
 choose(0);
 if(cover)control(tr('已扣保障费 '+cash(o.fee)+'，正在等待出单。','Fee paid ('+cash(o.fee)+'). Waiting for policy issuance.','補償料'+cash(o.fee)+'をお支払い済みです。証券の発行待ちです。'));
 else toast(t('模拟支付成功，未收取保障费'))
}
function changes(x){
 if(x.status==='pending')return x.shipped?[['fail',t('核查后确认出单失败'),{status:'failed',refundDays:0}]]:[
 ['issue',t('出单成功，等待揽收'),{status:'active',policyId:'JPUS-'+x.orderId.slice(3)+'-A'}],
 ['fail',t('出单失败，发起退款'),{status:'failed',refundDays:0}],
 ...(x.minutes<=30?[['wait',t('等待超过 30 分钟'),{minutes:31}]]:[])];
 if(x.status==='failed'||x.status==='canceled')return [['back',t('确认保障费已到账'),{status:'refunded'}],...(x.refundDays<=5?[['late',t('第 6 个工作日仍未到账'),{refundDays:6}]]:[])];
 if(x.status!=='active')return [];
 if(!x.shipped)return [['pickup',t('承运商首次揽收'),{shipped:true,tracking:'JP83'+x.orderId.slice(3)+'61US'}]];
 if(x.claim==='none'&&x.event==='transit')return [['lost',t('超过最晚预计送达日 8 天'),{event:'lost',days:8}],['received',t('显示签收 2 天，未收到'),{event:'delivered',days:2}],['broken',t('签收当天发现破损'),{event:'damaged',days:0}]];
 if(x.claim==='none'&&windows[x.event]&&x.days<windows[x.event][0])return [['next',t('进入可报案日期'),{days:windows[x.event][0]}]];
 if(x.claim==='submitted')return [['audit',t('材料齐全，开始人工审核'),{claim:'review'}],['more',t('材料不清晰，通知补件'),{claim:'supplement'}]];
 if(x.claim==='review')return [['yes',t('人工审核通过，待付款'),{claim:'approved'}],['no',t('未能证实运输损失，拒绝赔付'),{claim:'rejected'}]];
 if(x.claim==='approved')return [['paid',t('确认赔款到账'),{claim:'paid'}]];
 return []
}
function control(info){
 const opts=changes(o),a=state(o)[3];
 modal(t('推进流程'),`<div class="notice">${t('演示控制')}　·　${o.orderId}<br>${info||state(o)[1]+tr('。','. ','。')+state(o)[2]}</div>
 <p>${t('以下按钮模拟物流、出单或审核系统返回的结果。用户和助手都不能决定审核结论。')}</p>
 ${opts.length?opts.map(([id,title])=>`<button class="choice" data-change="${id}">${title}${ic('chevron')}</button>`).join(''):`<p class="muted">${t('当前没有可推进的系统事件。可以执行买家操作或切换订单。')}</p>${a!=='control'?btn(a,actionText[a]):''}`}
 <div class="actions">${btn('order',t('切换订单'),'ghost')}${btn('close',t('返回包裹'),'bare')}</div>`)
}
function advance(id){
 const c=changes(o).find(x=>x[0]===id);if(!c)return;
 Object.assign(o,c[2]);
 if(o.claim!=='none')(o.log??=[]).push({audit:'材料齐全，开始人工审核',more:'材料不清晰，通知补件',yes:'人工审核通过，待付款',no:'未能证实运输损失，拒绝赔付',paid:'确认赔款到账'}[id]||c[1]);
 refresh(t('模拟更新成功')+' · '+c[1])
}
function noteExample(supp){return supp?tr('已按通知补交'+missing(o)+'。','I have added '+missing(o)+' as requested.',missing(o)+'を追加しました。'):{lost:t('超过最晚预计送达日，物流未签收，仍未收到包裹。'),damaged:t('收到时外箱破损，相机机身有磕碰。'),delivered:t('物流显示已签收，已检查门口和代收点，同住人也未收到。')}[o.event]}
function report(supp=false){
 if(supp?o.claim!=='supplement':!eligible(o))return o.claim!=='none'?progress():details();
 const [min,max,type,ref,materials]=windows[o.event];
 const items=supp?[missing(o)]:materials.split('、');
 modal(supp?t('补交材料'):t('提交报案'),`<div class="notice">${supp?tr('原报案 '+caseId(o)+' · 请在补件通知后 7 天内提交。','Claim '+caseId(o)+' · Submit within 7 days of the notice.','申請 '+caseId(o)+' · 通知から7日以内に提出してください。'):type+' · '+tr(ref+'第 '+o.days+' 天，报案窗口为第 '+min+'–'+max+' 天（含）。','Day '+o.days+' '+ref+'. File on days '+min+'–'+max+' inclusive.',ref+o.days+'日目です。申請期間は'+min+'〜'+max+'日目までです。')}</div>
 ${kv(t('订单号'),o.orderId)}${kv(t('保单号'),o.policyId)}${kv(t('运单号'),o.tracking)}
 <form id="report" data-supp="${supp}"><h3>${t('所需材料')}</h3><p class="muted">${t('仅使用示例材料，不读取本地文件。')}${o.event==='delivered'?t('请先确认门口、代收点和同住人是否收到。'):''}</p>
 ${items.map(x=>'<label class="material"><input type="checkbox" required>'+t('使用示例材料')+' · '+x+'</label>').join('')}
 <label class="desc">${t('情况说明')}<textarea aria-label="${t('情况说明')}" rows="3" required maxlength="240">${noteExample(supp)}</textarea></label>
 <p class="muted">${t('材料由人工审核，提交不代表一定获赔。请勿填写真实个人信息。')}</p>
 <button type="submit" class="primary full">${supp?t('确认补交'):t('确认提交模拟报案')}</button></form>`)
}
function progress(){
 if(o.claim==='none')return details();
 modal(t('报案进度'),`<div class="notice">${caseId(o)} · ${cs[o.claim]}<br>${state(o)[2]}</div>${kv(t('订单号'),o.orderId)}${kv(t('报案类型'),windows[o.event][2])}
 <ol class="timeline">${(o.log||[]).map(x=>'<li>'+esc(t(x))+'</li>').join('')}</ol>
 ${o.note?'<p>'+t('最近一次说明')+'　'+esc(o.noteAuto?noteExample(o.noteAuto==='supp'):o.note)+'</p>':''}
 <div class="actions">${o.claim==='supplement'?btn('evidence',t('补交材料')):changes(o).length?btn('control',t('推进流程')):''}${btn('human',t('申请人工复核'),'ghost')}</div>`)
}
function human(merchant=false,draft=""){
 if(merchant?o.shop:o.ticket)return ticket(merchant);
 const name=merchant?t('商家售后'):t('人工核查');
 modal(name,`<p class="notice">${t('将携带订单和物流信息生成本地模拟工单，不发送消息，不接入真实客服。')}</p>${kv(t('订单号'),o.orderId)}${kv(t('保障状态'),statusText(o))}${kv(t('物流状态'),shipping(o))}
 <h3>${t('申请原因')}</h3><p>${draft?esc(draft):merchant?t('请商家协助核查履约情况及基础售后选项。'):o.status==='pending'?t('核查保障费扣款、出单记录和物流异常，结果待专员确认。'):o.claim==='rejected'?t('申请人工复核未通过的报案及其证据。'):o.status==='failed'||o.status==='canceled'?t('核对保障费退款进度及到账记录。'):t('核查包裹及保障状态，协助判断下一步。')}</p>
 ${btn(merchant?'shopCreate':'create',t('创建模拟工单'),'primary full')}`)
}
function ticket(shop=false){
 const id=shop?o.shop:o.ticket;
 modal(t('模拟工单'),`<div class="notice">${id} · ${tr('已记录，待'+(shop?'商家':'专员')+'核查',shop?'Awaiting seller review':'Awaiting support review',shop?'販売店の確認待ち':'担当者の確認待ち')}</div>${kv(t('关联订单'),o.orderId)}<p>${t('这是本地演示记录，不会收到真实回复。')}${shop?t('可保留商品和物流记录。'):t('请保存扣费和物流记录。工单与报案相互独立，核查结果不代表赔付结论。')}</p>${btn('close',t('知道了'))}`)
}
function refund(){
 if(o.shipped||o.status!=='active')return details();
 modal(t('申请退保'),`<p>${tr('承运商还没有揽收。退保后将原路退还保障费 '+cash(o.fee)+'，预计 3–5 个工作日到账。商品订单保留，包裹将不再享受本项保障。','Pickup has not happened yet. Canceling removes protection and returns '+cash(o.fee)+' to the original payment method in 3–5 business days. Your order stays in place.','集荷前のため解約できます。解約すると補償が終了し、元のお支払い方法に'+cash(o.fee)+'を3〜5営業日で返金します。商品注文は取り消されません。')}</p><div class="actions">${btn('cancel',t('确认退保'))}${btn('close',t('保留保障'),'ghost')}</div>`)
}
