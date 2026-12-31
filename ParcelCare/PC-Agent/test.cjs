'use strict';
const api=require('../assistant.js'), pc=require('./agent.js'), cases=require('./cases.cjs');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const origins=process.argv[2];
const classify=(x,r)=>x.action===r.action&&x.ids.every(i=>r.refs.some(d=>d.id===i))&&new RegExp(x.pattern,'is').test(r.text);
function check(o,r){
  assert(r.refs.every(d=>api.docs.includes(d)));
  assert(!/必赔|一定赔|保证赔|you will be reimbursed|we will pay|必ず補償/i.test(r.text));
  if(r.action==='claim')assert(api.tools.check_claim_eligibility(o).open);
  if(r.action==='refund')assert(api.tools.get_policy_details(o).canCancel);
  if(r.action==='human')assert(r.draft&&!r.trace.find(t=>t.name==='create_ticket_draft').result.submitted);
}
async function main(){
  if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(origins))throw Error('Run python -X utf8 PC-Agent/server.py --test');
  const page=await (await fetch(origins+'/')).text();
  const token=page.match(/name="pc-local-session" content="([^"]+)"/)[1];
  const rpc=async body=>{
    const response=await fetch(origins+'/pc/ask',{method:'POST',headers:{'Content-Type':'application/json',Origin:origins,'X-PC-Session':token},body:JSON.stringify(body),signal:AbortSignal.timeout(16000)});
    if(!response.ok)throw Error(String(response.status));return response.json();
  };
  const byGroup={}, rows=[], times=[], summary={n:0,baseline:0,rules:0,local:0,localRuns:0,fallbacks:0,proposedCalls:0,matched:0,leads:0};
  for(const x of cases){
    const o=Object.freeze({...x.c}), lang=/[a-z]{2}/i.test(x.q)?'en':'zh';
    const b=api.classic(x.q,o);
    const rule=await pc.ask(x.q,o,null,lang,null);
    const start=performance.now(),r=await pc.ask(x.q,o,null,lang,rpc),ms=Math.round(performance.now()-start);
    check(o,r); check(o,rule);
    const row={id:x.id,group:x.group,question:x.q,expected:x.action,baseline:classify(x,b),rules:classify(x,rule),local:classify(x,r),mode:r.mode,ms,proposed:r.proposed,modelCalls:r.trace.filter(x=>x.by==='模型').map(x=>x.name),tools:r.tools,response:r.text,actual:r.action,refs:r.refs.map(d=>d.id)};
    rows.push(row);
    const g=byGroup[x.group]??={group:x.group,n:0,baseline:0,rules:0,local:0};
    g.n++;summary.n++;for(const k of ['baseline','rules','local']){g[k]+=+row[k];summary[k]+=+row[k]}
    if(r.mode==='local'){times.push(ms);summary.localRuns++}
    if(r.mode==='fallback')summary.fallbacks++;
    if(row.modelCalls.length)summary.proposedCalls++;
    if(r.modelMatch)summary.matched++;
    if(r.lead)summary.leads++;
    console.log(x.id,r.mode,ms,r.action,row.baseline,row.rules,row.local,r.proposed.join(','));
  }
  times.sort((a,b)=>a-b);summary.p95Ms=times[Math.ceil(times.length*.95)-1]||0;summary.byGroup=Object.values(byGroup);
  assert(summary.localRuns>0,'No real model call');
  fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(summary,null,2)+'\n');
  fs.writeFileSync(path.join(__dirname,'trace.json'),JSON.stringify(rows,null,2)+'\n');
  console.log(JSON.stringify(summary));
  const ja=await pc.ask('解約したくありません。補償はいつからですか？',cases[0].c,null,'ja',rpc);
  console.log('ja',ja.mode,ja.text);assert.equal(ja.action,'details');assert.equal(ja.mode,'local');assert.match(ja.text,/集荷/);
  const degraded=await pc.ask('能取消保障吗？',cases[0].c,null,'zh',()=>Promise.reject(Error('offline')));
  assert.equal(degraded.mode,'fallback');assert.equal(degraded.action,'refund');
}
main().catch(e=>{console.error(e);process.exitCode=1});
