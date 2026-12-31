const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const {createInterface}=require('node:readline'),{chromium}=require('playwright');
const base=path.resolve(__dirname,'..');
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'cases.json'),'utf8').replace(/^\uFEFF/,''));
(async()=>{
 const proc=spawn('python',['-X','utf8','-u','tests/deepseek_test.py','--serve'],{cwd:base,windowsHide:true,stdio:['ignore','pipe','inherit']});
 let browser;
 try{
  const url=await new Promise((ok,no)=>{proc.once('exit',()=>no(Error('Mock exited')));createInterface({input:proc.stdout}).on('line',t=>{if(t.startsWith('http://127.0.0.1:'))ok(t.trim())})});
  browser=await chromium.launch({channel:'msedge',headless:true});
  const context=await browser.newContext({viewport:{width:1310,height:840},reducedMotion:'reduce'});
  const errors=[],calls=[];
  let intercept='';
  await context.route('**/*',rt=>{
   const req=rt.request(),u=new URL(req.url());
   if(!['blob:','data:'].includes(u.protocol)&&u.origin!==url){errors.push(u.origin);return rt.abort()}
   if(u.pathname==='/agent/deepseek'){
    calls.push(req.postDataJSON());
    if(req.headers().authorization)errors.push('unexpected credentials');
    if(intercept==='network')return rt.abort();
    if(intercept==='mismatch')return rt.fulfill({json:{ok:true,card:'X00',answer:'untrusted',quote:'bad',focus:0}});
    if(intercept)return rt.fulfill({json:{ok:false,reason:intercept}})
   }else if(req.method()==='POST')errors.push(u.pathname);
   return rt.continue()
  });
  const p=await context.newPage();
  p.setDefaultTimeout(17000);
  p.on('pageerror',e=>errors.push(e.message));
  const el=s=>p.locator(s).first(),click=s=>el(s).click(),act=a=>click('[data-a="'+a+'"]');
  const ask=async q=>{const i=await p.locator('.pair').count();await el('#ask').fill(q);await el('#ask').press('Enter');await p.locator('.pair').nth(i).waitFor();return el('.pair:last-child .reply').innerText()};
  const screenshot=async f=>{if(process.env.FA_SCREENSHOTS){fs.mkdirSync(path.join(base,'tmp'),{recursive:true});await p.screenshot({path:path.join(base,'tmp','mock-'+f+'.png')})}};
  await p.goto(url);
  await p.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('DeepSeek'));
  await screenshot('home');assert.equal(calls.length,0);assert.match(await el('#cloudnote').innerText(),/计费/);
  await el('#ask').fill('sk-'+'t'.repeat(22));assert.equal(await el('#ask').inputValue(),'');
  assert.match(await ask('原片很清楚，发朋友圈变得很糊'),/相册/);assert.equal(calls.length,0);
  let txt=await ask('本地成片清晰，只有朋友圈糊');assert.match(txt,/平台压缩/);assert.match(txt,/DeepSeek Flash/);assert.equal(calls.length,1);
  assert.deepEqual(calls[0],{device:'ace',question:'本地成片清晰，只有朋友圈糊',card:'E11',context:{platform:'',local:'本地成片清晰',tried:[]}});
  await screenshot('answer');
  await click('.pair:last-child .diagmore summary');assert.match(await el('.cloudquote').innerText(),/朋友圈/);
  await click('.pair:last-child .diagsrc button');await el('dialog h3').waitFor();await act('close');
  await click('.pair:last-child [data-a=ok]');
  await click('#status');assert.match(await el('.diagpicker').innerText(),/144 tokens/);const [file]=await Promise.all([p.waitForEvent('download'),act('cloudLog')]);
  const log=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  assert.equal(log.rows.length,2);assert.equal(log.rows[1].feedback,'有帮助');assert.equal(log.rows[1].totalTokens,144);
  assert(!JSON.stringify(log).includes('朋友圈'));assert.equal(log.rows[0].route,'local');assert.equal(log.rows[1].route,'deepseek-flash');
  await click('dialog [data-k="0"]');await act('new');
  await p.reload();await p.waitForFunction(()=>!document.querySelector('#status')?.textContent.includes('加载'));
  assert.match(await el('#cloudnote').innerText(),/仅本机/);txt=await ask('手机能批量导出视频吗？');assert.doesNotMatch(txt,/DeepSeek/);assert.equal(calls.length,1);
  await click('#cloudnote button');assert.match(await el('#cloudnote').innerText(),/计费/);
  for(const c of cases){
   await click('[data-a=model][data-k="'+c.device+'"]');await act('home');let n=calls.length;
   txt=await ask(c.ask);
   assert.equal(calls.length-n,Number(c.cloud),JSON.stringify(c)+' '+txt);
   if(c.expect)assert(txt.includes(c.expect),txt);
   if(c.cloud)assert.match(txt,/DeepSeek Flash/);else assert.match(txt,/本机回答/);
   if(!c.expect){await ask('我试过了还是不行');assert.equal(calls.length,n)}
  }
  for(const [err,tip] of [['auth','密钥'],['balance','余额不足'],['network','连接中断'],['mismatch','未通过依据核对']]){
   intercept=err;await act('home');const n=calls.length;
   if(['network','balance'].includes(err)){assert.match(await el('#cloudnote').innerText(),/仅本机/);await click('#cloudnote button')}
   txt=await ask('自拍脸被拉长了怎么调');assert(txt.includes(tip)&&txt.includes('K04')&&!txt.includes('untrusted'),txt);assert.equal(calls.length,n+1)
  }
  intercept='';await act('home');await p.setViewportSize({width:360,height:775});await screenshot('phone');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  txt=await ask('4K120 怎么开');assert.match(txt,/DeepSeek Flash/);await screenshot('mobile');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
  const before=calls.length;await click('.diagsrc button');await click('dialog [data-a=start].solid');await el('.pair').waitFor();assert.equal(calls.length,before);
  assert.match(await el('.reply').innerText(),/演示重放/);
  assert.deepEqual(errors,[]);
  console.log('PASS mock provider only · Edge · both cameras · 12/12 routing · 2-turn citation · privacy, lock, replay and quick mode · 4 failure modes · local opt-out · anonymous export · 360px · no external HTTP');
 }finally{if(browser)await browser.close();proc.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
