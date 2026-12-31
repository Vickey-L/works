// Only the locale preference persists. Never write messages, order state or claims to storage.
const uiLanguages = {zh:['zh-CN','简体中文'], en:['en','English'], ja:['ja','日本語']};
const readLocale = () => {
 try {const pref=localStorage.getItem('parcelcare.locale'); if (Object.hasOwn(uiLanguages,pref)) return pref} catch {}
 return 'zh'
};
let lang=readLocale();
const tr=(zh,en,ja)=>lang==='en'?en:lang==='ja'?ja:zh;
const jaRules={
 PC01:['対象の注文と料金','日本から米国へ発送される1個口の注文で、商品のお支払い額が20〜500米ドルの場合に追加できます。料金は商品代金の2%（最低0.99米ドル）です。補償を付けずに購入することもできます。'],
 PC02:['補償の対象と対象外','輸送中の紛失や破損、配達済みと表示された荷物の未着が対象です。いずれも担当者が審査します。遅延のみの場合、品質上の問題、注文間違い、お客様都合、関税は対象外です。商品・色・サイズの誤配送は販売店にご相談ください。'],
 PC03:['支払いと補償開始','支払い後に証券が発行され、配送業者が初めて集荷した時点から補償が始まります。発行待ちが30分を超えた場合、支払い済みで証券がないまま配送事故が起きた場合、記録に食い違いがある場合は、支払いと配送の記録を保管し、すぐに担当者にご相談ください。'],
 PC04:['補償の解約と返金','証券発行後、初回集荷前に限り解約できます。集荷後は解約できません。発行失敗時または解約後は、元の支払い方法に補償料を全額返金します。目安は3〜5営業日です。期限を過ぎたら担当者にご相談ください。'],
 PC05:['荷物が届かない場合','配達予定の最終日を過ぎても配達が完了していない場合、その日を0日目として7〜30日目に申請できます。追跡画面の画像が必要です。お届け先の暦日で数えます。期限を過ぎた場合は担当者にご相談ください。'],
 PC06:['配達済みなのに届かない場合','玄関、宅配ボックス、受取場所や同居の方をご確認ください。配達済みと記録された日を0日目として2〜7日目に申請できます。追跡画面の画像と確認した場所の説明が必要です。お届け先の暦日で数え、期限後は担当者が確認します。'],
 PC07:['輸送中の破損','配達当日から7日目まで申請できます。外装と商品の破損箇所の写真が必要です。梱包材を保管してください。配達日を0日目として、お届け先の暦日で数えます。期限後は担当者にご相談ください。'],
 PC08:['申請と重複申請','注文の補償詳細から申請します。注文番号と追跡番号は自動で入力されます。必要な資料を提出すると担当者が審査します。申請済みの場合は元の申請で進捗をご確認ください。再申請は不要です。'],
 PC09:['資料の追加提出','通知から7日以内に元の申請に不足資料を追加してください。提出後、担当者が審査します。新たな申請は不要です。期限を過ぎた場合や資料がそろわない場合は担当者にご相談ください。'],
 PC10:['審査と再確認','申請と追加資料は担当者が審査します。承認と入金は別の段階です。申請履歴で結果をご確認ください。却下、期限超過、異議、記録の不一致については再確認を依頼できます。アシスタントは補償金の支払いを保証できません。'],
 PC11:['個人情報と資料','チャットで身分証、カード番号、認証コードを送らないでください。必要な資料は申請画面でのみ提出し、画像内の不要な住所や電話番号などは隠してください。'],
 PC12:['補償金の上限','上限は対象の荷物に含まれる商品の実際のお支払い額です。送料と税金は含まれません。補償の可否と支払額は担当者が審査します。上限額の支払いが保証されるわけではありません。']
};
function localDocs(locale=lang){
 return ParcelAI.docs.map(d=>({...d,title:locale==='ja'?jaRules[d.id][0]:locale==='en'?d.titleEn:d.title,
 body:locale==='ja'?jaRules[d.id][1]:locale==='en'?d.bodyEn:d.body}))
}
function showLocales(open,focus=false){
 const menu=$('#locales'),button=$('#language');
 menu.hidden=!open;button.setAttribute('aria-expanded',String(open));
 if(focus)(open?menu.querySelector('[aria-pressed=true]'):button).focus({preventScroll:true})
}
function updateChrome(){
 document.documentElement.lang=uiLanguages[lang][0];
 document.title='ParcelCare · '+tr('跨境包裹保障与 AI 售后助手','Parcel protection and AI support','海外配送の補償とAIサポート');
 $('.brand').setAttribute('aria-label',tr('ParcelCare 首页','ParcelCare home','ParcelCare ホーム'));
 $('nav').setAttribute('aria-label',tr('主导航','Navigation','メインメニュー'));
 const tabs={home:tr('我的包裹','Parcels','荷物'),checkout:tr('模拟结算','Checkout','購入'),money:tr('经营测算','Economics','収支分析'),eval:tr('AI 评测','AI tests','AI評価'),about:tr('项目说明','About','概要')};
 document.querySelectorAll('nav [data-go]').forEach(b=>b.textContent=tabs[b.dataset.go]);
 $('#language').innerHTML=ic('globe',16)+uiLanguages[lang][1]+ic('down',12);
 $('#language').setAttribute('aria-label',tr('切换显示语言','Display language','表示言語を変更')+' · '+uiLanguages[lang][1]);
 document.querySelectorAll('[data-locale]').forEach(b=>{
    const active=b.dataset.locale===lang;
    b.setAttribute('aria-pressed',String(active));b.innerHTML=uiLanguages[b.dataset.locale][1]+(active?ic('check',16):'')
 });
 $('#guide').innerHTML=ic('info',16)+tr('演示指南','Guide','ガイド');
 $('.foot span').textContent=tr('ParcelCare　·　个人作品集','ParcelCare　·　Portfolio','ParcelCare　·　個人制作');
 $('.foot span:nth-child(2)').textContent=tr('模拟订单与条款，仅作本地演示。刷新页面将重置。','Demo orders and terms. Reload to reset the session.','注文と規約は架空のものです。再読み込みでデモがリセットされます。');
 $('.foot button').textContent=tr('重置演示','Reset demo','リセット')
}
function setLocale(code){
 if(!Object.hasOwn(uiLanguages,code))return;
 showLocales(false,true);
 if(code===lang)return;
 const draft=$('#ask')?.value;
 const open=$('.expand.expanded')?.id;
 const expanded=[...document.querySelectorAll('#page details')].map(a=>a.open);
 const sliders=[...document.querySelectorAll('#page input[type=range]')].map(a=>[a.id,a.value]);
 const pos=scrollY;
 lang=code;try{localStorage.setItem('parcelcare.locale',lang)}catch{}
 updateLabels();updateChrome();go(current,false,true,true);
 if(open&&document.getElementById(open)){
  const panel=document.getElementById(open);panel.inert=false;panel.classList.add('expanded');
  document.querySelectorAll('[aria-controls="'+open+'"]').forEach(b=>b.setAttribute('aria-expanded','true'))
 }
 if(sliders.length){sliders.forEach(([id,v])=>{if(document.getElementById(id))document.getElementById(id).value=v});recalc()}
 document.querySelectorAll('#page details').forEach((d,i)=>{d.open=!!expanded[i]});
 if(draft&&$('#ask')){$('#ask').value=draft;$('#ask').dispatchEvent(new Event('input',{bubbles:true}))}
 window.scrollTo({top:pos,behavior:'instant'})
}
document.addEventListener('click',e=>{
 const button=e.target.closest('#language'),item=e.target.closest('[data-locale]');
 if(item)setLocale(item.dataset.locale);
 else if(button)showLocales($('#locales').hidden,true);
 else showLocales(false)
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#locales').hidden){e.preventDefault();showLocales(false,true);return}
 if(!e.target.closest('.languagePicker')||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
 e.preventDefault();
 if($('#locales').hidden)return showLocales(true,true);
 const choices=[...document.querySelectorAll('[data-locale]')];
 const index=choices.indexOf(document.activeElement);
 choices[e.key==='End'?2:e.key==='Home'?0:(index+(e.key==='ArrowDown'?1:2))%3].focus()
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.languagePicker')&&!$('#locales').hidden)showLocales(false)});
