const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8200';
const weather={current:{time:'2026-12-16T13:00',temperature_2m:31.2,relative_humidity_2m:81,wind_speed_10m:27,precipitation:.4},current_units:{temperature_2m:'°C',relative_humidity_2m:'%',wind_speed_10m:'km/h',precipitation:'mm'},elevation:20};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const width of [1440,390,320]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   let fail=false,weatherRequests=0;
   await page.route('https://api.open-meteo.com/**',r=>{weatherRequests++;return fail?r.abort():r.fulfill({json:weather,headers:{'access-control-allow-origin':'*'}})});
   await page.route('https://geocoding-api.open-meteo.com/**',r=>r.fulfill({json:{results:[{name:'Cape Town',admin1:'Western Cape',country:'South Africa',latitude:-33.9,longitude:18.4}]},headers:{'access-control-allow-origin':'*'}}));
   await page.goto(base+'/modules/academy/climate.html');
   await page.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('catalogue models'));
   assert.equal(weatherRequests,0);assert.equal(await page.locator('.map-pin').count(),17);
   assert.equal(await page.locator('.slam-pin').count(),4);
   assert.deepEqual(await page.locator('.slam-key-button').evaluateAll(els=>els.map(e=>e.dataset.slam)),['ao','rg','wim','uso']);
   for(const [name,id,temp,rh,venue] of [['Australian Open','ao','35','35','outdoor'],['Roland-Garros','rg','18','65','clay'],['Wimbledon','wim','24','55','outdoor'],['US Open','uso','30','75','outdoor']]){
    // Physical click, including the separated European badges at mobile sizes.
    const pin=page.getByRole('button',{name:'Explore '+name,exact:true});await pin.click();
    assert.equal(await pin.getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#map-city').inputValue(),'slam:'+id);
    assert.equal(await page.locator('#temp').inputValue(),temp);assert.equal(await page.locator('#rh').inputValue(),rh);assert.equal(await page.locator('#venue').inputValue(),venue);
    assert.match(await page.locator('#slam-detail').textContent(),new RegExp(name));assert.match(await page.locator('#slam-detail').textContent(),/not live or historical match-day weather/);
    assert.equal(await page.locator('.slam-key-button[aria-pressed="true"]').count(),1);
   }
   assert.equal(weatherRequests,0);
   await page.getByRole('button',{name:'Select Wimbledon',exact:true}).click();assert.equal(await page.locator('#map-city').inputValue(),'slam:wim');
   await page.getByRole('button',{name:'Compare on tour',exact:false}).click();assert.equal(await page.locator('#tour-a').inputValue(),'wim');
   await page.selectOption('#map-city','slam:rg');assert.equal(await page.locator('#venue').inputValue(),'clay');
   await page.selectOption('#map-city','0');assert.equal(await page.locator('#city').inputValue(),'0');assert.equal(await page.locator('#slam-detail').isVisible(),false);
   await page.click('#reset');assert.equal(await page.locator('.slam-key-button[aria-pressed="true"]').count(),0);

   await page.selectOption('#map-city','5');assert.equal(await page.locator('#temp').inputValue(),'32');assert.equal(await page.locator('#city').inputValue(),'5');
   await page.click('#get-weather');await page.waitForFunction(()=>document.querySelector('#weather-status').textContent.includes('Weather loaded'));
   assert.equal(await page.locator('#temp').inputValue(),'31');assert.equal(await page.locator('#rh').inputValue(),'81');assert.equal(await page.locator('#wind').inputValue(),'strong');assert.equal(await page.locator('#wet').isChecked(),false);assert.equal(weatherRequests,1);
   await page.fill('#place-query','Cape Town');await page.locator('#place-form button').click();await page.waitForFunction(()=>document.querySelector('#place-results').options.length===2);
   await page.selectOption('#place-results','0');assert.match(await page.locator('#map-selection').textContent(),/Cape Town/);
   fail=true;await page.click('#get-weather');await page.waitForFunction(()=>document.querySelector('#weather-status').textContent.includes('unavailable'));assert.equal(await page.locator('#temp').inputValue(),'31');fail=false;
   const map=page.locator('#world-map');await map.click({position:{x:8,y:8}});assert.match(await page.locator('#map-selection').textContent(),/Map point/);
   await page.selectOption('#tour-a','ao');await page.selectOption('#tour-b','madrid');assert.match(await page.locator('#tour-delta').textContent(),/Madrid Open vs Australian Open/);
   await page.getByRole('button',{name:'Use Madrid Open scenario'}).click();assert.equal(await page.locator('#alt').inputValue(),'655');
   await page.click('#reset');
   await page.selectOption('#session-model','luxilon-4g-rough');await page.fill('#session-racket','Blade 98 16×19');await page.fill('#session-gauge','1.25');await page.fill('#session-tension','23');await page.fill('#session-notes','Private coaching note');await page.selectOption('#session-cross','wilson-natural-gut');await page.fill('#session-cross-gauge','1.30');await page.fill('#session-cross-tension','24');await page.selectOption('#session-rating','5');await page.check('#session-actual');await page.click('#save-session');
   assert.equal(await page.locator('.session-card').count(),1);assert.match(await page.locator('#personal-insight').textContent(),/Previously liked reference/);
   await page.getByRole('button',{name:'Prepare community report'}).click();const preview=JSON.parse(await page.locator('#report-preview').textContent());assert.equal(preview.crossModelId,'wilson-natural-gut');assert.equal(preview.conditionBasis,'user-entered');assert.ok(!('notes'in preview)&&!('location'in preview)&&!('day'in preview));
   assert.equal(await page.locator('#submit-report').isDisabled(),true);await page.check('#report-consent');assert.equal(await page.locator('#submit-report').isEnabled(),true);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#model-status').textContent.includes('catalogue models'));assert.equal(await page.locator('.session-card').count(),1);
   await page.getByRole('button',{name:'Reuse setup & conditions'}).click();assert.equal(await page.locator('#session-cross').inputValue(),'wilson-natural-gut');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
   if(width===1440||width===390){await page.locator('#world').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/restring-world-'+width+'.png'});await page.locator('#journal').scrollIntoViewIfNeeded();await page.screenshot({path:'/tmp/restring-journal-'+width+'.png'});}
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Climate World map, weather opt-in/error, tournament comparisons, hybrid journal persistence, report privacy and responsive layout passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
