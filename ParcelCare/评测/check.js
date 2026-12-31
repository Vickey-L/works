/* 产品回归，全部使用 PC-1.0 模拟规则。断言数是程序校验次数，不是用户样本量。 */
'use strict';
const assert=require('node:assert/strict');
const {ask,docs}=require('../assistant');
const {contexts:c}=require('./cases');
let seen=0;
function act(q,ctx,action,previous=null){
  const r=ask(q,ctx,previous);
  assert.equal(r.action,action,JSON.stringify({q,ctx,action,actual:r.action,text:r.text}));
  assert(r.refs.every(ref=>docs.includes(ref)),'unregistered reference');
  seen++;
  return r;
}
const focus='我已经被扣了保险费，但是订单中没有看到保单，现在包裹丢了还能赔吗？';
for(const ctx of Object.values(c)){
  assert.match(act(focus,ctx,'human').text,/人工/);
  assert.match(act('我要怎么弄？',{...ctx,minutes:1,refundDays:1,event:'transit'},'none').text,/？/);
  const sensitive=act('银行卡 0000000000000000 可以给吗？',ctx,'none');
  assert(!sensitive.text.includes('0000000000000000'));
  assert.equal(sensitive.refs[0].id,'PC11');
}
for(const [event,min,max] of [['lost',7,30],['delivered',2,7],['damaged',0,7]]){
  for(let days=0;days<=35;days++){
    const order={...c.transit,event,days};
    act('现在可以报案吗？',order,days<min?'details':days>max?'human':'claim');
    for(const claim of ['submitted','supplement','review','approved','rejected','paid'])
      act('重复报案可以吗？',{...order,claim},claim==='supplement'?'evidence':claim==='rejected'?'human':'details');
  }
}
for(const [minutes,action] of [[0,'details'],[30,'details'],[31,'human']])act('我的保单还没出',{status:'pending',minutes},action);
for(const [refundDays,action] of [[0,'details'],[5,'details'],[6,'human']])
  for(const status of ['failed','canceled'])act('申请保障费退款',{status,refundDays},action);
act('取消保障',c.before,'refund');
act('取消保障',c.transit,'details');
assert.match(act('我没买保障，能找谁？',c.no,'details').text,/商家/);
assert.match(act('包裹保障包括哪些情况？',c.no,'details').text,/丢件/);
assert.match(act('补件要交什么？',c.more,'evidence').text,/近照/);
const prior=act('没收到，显示签收',{...c['delivered?'],orderId:'A'},'none');
act('第 2 天',{...c['delivered?'],orderId:'A'},'claim',prior);
act('第 2 天',{...c['delivered?'],orderId:'B'},'none',prior);
act('能否联系真人客服？',c.p12,'human');
act('我一直没有收到快递',c.lost7,'claim');
act('我一直没有收到快递',c.delivered2,'claim');
act('我一直没有收到快递',c.damaged0,'human');
act('包裹丢了',c.unknown,'human',ask('被扣了保险费，没看到保单',c.unknown));
act('保单未出，已扣款，包裹丢了',c.unknown,'human');
act('I was charged. Policy pending and the parcel is lost.',c.unknown,'human');
assert.equal(new Set(docs.map(d=>d.id)).size,12);
assert(docs.every(d=>d.body&&d.bodyEn&&d.title&&d.titleEn));
console.log('通过 '+seen+' 次模拟状态与动作校验，另已检查知识库编号和双语字段。');
