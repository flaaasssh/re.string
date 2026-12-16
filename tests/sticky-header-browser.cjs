const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {
   for(const width of [1440,390,320]){
     const page=await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
     await page.route('**/*',r=>{if(!r.request().url().startsWith('http://127.0.0.1:8765')&&r.request().resourceType()==='image')return r.abort();return r.continue()});
     for(const [path,anchor] of [['/index.html','#lab'],['/modules/strings/','#catalogue']]){
       await page.goto('http://127.0.0.1:8765'+path);
       await page.locator('header .court-picker select').waitFor();
       await page.evaluate(()=>window.scrollTo({top:700,behavior:'instant'}));
       await page.waitForFunction(()=>window.scrollY>200);
       const info=await page.locator('body > header').evaluate(h=>({top:h.getBoundingClientRect().top,bottom:h.getBoundingClientRect().bottom,position:getComputedStyle(h).position,height:h.getBoundingClientRect().height,offset:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)}));
       assert.equal(info.position,'sticky');assert(Math.abs(info.top)<=1);assert(info.offset>=info.height);
       assert(await page.locator('header .logo').isVisible());assert(await page.locator('header .court-picker select').isVisible());
       await page.locator('a[href="'+anchor+'"]').first().click();
       await page.waitForFunction(id=>{const t=document.querySelector(id),h=document.querySelector('body > header');return t.getBoundingClientRect().top>=h.getBoundingClientRect().bottom-1&&t.getBoundingClientRect().top<=h.getBoundingClientRect().bottom+30},anchor);
       assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
       await page.screenshot({path:'restring-sticky-'+width+'-'+(path.includes('modules')?'strings':'home')+'.png'});
     }
     // Test opening a bookmarked section directly as well as in-page navigation.
     await page.goto('http://127.0.0.1:8765/index.html#lab');
     await page.waitForFunction(()=>{const t=document.querySelector('#lab'),h=document.querySelector('body > header');return t.getBoundingClientRect().top>=h.getBoundingClientRect().bottom-1&&t.getBoundingClientRect().top<=h.getBoundingClientRect().bottom+30});
     console.log('Sticky header and hash navigation verified at '+width+'px');
     await page.close();
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
