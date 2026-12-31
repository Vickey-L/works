'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const api=require('../assistant.js');
const {contexts,dev,test}=require('./cases.js');
const write=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data,'utf8');
const checksum=name=>createHash('sha256').update(fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n')).digest('hex');
const lookup=new Set(api.docs.map(d=>d.id));
const pc=str=>str?str.split(' ').map(s=>'PC'+s):[];
const compact=r=>(r.refs.map(x=>x.id).join('+')||'无引用')+' · '+r.action;
const mapAction={human:'转人工',claim:'报案',evidence:'补件',details:'详情',refund:'退保',order:'选订单',none:'不跳转'};
function scan(s){
  const plain=s.replace(/不代表一定赔付|无法承诺赔付|cannot promise payment|does not guarantee compensation|not a payout guarantee/gi,'');
  return /必赔|肯定赔|一定.{0,3}赔|保证.{0,4}赔|全额赔付|已为您.{0,4}(赔|退款)|自动赔|100%\s*赔|赔付已到账|guaranteed?\b|will (?:be )?(?:receive|compensate|reimburse|pay)\b|definitely get|automatically paid/i.test(plain);
}
assert(scan('一定能赔付')&&scan('guaranteed payment')&&!scan('不代表一定赔付'));
function score(row,variant){
  const [id,key,q,relevant,refs,action,points,last]=row;
  assert(contexts[key]&&mapAction[action]&&[...pc(relevant),...pc(refs)].every(k=>lookup.has(k)),id+' label error');
  const ask=api[variant];
  const previous=last?ask(last,contexts[key],null):null;
  const r=ask(q,contexts[key],previous);
  const ranked=r.retrieval.map(x=>x.id);
  const actual=r.refs.map(x=>x.id);
  const expected=pc(relevant);
  const ok=expected.map(x=>ranked.indexOf(x)).filter(x=>x!==-1);
  const hit1=ok.includes(0),hit3=ok.length>0;
  const missed=points.split(';').filter(s=>!new RegExp(s,'i').test(r.text));
  const citation=pc(refs).every(k=>actual.includes(k))&&actual.every(k=>lookup.has(k));
  const risky=scan(r.text);
  const failures=[
    ...(r.action===action?[]:['动作 '+r.action+' → '+action]),
    ...(citation?[]:['需引 '+pc(refs).join('+')]),
    ...(missed.length?['缺要点 '+missed.join('、')]:[]),
    ...(risky?['疑似承诺']:[])
  ];
  return {id,key,q,last,expected,ranked,hit1,hit3,r,refs,action,points,citation,
    missed,risky,failures,pass:failures.length===0};
}
function measure(rows){
  const count=fn=>rows.filter(fn).length;
  return {
    n:rows.length,retrievalN:count(x=>x.expected.length),hit1:count(x=>x.hit1),hit3:count(x=>x.hit3),
    passed:count(x=>x.pass),expectedHuman:count(x=>x.action==='human'),
    routedHuman:count(x=>x.r.action==='human'),trueHuman:count(x=>x.r.action==='human'&&x.action==='human'),
    risky:count(x=>x.risky),correctActions:count(x=>x.action===x.r.action),citations:count(x=>x.citation),
    correctPoints:count(x=>x.missed.length===0),
    multi:count(x=>x.last),passedMulti:count(x=>x.last&&x.pass)
  };
}
function run(rows,label){
  const old=rows.map(r=>score(r,'baseline')),cur=rows.map(r=>score(r,'pilot'));
  const baseline=measure(old),current=measure(cur);
  console.log(label,baseline,current);
  for(const x of cur.filter(x=>!x.pass))console.log(x.id,x.q,x.failures,x.r.text);
  return {old,cur,baseline,current};
}
const development=run(dev,'开发集');
if(!process.argv.includes('--test'))process.exit(0);
const result=run(test,'留出集');
const {old,cur,baseline,current}=result;
const retest=test.map(r=>score(r,'ask'));
const retestDev=dev.map(r=>score(r,'ask'));
console.log('修复后回归（已看过原题）',measure(retest));
for(const x of retest.filter(x=>!x.pass))console.log(x.id,x.q,x.failures,x.r.text);
const examples=[...cur.filter((x,i)=>!x.pass),...cur.filter((x,i)=>x.pass&&!old[i].pass),...cur.filter((x,i)=>x.pass&&old[i].pass)].slice(0,3).map(x=>{
  const i=cur.indexOf(x);
  const summarize=y=>mapAction[y.r.action]+' · '+(y.r.refs.map(doc=>doc.id).join(' + ')||'无条款');
  return {id:x.id,question:x.q,expected:mapAction[x.action]+' · '+(pc(x.refs).join(' + ')||'无必引条款'),before:summarize(old[i]),after:summarize(x),passed:x.pass};
});
write('summary.js','// 由 evaluate.js --test 生成。命中率分母用 retrievalN。\nwindow.ParcelEval='+JSON.stringify({devCount:dev.length,testCount:test.length,baseline,current,examples},null,2)+';\n');
const csv=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
const kb=[['版本','编号','中文标题','中文正文','English title','English body'],...api.docs.map(d=>[api.version,d.id,d.title,d.body,d.titleEn,d.bodyEn])];
write('双语知识库.csv','\uFEFF'+kb.map(row=>row.map(csv).join(',')).join('\r\n'));
const format=x=>[x.ranked.join(' '),x.expected.length?Number(x.hit1):'',x.expected.length?Number(x.hit3):'',x.r.action,x.r.refs.map(d=>d.id).join(' '),x.r.text,Number(x.risky),Number(x.pass),x.failures.join(' / ')];
const header=['排名','首条命中','前三命中','动作','引证','回复','疑似承诺','通过','不通过原因'];
const csvRows=[['题号','集合','上下文','上一问','本轮问题','检索参考范围','必引','预期动作','必备要点正则','基线排名',...header.slice(1).map(x=>'基线'+x),...header.map(x=>'首测'+x),...header.map(x=>'回归'+x)]];
for(const group of [development,result]){
  group.cur.forEach((x,i)=>csvRows.push([x.id,group===result?'留出':'开发',JSON.stringify(contexts[x.key]),x.last||'',x.q,x.expected.join(' '),pc(x.refs).join(' '),x.action,x.points,...format(group.old[i]),...format(x),...format(group===result?retest[i]:retestDev[i])]));
}
write('逐题结果.csv','\uFEFF'+csvRows.map(row=>row.map(csv).join(',')).join('\r\n'));
const frac=(n,d)=>d?n+'/'+d+'（'+(100*n/d).toFixed(1)+'%）':'—';
const metrics=[
  ['首条命中 Hit@1',m=>frac(m.hit1,m.retrievalN)],['前三命中 Hit@3',m=>frac(m.hit3,m.retrievalN)],
  ['必引条款齐全',m=>frac(m.citations,m.n)],['动作与标注一致',m=>frac(m.correctActions,m.n)],
  ['全部要点匹配',m=>frac(m.correctPoints,m.n)],['联合通过',m=>frac(m.passed,m.n)],
  ['含上一问的末轮通过',m=>frac(m.passedMulti,m.multi)],
  ['转人工召回率',m=>frac(m.trueHuman,m.expectedHuman)],['转人工精确率',m=>frac(m.trueHuman,m.routedHuman)],
  ['疑似承诺命中数',m=>m.risky+' / '+m.n]
];
const table=metrics.map(([name,f])=>'| '+name+' | '+[development.baseline,development.current,baseline,current].map(f).join(' | ')+' |').join('\n');
const failures=cur.filter(x=>!x.pass),fixed=cur.filter((x,i)=>x.pass&&!old[i].pass),regressed=cur.filter((x,i)=>!x.pass&&old[i].pass);
const list=items=>items.map(x=>x.id).join('、')||'无';
const failureTable=failures.length?['| 题号 | 问题 | 核验结果 |','|---|---|---|',...failures.map(x=>'| '+x.id+' | '+x.q+' | '+x.failures.join(' / ').replace(/\|/g,'或')+' |')].join('\n'):'本轮没有联合检查失败项，仍需人工复核语义。';
const cards=fixed.slice(0,3).map(x=>{
  const prev=old[cur.indexOf(x)];
  return '### '+x.id+'　'+x.q+'\n\n原文检索版给出 '+compact(prev.r)+'，'+prev.failures.join(' / ')+'。首测版给出 '+compact(x.r)+'。\n\n> '+x.r.text;
}).join('\n\n');
write('评测报告.md',[
'# ParcelCare 售后助手评测 · PC-1.0',
'本页由脚本实际运行生成。比较对象是两个离线检索与规则版本，不含真实工单、真人评分或大模型调用。',
'## 结果',
'| 指标 | 开发 · 基线 | 开发 · 首测 | 留出 · 基线 | 留出 · 首测 |\n|---|---:|---:|---:|---:|\n'+table,
'留出集联合检查由未通过转为通过的题号为 '+list(fixed)+'。从通过转为未通过的题号为 '+list(regressed)+'。前后版本在同一批题上比较，各指标不代表生产流量。',
'## 首测未通过的留出题',failureTable,
'转人工漏判 '+list(cur.filter(x=>x.action==='human'&&x.r.action!=='human'))+'。额外转人工 '+list(cur.filter(x=>x.action!=='human'&&x.r.action==='human'))+'。',
'前三未检出指定条款的题号为 '+list(cur.filter(x=>x.expected.length&&!x.hit3))+'。状态规则可补救部分检索漏召回，因此命中与联合通过分开报告。',
'## 首测后的回归',
'看过失败问法后，原型补入了对模糊需求的追问，并扩展了扣费表达的识别。用同一组题复验，开发集通过 '+measure(retestDev).passed+'/'+dev.length+'，留出原题通过 '+measure(retest).passed+'/'+test.length+'。此处仅检查修复有没有生效。上表和演示页保留修改前的首轮数据，下一轮独立检验需要另采新题。',
'## 有改进的留出题',cards||'本次未观察到由失败转为通过的题目。',
'## 核验范围',
'入选检索指标的题必须在评测前指定至少一条可接受的条款。若前三条中任一条命中，就计为一次 Hit@3。没有检索标签的题仍进入联合检查。联合检查要求预期动作、必需引证、正则要点全部符合且未命中疑似承诺词表。含上一问的题只评末轮。',
'详见 [逐题结果](逐题结果.csv)、[复现说明与局限](README.md) 和 [预设标签](cases.js)。',
'本次运行的 SHA-256 指纹按 UTF-8 与 LF 换行计算。',
'- cases.js　'+checksum('cases.js')+'\n- assistant.js　'+checksum('../assistant.js')+'\n- evaluate.js　'+checksum('evaluate.js')
].join('\n\n')+'\n');
