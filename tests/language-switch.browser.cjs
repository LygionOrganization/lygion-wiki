// Run against a built site: node tests/language-switch.browser.cjs SITE_DIR [BASE_PATH]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');

const directory = path.resolve(process.argv[2] || 'site');
const base = process.argv[3] || '/';
assert(base.startsWith('/') && base.endsWith('/'));
assert(fs.existsSync(path.join(directory, 'index.html')));
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server = http.createServer((request, response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end(); return; }
  if (!pathname.startsWith(base)) { response.writeHead(404).end(); return; }
  const file = path.resolve(directory, pathname.slice(base.length) + (pathname.endsWith('/') ? 'index.html' : ''));
  if (path.relative(directory, file).startsWith('..')) { response.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => {
    if (error) response.writeHead(404).end();
    else response.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'}).end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const root = `http://127.0.0.1:${server.address().port}${base}`;
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  try {
    for (const [locale, initial] of [['en-US','en'], ['zh-CN','zh'], ['zh-TW','en']]) {
      const context = await browser.newContext({locale});
      await context.route('https://**', route => route.abort());
      const page = await context.newPage();
      const errors = [], navigations = []; page.on('pageerror', error => errors.push(error.message));
      page.on('request', request => {if(request.isNavigationRequest())navigations.push({request:request.url()});});
      page.on('requestfailed', request => {if(request.isNavigationRequest())navigations.push({url:request.url(),error:request.failure()});});
      const check = async(language, suffix = '') => {
        try {
          await page.waitForURL(root + (language === 'en' ? 'en/' : '') + suffix, {timeout:5000, waitUntil:'domcontentloaded'});
        } catch(error) {
          const links = await page.locator('.md-header a.md-select__link').evaluateAll(nodes => nodes.map(n=>({language:n.hreflang,href:n.href})));
          throw Error(`${error.message}\nActual URL: ${page.url()}\nLanguage links: ${JSON.stringify(links)}\nFailed navigations: ${JSON.stringify(navigations)}`);
        }
        await page.waitForFunction(lang => document.documentElement.lang === lang, language);
        await page.waitForTimeout(100);
        assert.equal(new URL(page.url()).searchParams.has('lang'), false, 'manual marker should be removed after use');
      };
      const choose = async (language, suffix = '') => {
        await page.locator('.md-header .md-select').hover();
        const link=page.locator(`.md-header a.md-select__link[hreflang="${language}"]`);
        navigations.push({choose:language,href:await link.getAttribute('href')});
        assert.equal(new URL(await link.getAttribute('href'),root).origin,new URL(root).origin);
        await link.click();
        await check(language, suffix);
      };
      await page.goto(root); await check(initial);
      const other = initial === 'en' ? 'zh' : 'en';
      await choose(other); await page.reload(); await check(other);
      await page.goto(root); await check(other);
      const newPage = await context.newPage(); await newPage.goto(root);
      await newPage.waitForURL(root + (other === 'en' ? 'en/' : '')); await newPage.close();
      await choose(initial);
      // An explicit deep link keeps its language regardless of browser/preference.
      await page.goto(root + 'reference/robots/lyo-d42/api/'); await check('zh', 'reference/robots/lyo-d42/api/');
      await choose('en', 'reference/robots/lyo-d42/api/');
      await choose('zh', 'reference/robots/lyo-d42/api/');
      await page.goto(root + 'en/reference/robots/lyo-d42/api/'); await check('en', 'reference/robots/lyo-d42/api/');
      await page.goto(root + '?lang=zh&q=keep#section');
      await page.waitForURL(root + '?q=keep#section');
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh');
      assert.deepEqual(errors, []);
      await context.close();
    }
    const denied = await browser.newContext({locale:'en-US'});
    await denied.route('https://**', route => route.abort());
    await denied.addInitScript(() => {
      for (const name of ['sessionStorage','localStorage']) Object.defineProperty(window, name, {get() { throw Error('storage denied'); }});
    });
    const page = await denied.newPage();
    await page.goto(root + 'en/');
    await page.locator('.md-header .md-select').hover();
    await page.locator('.md-header a.md-select__link[hreflang="zh"]').click();
    await page.waitForURL(root); await page.waitForTimeout(250);
    assert.equal(page.url(), root); assert.equal(await page.locator('html').getAttribute('lang'), 'zh');
    await denied.close();
    console.log(`PASS browser language switching (${base}): browser defaults, manual choice/reload/new tab, both directions, deep links, query/hash, denied storage, no JS errors`);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {console.error(error); server.close(); process.exitCode = 1;});
