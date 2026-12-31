// Supplemental synthetic phrasing check, separate from official pilot vs baseline.
const pc=require('../assistant.js'),fs=require('node:fs'),path=require('node:path');
const active={status:'active',amount:189,shipped:true,claim:'none',policyId:'JPUS-TEST',event:'transit'};
const labels=[
 [{status:'pending',shipped:true,minutes:20160,event:'lost',days:9},'human','PC03',/付款|charge|payment/i],
 [{...active,event:'lost',days:8},'claim','PC05',/截图|screenshot/i],
 [{...active,event:'delivered',days:2},'claim','PC06',/查找|search/i],
 [{...active,event:'damaged',days:0},'claim','PC07',/外包装|packaging/i],
 [{...active,event:'damaged',days:3,claim:'supplement'},'evidence','PC09',/7/],
 [{status:'failed',event:'transit',refundDays:2,shipped:true},'details','PC04',/3–5/],
 [active,'details','PC02',/商家|seller/i],
 [{...active,shipped:false},'refund','PC04',/退|refund/i],
 [{...active,event:'damaged',claim:'rejected',days:6},'human','PC10',/复核|review/i]
];
const qs=fs.readFileSync(path.join(__dirname,'challenge.txt'),'utf8').split(/\r?\n/).filter(Boolean);
if(qs.length!==18)throw Error('Expected 18 questions');
let passed=0;
const method=process.argv.includes('--regression')?'ask':'beforeSupplement';
const replay=[];
const rows=qs.map((q,i)=>{
 let [c,a,id,re]=labels[Math.floor(i/2)];
 // Make the supplied order match facts explicit in the test utterance.
 if(i===4){c={...c,days:1};a='details'}
 if(i===11)c={...c,status:'canceled',shipped:false,refundDays:5};
 if(i===16)c={...c,event:'lost',days:15};
 replay.push({q,c,a,id,required:re.source});
 const r=pc[method](q,c),refs=r.refs.map(x=>x.id);
 const ok=r.action===a&&refs.includes(id)&&re.test(r.text);
 passed+=ok;
 if(!ok)console.log(i+1,q,r.action,refs,r.text);
 return [i+1,q,a,id,re.source,r.action,refs.join('/'),ok?'通过':'未通过',r.text];
});
console.log('联合通过',passed,'/',qs.length);
fs.writeFileSync(path.join(__dirname,'replay.json'),JSON.stringify(replay,null,2),'utf8');
const output=[['编号','问句','期望动作','必引条款','要点正则','实际动作','实际引用','联合检查','实际回复'],...rows].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
fs.writeFileSync(path.join(__dirname,method==='ask'?'补充测试_原题回归.csv':'补充测试.csv'),'\uFEFF'+output,'utf8');
