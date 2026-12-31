const demoQuestions=()=>[
 ['1029',tr('我不想退保，只想知道保障什么时候生效',"I don't want to cancel my protection. When does it start?",'解約したくありません。補償はいつからですか？')],
 ['1024',tr('刚才说丢了，现在已经找回来了，还需要报案吗？','I thought it was lost but I found it. Do I still file a claim?','荷物が見つかりました。まだ申請が必要ですか？')],
 ['1026',tr('颜色没发错，是运输途中摔坏了','The color is correct. It arrived broken.','色は合っていますが、配送中に破損しました。')]];
function tryExample(id){
 const ex=demoQuestions()[+id];if(!ex)return;
 choose(orders.findIndex(x=>x.orderId==='PC-'+ex[0]));
 ask(ex[1])
}
function agentReportHTML(){
 const s=agentResults, logs=sessionStats,n=logs.length;
 const elapsed=logs.map(x=>x.elapsedMs).sort((a,b)=>a-b);
 const l={否定:tr('否定','Negation','否定'),改口:tr('改口','Corrections','訂正'),订单:tr('订单','Order state','注文状況'),权限:tr('权限','Permissions','権限'),复合:tr('复合','Multiple needs','複数の要望'),对照:tr('对照','Controls','対照')};
 const row=(a,b,c,d)=>`<div class="sourceResults"><span>${esc(a)}</span><span>${b}</span><span>${c}</span><strong>${d}</strong></div>`;
 const count=k=>logs.filter(x=>x.rating===k).length;
 return `<section class="agentStats"><div class="two">
 <article class="block"><h2>${tr('复杂意图与订单核查','Language and order checks','複雑な質問と注文の確認')}</h2>
 <p class="muted">${tr('本机增强版由 Qwen 提议意图与工具，订单规则核对资格、条款和下一步操作。离线版仅用检索与规则。','Local Qwen can propose intents and tools. Order rules check eligibility, terms and actions. The offline version uses search and rules.','ローカル版ではQwenが意図とツールを提案し、注文ルールで条件、規約と次の操作を確認します。オフライン版では検索とルールを使います。')}</p>
 ${s?row(tr('同题对照','Same cases','同一問題'),tr('原版','Original','旧版'),tr('规则','Rules','ルール'),tr('增强','Hybrid','併用'))+
 row(tr('通过数','Passed','合格数'),s.baseline+'/'+s.n,s.rules+'/'+s.n,s.local+'/'+s.n)+
 `<details><summary>${tr('按类型查看','View breakdown','種類別に見る')}</summary>${s.byGroup.map(g=>row(l[g.group]||g.group,g.baseline+'/'+g.n,g.rules+'/'+g.n,g.local+'/'+g.n)).join('')}</details>
 <small>${tr('开发用合成题，三版运行同一组题。此处的增强版结果来自本机测试，不能推算线上效果。','Synthetic development cases, shared across versions. The local benchmark does not estimate production performance.','各版で同じ合成問題を使用したローカルでの開発用テストです。実運用での精度を示すものではありません。')}</small>`:''}
 <p class="muted">${tr('本机模型参与 '+s.localRuns+' 题。两种改进方案的通过数相同，暂未观察到模型带来额外增益。','Qwen ran on '+s.localRuns+' cases. The two updated versions passed the same number of cases.','Qwenは'+s.localRuns+'問で動作しました。改善後の2方式で合格数に差はありませんでした。')}</p>
 <details><summary>${tr('另一组中英日问法','Additional trilingual tests','3言語の追加テスト')}</summary>
 <p class="muted">${tr('三个语言版本各 6 题。检查操作和必引条款。两版都漏掉了邻居代收后交还，以及错发又破损两类情况。修复后仅在原题回归。','Six cases per language. We checked actions and required citations. Both versions missed parcels returned by neighbors and wrong items that also arrived damaged. The retest reused the same cases.','各言語6問で、操作と必須規約を確認。両方式で近隣の方からの受け取りと、誤配送と破損の併発を見落としました。修正後は同一問題を再テストしました。')}</p>
 ${[firstCheck,repeatCheck].map((d,j)=>kv(j?tr('原题回归','Same cases retested','同じ問題の再検証'):tr('首次补测','First run','初回'),tr('规则 ','Rules ','ルール ')+d.rules+'/'+d.n+' · Qwen + '+tr('规则 ','rules ','ルール ')+d.hybrid+'/'+d.n)).join('')}
 </details>
 <div class="exampleActions">${demoQuestions().map(([id,q],j)=>`<button class="link" data-act="retryExample" data-demo="${j}" title="${esc(q)}">${[l.否定,l.改口,tr('补件','Evidence','追加資料')][j]} · ${id}${ic('arrow',13)}</button>`).join('')}</div>
 </article>
 <article class="block"><h2>${tr('本次体验反馈','This session','今回のフィードバック')}</h2>
 <p class="muted">${tr('每条回答都可标记是否有帮助。这里只统计本次打开页面后的使用情况，刷新即清空。','Rate replies in the chat. Results below are local to this session and clear on reload.','チャットで回答を評価できます。このセッションの集計は再読み込みで消去されます。')}</p>
 ${kv(tr('回复数','Replies','回答数'),n)}
 ${kv(tr('建议转人工','Escalations suggested','担当者への案内'),logs.filter(x=>x.action==='human').length)}
 ${kv(tr('本机模型参与','With local model','モデル利用'),logs.filter(x=>x.mode==='local').length)}
 ${kv(tr('响应耗时 P95','Response time P95','応答時間 P95'),n?elapsed[Math.ceil(.95*n)-1]+' ms':'—')}
 ${kv(tr('有帮助 / 答非所问 / 下一步不清楚','Helpful / Off topic / Unsure','役に立った / 質問と違う / 手順不明'),[count('helpful'),count('wrong'),count('stuck')].join(' / '))}
 ${n?btn('exportFeedback',tr('导出匿名记录','Export anonymous log','匿名の記録を書き出す')+ic('arrow',14),'link'):link('home',tr('体验售后助手','Try the assistant','アシスタントを試す'))}
 <small>${tr('导出仅含分类、语言、依据、工具、耗时与评分，不含原文或订单号。','Exports include categories, language, sources, tools, timing and ratings. They omit messages and order IDs.','言語、分類、根拠、ツール、応答時間、評価のみを出力します。会話文と注文番号は含めません。')}</small>
 </article></div></section>`
}
function openDashboard(){
 const name=tr('经营分析看板','Business dashboard','経営分析');
 modal(name,'<iframe class="dashboard" sandbox="allow-scripts" title="'+name+'"></iframe>');
 const html=new TextDecoder().decode(Uint8Array.from(atob(dashboardData),x=>x.charCodeAt(0)));
 $('.dashboard').srcdoc=html.replace("new URLSearchParams(location.search).get('lang')",JSON.stringify(uiLanguages[lang][0]))
}

