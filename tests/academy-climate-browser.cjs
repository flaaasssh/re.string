const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8200';
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:700}]){
   const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/academy.html');await page.getByRole('link',{name:'Open climate explorer'}).click();
   await page.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('catalogue models'));
   assert.equal(await page.locator('#chart .chart-row').count(),14);
   assert.ok(await page.locator('#model-status').textContent().then(v=>v.match(/^(\d+) of \1 catalogue models/)));
   assert.ok(await page.locator('#density-delta').textContent().then(v=>v.includes('0%')));
   const opt=await page.locator('#city option').evaluateAll(xs=>xs.find(x=>x.textContent.includes('Denver')).value);
   await page.selectOption('#city',opt);
   assert.ok(await page.locator('#altitude').textContent().then(t=>t.includes('1,219 m')));
   assert.ok(parseFloat(await page.locator('#density').textContent())<1.1);
   await page.selectOption('#goal','comfort');await page.selectOption('#player-level','beginner');
   assert.equal(await page.locator('#family-picks span').first().textContent(),'Multifilament');
   await page.check('#wet');assert.ok(await page.locator('#moisture').textContent().then(t=>t.includes('Wet exposure')));assert.equal(await page.locator('#family-picks span').count(),2);
   await page.fill('#model-search','4G Rough');await page.selectOption('#model','luxilon-4g-rough');
   assert.ok(await page.locator('#model-detail').textContent().then(t=>t.includes('-5%')&&t.includes('Name-level')));
   await page.selectOption('#span','0-20');
   assert.ok(await page.locator('#chart-summary').textContent().then(t=>t.includes('7 of 14')));
   await page.selectOption('#test-family','Polyester');assert.ok(await page.locator('#chart .chart-row').count()<14);
   await page.click('#reset');assert.ok(await page.locator('#density-delta').textContent().then(v=>v.includes('0%')));
   await page.selectOption('.court-picker select','australian-open');
   assert.equal(await page.locator('html').getAttribute('data-court'),'australian-open');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow at '+viewport.width);
   if(viewport.width===1440){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/restring-climate-desktop.png',fullPage:false});}
   if(viewport.width===390){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/restring-climate-mobile.png',fullPage:false});}
   assert.deepEqual(errors,[]);await page.close();
  }
  const productPage=await browser.newPage();
  await productPage.route('**/*',r=>!r.request().url().startsWith(base)&&r.request().resourceType()==='image'?r.abort():r.continue());
  await productPage.goto(base+'/modules/strings/');
  await productPage.waitForFunction(()=>document.querySelector('#coverage').textContent.includes('models'));
  await productPage.fill('#q','4G Rough');
  await productPage.locator('#focus-info').getByRole('button',{name:'View details'}).click();
  await productPage.getByRole('link',{name:'Explore climate behaviour'}).click();
  await productPage.waitForFunction(()=>document.querySelector('#model-detail').textContent.includes('Name-level'));
  assert.equal(await productPage.locator('#model').inputValue(),'luxilon-4g-rough');
  await productPage.close();
  const page=await browser.newPage();await page.route('**/data/strings/models.json',route=>route.abort());await page.goto(base+'/modules/academy/climate.html');await page.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('could not'));
  assert.equal(await page.locator('#chart .chart-row').count(),14);assert.equal(await page.locator('#model').isDisabled(),true);
  await page.close();
  console.log('Climate navigation, sliders, presets, string filter, test samples, theme, fallback and responsive desktop/mobile browser tests passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
