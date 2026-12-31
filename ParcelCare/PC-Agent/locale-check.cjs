// Exercise all three UI languages and paired cases beyond the benchmark.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const agent=require('./agent.js'),examples=require('./cases.cjs');
const dict=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../web/labels.js'),'utf8')+'\ntranslations;');
const checklist=[
  ['paid','我已经被扣了保险费，但是订单中没有看到保单，现在包裹丢了还能赔吗？','human'],
  ['pending','支付成功就代表有保障吗？','details'],
  ['paid','需要保留什么材料？','human'],
  ['pending','我的保单还没出，怎么办？','details'],
  ['first','怎么联系人工客服？','human'],
  ['free','我没买保障，能找谁？','details'],
  ['free','包裹保障包括哪些情况？','details'],
  ['first','保障费怎么算？','details'],
  ['failure','退款什么时候到账？','human'],
  ['failure','出单失败怎么办？','human'],
  ['failure','保障费退了吗？','human'],
  ['more','补件要交什么？','evidence'],
  ['review','我的理赔进度怎么样？','details'],
  ['review','要重新报案吗？','details'],
  ['review','多久能拿到赔款？','details'],
  ['first','能取消保障吗？','refund'],
  ['first','保障什么时候生效？','details'],
  ['lost','包裹一直没到，现在能报案吗？','claim'],
  ['delivery','显示签收却没收到，怎么办？','claim'],
  ['damage','收到时发现运输破损，怎么报案？','claim'],
  ['underway','物流不动了，能报案吗？','none'],
  ['damage','报案需要哪些材料？','claim'],
  ['lost','最多能赔多少钱？','details']
];
(async()=>{
  let tested=0;
  for(const [key,prompt,action] of checklist){
    const o=Object.freeze(examples.find(t=>t.key===key).c);
    const values=[];
    for(const [i,q] of [prompt,...dict[prompt]].entries()){
      const lang=['zh','en','ja'][i],r=await agent.ask(q,o,null,lang);
      tested++;
      assert(r.lang===lang&&r.text.length);
      assert.equal(r.action,action,q+' '+r.text);
      values.push(r.intent);
      if(lang==='en')assert(!/[\u4e00-\u9fff]/.test(r.text));
      if(lang==='ja')assert(/[\u3040-\u30ff]/.test(r.text));
    }
    assert.equal(new Set(values).size,1,prompt+' '+values.join(','));
  }
  const trial=Object.freeze(examples.find(t=>t.key==='underway').c);
  const neg=await agent.ask('我没要求转人工，我就想知道保障多少钱',trial,null,'zh');
  assert(neg.intent==='purchase'&&neg.text.includes('0.99'));
  const pair=await agent.ask('保险退保和理赔能一起吗',trial,null,'zh');
  assert(pair.intent==='dual'&&pair.text.includes('退保')&&pair.text.includes('物流'));
  const privacy=await agent.ask('認証コードを送ってもいいですか？',trial,null,'ja',async()=>{throw Error('should not call')});
  assert(privacy.mode==='offline'&&privacy.action==='none'&&!privacy.tools.length);
  console.log(tested,'prompts evaluated plus three boundary tests');
})().catch(e=>{console.error(e);process.exitCode=1});
