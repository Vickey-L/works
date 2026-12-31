// Replay the two fixed conversation sets with no network. Uses the actual browser pipeline.
const {chromium} = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '..');
const deck = require('./dialogues.json');
const file = process.argv[2] || path.join(root,'index.html');
const save = process.argv.includes('--report');
const screenshot = process.env.FA_SCREENSHOTS;

function score(t, reply, model) {
  const card = /^[A-Z]\d{2}$/.test(t.expect);
  const got = reply.id || reply.action;
  const missing = t.need.filter(rule => !new RegExp(rule,'i').test(reply.text));
  const source = card ? reply.sources.some(s => {
    const u = new URL(s.url);
    const domain = model === 'ace' ? /(^|\.)insta360\.com$/ : /(^|\.)dji\.com$|^dl\.djicdn\.com$/;
    return u.protocol === 'https:' && domain.test(u.hostname) && !!s.section?.trim();
  }) : null;
  return {expect:t.expect, got, source, missing, pass:got===t.expect && (!card || (source && !missing.length))};
}

(async () => {
  const browser = await chromium.launch({channel:process.env.FA_BROWSER || 'msedge', headless:true});
  try {
    const context = await browser.newContext({viewport:{width:1280, height:770}, reducedMotion:'reduce'});
    const errors = [];
    await context.route(/^https?:/, r => {errors.push(r.request().url()); return r.abort()});
    context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
    const p = await context.newPage();
    p.setDefaultTimeout(6500);
    await p.goto(pathToFileURL(file).href);
    await p.waitForFunction(()=>!document.querySelector('#status').textContent.includes('加载'));
    const status = await p.locator('#status').innerText();
    if(save) assert.match(status,/字词检索/);
    const report = {status,sets:[],cases:[]};
    for (const q of deck) {
      const replies = await p.evaluate(async ({model, prompts}) => {
        const pipeline = cameraPipelines.quick[model];
        let state = {}, rows = [];
        for (const prompt of prompts) {
          const r = await pipeline.ask(prompt,state,'hybrid',new Set());
          state = r.state;
          rows.push({id:r.id,action:r.action,sources:r.sources||[],text:r.text||''});
        }
        return rows;
      }, {model:q.device,prompts:q.turns.map(t=>t.ask)});
      const turns = q.turns.map((t,i)=>score(t,replies[i],q.device));
      report.cases.push({key:q.key,device:q.device,turns});
    }
    for (const prefix of ['H','R']) {
      const rows = report.cases.filter(q=>q.key.startsWith(prefix));
      const fraction = a => a.filter(Boolean).length+'/'+a.length;
      report.sets.push({prefix,finalMatch:fraction(rows.map(q=>{
        const t=q.turns.at(-1); return t.got===t.expect;
      })),stepPass:fraction(rows.flatMap(q=>q.turns.map(t=>t.pass))),
      fullMulti:fraction(rows.filter(q=>q.turns.length>1).map(q=>q.turns.every(t=>t.pass)))});
    }
    console.log(status, report.sets, 'Review',report.cases.filter(q=>q.turns.some(t=>!t.pass)).map(q=>q.key));
    const snap = async name => {
      if (!screenshot) return;
      fs.mkdirSync(screenshot,{recursive:true});
      await p.waitForTimeout(300);
      await p.screenshot({path:path.join(screenshot,name+'.jpg'),quality:86});
    };
    const ask = async q => {
      const count = await p.locator('.pair').count();
      await p.fill('#ask',q); await p.press('#ask','Enter');
      await p.locator('.pair').nth(count).waitFor();
      return p.locator('.pair:last-child .reply').innerText();
    };
    await snap('home');
    assert.match(await ask('原片很清楚，发朋友圈变得很糊'),/相册/);
    assert.match(await ask('本地成片清晰，只有朋友圈糊'),/E11/);
    await snap('reply');
    await p.click('.pair:last-child [data-a=ok]');
    await p.click('nav [data-nav=feedback]');
    assert.match(await p.innerText('main'),/有帮助/);
    await p.click('[data-a=model][data-k=dji]');
    await p.click('[data-a=home]');
    for (const t of deck.find(q=>q.key==='H26').turns) {
      assert.ok((await ask(t.ask)).includes(t.expect));
    }
    await snap('mimo');
    await p.click('nav [data-nav=library]');
    await p.fill('#libq','D21');
    await p.locator('#results [data-k=D21]').first().click();
    await p.waitForSelector('dialog[open] a[href^="https://"]');
    await p.click('dialog [data-a=close]');
    await p.click('nav [data-nav=eval]');
    const [dash] = await Promise.all([context.waitForEvent('page'),p.click('[data-a=compare]')]);
    await dash.waitForLoadState();
    assert.match(await dash.innerText('body'), /28/);
    if(screenshot) await dash.screenshot({path:path.join(screenshot,'results.jpg'),quality:85});
    await dash.close();
    await p.click('[data-a=home]');
    await p.setViewportSize({width:360,height:775});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.match(await ask('自拍脸被拉长了怎么调'),/K04/);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
    if(save) fs.writeFileSync(path.join(root,'evaluation/offline.json'),JSON.stringify(report,null,2)+'\n');
    console.log('PASS · E11, feedback, D08 → D21, sources, dashboard, 360px K04, no external HTTP');
  } finally { await browser.close() }
})().catch(e=>{console.error(e); process.exitCode=1});
