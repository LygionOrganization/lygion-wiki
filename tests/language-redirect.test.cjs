const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../docs/javascripts/language-redirect.js'), 'utf8');

function run({base = '/', route = '', browser = 'en-US', saved, query = '', hash = '', blocked = false, sessionOnly = false}) {
  const site = new URL(base, 'https://example.test');
  const url = new URL(route + query + hash, site);
  const key = 'lygion-wiki-language:' + base;
  const local = new Map(saved ? [[key, saved]] : []), session = new Map();
  const storage = (values, denied) => ({
    getItem(k) { if (denied) throw new Error('storage denied'); return values.get(k) || null; },
    setItem(k, v) { if (denied) throw new Error('storage denied'); values.set(k, v); }
  });
  const links = ['zh', 'en'].map(language => ({
    href: new URL(language === 'en' ? 'en/' : '', site).href,
    getAttribute(name) { return name === 'hreflang' ? language : null; }
  }));
  const events = {};
  const location = {href: url.href, pathname: url.pathname, replace(target) { this.redirect = target; }};
  const history = {state: {preserved: true}, replaceState(state, title, target) { this.url = target; assert.equal(state, this.state); }};
  vm.runInNewContext(source, {
    URL, navigator: {language: browser, languages: [browser]},
    document: {currentScript: {src: new URL('javascripts/language-redirect.js', site).href}, querySelectorAll: () => links, addEventListener: (name, callback) => events[name] = callback},
    window: {location, history, localStorage: storage(local, blocked || sessionOnly), sessionStorage: storage(session, blocked)}
  });
  return {url, location, history, links, local, session, key, events};
}

for (const base of ['/', '/lygion-wiki/']) {
  for (const browser of ['en-US', 'de-DE', 'ja-JP', 'zh-TW', 'zh-HK']) {
    const r = run({base, browser});
    assert.equal(r.location.redirect, new URL(base + 'en/', r.url).href);
  }
  for (const browser of ['zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-CN']) {
    assert.equal(run({base, browser}).location.redirect, undefined);
  }
  assert.equal(run({base, saved: 'zh'}).location.redirect, undefined, 'manual Chinese overrides English browser');
  assert(run({base, saved: 'en', browser: 'zh-CN'}).location.redirect.endsWith('/en/'));
  for (const route of ['en/', 'reference/robots/lyo-d42/api/', 'en/reference/robots/lyo-d42/api/']) {
    assert.equal(run({base, route, saved: 'zh'}).location.redirect, undefined, 'direct links are not rewritten');
  }
  for (const blocked of [false, true]) {
    const r = run({base, query: '?lang=zh&x=1', hash: '#section', blocked});
    assert.equal(r.location.redirect, undefined, 'manual Chinese must not bounce to English');
    assert.equal(r.history.url, new URL(base + '?x=1#section', r.url).href);
    assert(r.links.every(link => new URL(link.href).searchParams.has('lang')));
    if (!blocked) assert.equal(r.local.get(r.key), 'zh');
    const en = run({base, route: 'en/', query: '?lang=en', browser: 'zh-CN', blocked});
    assert.equal(en.location.redirect, undefined);
    assert.equal(en.history.url, new URL(base + 'en/', en.url).href);
    const switchRoute = run({base, route: 'en/reference/robots/lyo-d42/api/', query: '?lang=zh&x=1', hash: '#a', blocked});
    assert.equal(switchRoute.location.redirect, new URL(base + 'reference/robots/lyo-d42/api/?lang=zh&x=1#a', switchRoute.url).href);
  }
  const fallback = run({base, query: '?lang=zh', sessionOnly: true});
  assert.equal(fallback.session.get(fallback.key), 'zh', 'session storage survives unavailable local storage');
  const entry = run({base, query: '?search=hello', hash: '#start'});
  assert.equal(entry.location.redirect, new URL(base + 'en/?search=hello#start', entry.url).href);
  assert.equal(run({base, route: 'index.html', query: '?lang=zh'}).location.redirect, undefined);
  const click = run({base, route: 'en/'});let stopped = false;
  click.events.click({target:{closest:()=>click.links[0]},stopPropagation(){stopped=true;}});
  assert(stopped, 'theme language remapping must not discard manual intent');
  assert.equal(click.local.get(click.key), 'zh');
}

console.log('PASS language redirect: browser defaults, explicit/manual preferences, deep links, storage denial, index.html, query/hash and both deployment roots');
