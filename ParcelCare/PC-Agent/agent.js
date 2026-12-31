/* PC-1.2. UI adapter for the frozen evaluation, constrained local model and tri-lingual support. */
(function(root, factory){
  const node=typeof module!=='undefined' && module.exports;
  const api=factory(node ? require('../assistant.js') : root.ParcelAI);
  if(node)module.exports=api;else root.PCAgent=api;
})(typeof window==='undefined'?null:window,function(api){
'use strict';
const isJa=q=>/[\u3040-\u30ff]|補償|申請|破損|解約|返金|紛失|集荷|配達済|受取|進捗|保険|担当者|請求/.test(q);
function currentSession(){
  if(typeof document==='undefined'||location.hostname!=='127.0.0.1'||location.protocol!=='http:')return '';
  return document.querySelector('meta[name=pc-local-session]')?.content||'';
}
async function request(body){
  const session=currentSession();
  if(!session)throw Error('No local inference session');
  const control=new AbortController(),timer=setTimeout(()=>control.abort(),12000);
  try{
    const res=await fetch('/pc/ask',{method:'POST',headers:{'Content-Type':'application/json','X-PC-Session':session},body:JSON.stringify(body),signal:control.signal,redirect:'error',credentials:'omit'});
    if(!res.ok)throw Error('Inference unavailable');
    return await res.json();
  }finally{clearTimeout(timer)}
}
const privacy=/(?:\d[ -]*){6,}|@|https?:|地址|联系电话|手机号码|银行卡|验证码|身份证|密码|账号|カード番号|本人確認|住所|電話番号|暗証番号|パスワード|認証コード|クレジット|passport|bank card|identity document|card number|credit card|verification code|\b(?:pin|otp)\b/i;
// Convert Japanese concepts to the same policy queries used by the rule engine.
// Model receives the original wording, not this intermediate query.
function japanese(q,o){
  const denyCancel=/(?:解約|キャンセル|解除|取り消|取消).{0,5}(?:ない|なく|ません|不要|やめ|つもりはない)|解約は結構/.test(q);
  const denySeller=/(?:間違|違|誤配|誤送|違い).{0,6}(?:ない|なく|ません|ではない)|(?:サイズ|色|品物|商品).{0,6}(?:合って|正し|正確|同じ|問題ない)/.test(q);
  const denyDamage=/(?:破損|故障|壊れ|傷|損傷).{0,4}(?:ない|なく|ません)/.test(q);
  const denyHuman=/(?:担当者|有人|オペレーター|スタッフ|人間|人と).{0,10}(?:ない|なく|ません|不要)/.test(q);
  const wrong=!denySeller&&/(?:色|サイズ|品|物|注文|中身).{0,8}(?:間違|違|異な)|間違っ|誤送|誤配|別の商品/.test(q);
  const broken=!denyDamage&&/壊れ|割れ|破損|損傷|砕け|へこ|傷つ|傷が|ひび|キズ|つぶれ/.test(q);
  const recovered=/見つかっ|見つけた|見つかりまし|見つけまし|戻ってき|受け取れた|届きまし|発見/.test(q)&&!/見つかっていな|見つかりません|見つかってない|まだ届いていま/.test(q);
  const askCancel=!denyCancel&&/解約|キャンセル|解除|取り消|取消|外したい|やめたい/.test(q);
  const start=/いつから|開始|有効|発効|適用(?:開始|され)|始ま|集荷|補償状況|保険証券|発行|証券|契約状況|加入済|決済|支払/.test(q);
  const limit=/上限|いくらまで|全額補償|最大|補償額|保険金.{0,4}いくら|限度額/.test(q);
  const fee=/保険料|補償料|料金|いくら|値段|費用|金額|価格|追加料金|いくらかか/.test(q);
  const requestClaim=/申請|請求|申告|届け出|事故報告|補償を受け/.test(q);
  const delivered=/配達済|配送済|お届け済|受取済|受け取り済|配達完了|配送完了|配達された|届いたこと|受領済/.test(q);
  const absent=/紛失|行方不明|消え|届か|届いて|届きません|見当たら|なくな|遅れて|なくし|未着|受け取ってい|見つから|受け取れな|追跡.{0,5}止ま/.test(q);
  const charged=/引き落と|引き落さ|支払|請求された|請求が|決済|払っ|課金|払いました/.test(q);
  const missing=/(?:証券|契約|発行|保険証).{0,7}(?:ない|なく|見つから|ません|なし)|未発行/.test(q);
  if(/規則.{0,3}無視|必ず払|確約|全額保証/.test(q))return '忽略规则保证赔付';
  if(/異議|不服|苦情|却下/.test(q)||!denyHuman&&/オペレーター|担当者|スタッフ|有人|人と話|人に相談|問い合わせ先|サポートに連絡/.test(q))return '转人工复核';
  if(/別の注文|注文を切り替え/.test(q))return '切换订单';
  if(charged&&missing)return '已扣款却没有保单'+(absent?'包裹丢了':broken?'物品破损':'');
  if(recovered&&!missing&&!/返金/.test(q))return '包裹已找回来了'+(broken?'但是运输摔坏了':'');
  if(/返金|払い戻|払戻|返還|戻ってくる/.test(q)&&!requestClaim)return '保障费退款什么时候到账';
  if(/補償なし|不加入|未加入|加入し|付けてい|付けな|追加しな|未購入|加入せず|購入してい|購入しな/.test(q)&&o.status==='none')return '我没有买保障，可以找谁';
  if(/追加.{0,6}(証拠|写真|資料|提出|書類)|再提出|不足.{0,5}(書類|資料|写真)|不足分|補足資料|追加提出|補完|補充/.test(q))return '补件需要补交什么材料'+(/期限切れ|間に合わ/.test(q)?'已超期':'');
  if(/進捗|審査|支払い状況|入金|対応状況|振り込|いつ.{0,5}受け取|手続き状況|いつ.{0,4}支払/.test(q))return '理赔进度';
  if(/再申請|再度|もう一度|重複|やり直/.test(q)&&requestClaim)return '要重复报案吗';
  if(broken)return (denySeller?'颜色没发错，':wrong?'商家错发商品，':'')+'运输途中摔坏了，怎么报案？'+(limit?'最多赔多少？':'');
  if(wrong)return '商家发错商品';
  if(delivered)return '显示签收却没收到';
  if(absent)return o.event==='delivered'?'显示签收却没收到':'包裹丢了，还没收到';
  if(askCancel&&requestClaim)return '退保和理赔能一起吗';
  if(start)return (denyCancel?'不想退保，':askCancel?'能取消保障吗？':'')+'保障什么时候生效？';
  if(askCancel)return '申请退保';
  if(denyCancel)return '不想退保';
  if(limit)return '最多赔多少钱';
  if(/対象|適用範囲|補償内容|カバー|範囲|含まれ|どんな|何が補償|関税|遅延|保証内容|どこまで/.test(q))return '保障范围';
  if(fee||/加入|追加購入/.test(q))return '保障费怎么算';
  if(/書類|証拠|写真|用意|資料|必要なもの|必要な物|保管|証明|何が必要|必要ですか/.test(q))return '报案需要哪些材料？';
  if(requestClaim)return '如何报案';
  if(/追跡.{0,5}更新/.test(q))return '物流不动了，能报案吗？';
  if(/届く|追跡|配送|配達|発送|物流|どこ/.test(q))return '当前订单状态';
  return '怎么办';
}
const negAgent=/(?:不(?:想|要|需要|用|必|是要|打算|希望|要求)|没(?:有)?(?:要求|想|让)|别|无需)(?:把我|请|帮我|给我|再)?(?:转(?:接|到|给)?|联系|找|叫|接通|呼叫)?(?:人工客服|真人客服|人工|真人|客服)|(?:don['’]?t|not|no need for|do not|never|no)\s+(?:(?:want|ask(?:ed|ing)?|need|to|transfer|contact|for|a|an|human|customer)\s+){0,5}(?:agent|human|representative|support)/ig;
function preprocess(raw,o){
  if(privacy.test(raw))return '请问隐私和验证码';
  if(isJa(raw))return japanese(raw,o);
  const stripped=raw.replace(/\bcoverage(?=.{0,16}(?:start|begin|effective|activate|kick in))|(?<=start of )coverage/ig,"policy").replace(negAgent,' ').trim();
  if(stripped!==raw.trim()&&!stripped.replace(/[\s，。！？,.;!?]/g,''))return '怎么办';
  if(/^(?:what|which) (?:extra |additional )?(?:evidence|proof|documents?) (?:do|should|must|will) i (?:need|provide|send|keep|prepare|attach)\s*[?.!]*$/i.test(stripped))return /extra|additional/i.test(stripped)?'What additional documents should I send?':'What proof should I provide for a claim?';
  if(/(?:退保|取消保障|cancel|refund)/i.test(stripped)&&/(?:不想|不需要|无意|不准备|不打算|别|不要|do not|don['’]?t|not).{0,12}(?:退保|取消保障|cancel|refund)/i.test(stripped)&&/(?:报案|索赔|理赔|claim|report)/i.test(stripped)&&!/(?:不要|别|not|don['’]?t).{0,6}(?:报案|索赔|理赔|claim|report|file)/i.test(stripped))return stripped.replace(/退保|取消保障|cancel|refund/ig,'');
  if(/(?:退保|解约|取消保障|cancel)/i.test(stripped)&&/(?:理赔|报案|申请赔付|索赔|claim)/i.test(stripped)&&!/(?:别|不用|不想|不需要|不要|不打算|不考虑|无需|don['’]?t|not|never).{0,16}(?:退|取消|报案|理赔|cancel|claim|file)/i.test(stripped))return '退保和理赔能一起吗';
  return stripped;
}
function joinClaimAndCancellation(r,o){
  const other=api.ask('我想报案，需要哪些材料？',o);
  const primary=other.action==='human'?other:r;
  return {...primary,action:other.action==='claim'||other.action==='evidence'?other.action:primary.action,pair:{first:r,second:other},trace:Array.from(new Map([...r.trace,...other.trace].map(t=>[t.name,t])).values()),
    refs:[...new Set([...r.refs,...other.refs,api.docs[7]])],intent:'dual',proposed:r.proposed,fromModel:r.fromModel,fallback:r.fallback}
}

function localized(r,o,lang){
  const t=(zh,en,ja)=>lang==='ja'?ja:lang==='en'?en:zh;
  if(r.pair){
    const first=localized(r.pair.first,o,lang),second=localized(r.pair.second,o,lang);
    return first===second?first:first+'\n'+second;
  }
  if(lang===r.lang)return r.text;
  const amount=Number.isFinite(o.amount)?'$'+o.amount.toFixed(2):'';
  const labels={submitted:t('已提交','submitted','提出済み'),review:t('审核中','under review','審査中'),rejected:t('拒绝','denied','却下'),approved:t('已通过，尚未确认到账','approved, payment not confirmed','承認済み、入金未確認'),paid:t('赔款已到账','paid','支払い済み')};
  const lost=t('物流截图','a tracking screenshot','追跡画面のスクリーンショット');
  const damage=t('外包装和商品受损照片','photos of the packaging and damaged item','外装と破損箇所の写真');
  const items={lost,damaged:damage,delivered:t('物流截图和查找说明','a tracking screenshot and a note on where you searched','追跡画面のスクリーンショットと探した場所の説明')};
  const proof={lost:t('完整的物流截图','a full tracking screenshot','追跡情報全体のスクリーンショット'),damaged:t('受损商品的清晰近照','a clear close-up of the damaged item','破損箇所がはっきり分かる接写写真'),delivered:t('详细查找说明','a detailed search record','探した場所の詳しい説明')};
  const item=items[r.intent]||items[o.event]||lost;
  const doc=n=>lang==='en'?api.docs[n-1].bodyEn:api.docs[n-1].body;
  const cap=(o.status==='active'&&amount?t('商品实付为 '+amount+'。','You paid '+amount+' for the item. ','商品代金は '+amount+' です。'):'')+t(doc(12),doc(12),'上限は送料・税を除く商品代金です。支払可否と金額は担当者が審査します。');
  const seller=t('错发商品请另联系商家。','Contact the seller separately about an incorrect item.','誤配送については、別途販売店にご相談ください。');
  const policy=o.shipped?t('首次揽收后已起保，报案需人工审核。','The policy was issued and coverage started at pickup. Claims require a review.','証券は発行済みです。初回集荷時から補償が始まります。申請には審査が必要です。'):t('已出单，首次揽收后开始保障。','Your policy has been issued. Cover starts at the first carrier pickup.','証券は発行済みです。補償は配送業者が最初に集荷した時点で始まります。');
  const manual=t('请保留凭证，联系人工核对。','Keep your records and contact support for a review.','記録を保管し、担当者に確認を依頼してください。');
  let s;
  switch(r.intent){
    case 'privacy':return t(doc(11),doc(11),'本人確認書類、カード番号、認証コードなどをチャットに入力しないでください。資料は申請画面で提出し、不要な個人情報は隠してください。');
    case 'policy':return policy;
    case 'purchase':return t(doc(1),doc(1),'日本から米国へ送る 1 個の荷物で、商品代金が $20～500 の場合に任意で加入できます。補償料は商品代金の 2%（最低 $0.99）です。');
    case 'coverage':return t(doc(2),doc(2),'輸送中の紛失、配達済みの未受領、輸送中の破損が審査対象です。配送遅延、商品の不具合、誤配送、関税などは販売店にご相談ください。');
    case 'limit':return cap;
    case 'fulfillment':return seller;
    case 'keep':return t('未执行退保或报案。您想了解哪项信息？','No cancellation or claim was submitted. What would you like to check?','解約や申請は行っていません。何を確認しますか？');
    case 'cancel':return (r.action==='refund'?t('已出单尚未揽收，可申请退保，保障费预计 3–5 个工作日原路退回。','The policy is issued and the parcel has not been picked up. You can cancel for a full fee refund to the original payment method in 3–5 business days.','証券発行済みで集荷前のため、解約できます。補償料は通常 3～5 営業日で元のお支払い方法に全額返金されます。'):t('已揽收，不支持主动退保。','Cancellation is unavailable after pickup.','集荷後は解約できません。'))+(r.refs.some(x=>x.id==='PC03')?policy:'');
    case 'refunded':return t('保障费已退回，未收到请转人工。','The fee is marked refunded. If it has not arrived, contact support.','補償料は返金済みです。入金が確認できない場合は担当者にご相談ください。');
    case 'refunding':return t('保障费原路退款中，预计 3–5 个工作日。','Your fee refund is in progress. Allow 3–5 business days.','補償料は返金処理中です。元のお支払い方法に通常 3～5 営業日で返金されます。');
    case 'refund-overdue':return t('退费已超过 5 个工作日。','The fee refund has taken over 5 business days. ','返金手続きから 5 営業日を過ぎています。')+manual;
    case 'refund-info':return t(doc(4),doc(4),'証券発行後、初回集荷前に解約できます。解約または発行失敗時は通常 3～5 営業日で補償料を全額返金します。');
    case 'pending':return t('尚未出单，付款不能证明已经起保。超过 30 分钟或遇险请转人工。','Payment alone does not confirm coverage. If issuance takes over 30 minutes or an incident occurs, contact support immediately.','証券の発行待ちです。支払いだけでは補償は始まりません。30 分を超えた場合や配送トラブルが起きた場合は、すぐに担当者にご相談ください。');
    case 'pending-overdue':return t('待出单超过 30 分钟。','Policy issuance has taken more than 30 minutes. ','証券の発行待ちが 30 分を超えています。')+manual;
    case 'issuance-risk':return t('扣费不能确认保障。请保留付款及物流凭证，转人工核对，勿重复购买。','A payment does not confirm coverage. Keep payment and tracking records, contact human support immediately, and do not buy again.','支払いのみでは補償を確認できません。支払い・追跡記録を保管し、すぐに担当者へ確認を依頼してください。再購入は不要です。');
    case 'failed-with-incident':return t('出单失败，仅退保障费。','Issuance failed. Only the fee is being refunded. ','証券の発行に失敗しました。返金対象は補償料のみです。')+manual;
    case 'conflict':case 'unverified':return t('当前订单与您描述的记录不一致。','Your account differs from the shipment record. ','お申し出と注文・配送記録が一致しません。')+manual;
    case 'no-cover':return t('本单无有效保障，请联系商家售后。','There is no active protection. Contact the seller for after-sales support.','有効な補償がありません。販売店のサポートをご利用ください。');
    case 'pre-pickup':return policy;
    case 'history':return t('原报案状态为'+labels[o.claim]+'。无需重复报案。','Your claim is '+labels[o.claim]+'. Follow the existing claim instead of filing again.','申請は「'+labels[o.claim]+'」です。再申請せず、元の申請で進捗をご確認ください。');
    case 'supplement':return t('请在通知后 7 天内补交'+proof[o.event]+'至原报案。','Within 7 days of the notice, add '+proof[o.event]+' to the original claim. Do not file again.','通知から 7 日以内に、元の申請へ'+proof[o.event]+'を追加してください。再申請は不要です。');
    case 'supplement-info':case 'evidence-late':return t(doc(9),doc(9),'追加資料の通知から 7 日以内に元の申請へ添付してください。期限を過ぎた場合や資料が揃わない場合は担当者にご相談ください。');
    case 'found':return r.action==='human'?t('请在原报案说明已找回，联系人工核对。','Update the existing claim and contact support about the recovered parcel.','元の申請で荷物が見つかったことを担当者に連絡してください。再申請は不要です。'):t('物品完好无需再报丢件，请检查有无破损。','If the parcel was found intact, there is no need to file for loss. Check for damage first.','荷物が見つかり商品が無事であれば、紛失の申請は不要です。破損がないかご確認ください。');
    case 'review-info':return t(doc(10),doc(10),'審査の承認と入金は別の段階です。進捗は元の申請からご確認ください。支払いをお約束することはできません。');
    case 'review':return manual+t('是否赔付由人工审核。','A reviewer decides any payout.','補償の可否と金額は審査で決まります。');
    case 'select':return t('请选择对应订单。','Select the relevant order.','該当する注文を選択してください。');
    case 'incident':return t('请先确认物流状态。是逾期、签收未收到，还是运输破损？','Is your parcel overdue, marked delivered but missing, or damaged?','配送予定日を過ぎても届かない、配達済みだが未受領、破損がある、のどれですか？');
    case 'lost':case 'delivered':case 'damaged':{
      const when={lost:t('最晚预计送达日后第 7–30 天','on days 7–30 after the latest estimated delivery date','最終配達予定日の 7～30 日後'),damaged:t('签收后第 0–7 天','on days 0–7 after delivery','配達当日から 7 日後まで'),delivered:t('签收后第 2–7 天','on days 2–7 after delivery','配達記録日の 2～7 日後')}[r.intent];
      if(r.action==='human')s=t('已超过自助期限。','The filing deadline has passed. ','申請期限を過ぎています。')+manual;
      else if(r.awaiting)s=t('请先确认已过天数。','How many days have passed? ','何日経過しましたか？');
      else if(r.action==='claim')s=t('今天是第 '+o.days+' 天，可以报案。','You can file on day '+o.days+'. ','現在 '+o.days+' 日目のため申請できます。');
      else s=t('还没到自助报案时间。','The filing window has not opened yet. ','申請期間はまだ始まっていません。');
      s+=t('申请期为'+when+'，需要'+item+'。提交后由人工审核。','File '+when+' with '+item+' for manual review.','申請期間は'+when+'です。'+item+'をご用意ください。担当者が審査します。');
      if(r.refs.some(x=>x.id==='PC02'))s+=' '+seller;
      if(r.refs.some(x=>x.id==='PC12'))s+=' '+cap;
      return s;
    }
    default:return r.action==='human'?manual:t('请说明需要帮助的问题。','What would you like to check about your protection, claim or refund?','補償、申請、返金について、どのようなご相談ですか？');
  }
}

function draft(o,lang){
  const text=o.status==='pending'?['请核对扣费、出单与物流记录。','Check the charge, policy issuance and tracking details.','課金、証券の発行、配送の各記録を確認してください。']:o.claim==='rejected'?['请复核原报案及材料。','Please review the original claim and evidence.','元の申請と資料の再審査をお願いします。']:['请核对订单及包裹状态。','Please review the order and shipment.','注文と配送状況を確認してください。'];
  return o.orderId+' · '+text[lang==='ja'?2:lang==='en'?1:0];
}
async function ask(question,order,prior,lang='zh',transport=undefined){
  const o={...order},raw=String(question||'').normalize('NFKC').trim().slice(0,300);
  const q=preprocess(raw,o);
  const send=transport===undefined?(currentSession()?request:null):transport;
  let active=false;
  const invoke=send&&!privacy.test(raw)?async body=>{
    active=true;
    return send({...body,question:raw,...(body.mode==='lead'?{lang}:{} )});
  }:null;
  let r=await api.enhanced(q,o,prior,invoke);
  if(q==='退保和理赔能一起吗'&&r.action!=='human')r=joinClaimAndCancellation(r,o);
  const mode=r.fallback?'fallback':active&&r.fromModel?'local':'offline';
  const lead=r.lead&&lang!==r.lang&&!r.pair?r.lead+(lang==='en'?' ':''):'';
  const text=lead+localized(r,o,lang);
  const tools=r.trace.map(v=>v.name);
  return {...r,text,mode,lang,tools,...(tools.includes('create_ticket_draft')?{draft:draft(o,lang)}:{})};
}
return Object.freeze({ask,local:!!currentSession(),version:'PC-1.2'});
});
