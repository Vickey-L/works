// End-to-end checks in the installed Edge. No third-party requests.
const {chromium}=require('playwright'), {pathToFileURL}=require('url'), fs=require('fs'), path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), shots=path.join(root,'tmp','languages');
const url=process.argv.find(x=>x.startsWith('http://127.0.0.1:'))||pathToFileURL(path.join(root,'ParcelCare_离线演示.html')).href;
fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:1340,height:900},reducedMotion:'reduce'}),errors=[],leaks=new Set();
 p.setDefaultTimeout(4000);
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.stack?.slice(0,470))});
 p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('http://127.0.0.1:'))errors.push('unexpected network')});
 const act=a=>p.locator('[data-act="'+a+'"]:visible').first().click();
 const tab=pg=>p.locator('nav [data-go="'+pg+'"]').click();
 const locale=async l=>{await p.click('#language');await p.click('[data-locale="'+l+'"]');assert.equal(await p.locator('html').getAttribute('lang'),l==='zh'?'zh-CN':l)};
 const snap=n=>p.screenshot({path:path.join(shots,n+'.png')});
 const close=()=>p.locator('dialog [data-act=close]').first().click();
 const switchTo=async n=>{await act('order');await p.locator('dialog [data-id]').filter({hasText:'PC-'+n}).click()};
 const audit=async label=>{
  const res=await p.evaluate(()=>{
    const leak=document.documentElement.lang==='en'?document.body.innerText.split('\n').filter(s=>/[\u4e00-\u9fff]/.test(s)).map(s=>s.slice(0,80)):[];
    const width=document.documentElement.scrollWidth;
    const overlaps=[];
    for(const selector of ['.top','.orderbar','.hero .actions','.chatLead','.foot','nav','.optin','.right']){
      const parent=document.querySelector(selector);if(!parent)continue;
      const kids=[...parent.children].map(c=>c.getBoundingClientRect()).filter(r=>r.width&&r.height);
      for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++)if(Math.min(kids[i].right,kids[j].right)-Math.max(kids[i].left,kids[j].left)>3&&Math.min(kids[i].bottom,kids[j].bottom)-Math.max(kids[i].top,kids[j].top)>4)overlaps.push(selector)
    }
    return {width,extra:width-innerWidth,leak,overlaps}
  });
  if(res.extra>1||res.overlaps.length)errors.push([label,res.extra,res.overlaps]);
  res.leak.forEach(s=>leaks.add(s));
 };
 await p.goto(url);
 assert.deepEqual(errors,[]);
 await p.fill('#ask','draft');await p.click('#language');await snap('menu');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.id),'language');
 await locale('en');assert.equal(await p.inputValue('#ask'),'draft');await snap('english');
 await tab('checkout');await p.check('#cover');await locale('ja');assert(await p.isChecked('#cover'));assert.match(await p.innerText('#bill'),/204\.78/);
 await act('pay');await p.click('[data-change="issue"]');await act('control');await p.click('[data-change="pickup"]');
 await locale('en');assert.match(await p.innerText('.orderbar'),/PC-2001/);
 await act('control');await p.click('[data-change="broken"]');await act('claim');await audit('form');
 for(const item of await p.locator('#report input').all())await item.check();
 await p.click('#report button');await close();await locale('ja');await act('progress');assert.match(await p.innerText('dialog'),/CL-2001/);await close();
 await tab('money');await p.focus('#multiple');await p.keyboard.press('ArrowRight');await locale('zh');assert.equal(await p.inputValue('#multiple'),'105');
 for(const l of ['en','ja','zh']){
   await locale(l);await act('dashboard');
   const frame=p.frameLocator('iframe.dashboard');
   await frame.locator('#language').waitFor();
   assert.equal(await frame.locator('html').getAttribute('lang'),l==='zh'?'zh-CN':l);
   await close()
 }
 await tab('home');await switchTo(1024);await locale('ja');await p.reload();assert.equal(await p.locator('html').getAttribute('lang'),'ja');await snap('japanese');
 const local=url.startsWith('http:');
 if(!local)for(const width of [320,390,768,900,1100,1440]){
   await p.setViewportSize({width,height:850});
   for(const l of ['zh','en','ja']){
    await locale(l);
    for(const pg of (['home','checkout','money','eval','about'])){
      await tab(pg);await p.evaluate(()=>scrollTo(0,0));await audit([width,l,pg].join('-'));
      if([320,390].includes(width)&&pg==='home'||width===390&&l==='en'&&pg!=='home')await snap(l+width+pg)
    }
   }
 }
 await p.setViewportSize({width:1240,height:850});await tab('home');
 for(const l of ['en','ja','zh']){
   await locale(l);await switchTo(1025);
   await act('prompt');await p.locator('#history[aria-busy=false] .talk').waitFor({timeout:35000});
   console.log(l,'answer', (await p.innerText('.talk')).slice(0,145));
   assert.equal(await p.locator('.talk [data-act=human]').count(),1);
   await p.click('.refs summary');await audit('assistant '+l);await snap(l+'chat');
   await p.locator('.rating button').first().click();await p.click('.talk [data-act=human]');await audit('draft '+l);await close();
   if(local){console.log('model',await p.evaluate(()=>last.mode));assert.equal(await p.evaluate(()=>last.mode),'local')}
   await act('clear');
   if(l==='en')for(let i=1024;i<=1032;i++){
     await switchTo(i);await audit('order'+i);
     await act('control');await audit('steps');await close();
     await act('rules');await audit('rules');await close();
     await p.locator('.hero .primary').click();await audit('primary');
     if(await p.locator('dialog[open]').count())await close()
   }
 }
 {
   await tab('eval');assert(await p.locator('[data-act=exportFeedback]').count());
   const down=p.waitForEvent('download');await act('exportFeedback');const d=await down;
   const raw=fs.readFileSync(await d.path(),'utf8');assert(!raw.includes('PC-1025')&&!raw.includes('我已经被扣'));
   await act('retryExample');await p.locator('#history[aria-busy=false] .talk').waitFor({timeout:35000});
   console.log('negated intent',await p.evaluate(()=>[last.action,last.mode,last.tools]));
   assert.notEqual(await p.evaluate(()=>last.action),'refund')
 }
 console.log('English pages containing CJK',JSON.stringify([...leaks].slice(0,25)));console.log('issues',JSON.stringify(errors.slice(0,30)));assert.deepEqual(errors,[]);assert.equal(leaks.size,0);
 console.log('PASS',local?'Local model':'Offline','all views')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
