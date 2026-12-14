const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    for (const width of [1280,390]) {
      const page = await browser.newPage({viewport:{width,height:800}});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const url = pathToFileURL('index.html').href;
      page.on('pageerror',e=>console.log(e.message));
      await page.goto(url);
      await page.locator('.brief-question').first().click();
      assert.ok(await page.isVisible('.questions .related'));
      assert.ok(await page.isVisible('.q-match'));
      const questionURL=page.url();
      await page.reload();
      assert.ok(await page.isVisible('.questions .related'));
      if(process.env.PREVIEW)await page.screenshot({path:process.env.PREVIEW+'/question-'+width+'.png'});
      await page.locator('.questions .related').first().click();
      await page.click('[data-detail="close"]');
      assert.equal(page.url(),questionURL);
      await page.locator('.q-back').first().click();
      assert.equal(await page.locator('.questions .question-row').count(),8);
      if(process.env.PREVIEW)await page.screenshot({path:process.env.PREVIEW+'/map-'+width+'.png'});
      await page.locator('.q-back').last().click();
      for (const tab of ['Brief','Map','Brief']) {
        await page.click('[data-page="'+tab+'"]');
        assert.equal(await page.isVisible('#world'),tab==='Map');
        assert.equal(await page.isVisible('#desk'),tab!=='Map');
      }
      assert.ok(await page.locator('#list article').count() >= 3);
      assert.equal(await page.locator('#mast button').count(),2);
      assert.ok(await page.isHidden('#tools'));
      assert.ok(await page.evaluate(()=>document.querySelector("#desk").scrollWidth<=document.querySelector("#desk").clientWidth));
      if(process.env.PREVIEW)await page.screenshot({path:process.env.PREVIEW+'/new-brief-'+width+'.png'});
      await page.locator('.bookmark').first().click();
      await page.click('#filterToggle');
      await page.selectOption('#kind','Saved');
      assert.equal(await page.locator('.bookmark.on').count(),1);
      await page.click('#clear');
      await page.keyboard.press('/');
      assert.ok(await page.isVisible('#find'));
      await page.goto(url+'#openai');
      await page.reload();
      assert.ok(await page.isVisible('#details'));
      assert.deepEqual(errors,[]);
      console.log(width,'passed');
    }
  } finally { await browser.close(); }
})();
