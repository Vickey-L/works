// Frozen supplementary check: never feed target labels or order aliases to the model.
const fs=require('node:fs'),path=require('node:path');
const pc=require('../PC-Agent/agent.js'),cases=require('../PC-Agent/cases.cjs');
const questions=require('./新问法.json'),origin=process.argv[2];
const assert=require('node:assert/strict');
async function run(){
 if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))throw Error("Run with python 验证/live.py --phrases");
 const html=await(await fetch(origin+'/')).text();
 const session=html.match(/name="pc-local-session" content="([^"]+)"/)[1];
 const rpc=async body=>{
  const r=await fetch(origin+'/pc/ask',{method:'POST',headers:{'Content-Type':'application/json','X-PC-Session':session,Origin:origin},signal:AbortSignal.timeout(14000),body:JSON.stringify(body)});
  if(!r.ok)throw Error('no model');return r.json()
 };
 const rows=[],summary={rules:0,hybrid:0,actualCalls:0,n:0,byLanguage:{}};
 for(const [lang,key,q,expected,pcIds] of questions){
   const {c}=cases.find(x=>x.key===key),row={lang,key,q,expected,pcIds};
   const group=summary.byLanguage[lang]??={rules:0,hybrid:0,n:0};
   for(const mode of ['rules','hybrid']){
     const start=performance.now();
     const r=await pc.ask(q,Object.freeze({...c}),null,lang,mode==='rules'?null:rpc);
     const refs=r.refs.map(d=>d.id),ok=expected===r.action&&pcIds.split(' ').every(n=>refs.includes('PC'+n));
     row[mode]={action:r.action,refs,text:r.text,ok,mode:r.mode,ms:Math.round(performance.now()-start)};
     if(r.mode==='local')summary.actualCalls++;
     summary[mode]+=Number(ok);group[mode]+=Number(ok)
   }
   summary.n++;group.n++;rows.push(row)
 }
 assert.equal(summary.actualCalls,questions.length);
 console.log(summary);
 for(const row of rows)if(!row.hybrid.ok||!row.rules.ok)console.log(row.key,row.lang,row.expected,row.rules.action,row.hybrid.action,row.hybrid.refs);
 const out=process.argv.includes('--recheck')?'新问法复查-'+Date.now()+'.json':process.argv.includes('--repeat')?'新问法回归.json':'新问法首测.json';
 fs.writeFileSync(path.join(__dirname,out),JSON.stringify({summary,rows},null,2)+'\n',{flag:'wx'})
}
run().catch(e=>{console.error(e);process.exitCode=1});
