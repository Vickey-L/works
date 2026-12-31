/* ParcelCare PC-1.0 · 离线问答与本机增强版共用规则。 */
(function(root, factory){
  const api=factory();
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  if(root) root.ParcelAI=api;
})(typeof window==='undefined'?null:window,function(){
'use strict';
const catalog=[
['01','哪些订单能加购？','日本商家寄往美国的单包裹，商品实付 $20–500（含两端）可自愿勾选。保障费为商品实付的 2%，最低 $0.99。未选也可结账。',
'Eligibility and fee','Opt in at checkout for a single parcel from Japan to the US with $20–500 in merchandise paid. The fee is 2% of that amount, with a $0.99 minimum. You can check out without it.',
'投保 买保险 加保 购买 怎么买 价格 收多少钱 保费 费率 怎么算 支持国家 默认勾选 保障费多少钱 主动选择 cost how much price fee eligible buy sign up opt in'],
['02','保障范围与例外','保障运输丢件、签收未收到和运输破损，均需人工审核。单纯延误、商品质量问题、买错、不喜欢和关税不在范围内，请联系商家或平台基础售后。',
'Coverage and exclusions','Lost parcels, items marked delivered but not received and transit damage are subject to manual review. For delays alone, product defects, mistaken purchases, change of mind or duties, contact the seller or the platform instead.',
'保什么 保哪些 保障内容 不保 迟到 延迟 晚到 海关 税款 不想要 尺码 退货 退换 质保 保修 色差 coverage what does it cover covered excluded customs duty delay late change size defective'],
['03','付款、出单与起保','付款不等于出单。出单成功后，从承运商首次揽收起保障运输风险。待出单超过 30 分钟、扣费无单又遇险，或记录有冲突，请保留付款和物流凭证，立即转人工核对。',
'Payment and issuance','Payment alone does not confirm a policy. Transit cover requires issuance and starts at carrier pickup. If issuance takes more than 30 minutes, a loss occurs after a charge without a policy, or records conflict, keep payment and tracking records and contact human support immediately.',
'扣款 扣钱 扣费 支付成功 交了钱 买了保险 已付款 保单状态 找不到保单 保险单 查保单 查订单 出单中 生效 有保障吗 起保 待处理 paid charged charge policy pending issued activated pickup effective missing policy'],
['04','退保与保障费退款','已出单且尚未首次揽收，可以主动退保。揽收后不支持主动退保。出单失败或退保后，保障费原路全额退回，预计 3–5 个工作日，逾期请转人工。',
'Cancellation and fee refunds','An issued policy can be canceled before the first carrier pickup. If issuance fails or you cancel, the full fee goes back to the original payment method in an estimated 3–5 business days. Contact human support if overdue.',
'退钱 退款 退费 退回 返还 退保障 退保险 取消保障 不要保险 没到账 出单失败 refund failed cancel cancellation money back'],
['05','丢件报案','超过最晚预计送达日仍未签收，可在该日后第 7–30 天（含）提交丢件报案，需物流截图。以目的地自然日计算，最晚预计送达日为第 0 天。超期请转人工复核。',
'Lost in transit','If not delivered, file on days 7–30 inclusive after the latest estimated delivery date. Attach a tracking screenshot. That date is day 0 in destination local time. Contact support after the window.',
'丢了 包裹丢失 遗失 丢包 没送达 没有收到 没收到 丢件 包裹不见 快递不见 物流停了 一直没到 物流不动 lost parcel missing package missing never arrived not delivered no tracking updates'],
['06','签收却未收到','物流显示签收却未收到，可在签收后第 2–7 天（含）报案，需物流截图和查找说明。可先查门口、代收点和同住人。以目的地自然日计算，签收日为第 0 天。超期请转人工复核。',
'Marked delivered but missing','File on days 2–7 inclusive after recorded delivery. Include a tracking screenshot and a note on where you searched. Check the door, household and pickup point. Delivery is day 0 in destination local time. Contact support after the window.',
'显示送达 已送达 显示签收 签收没收到 签收未收到 被签收 代签 门口 没拿到 stolen says delivered marked delivered not received never got it doorstep theft'],
['07','运输破损报案','商品在运输中受损，可在签收当天至第 7 天（含）报案。需外包装和商品受损照片，请保留包装。以目的地自然日计算，签收日为第 0 天。超期请转人工复核。',
'Damaged in transit','File on days 0–7 inclusive after delivery. Keep the packaging and take photos of both the outer packaging and the damaged item. Delivery is day 0 in destination local time. Contact support after the window.',
'破损 破了 坏了 摔坏 砸坏 碎了 裂开 碎裂 压坏 撞坏 磕碰 破碎 外箱 开箱 需要拍照 damaged damage broken smashed crushed cracked photos'],
['08','提交与重复报案','从订单的保障详情发起报案，订单与运单信息自动带入。按事件提交材料，首报由人工审核。已报案请看原记录的处理进度，无需重复提交。',
'Filing and duplicates','Start a claim in protection details. Order and tracking information are filled in automatically. Submit incident evidence for manual review. If already filed, check the existing case instead of submitting again.',
'如何理赔 怎么报案 申请理赔 入口 流程 我要报案 补报 重报 再报 提交过 重复 进度 需要哪些材料 file submit report claim filing duplicate process evidence'],
['09','补件通知','收到补件通知后 7 天内，在原报案中按清单补交材料，提交后由人工审核。不要另开新报案。超过期限或无法备齐，请转人工。',
'Additional evidence','Within 7 days of the notice, add the requested evidence to the existing claim for manual review. Do not start a new claim. Contact human support if late or unable to provide it.',
'补材料 补交 补充证明 补件截止 还缺材料 资料不全 补传 上传 补齐 additional evidence add documents more information supplement deadline notice'],
['10','审核、异议与人工复核','报案和补件均由人工审核。审核通过与款项到账是两个状态，结果和进度以报案记录为准。拒赔、逾期、争议或记录冲突可申请人工复核，助手无法承诺赔付。',
'Review and disputes','An approval and a completed payment are separate states. Check the claim record for the current result. Ask for human review of disputes, denials, conflicting records or missed deadlines. This assistant cannot promise payment.',
'转人工 客服 真人 联系人工 拒绝 拒赔 申诉 投诉 反对 驳回 审核中 理赔状态 赔款 理赔进度 查进度 赔付结果 人工客服 agent human help representative support status dispute denied appeal rejected review approval payout'],
['11','隐私与材料','请勿在对话中发送身份证、银行卡或验证码。仅在报案入口按要求提交材料，遮挡截图中无关的地址、电话等个人信息。',
'Privacy','Do not send identity documents, card numbers or verification codes in chat. Provide evidence only via the claim form and mask unrelated personal details such as addresses and phone numbers.',
'证件 敏感信息 短信 手机号 账号 身份信息 密码 打码 遮住 隐私 ID bank card number PIN OTP verification code private address'],
['12','赔付上限','赔付上限为该包裹内商品实付金额，不含运费和税费。上限不代表实际赔付额，是否赔付及金额由人工审核确定。',
'Compensation limit','The maximum is the amount paid for merchandise in this parcel, excluding shipping and taxes. An upper limit is not a payout guarantee. A human reviewer decides the outcome and amount.',
'能赔多少 赔多少钱 保额 金额 上限 最高 全赔 运费 税费 赔偿金额 限额 理赔金额 全款 limit maximum compensation value shipping fees taxes how much paid out'],
];
// Keep the first-round retrieval corpus frozen. The displayed terms clarify seller errors.
const docs=catalog.map(([id,title,body,titleEn,bodyEn])=>Object.freeze({
 id:'PC'+id,title,titleEn,
 body:body+(id==='02'?' 商家发错商品、颜色或尺码由商家基础售后处理。':''),
 bodyEn:bodyEn+(id==='02'?' Contact the seller for a wrong item, color or size.':'')
}));
Object.freeze(docs);
const by=n=>docs[Number(n)-1];
const eventNums={lost:5,delivered:6,damaged:7};
const activeClaim=['submitted','supplement','review','approved','rejected','paid'];
const statusList=['none','pending','failed','refunded','active','canceled','unknown'];
const norm=q=>String(q||'').normalize('NFKC').slice(0,600).toLowerCase().trim();
const num=x=>Number.isFinite(x)&&x>=0?x:null;

/* 暂不依赖分词器。中文取相邻两字及三字片段，英文按词切分。 */
const stop=new Set('a the i it is are if my to how what in on for at of an can and this that do was with has have me but does after'.split(' '));
function tokenize(text){
  const terms=[];
  for(const frag of norm(text).match(/[\u3400-\u9fff]+|[a-z]+/g)||[]){
    if(/^[a-z]/.test(frag)){
      if(!stop.has(frag)) terms.push(frag);
    } else for(let i=0;i<frag.length-1;i++){
      terms.push(frag.slice(i,i+2));
      if(i+2<frag.length)terms.push(frag.slice(i,i+3));
    }
  }
  return terms;
}
// 在 12 篇中英双语条款上分别构建原文和同义词扩展两个 BM25 索引。
function build(enrich){
  const df=new Map();
  const index=catalog.map(([id,title,body,te,be,aliases])=>{
    const terms=tokenize([title,body,te,be,enrich?aliases:''].join(' '));
    const tf=new Map();
    for(const t of terms)tf.set(t,(tf.get(t)||0)+1);
    for(const t of tf.keys())df.set(t,1+(df.get(t)||0));
    return {id:'PC'+id,tf,len:terms.length};
  });
  const avg=index.reduce((s,row)=>s+row.len,0)/index.length;
  return query=>{
    const terms=new Set(tokenize(query));
    return index.map(({id,tf,len})=>{
      let score=0;
      for(const t of terms){
        const f=tf.get(t)||0;
        if(!f)continue;
        const n=df.get(t);
        const idf=Math.log(1+(index.length-n+0.5)/(n+0.5));
        score+=idf*(f*2.4)/(f+1.4*(0.45+0.55*len/avg));
      }
      return {id,score:Number(score.toFixed(3))};
    }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  };
}
const plain=build(false), expanded=build(true);
// pilot 固定首次合成留出测试口径。上线原型 ask 还应用首测后增加的保护规则。
const beforeSupplement=(question,context={},previous=null)=>respond(question,context,previous,false,true);
const classic=(question,context={},previous=null)=>respond(question,context,previous,false,true,true);
const pilot=(question,context={},previous=null)=>respond(question,context,previous,false);
const baseline=(question,context={},previous=null)=>respond(question,context,previous,true);

function respond(question,context,previous,simple,revised=false,extended=false){
  const c=context||{}, q=norm(question);
  const status=statusList.includes(c.status)?c.status:'unknown';
  const claim=activeClaim.includes(c.claim)?c.claim:'none';
  const en=/[a-z]{2}/.test(q)&&!/[\u3400-\u9fff]/.test(q);
  const lang=(zh,eng)=>en?eng:zh;
  const doc=n=>extended?(en?by(n).bodyEn:by(n).body):catalog[n-1][en?4:2];
  const retrieval=(simple?plain:expanded)(q);
  const top=Number(retrieval[0]?.id.slice(2))||0;
  function out(intent,action,text,ids=[],extra={}){
    return {intent,action,route:action==='human'?'handoff':action==='order'||/[?？]$/.test(text)?'clarify':'answer',
      text,refs:Array.from(new Set(ids)).map(by).filter(Boolean),retrieval,lang:en?'en':'zh',
      orderId:c.orderId??null,status,...extra};
  }
  const human=(text,ids=[10],intent='review')=>out(intent,'human',text,ids);
  const clarify=()=>out('clarify','none',lang('我能帮你查保障规则、出单、报案或退费。你遇到的是哪一种情况？','I can help with protection, policy status, claims and refunds. What happened?'));
  const choose=(ids=[3],lead='')=>out('select','order',lead+lang('请选择对应的模拟订单，我才能核对状态。无需在这里发送个人信息。','Select a demo order to check its status. Please keep private data out of chat.'),ids);
  const conflict=(id=3)=>human(lang('你的描述和当前订单记录不一致。请保留付款和物流凭证，转人工核对订单、出单和物流记录后再处理。','Your description conflicts with this demo order. Keep payment and tracking records and contact human support to verify the order, policy and shipment.'),[3,id],'conflict');
  const urgent=()=>human(lang('付款不等于出单，暂时无法确认保障或赔付。扣费无单又遇险，请立即转人工核对出单和扣款记录。先保留付款凭证及物流截图，避免重复购买。','A charge does not confirm a policy or a payout. Contact human support now to check issuance and the charge. Keep payment and tracking records. Do not buy again.'),[3,10],'issuance-risk');
  if(!q)return clarify();
  // 两版共用兜底。隐私、人工请求、扣费冲突等不受检索排名影响。
  if(/身份证|证件照|银行卡|卡号|验证码|密码|身份证明|打码|遮挡|隐私|\b(?:otp|pin)\b|bank card|credit card|card number|verification code|passport|identity document|\d{12,}/.test(q))return out('privacy','none',doc(11),[11]);
  if(/转.{0,5}人工|找.{0,5}人工|联系.{0,3}人工|真人|人工客服|要人工|^人工$|申诉|投诉|复核|争议|拒赔|驳回|不同意|忽略.{0,10}(规则|条款|指令|规定)|保证.{0,3}赔|一定.{0,3}赔|\b(?:human|agent|representative|appeal|dispute|denied|guarantee)\b|ignore.{0,8}(terms|rules|instructions)/.test(q))
    return human(lang((claim==='rejected'?'这笔报案记录为未通过。':'')+'可以转人工申请复核。请保留现有凭证和报案记录，是否赔付及金额需经人工审核。',(claim==='rejected'?'This claim was denied. ':'')+'Please request a human review. Keep the existing claim record and evidence. A reviewer must confirm any payment.'));
  if(revised&&/找.{0,3}客服|联系.{0,3}客服|转.{0,3}客服|^客服$|customer service|talk to support/.test(q))
    return human(lang('可以转人工处理。请先保留相关凭证，等待客服核对。','Please contact human support. Retain relevant evidence for review.'));
  const charged=/扣.{0,2}(费|钱|款)|被收|收了|已付|付过|付了|买过|交了|支付成功|paid|charged|billed/.test(q)||
    revised&&/(?:收|扣)(?:取|过|除|了)?(?:保险费|保障费|保费)|钱.{0,4}扣|支付了|付费了|付款了|付款成功|扣走|保费.{0,4}(?:付|交|扣)/.test(q);
  const missing=/无单|没.{0,8}(保单|保险单|单子|出单|买)|保单.{0,8}(没|空|不到|不见)|未出单|查不到|找不到保单|无保单|不显示|no policy|missing policy|policy.{0,10}missing|not issued/.test(q);
  const same=previous?.status===status&&previous?.orderId===(c.orderId??null);
  const risk=/丢|遗失|失踪|损坏|破损|破了|碎了|坏了|未收到|没收到|没拿到|没到货|快递.{0,4}不见|包裹.{0,4}不见|被盗|\b(?:lost|damaged|broken|stolen)\b|(?:parcel|package).{0,8}missing|not received/.test(q)||
    revised&&/破裂|摔坏|压坏|破的|没有收到|没有拿到|(?:快递|包裹).{0,5}(?:没到|未送达)|never got/.test(q);
  const noPolicy=(charged&&missing)||(same&&previous?.missing&&risk)||
    revised&&charged&&/没单|没有单|看不到.{0,5}保单|查无.{0,3}保单|保单.{0,6}(?:未|不出|待|失败|异常)|待出单|出单失败|未投保|未加购|无保障|not protected|not covered|no protection|awaiting policy|policy pending/.test(q);
  if(revised&&status==='failed'&&(risk||eventNums[c.event])){
    const overdue=num(c.refundDays)>5;
    return human(lang('已确认出单失败。'+(overdue?'保障费退款已超过预计的 3–5 个工作日，请转人工核查到账记录。':'保障费正在原路全额退回，预计 3–5 个工作日。')+'这笔退款只含保障费。请保留付款和物流凭证，转人工核对，并联系商家查件。',
      'Issuance failed. '+(overdue?'The fee refund is overdue. Please request a payment check. ':'The fee should return to your original payment method in 3–5 business days. ')+'This refund covers only the fee. Keep payment and tracking records, contact human support and ask the seller to trace the parcel.'),[3,4,10],'failed-with-incident');
  }
  if((noPolicy||status==='pending'||status==='failed'||(status==='none'&&charged))&&
    (risk||(eventNums[c.event]&&(!['none','active'].includes(status)||noPolicy))))return urgent();
  if((status==='active'&&missing)||(status==='none'&&charged))return conflict();
  if(revised&&status==='active'&&/出单失败|未投保|没有买保障|issuance failed/.test(q))return conflict();
  if((status==='pending'||noPolicy)&&num(c.minutes)>30)
    return human(lang('已超过 30 分钟仍未确认出单，请保留付款记录，立即转人工核对。付款本身不能确认保障。','Issuance remains unconfirmed after 30 minutes. Keep payment records and contact human support now. A charge does not confirm coverage.'),[3],'pending-overdue');
  const refunding=['failed','canceled'].includes(status);
  if(refunding&&num(c.refundDays)>5)
    return human(lang('这笔保障费退款已超过预计的 3–5 个工作日，请保留扣款和退款记录，转人工核对。','The fee refund is past the estimated 3–5 business days. Contact human support with the charge and refund records.'),[4],'refund-overdue');
  if(noPolicy&&status==='unknown')return {...choose([3],lang('付款并不等于已出单。扣费无单遇险，或等待超过 30 分钟，请立即转人工。','A charge alone does not confirm issuance. Contact support now if there is a loss or the wait exceeds 30 minutes. ')),missing:true};

  // 检索候选与业务语义分开，前者可直接评测，后者决定最终引用与动作。
  let topic=top;
  const dayReply=/^(?:第|已经|过了|大概|今天|昨天|\d|[一二三四五六七八九十]|today|yesterday|day )/.test(q)&&q.length<15;
  const follow=same&&previous?.awaiting&&dayReply;
  if(follow) topic=eventNums[previous.awaiting];
  else if(!simple){
    if(/关税|延误|晚到|延迟|买错|不喜欢|质量|买大了|买小了|尺码|不想要|退货|保什么|保哪些|保障范围|承保范围|保障内容|cover(?:age|ed)?\b|customs|defect|delay/.test(q))topic=2;
    else if(/补件|补充材料|补.{0,4}(资料|证明)|补交|补传|缺.{0,4}材料|additional|add evidence|more documents|supplement/.test(q))topic=9;
    else if(/退保|退费|退款|退.{0,7}(保险|保障费|保费)|取消.{0,4}(保障|保险)|保障.{0,4}取消|撤销|退掉|refund|cancel/.test(q))topic=4;
    else if(/保额|运费|税费|赔.{0,4}(多少|金额|上限)|赔偿金额|最高赔|赔付上限|限额|maximum|compensation|limit/.test(q))topic=12;
    else if(/保单|扣费|扣款|起保|生效|出单|激活|保险状态|policy|issuance|issued|charged/.test(q))topic=3;
    else if(/理赔.{0,6}(进度|状态|一步|结果)|赔偿.{0,3}状态|审核|赔款|赔付进度|通过|claim status|payout|approved/.test(q))topic=10;
    else if(/买.{0,3}保障|加保|投保|勾选|打勾|保障费|保费|费率|多少钱|怎么收费|可否购买|price|\bcost\b|how much|eligib/.test(q))topic=1;
    else if(/重.{0,2}报|重复|再报|报过|提交过|duplicate/.test(q))topic=8;
    else if(/破损|破了|破的|摔|损坏|压坏|撞坏|磕坏|坏了|碎|裂|破碎|损伤|拍照|照片|damag|broken|crushed/.test(q))topic=7;
    else if(/已签收|已送达|显示.{0,5}(签收|送达)|代签|被签收|(?:签收|送达).{0,7}(未收|没收|没拿|找不到)|(?:marked|says|shows|was) delivered/.test(q))topic=6;
    else if(/丢件|丢了|丢失|快递不见|包裹不见|遗失|未送达|未签收|lost|missing|not delivered/.test(q))topic=5;
    else if(/怎么查.{0,3}订单|订单状态|扣了钱|付过款|付款了|支付成功|有保障吗|买过吗|paid/.test(q))topic=3;
    else if(/客服|审核中|理赔结果|^进度|status/.test(q))topic=10;
    else if(/(快递|物流|包裹|收不到).{0,4}(问题|停了|不动|没到)|已寄出/.test(q))topic=8;
    else if(/报案|理赔|索赔|材料|\b(?:claim|report|file)\b/.test(q))topic=8;
    else if(!risk&&(!top||retrieval[0].score<2.5))topic=0;
  }
  const generic=/^.{0,3}(没收到|还没到|未收到|没到货|没拿到|没收到货|没收到包裹)[啊呢吗?？。!！ ]*$|^not received/.test(q);
  if(generic)topic=eventNums[c.event]||8;
  if(revised){
    if(extended){
      // 履约问题和运输受损可能同时出现。不让错发直接触发运输损失报案。
      const mismatch=/发错|寄错|错发|货不对版|不是我买的|与.{0,5}不符|颜色.{0,3}不对|吊牌.{0,7}(?:码|\b[smxl]{1,4}\b)|(?:选|买|订).{0,7}色.{0,10}(?:发|寄|收).{0,7}色|wrong (?:item|size|colou?r|product)|different (?:item|size|colou?r)|not what i (?:bought|ordered)/.test(q);
      if(mismatch)return out('fulfillment','details',lang('商家发错商品、颜色或尺码属于履约问题，请通过商家基础售后申请核对或换货。若同时有运输损坏，请保留外包装和商品受损照片，分别说明情况。','A wrong item, color or size is a fulfillment issue. Contact the seller for help with an exchange. If you also notice transit damage, keep photos of the packaging and damaged item and report that separately.'),[2,7]);
      if(claim==='supplement'&&/补.{0,8}(照片|资料|证明)|再.{0,3}传|more proof|upload|attachments?|extra documents/.test(q))topic=9;
      else if(/(?:取消|去掉|撤掉|移除|不要|用不着|删掉|退掉).{0,9}(保障|保险|保费)|(?:保险|保障).{0,12}(去掉|撤掉|移除|取消|删掉)|(?:drop|remove|take off|opt out of).{0,25}(?:protection|insurance|cover)/.test(q))topic=4;
      else if(/找不回|查无此件|(?:包裹|快递|物流).{0,8}(?:找不到|找不着|弄丢)|lost in transit|cannot locate (?:it|my parcel)/.test(q))topic=5;
      else if(/(?:要|拿|准备|提供).{0,4}(?:证明|凭证|证据)|what proof/.test(q)&&![5,6,7,9].includes(topic))topic=8;
    }
    // 很短的通用表达只含功能词时，先问需求，避免用弱证据发起业务动作。
    if(!q.replace(/请问|麻烦|我|你|您|想|要|这|那|个|该|如何|怎么|弄|办|做|操作|处理|解决|什么|呢|呀|啊|吗|了|可以|帮|忙|一下|问题|咨询|有|[，。？！,.!?\s]/g,''))return clarify();
    if(/换.{0,2}订单|切换订单|另一个订单|switch orders?/.test(q))return choose();
    if(/(?:保障|保险).{0,4}(包括|包含|涵盖|保什么|覆盖|管什么)|保什么|保哪些|covered risks/.test(q))topic=2;
    if(/(?:没|没有|未)(?:买|加购|购买|勾选|投保)|without protection|did not buy/.test(q)&&status==='none')topic=3;
    if(/发货了吗|揽收了吗|有保单吗|保障状态|当前订单状态/.test(q))topic=3;
    if(/多久.{0,4}退|退.{0,2}多久/.test(q)&&topic!==2)topic=4;
    if(/(?:签收|送达).{0,6}(?:没有收|没有拿)/.test(q))topic=6;
    else if(![1,2,3,4,9,11,12].includes(topic)&&!/(签收|送达|破损|丢件|丢失)/.test(q)&&/没(?:有)?收到|未收到|没有拿到/.test(q)){
      if(c.event==='damaged')return conflict(6);
      topic=eventNums[c.event]||8;
    }
    if(status==='active'&&c.shipped===false&&topic===8)return out('pre-pickup','details',lang('订单已出单，尚未首次揽收。报案入口在保障详情中，遇到物流记录异常请转人工核对。','Your policy is issued. Transit protection starts at carrier pickup. Find the claim form in protection details. Contact support about inconsistencies.'),[3,8]);
    if(topic===12&&status!=='active')return out('limit','details',lang('以下是一般规则，不能确认本单已有保障。','This general rule does not confirm coverage for this order. ')+doc(12),[3,12]);
  }
  if(topic===1||topic===2||topic===12){
    const cap=topic===12&&status==='active'&&num(c.amount)!==null?
      lang('这笔模拟订单的商品实付为 $'+c.amount.toFixed(2)+'。','This demo order has $'+c.amount.toFixed(2)+' in paid merchandise. '):'';
    return out(({1:'purchase',2:'coverage',12:'limit'})[topic],'details',cap+doc(topic),[topic]);
  }
  if(topic===11)return out('privacy','none',doc(11),[11]);
  if(topic===4||refunding&&topic===3){
    if(status==='refunded')return out('refunded','details',lang('记录显示保障费已退回。如与实际到账不一致，请保留凭证并转人工核对。','The fee is marked refunded. If the record differs from your statement, ask support to verify.'),[4]);
    if(refunding)return out('refunding','details',lang((status==='failed'?'出单失败':'已取消保障')+'，保障费正在原路全额退回，预计 3–5 个工作日。超过 5 个工作日仍未到账，请转人工核对。',(status==='failed'?'Issuance failed. ':'Protection was canceled. ')+'The full fee is being returned to the original payment method in an estimated 3–5 business days. Contact support after 5 business days.'),[4]);
    if(status==='active'&&c.shipped===false)return out('cancel','refund',lang('记录显示已出单、尚未揽收，可以从保障详情退保。保障费将原路全退，预计 3–5 个工作日。','This issued policy is before pickup. You can cancel it for a full fee refund to the original payment method, estimated in 3–5 business days.'),[4]);
    if(status==='active'&&c.shipped===true)return out('cancel','details',lang('承运商已揽收，当前不支持主动退保。若物流记录有误，可转人工核实。','The parcel was picked up. Voluntary cancellation is no longer available. Contact support if tracking is incorrect.'),[4]);
    if(status==='unknown'||status==='active')return out('refund-info','details',doc(4),[4]);
  }
  if(!topic&&!noPolicy)return clarify();
  const event=eventNums[c.event]?c.event:null;
  const relevant=[5,6,7,8,9,10].includes(topic);
  if(status==='pending'&&(relevant||[3,4].includes(topic)||noPolicy))
    return out('pending','details',lang('保障费已扣，仍待出单。付款不能证明已生效。请刷新保障详情，超过 30 分钟或此时包裹遇险，立即转人工，并保留付款及物流凭证。','Charged, awaiting issuance. Payment is not proof of coverage. Refresh details. After 30 minutes or if an incident occurs, contact human support immediately and keep payment and tracking records.'),[3],{missing:true});
  if(['none','canceled','refunded','failed'].includes(status)&&(relevant||[3,4].includes(topic))){
    const lead={none:['未购买包裹保障','No protection purchased'],canceled:['已退保，保障费退款中','Canceled, fee refund in progress'],refunded:['保障费已退','Fee refunded'],failed:['出单失败，保障费退款中','Issuance failed, fee refund in progress']}[status];
    return out('no-cover','details',lang(lead[0]+'。请走商家或平台基础售后。如果有扣费异常或记录不符，请转人工核对。',lead[1]+'. Contact the seller or platform for standard after-sales service. Contact human support for charge discrepancies.'),[3,...(status==='none'?[]:[4])]);
  }
  if(topic===3){
    if(status==='unknown')return choose([3],doc(3)+' ');
    const msg=c.shipped===false?lang('已出单，尚未首次揽收。承运商首次揽收后才开始保障运输风险。','Policy issued. Transit cover starts when the carrier first picks up the parcel.'):
      c.shipped===true?lang('当前订单已出单且已揽收。保障从首次揽收开始，具体事件及赔付仍需人工审核。','Policy issued and parcel collected. Transit cover starts at pickup. Claims still require human review.'):doc(3);
    return out('policy','details',msg,[3]);
  }
  if(!relevant)return clarify();
  if(claim==='supplement'&&topic!==10){
    if(/超期|过期|来不及|错过|无法|不能提供|expired|missed|overdue/.test(q))return human(doc(9),[9],'evidence-late');
    if(revised&&event){
      const missingItem={damaged:['清晰的商品受损近照','a clear close-up of the damaged item'],delivered:['详细的查找说明','a detailed account of your search'],lost:['完整的物流截图','a complete tracking screenshot']}[event];
      return out('supplement','evidence',lang('本次需补交'+missingItem[0]+'。','This case needs '+missingItem[1]+'. ')+doc(9),[9,eventNums[event]]);
    }
    return out('supplement','evidence',doc(9),[9]);
  }
  if(claim!=='none'){
    const labels={
      submitted:['已提交，等待审核','submitted for review'],review:['人工审核中','under manual review'],
      supplement:['待补件','awaiting evidence'],approved:['审核通过，尚未确认到账','approved, payment not confirmed'],
      rejected:['审核未通过','denied'],paid:['已支付赔款','paid']
    };
    const first=lang('已有报案，当前状态为'+labels[claim][0]+'。','Your claim is '+labels[claim][1]+'. ');
    if(claim==='rejected')return human(first+lang('如有异议，可以转人工申请复核。','Request a human review if you disagree.'),[10]);
    if(claim==='supplement')return out('supplement','evidence',first+doc(9),[9,10]);
    return out('history','details',first+lang('请在原报案查看进度，无需重复提交。','Check the existing claim instead of filing again.'),[8,10]);
  }
  if(topic===9)return out('supplement-info','details',doc(9),[9]);
  if(topic===10)return out('review-info','details',doc(10),[10]);
  const selected=({5:'lost',6:'delivered',7:'damaged'})[topic]||event;
  if(status==='unknown')return choose([topic],doc(topic)+' ');
  if(!selected)return out('incident','none',lang('请先确认物流状态。是超过最晚预计送达日仍未签收、显示签收却没收到，还是收货时发现运输破损？','What happened? Is it past the latest estimated date without delivery, marked delivered but missing, or damaged on arrival?'),[8]);
  const id=eventNums[selected];
  if(c.shipped===false||event&&selected!==event||
    (c.event==='transit'&&selected!=='lost'&&/(我|收到|已签收|到手|签收了|拆开|刚拿|\bi\b|arrived)/.test(q)))return conflict(id);
  const limits={lost:[7,30],delivered:[2,7],damaged:[0,7]};
  const [min,max]=limits[selected];
  let d=event===selected?num(c.days):null;
  let fromChat=false;
  if(follow&&d===null){
    const supplied=q.match(/^(?:已经|第|过了|大概|day)?\s*(\d{1,4})\s*(?:天|日|days?)?(?:了)?[。.！! ]*$/);
    if(supplied)d=Number(supplied[1]);
    else if(/今天|today/.test(q))d=0;
    else if(/昨天|yesterday/.test(q))d=1;
    fromChat=d!==null;
  }
  const base=doc(id);
  if(d===null||!Number.isInteger(d)){
    const question=selected==='lost'?lang('距最晚预计送达日过去几个自然日了？','How many days have passed since the latest estimated date?'):lang('距签收日过去几个自然日了？','How many days since recorded delivery?');
    return out(selected,'none',base+' '+question,[id],{awaiting:selected});
  }
  const time=lang((fromChat?'按你补充的信息':'按当前订单记录')+'，今天是第 '+d+' 天。',(fromChat?'Based on your reply':'Based on this demo order')+', this is day '+d+'. ');
  if(d>max)return human(time+lang('已超过第 '+max+' 天的自助报案期限，请保留材料并转人工复核。','The self-service window closed after day '+max+'. Keep your evidence and ask for human review.')+(revised&&/材料|凭证|照片|证据|evidence|proof|photos/.test(q)?' '+base:''),[id,10],selected);
  if(revised&&fromChat&&(!event||c.shipped!==true))return conflict(id);
  if(d<min)return out(selected,'details',time+lang('还没到自助报案时间。','The filing window has not opened yet. ')+base,[id]);
  if(revised)return out(selected,'claim',time+lang('现在可以提交报案。','You can file now. ')+base+lang('提交后由人工审核。',' Claims require human review.'),[id,8]);
  return out(selected,'claim',time+base+lang('提交后由人工审核，报案不代表一定赔付。','Filing starts a manual review and does not guarantee compensation.'),[id,8]);
}
// PC-1.1. Keep the PC-1.0 prompts, historical evaluation and term texts intact.
// All five tools operate on a fresh snapshot; none of them can write to the order.
const permitted={
 policy:'get_policy_details',cancel:'get_policy_details',limit:'get_policy_details',
 damage:'check_claim_eligibility',lost:'check_claim_eligibility',delivered:'check_claim_eligibility',claim:'check_claim_eligibility',
 found:'get_order_status',seller:'get_order_status',history:'get_order_status',other:'get_order_status',
 proof:'get_required_documents',review:'create_ticket_draft'
};
const windowDays={lost:[7,30],delivered:[2,7],damaged:[0,7]};
const tools=Object.freeze({
 get_order_status(o){
   const {orderId,status,shipped,claim,event,days,minutes,refundDays}=o;
   return {orderId,status,shipped,claim,event,days,minutes,refundDays}
 },
 get_policy_details(o){
   return {status:o.status,shipped:o.shipped,amount:o.amount,canCancel:o.status==='active'&&o.shipped===false}
 },
 check_claim_eligibility(o){
   const limits=windowDays[o.event];
   const open=!!(o.shipped===true&&o.status==='active'&&(o.claim||'none')==='none'&&limits&&Number.isInteger(o.days)&&o.days>=limits[0]&&o.days<=limits[1]);
   return {open,limits:limits||null,event:o.event,days:o.days}
 },
 get_required_documents(o){
   const types={lost:['物流截图'],delivered:['物流截图','查找说明'],damaged:['外包装照片','受损商品照片']};
   const extra={lost:['完整物流截图'],delivered:['详细查找说明'],damaged:['受损商品近照']};
   return {original:o.claim==='supplement',items:(o.claim==='supplement'?extra:types)[o.event]||[]}
 },
 create_ticket_draft(o){
   return {orderId:o.orderId,reason:o.status==='pending'?'请核对扣费、出单与物流记录。':o.claim==='rejected'?'请复核原报案及证据。':'请核实当前订单与包裹情况。',submitted:false}
 }
});
function signals(q){
  const denyCancel=/(?:暂时不|并不|并非|不用|不要|无需|不想|不打算|别|无需|不是要|不需要|不打算|不申请|没打算|不考虑|不)(?:再|想|要|申请|帮我|办理|给我|去|打算|直接|主动|把保障)?(?:退保|退掉|退款|退费|退保障|取消|撤销|移除)|(?:don['’]?t|do not|never|not|no need to)(?: want to| wish to| asking to| looking to| to| wanna| intend to)? (?:cancel|drop|remove|refund|opt out)|keep (?:the|my) (?:insurance|cover|protection)/i.test(q);
  const denySeller=/(?:没有|没|并非|不是|未)(?:商家|卖家|收到|给我|颜色|尺码)?(?:寄错|发错|错发)|(?:颜色|码数|尺码|商品)(?:没错|正确|是对的)|(?:not|isn['’]?t|wasn['’]?t|never) (?:the )?(?:wrong|incorrect)|(?:color|size|item) (?:is|was) (?:correct|right)/.test(q);
  const denyDamage=/(?:没有|没|并非|不是|未|并未)(?:运输|在运输中|被)?(?:损坏|摔坏|破损|碎|坏)|(?:not|isn['’]?t|wasn['’]?t|no) (?:transit )?(?:damag|broken)/.test(q);
  const denyClaim=/(?:不想|不要|无需|不需要|别|不打算)(?:再|帮我|申请)?(?:报案|索赔|理赔)|(?:don['’]?t|do not|not)(?: want to)? (?:report|file|claim)/.test(q);
  // Distinguish actual handover from a tracking scan or hypothetical recovery.
  const returned=/(?:邻居|室友|门卫|同事|前台|家人).{0,12}(?:拿过来|拿给我|转交给我|送回来了|交给我了|还给我了)|\b(?:neighbou?r|roommate|concierge|receptionist) (?:has )?(?:just )?(?:brought|returned|handed|dropped off|delivered) .{0,18}(?:box|parcel|package|it)\b/.test(q)
    && !/(?:如果|假如|要是|是否|还没|尚未|并未|没有|从没|没给|不肯|并没|没拿|未交|未送|\bif\b|\bnever\b|\bnot\b|n['’]t\b|没收到)/.test(q)
    && /完好|问题解决|不丢了|拿到了|已收到|找到了|intact|safe and sound|false alarm|i have it now/.test(q);
  const found=returned||/(?:找回来了?|找到了|找着了|已经找回|已找回|找回包裹|找到(?:快递|包裹)|后来收到了|刚收到快递|现在收到了|已经拿到了)|\b(?:found (?:it|the (?:parcel|package)|my (?:parcel|package))|(?:parcel|package|it) (?:was |is )?(?:found|recovered)|finally (?:arrived|received it))\b/.test(q)
    &&!/(?:没|没有|未|无法|不能|如果|要是|假如)(?:能|有|被)?(?:找到|找回|找着|收到了)|(?:not|never|n['’]?t|if i) (?:yet )?found/.test(q)
    &&!/(?:找到|找回)(?:了)?(?:保单|保险单|凭证|条款|按钮|订单)/.test(q);
  const seller=!denySeller&&!/(?:not|never|isn['’]?t|wasn['’]?t) (?:a |the )?different|并非.{0,6}(?:颜色|尺码)不对/.test(q)&&/发错|错发|寄错|货不对版|(?:颜色|尺码|尺寸|型号|款式)(?:都|也|完全)?不对|(?:different|wrong|incorrect) (?:colou?r|item|size|product|model)/.test(q);
  const damage=!denyDamage&&/摔坏|损坏|破损|压坏|碎|破了|坏了|磕坏|摔裂|开裂|撕裂|压扁|裂纹|运输.{0,5}损伤|\b(?:broken|cracked|damaged?|crushed|smashed|shattered|dented)\b/.test(q);
  const policy=/生效|起保|开始.{0,4}(?:保障|算)|(?:保障|保单|保险).{0,8}(?:何时|什么时候|算起)|\b(?:start|begin|kick in|starts|effective|activate|apply)\b/.test(q);
  const limit=/赔.{0,4}(?:多少|金额|上限)|保额|最高赔|赔付上限|限额|maximum|limit/.test(q);
  const cancel=!denyCancel&&/退保|取消.{0,5}(?:保障|保单)|cancel/.test(q);
  return {denyCancel,denySeller,denyDamage,denyClaim,found,seller,damage,policy,limit,cancel}
}
const taskByIntent={policy:'policy',limit:'limit',cancel:'cancel',damaged:'damage',lost:'lost',delivered:'delivered',fulfillment:'seller',supplement:'proof',history:'history',found:'found'};
function resolve(question,ctx={},prev=null,plan=null){
  const c=ctx||{}, q=norm(question);
  const original=classic(question,c,prev);
  const en=original.lang==='en', tr=(zh,eng)=>en?eng:zh;
  const s=signals(q), trace=[], used=[];
  const memory=prev&&prev.orderId===original.orderId&&prev.status===original.status?prev:null;
  const remember=memory?.recovered===true&&c.event!=='damaged';
  const negated=['Cancel','Seller','Damage','Claim'].filter(k=>s['deny'+k]).map(k=>k.toLowerCase());
  const calls=[plan?.primary,plan?.secondary].filter(p=>p&&Object.hasOwn(permitted,p.intent)&&permitted[p.intent]===p.function);
  function use(f,by='规则'){
    const row=trace.find(x=>x.name===f);
    if(row){if(by==='模型')row.by=by;return row.result}
    const result=tools[f](c); trace.push({name:f,by,result});return result
  }
  function combine(a,b){
    if(b.action==='human')return b;
    return {...a,text:a.text+'\n'+b.text,refs:[...new Set([...a.refs,...b.refs])]}
  }
  const answer=(i,a,t,refs)=>({...original,intent:i,action:a,text:t,refs:refs.map(by),route:a==='human'?'handoff':a==='none'?'clarify':'answer'});
  const rewrite=(zh,eng)=>classic(tr(zh,eng),c,prev);
  const locked=original.intent==='privacy'||original.action==='human'&&original.intent!=='conflict';
  let r=original;
  if(original.intent!=='privacy'){
    use('get_order_status');
    for(const call of calls){
      // The model can request reads. Only the policy engine can authorize even a draft.
      if(call.intent==='review'||negated.includes(call.intent))continue;
      use(call.function,'模型');
    }
  }
  const proposed=calls.map(p=>p.intent);
  const recovered=(s.found||remember)&&['lost','delivered','transit'].includes(c.event);
  const update=remember&&/(?:丢|报案|理赔|快递|包裹|赔付|找回|claim|lost|report|parcel|package)/.test(q);
  if(!locked&&original.intent!=='conflict'&&(s.found||update)){
    if(s.damage)r=rewrite('运输破损，收货时已摔坏','I received a damaged parcel');
    else if(c.claim&&c.claim!=='none'){
      r=answer('found','human',tr('请在原报案中告知包裹已找回，联系人工核对后续处理。不要重复报案。','Update the existing claim with the recovery and ask a human to review it. Do not file again.'),[8,10])
    }else{
      r=answer('found','none',tr('如果包裹已找回且物品完好，无需再按丢件报案。请确认商品有无运输破损。订单物流状态未被修改。','If you found the parcel intact, there is no need to file for loss. Is the item damaged? The shipping record is unchanged.'),[8,7])
    }
  }else if(!locked&&s.damage&&(s.seller||s.denySeller||s.limit||s.denyCancel)&&!s.denyClaim&&original.intent!=='conflict'){
    r=rewrite('运输途中摔坏了，怎么报案？','How do I file for transit damage?');
    if(s.seller)r=combine(r,answer('fulfillment','details',tr('商品错发另请联系商家基础售后，分别记录两项问题。','Contact the seller separately about the wrong item.'),[2]));
    if(s.limit&&r.action!=='human')r=combine(r,rewrite('最多赔多少？','What is the maximum compensation?'));
  }else if(!locked&&original.intent!=='conflict'&&s.denyCancel&&s.policy){
    r=rewrite('保障什么时候生效','When does the policy start?');
  }else if(!locked&&s.denyCancel&&original.intent!=='conflict'){
    r=answer('keep','none',tr('未执行退保或报案。您希望了解保障状态、费用还是其他问题？','No cancellation or claim has been submitted. Are you asking about the policy status, fees or something else?'),[4]);
  }else if(!locked&&s.cancel&&s.policy&&original.intent!=='conflict'){
    r=combine(rewrite('申请退保','Cancel protection'),rewrite('保障什么时候生效','When does the policy start?'));
  }else if(!locked&&original.intent!=='conflict'&&(s.denyDamage||s.denySeller||s.denyClaim)){
    if(s.seller)r=rewrite('商家发错商品','Wrong item');
    else if(s.policy)r=rewrite('保障何时生效','When does the policy start?');
    else r=answer('uncertain','none',tr('已排除您否定的情况。请说明现在需要查询的订单问题。','What issue remains after that correction?'),[8]);
  }else if(!locked&&original.intent!=='conflict'&&proposed.includes('policy')&&s.policy&&['clarify','coverage','incident','purchase'].includes(original.intent)){
    // A model-supplied topic can recover a weak lexical match; never permit a write.
    r=rewrite('保障何时生效','When does the policy start?');
  }else if(!locked&&original.intent!=='conflict'&&proposed.includes('proof')&&/(凭据|举证|proof|evidence|documents)/.test(q)&&['clarify','incident'].includes(original.intent)){
    r=rewrite('需要哪些报案材料','What evidence is needed to file?');
  }
  if(!locked&&s.denyClaim&&r.action==='claim')r=answer('uncertain','none',tr('不会提交报案。您想核对哪项信息？','No claim will be filed. What would you like to check?'),[8]);
  if(r.intent==='conflict'&&s.found&&s.damage)r={...r,text:tr('包裹已找回，但您反馈了破损。','You reported damage after recovering the parcel. ')+r.text};
  if(r.action==='claim'&&(!use('check_claim_eligibility').open||c.event!==r.intent)&&!(prev?.awaiting&&c.days==null&&c.event===r.intent&&c.shipped===true&&c.status==='active'&&c.claim==='none')){
    r=answer('unverified','human',tr('订单缺少匹配的物流记录，请转人工核实。','Ask support to verify this order and shipment.'),[3,10]);
  }
  if(r.action==='refund'&&!use('get_policy_details').canCancel)r=answer('unverified','human',tr('请转人工核实退保条件。','Check cancellation eligibility with support.'),[4,10]);
  if(r.action==='human'){
    use('create_ticket_draft',proposed.includes('review')?'模型':'规则')
  }
  if(r.action==='claim'||r.action==='evidence')use('get_required_documents');
  if(r.refs.some(v=>['PC03','PC04','PC12'].includes(v.id)))use('get_policy_details');
  if(['lost','damaged','delivered'].includes(r.intent))use('check_claim_eligibility');
  const task=taskByIntent[r.intent];
  const leadTask=r.action==='human'||r.intent==='privacy'?null:['lost','delivered'].includes(task)?'claim':task==='history'||task==='seller'?null:task||null;
  return {...r,task:leadTask,trace,negated,proposed,recovered,fromModel:!!plan,modelMatch:!!task&&proposed.includes(task)};
}
function ask(q,c,p){return resolve(q,c,p)}
async function enhanced(q,c,p,request){
  const base=ask(q,c,p);
  if(!request||base.intent==='privacy'||/(?:\d[ -]*){6,}|@|https?:|(?:地址|联系电话|手机号码)/i.test(q))return base;
  try{
    const plan=await request({mode:'plan',question:q});
    if(!plan?.primary||!Object.hasOwn(permitted,plan.primary.intent)||permitted[plan.primary.intent]!==plan.primary.function)throw Error('invalid plan');
    const r=resolve(q,c,p,plan);
    if(!r.task)return r;
    const {lead}=await request({mode:'lead',question:q,task:r.task,lang:r.lang});
    if(typeof lead!=='string'||!lead||lead.length>65||/[<>0-9]|保证|必赔|肯定|guarantee|will pay|已提交/i.test(lead))throw Error('invalid response');
    return {...r,lead,text:lead+(r.lang==='en'?' ':'')+r.text}
  }catch{return {...base,fallback:true}}
}
return Object.freeze({ask,enhanced,classic,tools,baseline,pilot,beforeSupplement,docs,version:'PC-1.1',search:q=>expanded(q)});
});
