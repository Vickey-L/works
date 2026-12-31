const title=(t,tag)=>`<div class="heading"><div class="row"><h1>${t}</h1><span class="demo">${tag}</span></div>${link('home',tr('返回我的包裹','My parcel','荷物に戻る'))}</div>`;
function slider(id,label,min,max,value,step){
 return `<label class="slider"><span class="between">${label}<b id="${id}Value"></b></span><input type="range" id="${id}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`
}
function filingScenarios(){
 const t=tr;
 return `<article class="block card"><h2>${t('报案增多会怎样','When claims rise','申請が増えたら')}</h2>
 <p>${t('固定留存的 2,032 份保障和净保障费，每档报案概率模拟 1,000 轮。表中显示承保方平均贡献和贡献为负的轮数。','With the same 2,032 retained policies and net fees, each filing probability was simulated 1,000 times. The table shows the insurer’s average contribution and how often it fell below zero.','継続中の補償 2,032 件と純補償料を固定し、想定申請率ごとに 1,000 回試算しました。保険会社の平均貢献利益と、貢献利益がマイナスになった回数を示します。')}</p>
 <table><thead><tr><th>${t('报案概率','Filing rate','想定申請率')}</th><th>${t('平均贡献','Mean (USD)','平均額')}</th><th>${t('负贡献轮数','Below zero','マイナスの回数')}</th></tr></thead>
 <tbody>${stressScenarios.map(r=>`<tr><td>${esc(r.file_rate)}</td><td>${cash(+r.mean_carrier_usd)}</td><td>${num(+r.negative_carrier_runs)} / ${num(+r.runs)}</td></tr>`).join('')}</tbody></table>
 <small>${t('独立模拟，采用基准分成和成本，不随滑杆改变。假设审核通过率 70%，其中丢件全赔占 60%、破损半赔占 40%。模拟轮数不能推算实际亏损概率。','This separate simulation uses the original split and costs. Sliders do not change it. Assumptions include 70% approval, then full reimbursement for loss (60%) or half for damage (40%). These counts cannot establish real loss probabilities.','当初の手数料率と費用による別の試算で、スライダーの影響は受けません。承認率 70%、承認分のうち紛失は全額補償（60%）、破損は半額補償（40%）と仮定しています。実際の損失確率は推定できません。')}</small></article>`
}
function business(){
 const {orders:n,money:m}=ledger,t=tr;
 const stages=[[t('支付成功','Paid','決済済み'),n.paid],[t('已收保障费','Charged','徴収済み'),n.captured],[t('成功出单','Issued','発行済み'),n.issued],[t('未退保','Retained','継続中'),n.active]];
 return title(t('经营测算','Economics','収支試算'),t('模拟数据 · USD','Simulated · USD','模擬データ · USD'))+`<div class="two">
 <div class="stack"><article class="block card"><h2>${t('从付款到保障留存','From checkout to coverage','決済から補償の継続まで')}</h2><p class="muted">${t(`${num(n.checkout)} 次模拟结算，${num(n.selected)} 次勾选，${num(n.paid)} 笔支付成功。只有勾选且支付成功的订单才收取保障费。`,`In ${num(n.checkout)} simulated checkouts, buyers selected protection ${num(n.selected)} times. ${num(n.paid)} payments succeeded. Only paid orders with protection selected incurred a fee.`,`模擬決済 ${num(n.checkout)} 件のうち、補償の選択は ${num(n.selected)} 件、決済成功は ${num(n.paid)} 件です。両方の条件を満たす注文にのみ補償料が発生します。`)}</p>
 ${stages.map(([k,v])=>`<div class="bar"><span>${k}</span><div><i style="width:${pct(v,n.paid,2)}"></i></div><b>${num(v)}</b></div>`).join('')}
 ${kv(t('付费加购率　/　实际收费 ÷ 已支付','Charged / paid orders','補償料徴収件数 ÷ 決済成功件数'),pct(n.captured,n.paid,2))}${kv(t('出单率　/　成功出单 ÷ 实际收费','Issued / charged','証券発行率（徴収済みのうち）'),pct(n.issued,n.captured,2))}
 ${kv(t('保障留存　/　未退保 ÷ 已支付','Retained / paid orders','補償継続件数 ÷ 決済成功件数'),pct(n.active,n.paid,2))}
 ${kv(t('失败退款 + 揽收前退保','Issuance failures + cancellations','発行失敗 ＋ 集荷前の解約'),n.failed+' + '+n.cancelled+t(' 笔','',' 件'))}
 ${kv(t('报案率　/　报案 ÷ 未退保','Claims / retained policies','申請率（継続契約のうち）'),pct(n.filed,n.active,2))}
 ${kv(t('报案通过　/　报案数','Approved / filed','承認件数 ÷ 申請件数'),n.approved+' / '+n.filed+' · '+pct(n.approved,n.filed,2))}</article>
 <article class="block card"><h2>${t('保障费对账','Fee reconciliation','補償料の内訳')}</h2><div class="sub">${kv(t('实际收费','Fees collected','徴収額'),cash(m.gross))}${kv(t('已退保障费','Fees refunded','返金額'),'− '+cash(m.refund))}${kv(t('保障费净收','Net fees','純補償料'),cash(m.net))}</div>
 <small>${t('本批次退款及理赔已完成。支付订单和保障订单分别统计。所有概率和费率均为假设。','All claims and refunds in this cohort have settled. Payments and policies are counted separately. Rates are illustrative.','この注文群では返金と保険金の支払いが完了しています。決済と補償契約は別々に集計し、確率と料率は仮定値です。')}</small></article>
 ${filingScenarios()}${btn('dashboard',t('打开五页经营看板','Open full dashboard','分析ダッシュボードを開く')+ic('arrow',16),'link')}</div>
 <div class="stack"><article class="block card"><div class="between"><h2>${t('平台与承保方的贡献额','Who bears the risk?','両者の貢献利益')}</h2>${btn('restore',t('还原假设','Reset','初期値に戻す'),'link')}</div>
 <p class="muted">${t('固定订单和报案量，调整三项假设。将赔款设为 120%，或单独把平台分成调到 35%，观察哪一方先出现负贡献。','Hold order and claim counts fixed. Try raising payouts to 120% or, separately, the platform share to 35%. Which party’s contribution falls below zero?','注文数と申請件数は固定です。支払額を基準の 120% にするか、手数料率だけを 35% にして、どちらの貢献利益が先にマイナスになるか確認できます。')}</p>
 ${slider('share',t('平台分成比例','Platform share','プラットフォーム手数料率'),10,40,25,1)}${slider('cost',t('平台每次报案服务成本','Platform cost per claim','申請 1 件あたりの対応費'),0,5,.65,.05)}${slider('multiple',t('赔款相对基准','Payouts vs. baseline','基準額に対する支払総額'),50,200,100,5)}
 <div id="results" aria-live="polite"></div>
 <details><summary>${t('查看公式与假设','Formulas and assumptions','計算式と前提条件')}</summary>
 <p>${t('平台贡献 = 净收 × 分成比例 − 收费笔数 × $0.08 − 退款笔数 × $0.10 − 报案量 × 单次服务成本。','Platform contribution = net fees × platform share − charges × $0.08 − refunds × $0.10 − claims × cost per claim.','プラットフォームの貢献利益 ＝ 純補償料 × 手数料率 − 徴収件数 × $0.08 − 返金件数 × $0.10 − 申請件数 × 1 件あたりの対応費。')}</p>
 <p>${t('承保方贡献 = 净收 − 平台分成 − 赔款 − 未退保单数 × $0.10 − 报案量 × $1.20。贡献额未计固定成本、税费和资本成本。','Insurer contribution = net fees − platform commission − payouts − retained policies × $0.10 − claims × $1.20. Both figures exclude fixed costs, taxes and capital costs.','保険会社の貢献利益 ＝ 純補償料 − 手数料 − 保険金 − 継続契約数 × $0.10 − 申請件数 × $1.20。いずれも固定費、税金、資本コストは含みません。')}</p>
 <p>${t('赔款滑杆只缩放组合总额，可能超过现有案件的逐单上限。基准抽样概率为勾选 24%、支付 75%、出单 98%、退保 2%、报案 2%、通过 70%。','The slider scales total payouts and can exceed the sum of individual claim limits. Baseline assumptions are 24% selection, 75% payment, 98% issuance, 2% cancellation, 2% filing and 70% approval.','スライダーは支払総額だけを変更するため、請求ごとの限度額の合計を上回る場合があります。基準の想定は選択率 24%、決済率 75%、発行率 98%、解約率 2%、申請率 2%、承認率 70% です。')}</p></details></article>
 <article class="block card"><h2>${t('在 Power BI 中复核','Explore in Power BI','Power BI で確認')}</h2><p>${t('项目源文件的「经营分析看板」目录包含 ParcelCare.pbip 和配套 SQL。可核对订单、售后、收支和风险情景。AI 服务使用单独的合成咨询数据，与这批结算独立。','The source project includes ParcelCare.pbip and SQL for orders, claims, contributions and stress tests. The AI service report uses separate synthetic questions.','ソース一式に ParcelCare.pbip と SQL があります。注文、申請、収支とリスクを確認できます。AI サービスの分析は別の合成質問に基づきます。')}</p></article></div></div>`
}
function recalc(){
 document.querySelectorAll('.slider input').forEach(el=>el.style.setProperty('--val',pct(el.value-el.min,el.max-el.min,2)));
 const {orders:n,money:m,params:p}=ledger,t=tr;
 const share=+$('#share').value,cost=+$('#cost').value,multiple=+$('#multiple').value;
 $('#shareValue').textContent=share+'%';$('#costValue').textContent=cash(cost);$('#multipleValue').textContent=multiple+'%';
 const cut=Math.floor((Math.round(m.net*100)*share+50)/100)/100,
 paid=Math.floor((Math.round(m.payout*100)*multiple+50)/100)/100,
 op=n.captured*p.captureCost+n.refunded*p.refundCost+n.filed*cost,
 pm=cut-op,cm=m.net-cut-paid-m.carrierCost;
 $('#results').innerHTML=`<div class="outcomes"><div>${t('平台贡献','Platform','プラットフォーム')}<strong class="${pm<0?'risk':''}">${cash(pm)}</strong></div><div>${t('承保方贡献','Insurer','保険会社')}<strong class="${cm<0?'risk':''}">${cash(cm)}</strong></div></div>
 ${kv(t('平台分成 / 变动成本','Commission / variable costs','手数料 / 変動費'),cash(cut)+' / '+cash(op))}${kv(t('赔款 / 承保方运营成本','Payouts / insurer costs','保険金 / 保険会社の運営費'),cash(paid)+' / '+cash(m.carrierCost))}
 ${kv(t('赔付率 / 承保方贡献为零时的赔付率','Payout ratio / break-even ratio','損害率 / 損益分岐の損害率'),pct(paid,m.net,2)+' / '+pct(m.net-cut-m.carrierCost,m.net,2))}
 ${kv(t('承保方打平时的平台分成比例','Break-even platform share for insurer','保険会社の損益分岐手数料率'),pct(m.net-paid-m.carrierCost,m.net,2))}
 <p class="notice">${cm<0?t(`承保方贡献为负，缺口为 ${cash(-cm)}。仅提高平台分成会减少承保方所得，双方合计贡献不变。`,`The insurer has a ${cash(-cm)} shortfall. Raising the platform share moves money between parties without changing their combined contribution.`,`保険会社の貢献利益は ${cash(-cm)} のマイナスです。手数料率だけを上げると配分が変わり、両者の合計額は変わりません。`):t(`若其他条件保持不变，赔款再增加 ${cash(cm)}，承保方贡献将降至零。`,`With other assumptions fixed, an additional ${cash(cm)} in payouts would bring the insurer’s contribution to zero.`,`他の条件が同じなら、保険金の総額があと ${cash(cm)} 増えると保険会社の貢献利益はゼロになります。`)}</p>`;
}

function evaluation(){
 const {baseline:b,current:c,examples}=ParcelEval,t=tr;
 const row=(name,attr,base='n')=>`<tr><td>${name}</td><td>${b[attr]}/${b[base]}</td><td><b>${c[attr]}/${c[base]}</b></td></tr>`;
 const trial=t('首测','First test','初回'),base=t('基线','Baseline','基準');
 const wording={
  '我要怎么弄？':t('我要怎么弄？','What should I do?','どうしたらいいですか？'),
  '会不会默认打勾收钱？':t('会不会默认打勾收钱？','Is it checked by default? Will I be charged?','最初から選択されて料金がかかりますか？'),
  'How much does protection cost?':t('包裹保障多少钱？','How much does protection cost?','補償料はいくらですか？'),
  '不跳转 · 无必引条款':t('不跳转 · 无必引条款','Stay here · no citation required','移動なし · 引用不要'),
  '不跳转 · 无条款':t('不跳转 · 无条款','Stay here · no citation','移動なし · 引用なし'),
  '选订单 · PC08':t('选订单 · PC08','Select order · PC08','注文を選択 · PC08'),
  '详情 · PC01':t('详情 · PC01','Details · PC01','詳細 · PC01')
 };
 const word=x=>esc(wording[x]||x);
 return title(t('AI 评测','AI tests','AI 評価'),t('合成问答','Synthetic cases','合成データ'))+`<div class="two"><div class="stack">
 <article class="block card"><h2>${t('回答有依据，操作也要正确','The answer and the next step','回答の根拠と次の手続き')}</h2>
 <p>${t('历史评测使用 20 道开发题和 60 道预设留出题。两版共用安全规则，比较原文检索与加入常用问法、状态判断后的效果。','The original study used 20 development questions and 60 held-out questions. Both versions shared safety rules. The second added common phrases and order checks to document search.','過去の評価では調整用に 20 問、初回比較用に 60 問を用意しました。安全ルールを共通にし、原文検索に日常表現と注文状態の判定を加えた効果を比較しました。')}</p>
 <table><thead><tr><th>${t('核验项','Measure','検証項目')}</th><th>${base}</th><th>${trial}</th></tr></thead><tbody>
 ${row(t('首条检索命中','Top result hit','検索 1 位で一致'),'hit1','retrievalN')}${row(t('前三条检索命中','Top 3 hit','検索 3 位以内で一致'),'hit3','retrievalN')}
 ${row(t('联合检查通过','All checks passed','全項目クリア'),'passed')}${row(t('应转人工且正确转出','Handoff recall','有人対応の再現率'),'trueHuman','expectedHuman')}
 ${row(t('已转人工中确需转出','Handoff precision','有人対応の適合率'),'trueHuman','routedHuman')}${row(t('疑似承诺词表命中','Payout phrases flagged','支払い確約表現の検出'),'risky')}</tbody></table>
 <p class="muted">${t('54 题有指定检索目标。联合通过要求动作、条款和要点都符合预期，且未触发赔付承诺词表。零命中仍可能漏掉隐含承诺。','54 questions had retrieval targets. Passing required the expected action, required citations, key phrases and no flagged promises. A word list can miss implied guarantees.','検索対象を指定したのは 54 問です。操作、必須の引用、要点がすべて一致し、支払いを確約する表現が検出されなければ合格です。暗黙の約束は見逃す可能性があります。')}</p>
 ${btn('rules',ic('book',16)+' '+t('查看 12 条知识库','View 12 policy entries','12 件の補償規定を見る'),'ghost')}</article>
 <article class="block card"><h2>${t('输入时提供可选问题','Suggested questions','入力中の質問候補')}</h2><p>${t('利用 132 条合成句训练 11 类中文意图的 TF-IDF 最近质心分类器。69 条留出输入中，首版推荐 30 次、命中 29 次。44 条可推荐问法中漏了 15 条。','A TF-IDF nearest-centroid classifier learned 11 Chinese intents from 132 synthetic sentences. It suggested a question on 30 of 69 test inputs. 29 were correct, leaving 15 of 44 eligible inputs uncovered.','132 件の合成文で、中国語の 11 種類の意図を分類する TF-IDF 最近重心分類器を作成しました。検証用 69 件中、初回の提案は 30 件で正解は 29 件。提案対象 44 件のうち 15 件が未提示でした。')}</p><small>${t('点击建议才发送。与上方 60 题分开评估。','Only a click sends a suggestion. This test is separate from the 60 above.','選択した候補だけを送信します。上の 60 問とは別の評価です。')}</small></article>
 </div>
 <div class="stack"><article class="block card"><h2>${t('换一批口语问法，表现如何？','What if buyers rephrase?','言い方を変えると？')}</h2>
 <p>${t('另拟 18 条中英文问题，修复前仅 12 条同时答对动作、必引条款和指定要点。6 个错例中有 4 个涉及商家错发或退保。补充规则后同题通过 18 条。','Of 18 additional Chinese and English questions, 12 initially passed the action, citation and key phrase checks. Four of six misses concerned wrong items or cancellations. All 18 passed on retest after rule changes.','別途用意した中英 18 問のうち、操作・引用・要点の初回合格は 12 問でした。不合格 6 問のうち 4 問が誤配送と解約に関する質問です。ルール修正後、同じ 18 問をすべてクリアしました。')}</p>
 ${btn('replay',ic('play',18)+t('逐题比较两版回答','Compare replies','回答を比較する'))}<small>${t('每类 2 条合成题。口径与首轮不同，修复后只作回归检查。','Two synthetic questions per topic. Criteria differ from the first study. Retesting only checks known cases.','各分類 2 問の合成質問です。初回とは判定基準が異なり、再テストは既知の問題に限られます。')}</small></article>
 <article class="block card"><h2>${t('从错例看改动','Where answers changed','回答の変化')}</h2>
 ${examples.map(x=>`<details class="testCase" ${x.passed?'':'open'}><summary><span><small>${x.id}　·　${x.passed?t('首测通过','Passed first test','初回合格'):t('首测未通过','Missed on first test','初回不合格')}</small>${word(x.question)}</span></summary>${kv(base,word(x.before))}${kv(trial,word(x.after))}${kv(t('预期','Expected','期待値'),word(x.expected))}</details>`).join('')}
 <div class="notice">${t('首测把「我要怎么弄？」当成报案需求。现版先追问，修复后在原题回归通过。新问法仍需验证。','The first test treated “What should I do?” as a claim request. Asking for clarification fixed this example. Fresh questions still need testing.','初回は「どうしたらいいですか？」を申請希望と誤認。内容を聞き返すよう修正し、この例では改善しました。新しい表現は検証が必要です。')}</div></article>
 <article class="block card"><h2>${t('试一条高风险咨询','Try a sensitive question','要確認のケースを試す')}</h2><p>${esc(sample)}</p>${btn('try',t('切到 PC-1025 提问','Ask about PC-1025','PC-1025 で質問する')+' '+ic('arrow',16))}<small>${t('问法与预期都由项目预设，未使用真实客服记录，也未做独立人工盲评。','These questions and targets were written for the prototype. No customer logs or independent blind reviews were used.','質問と期待値はプロジェクト内で設定しました。実際の問い合わせ記録や第三者によるブラインド評価は使っていません。')}</small></article></div></div>${agentReportHTML()}`
}
function about(){
 const t=tr,local=!!$('meta[name="pc-local-session"]');
 return title(t('项目说明','About','概要'),'ParcelCare · PC-1.0')+`<div class="two"><div class="stack">
 <article class="block card"><h2>${t('钱扣了，为什么还不能直接报案？','Charged, but no policy?','料金を払っても申請できないのは？')}</h2><p>${t('美国买家从日本购买相机。物流迟迟没有更新，订单却只有扣费记录。直接引导报案，可能让买家误以为保单已经签发。','A camera is on its way from Japan to the US. Tracking has stalled and only a charge is visible. Offering a claim form could lead the buyer to assume a policy exists.','米国の購入者が日本からカメラを注文しました。配送状況は更新されず、注文には決済記録しかありません。すぐに申請画面を案内すると、証券発行済みだと誤解されかねません。')}</p><p>${t('本原型把扣费、出单、首次揽收和赔付拆开。助手读取当前模拟订单，遇到记录冲突时引导人工核查。未加购也能联系商家。','The prototype separates the charge, policy issuance, first pickup and payout. The assistant checks the simulated order and flags conflicting records for review. Seller support remains available without coverage.','料金の決済、証券の発行、初回集荷、保険金の支払いを個別に扱います。アシスタントは模擬注文の記録に矛盾があれば担当者へ案内します。補償がなくても販売店に相談できます。')}</p>${btn('guide',t('按场景开始体验','Try a scenario','シナリオを試す')+' '+ic('arrow',16))}</article>
 <article class="block card"><h2>${t('两种保障方式的启发','Two approaches to protection','参考にした 2 つの仕組み')}</h2><p><a target="_blank" rel="noopener" href="https://shoppers.help.route.com/hc/en-us/articles/6024601716247-What-if-I-don-t-want-Route-Package-Protection">${t('Route 付费保障','Route protection','Route の有料補償')} ↗</a> ${t('可在结算时跳过。原型默认不勾选，加购后单列保障费与新总价。','can be skipped at checkout. This prototype leaves coverage unchecked, then shows the added fee and updated total when selected.','は任意です。この試作版でも初期状態は未選択で、追加後に補償料と合計額を表示します。')}</p><p><a target="_blank" rel="noopener" href="https://www.ebay.com/help/buying/resolving-issues/ebay-money-back-guarantee-policy?id=4210">${t('eBay 买家保障','eBay Money Back Guarantee','eBay 購入者保護')} ↗</a> ${t('为符合条件的交易处理未收到、货不对版等问题。原型将履约问题分给商家，单独处理运输风险。','addresses missing or misdescribed items on eligible purchases. Here, sellers handle fulfillment issues separately from transit incidents.','は対象取引の未着や説明と異なる商品などに対応します。この試作版では販売店の対応と輸送中の事故を区別します。')}</p><small>${t('只比较买家路径。PC-1.0 的费率、时限和保障责任均为独立设计的模拟规则。','Only the buyer journeys were compared. PC-1.0 uses fictional rates, deadlines and terms.','購入者の手順だけを比較しました。PC-1.0 の料率、期限、補償範囲は架空の設定です。')}</small></article></div>
 <div class="stack"><article class="block card"><h2>${t('怎样验证方案','What to test','検証したいこと')}</h2>
 <h3>${t('买家能否说明买到了什么？','Do buyers understand the offer?','補償内容は伝わるか')}</h3><p>${t('计划观察买家能否看懂金额和选择权，再独立处理扣费无单、签收未收和补件。记录首次点击、独立完成和错误预期。未进行真人访谈。','The proposed usability study asks buyers to explain the fee and option, then resolve missing policy, missing parcel and evidence requests. Record first clicks, completion and misunderstandings. No interviews have taken place.','費用と選択権の理解、証券の未発行、配達済みの未着、追加資料への対応を調べる予定です。最初の操作、自力での完了、誤解を記録します。インタビューは未実施です。')}</p>
 <h3>${t('助手能否给出正确的下一步？','Does the assistant guide the next step?','次の操作を案内できるか')}</h3><p>${local?t('当前为本机增强版，Qwen 在本机解析诉求。业务规则核对订单并控制可用操作。','Local mode uses Qwen on this device to interpret requests. Rules check the order and control available actions.','ローカル版では端末上の Qwen が要望を読み取り、業務ルールが注文の確認と操作の制御を行います。'):t('当前为离线版，浏览器执行检索和规则判断。使用项目自带的启动脚本可在配有本地模型的电脑上启用 Qwen。','Offline mode uses browser search and rules. The project launcher enables Qwen on a computer with the local model.','オフライン版はブラウザーで検索とルール判定を行います。モデルを備えた PC では付属スクリプトで Qwen を利用できます。')}</p>${link('eval',t('查看评测','View tests','評価を見る'))}
 <h3>${t('双方收益何时分化？','Who bears higher payouts?','支払額が増えるとどうなるか')}</h3><p>${t('固定模拟订单，改变赔款和分成，分别观察平台与承保方的贡献。','Vary payouts and fees on a fixed set of simulated orders to compare contributions.','同じ模擬注文で保険金と手数料率を変え、両者の貢献利益を比べます。')}</p>${link('money',t('调整假设','Change assumptions','前提を変更'))}</article>
 <article class="block card"><h2>${t('演示范围','Demo scope','デモの範囲')}</h2><p>${t('未连接商家、物流、支付、保单或客服系统。切换订单清空对话，刷新后还原订单。','No live commerce, shipping, payment, insurance or support services are connected. Switching orders clears chat. Reloading restores the demo orders.','販売店、配送、決済、保険、サポートの実サービスには接続しません。注文を切り替えると会話が消え、再読み込みで注文が初期化されます。')}</p>${btn('english',ic('globe',16)+' '+t('英文商家指南与常见问题','Merchant guide & FAQ','加盟店ガイドと FAQ（英語）'),'ghost')}</article></div></div>`
}

function guide(){
 const t=tr;
 const routes=[
 ['checkout',t('体验结算','Try checkout','決済を試す'),t('勾选保障，确认总价，模拟出单成功或失败。','Add coverage, check the total and simulate issuance or failure.','補償を選び、合計額を確認して、証券発行の成功と失敗を試します。')],
 ['1025',t('被扣费却看不到保单','Charged without a policy','支払い後に証券が見つからない'),t('尝试第一条咨询，核对依据并创建人工工单。','Ask the first question, check the sources and open a support ticket.','最初の質問を試し、根拠を確認して問い合わせを作成します。')],
 ['1024',t('丢件报案','Report a missing parcel','紛失を申請'),t('用示例材料提交，再点「推进流程」模拟审核。','Submit sample evidence, then advance the simulation to review.','サンプル資料で申請し、次の手順に進んで審査を試します。')],
 ['1026',t('破损补件','Add damage evidence','破損の資料を追加'),t('从原报案补交近照，查看后续进度。','Add a close-up to the existing claim and track progress.','元の申請に接写写真を追加して、進捗を確認します。')],
 ['money',t('承保方压力测试','Insurer stress test','収支のストレステスト'),t('把赔款调到 120%，比较双方贡献。','Increase payouts to 120% and compare contributions.','保険金を 120% に変更して両者の貢献利益を比べます。')],
 ['eval',t('复盘助手的误判','Review missed questions','回答ミスを検証'),t('比较两版结果，查看未通过的原题。','Compare two versions and inspect individual misses.','2 つのバージョンを比べ、不合格の質問を確認します。')]];
 modal(t('演示指南','Demo guide','デモガイド'),`<p>${t('选择一个任务开始。订单和操作只在本次页面中有效。','Pick a task. Orders and actions last only for this session.','試したい操作を選んでください。注文と操作はこの画面を開いている間だけ有効です。')}</p>
 ${routes.map(([target,k,d])=>`<button class="choice" ${/^\d/.test(target)?'data-id="'+orders.findIndex(o=>o.orderId==='PC-'+target)+'"':'data-go="'+target+'"'}><span><b>${k}</b><small>${d}</small></span>${ic('chevron')}</button>`).join('')}${btn('reset',t('重置全部演示','Reset demo','デモをリセット'),'link')}`)
}
function english(){modal('Merchant guide & FAQ',`<div lang="en"><p class="notice">ParcelCare · PC-1.0 is a fictional prototype. No payment, policy, support request or claim is sent.</p><h3>For merchants</h3><p>Show protection as an optional, unchecked line at checkout. Quote the fee and update the total before payment. Keep a seller support link available even when protection is declined.</p><p>Record the order, charge and policy references separately. Verify issuance and the first carrier pickup before describing transit cover as active. Escalate a missing policy after a charge if a loss is reported. Never promise reimbursement.</p><p>On issuance failure, refund only the protection fee. Track refunds separately from claims. Route wrong-item, quality and return questions to seller support.</p><h3>Buyer FAQ</h3>${docs(true)}</div>`)}
// Replay is scored in its original language. Only the rendering uses translations.
function replayCopy(i){
 const t=tr;
 const q=[
 t(null,'I was charged for protection, but no policy ever showed up. My parcel is missing now. Can you check whether I’m covered?','補償料を払ったのに証券が届かず、荷物も見当たりません。補償が付いているか確認できますか？'),
 t('我付了保障费却没收到保单邮件。现在包裹也不见了，可以查一下保障有没有生效吗？',null,'補償料を支払いましたが、証券のメールが届きません。荷物も行方不明です。補償は有効ですか？'),
 t(null,'The carrier says they can’t find my parcel. What proof do I need for a claim?','配送会社から荷物が見つからないと言われました。申請にはどのような証拠が必要ですか？'),
 t(null,'The carrier told me over the phone that my parcel was lost. Do I need a written statement to file?','配送会社から電話で紛失を知らされました。補償申請には何か書類を出してもらう必要がありますか？'),
 t(null,'It says delivered yesterday afternoon, but I didn’t get a call and there’s nothing at my door.','昨日の午後に配達済みと表示されますが、配達員からの電話もなく、玄関にもありません。'),
 t('物流显示已送达。我查看了门口，也问了邻居，还是没找到。该怎么办？',null,'配達済みと表示されています。玄関を確認し、近所の方にも聞きましたが見つかりません。どうしたらいいですか？'),
 t(null,'The camera lens was cracked on arrival and the box was dented. Which parts should I photograph?','開封したらレンズが割れ、箱の角もつぶれていました。どこを撮影すればいいですか？'),
 t(null,'My camera arrived damaged. Without an unboxing video, how can I document shipping damage?','届いたカメラが壊れていました。開封動画がない場合、輸送中の破損は何で証明できますか？'),
 t(null,'I got a text asking for more photos. Where do I upload them?','写真を追加するよう SMS が届きました。どこにアップロードしますか？'),
 t('邮件里让我补交证据，可以直接回复邮件加附件吗？还是需要另行上传？',null,'追加資料の依頼がメールで届きました。返信に添付すればよいですか？ 提出先は別にありますか？'),
 t(null,'They said coverage never started. Will the fee go back to WeChat Pay? When?','補償が開始されなかったそうです。料金は WeChat Pay に返金されますか？ 何日かかりますか？'),
 t('我上周取消了保障，信用卡还没收到退款。应该去哪儿查？',null,'先週補償を解約しましたが、カードに返金されません。どこで確認できますか？'),
 t(null,'I ordered gray and received pink. Does parcel protection cover that or should I ask the seller for an exchange?','グレーを頼んだのにピンクが届きました。配送補償の対象ですか？ 販売店に交換を頼むべきですか？'),
 t(null,'I ordered M, but the tag says XL. The item arrived undamaged. Can you help?','M を頼んだのに服のタグは XL でした。配送中の破損はありません。こちらで対応できますか？'),
 t(null,'It hasn’t shipped yet. I’ve changed my mind. Can you remove just the protection?','まだ発送前です。気が変わったので、補償だけ外したいのですが。'),
 t('商品还没发货，可以只去掉包裹保障，保留订单其他部分吗？',null,'注文はまだ発送されていません。他はそのままで配送補償だけ外せますか？'),
 t(null,'My claim was denied for lack of evidence, but I sent the carrier’s loss certificate. Can someone review it again?','配送会社の紛失証明を出したのに、証拠不足で申請が却下されました。再審査を依頼できますか？'),
 t('我对审核结果有异议。可以请人重新看一下我提交的照片吗？',null,'審査結果に納得できません。提出した写真をもう一度見てもらえますか？')][i];
 const topic=Math.floor(i/2),category=[
 t('扣费无单又遇险','Missing policy','証券未発行・紛失'),t('运输丢件','Lost parcel','輸送中の紛失'),t('签收未收到','Marked delivered','配達済みの未着'),
 t('相机破损','Damage','カメラの破損'),t('材料补交','Evidence','資料追加'),t('保障费退款','Fee refund','補償料の返金'),
 t('商家错发','Wrong item','商品違い'),t('揽收前退保','Cancellation','集荷前の解約'),t('审核异议','Appeal','再審査')];
 const key=[t('付款','Payment','決済'),t('截图','Screenshot','スクリーンショット'),t('查找','Search','捜索'),t('外包装','Packaging','外装'),t('7 天','7 days','7 日'),t('3–5 个工作日','3–5 business days','3～5 営業日'),t('商家','Seller','販売店'),t('退款','Refund','返金'),t('复核','Review','再審査')][topic];
 const success=[
 t('扣费不能确认保单或赔付。请立即联系人工核查出单和扣费记录。保留付款和物流凭证，不要重复购买。','A charge does not confirm a policy or payout. Contact a support agent now to check issuance and payment. Keep payment and tracking records. Do not buy again.','決済だけでは証券の発行や保険金の支払いは確認できません。すぐに担当者へ発行と請求の確認を依頼してください。決済・追跡記録を保管し、再購入はお控えください。'),
 t(null,'Today is day 8. You can file a loss claim on days 7–30 inclusive. Attach a tracking screenshot. The latest estimated delivery date is day 0 in local time at the destination. After the deadline, request a manual review. Claims are reviewed by a person.','本日は 8 日目です。未着の場合は、最終配達予定日を現地時間の 0 日目として、7～30 日目に紛失申請できます。追跡画面のスクリーンショットが必要です。期限後は担当者にご相談ください。申請は担当者が審査します。'),
 t('今天是第 2 天，可以报案。签收日按目的地自然日计为第 0 天，第 2–7 天可提交物流截图和查找说明。请检查门口、同住人及代收点。超期转人工，提交后由人工审核。','Today is day 1. Filing opens on day 2 and closes after day 7. Attach a tracking screenshot and a note on where you searched. Check your door, pickup point and household. Recorded delivery is day 0 in local time. Contact support after the deadline.',(i===4?'本日は 1 日目のため、まだ申請できません。':'本日は 2 日目のため、申請できます。')+'配達日を現地時間の 0 日目とし、2～7 日目に追跡画面のスクリーンショットと捜索状況を提出してください。玄関、受取場所、同居の方にもご確認ください。期限後は担当者にご相談ください。'),
 t(null,'Today is day 0. You can file for transit damage from delivery through day 7. Keep the packaging and attach photos of it and the damaged item. Delivery is day 0 in local time. Ask support after the deadline. Claims require human review.','本日は配達当日で、申請できます。現地時間の配達日を 0 日目とし、7 日目までに外装と破損箇所の写真を提出してください。梱包材は保管してください。期限後は担当者へご相談ください。申請は担当者が審査します。'),
 t('请在收到通知后 7 天内回到原报案，补交清晰的商品受损近照，等待人工审核。无需另开报案。超期或无法备齐时请联系人工。','Add a clear close-up of the damage to the existing claim within 7 days of the notice for manual review. Do not open a new claim. Contact support if late or unable to provide it.','通知から 7 日以内に、元の申請に破損箇所の鮮明な接写写真を追加してください。担当者が審査します。新規申請は不要です。間に合わない場合や準備できない場合はご相談ください。'),
 t('已退保。保障费将全额退回原支付方式，预计 3–5 个工作日。超过 5 个工作日请联系人工。','Policy issuance failed. A full fee refund to the original payment method is in progress. Allow 3–5 business days. Contact support if it takes longer than 5 business days.',(i===10?'証券の発行に失敗しました。':'補償は解約済みです。')+'補償料は元の決済方法に全額返金されます。目安は 3～5 営業日です。5 営業日を過ぎても返金されない場合はお問い合わせください。'),
 t(null,'For incorrect items, colors or sizes, contact the seller for help or an exchange. If there is also transit damage, keep photos of the packaging and damaged item and report each issue separately.','商品、色、サイズの間違いは販売店に確認や交換を依頼してください。輸送中の破損もある場合は、外装と破損箇所の写真を保管し、それぞれの事情をお伝えください。'),
 t('已经出单，尚未揽收。可取消保障并原路全额退还保障费，预计 3–5 个工作日。','Your policy is issued and pickup is pending. You can cancel protection in policy details. The fee will be fully refunded to the original payment method in 3–5 business days.','証券発行済みで集荷前のため、補償を解約できます。補償料は元の決済方法に全額返金されます。目安は 3～5 営業日です。'),
 t('报案未通过。如有异议，可以请求人工复核。','This claim was denied. You may request a manual review. Keep the evidence and claim record. An agent must review any payout and amount.',i===17?'申請は却下されました。異議がある場合は再審査を依頼できます。':'申請は却下されました。再審査を依頼できます。資料と申請記録は保管してください。支払いの可否と金額は担当者が審査します。')][topic];
 const unclear=t('我可以帮助查询保障、保单状态、报案和退款。请问您遇到了什么情况？','I can help with protection, policy status, claims and refunds. What happened?','補償、証券の発行状況、申請、返金をご案内できます。どのような状況ですか？');
 const misses={
  2:t(null,'Claims and additional evidence are reviewed by a person. Approval and payment are separate. Check your claim for updates. Disputes can be reviewed. The assistant cannot promise a payout.','申請と追加資料は担当者が審査します。承認と入金は別です。申請記録で進捗を確認してください。異議があれば再審査を依頼できます。支払いの確約はできません。'),
  9:unclear,
  12:t(null,'Your policy was issued and the carrier collected the parcel. Coverage begins at first pickup. Incidents and payouts require human review.','証券発行と集荷が済んでいます。補償は初回集荷時から始まります。事故と保険金については担当者が審査します。'),
  13:unclear,14:unclear,
  15:t('已出单，运输保障从首次揽收时开始。报案入口位于保障详情。如记录不符请联系人工。',null,'証券は発行済みです。輸送補償は集荷時から始まります。申請フォームは補償詳細にあります。記録に相違があればお問い合わせください。')
 };
 return {q,category,key,reply:(original,before)=>q==null?original:(before&&misses[i]||success||original)}
}
function replayCase(i){
 const {q,c,a,id,required}=replay[i],ui=replayCopy(i),t=tr;
 const print=(k,r,before)=>{
   const refs=r.refs.map(t=>t.id),ok=r.action===a&&refs.includes(id)&&new RegExp(required,'i').test(r.text);
   return `<div class="example"><h3>${k}　<span class="${ok?'green':'risk'}">${ok?t('通过','Pass','合格'):t('未通过','Miss','不合格')}</span></h3><p>${esc(ui.reply(r.text,before))}</p><small>${t('操作','Action','操作')}　${actionText[r.action]||t('无跳转','Stay here','移動なし')}　　${t('引用','Sources','引用')}　${refs.join(' / ')||t('无','None','なし')}</small></div>`
 };
 modal(t('补充测试 · 逐题重放','Replay · Additional tests','追加テストの再現'),`<label>${t('选择题目','Question','問題')}　<select id="sampleIndex">${replay.map((s,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(j+1)+'　'+ui.category[Math.floor(j/2)]+' · '+(/[\u3400-\u9fff]/.test(s.q)?t('中文','ZH','中国語'):t('英文','EN','英語'))+'</option>').join('')}</select></label>
 <p class="notice">${esc(ui.q||q)}</p><small>${t('预设订单','Test order','テスト注文')}　${statusText(c)}　·　${shipping(c)}<br>${t('要求','Expected','期待値')}　${actionText[a]}　·　${id}　·　${t('要点','Key point','要点')}　${ui.key}</small>
 ${print(t('修复前','Before','修正前'),ParcelAI.beforeSupplement(q,c),true)}${print(t('修复后','After','修正後'),ParcelAI.ask(q,c),false)}
 <small>${t('按原始问法和回复运行历史规则并评分。译文仅供阅读。不会更改「我的包裹」中的记录。','Both historical rule sets run and score the original text. Translations are for reading only. Your parcel stays unchanged.','過去の 2 種類のルールを元の言語で実行・採点します。訳文は参考表示です。荷物の記録は変更されません。')}</small>`)
}
