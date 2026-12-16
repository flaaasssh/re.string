const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Remote photos are tested with controlled success/failure, since external delivery can change.
 await page.route('**/*',r=>{const u=r.request().url();if(!u.startsWith('http://127.0.0.1:8765')&&r.request().resourceType()==='image'){return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="120"><rect width="100" height="120" fill="#8dba68"/></svg>'})}return r.continue()});
 await page.goto('http://127.0.0.1:8765/modules/strings/');
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('320'));
 assert(await page.locator('.orbit-card').count()>=5);
 await page.locator('#next').click(); assert.match(await page.locator('#position').innerText(),/^6 \/ 320$/);
 await page.locator('#spiral').focus();await page.keyboard.press('ArrowLeft');assert.match(await page.locator('#position').innerText(),/^5 \/ 320$/);
 await page.locator('#grid-view').click();assert.equal(await page.locator('#grid article').count(),24);
 await page.locator('#more').click();assert.equal(await page.locator('#grid article').count(),48);
 await page.locator('#q').fill('PolyTour Pro');assert.match(await page.locator('#status').innerText(),/^1 of 320/);
 await page.locator('#colour').selectOption('Grey');await page.locator('#gauge').selectOption('1.15');assert.match(await page.locator('#status').innerText(),/^0 of 320/);
 await page.locator('#gauge').selectOption('1.25');assert.match(await page.locator('#status').innerText(),/^1 of 320/);
 await page.locator('#grid article button').first().click();await page.locator('dialog').waitFor({state:'visible'});assert.match(await page.locator('#detail-content').innerText(),/Packet photo source/);await page.locator('#close-detail').click();
 await page.locator('#grid article [data-compare]').click();assert.match(await page.locator('#comparison').innerText(),/PolyTour Pro/);
 await page.locator('#reset').click();await page.locator('#photo-only').check();assert(await page.locator('#grid article').count()>0);
 await page.locator('#photo-only').uncheck();await page.locator('#spiral-view').click();
 const answers=['Club / recreational','Comfort','Not sure / first setup','Too firm','Rarely / never','Any colour','Any gauge'];
 for(const answer of answers){await page.locator('.choice').filter({hasText:answer}).first().click();await page.locator('.quiz-nav .primary').click()}
 assert.match(await page.locator('#quiz').innerText(),/Strings worth trying/);assert(await page.locator('.result').count()>0);
 await page.locator('.quiz-nav .primary').click();assert.equal(await page.locator('#material').inputValue(),'Multifilament');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('.court-picker select').selectOption('us-open');assert.equal(await page.locator('html').getAttribute('data-court'),'us-open');
 assert.deepEqual(errors,[]);await page.screenshot({path:'restring-'+width+'.png',fullPage:true});console.log('Passed browser flow at',width,'px');
 await page.close()
}
await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
