const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { JSDOM, VirtualConsole } = require(process.env.JSDOM || 'jsdom');

const dir = __dirname;
const core = fs.readFileSync(path.join(dir, 'jb-core.js'), 'utf8');
const product = fs.readFileSync(path.join(dir, 'jb-product.js'), 'utf8');

function page(bodyClass, html, url = 'https://754081.myshoptet.com/detske-topanky/') {
  const virtualConsole = new VirtualConsole();
  const errors = [];
  virtualConsole.on('error', (...args) => errors.push(args.map(String).join(' ')));
  virtualConsole.on('jsdomError', err => errors.push(String(err.message)));
  const dom = new JSDOM(`<!doctype html><html><head></head><body class="${bodyClass}">${html}</body></html>`, {
    url,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
    virtualConsole,
  });
  const { window } = dom;
  const observed = [];
  const Native = window.MutationObserver;
  window.MutationObserver = class extends Native {
    observe(target, options) {
      observed.push({ target, options });
      return super.observe(target, options);
    }
  };
  return { window, document: window.document, observed, errors };
}

const frame = window => new Promise(resolve => window.requestAnimationFrame(() => setTimeout(resolve, 0)));
async function settle(window, frames = 4) {
  for (let i = 0; i < frames; i++) await frame(window);
}

function card(i, discount = true) {
  return `<div class="product"><div class="p"><a class="image" href="/p${i}/"><img src="x.jpg"></a><a class="name" href="/p${i}/">P${i}</a></div>`
    + `<div class="prices">${discount ? '<span class="price-save">(–20 %)</span>' : ''}</div>`
    + `<div class="p-bottom"></div><span class="availability">Skladom</span></div>`;
}

async function routerTest() {
  const { window, document, observed } = page('type-category', '<div id="outer" class="outer"><div id="inner" class="inner"><span id="leaf">a</span></div></div>');
  window.eval(core);
  const jb = window.jbWatch;
  assert.equal(typeof jb, 'function');
  const hits = [];
  jb('.outer', () => hits.push('outer'));
  jb('.inner', () => hits.push('inner'));
  const seen = [];
  const stop = jb('.item', el => { seen.push(el.id); el.setAttribute('data-done', '1'); }, true);
  document.getElementById('leaf').appendChild(document.createElement('b'));
  await settle(window);
  assert.deepEqual(hits.sort(), ['inner', 'outer'], 'nested owners both notified');
  const wrap = document.createElement('div');
  wrap.innerHTML = '<i class="item" id="i1"></i><i class="item" id="i2"></i>';
  document.body.appendChild(wrap);
  await settle(window);
  assert.deepEqual(seen, ['i1', 'i2'], 'each handler gets added elements once, own mutations ignored');
  stop();
  document.body.insertAdjacentHTML('beforeend', '<i class="item" id="i3"></i>');
  await settle(window);
  assert.deepEqual(seen, ['i1', 'i2'], 'unwatch stops handler');
  hits.length = 0;
  document.getElementById('leaf').firstChild.data = 'changed';
  await settle(window);
  assert.deepEqual(hits, [], 'text node edits are not observed');
  const bodyObservers = observed.filter(o => o.target === document.body);
  assert.equal(bodyObservers.length, 1, 'one body observer in core on category');
  assert(!bodyObservers[0].options.characterData);
  console.log('router: nested owners, per-element jobs, unwatch, no characterData OK');
}

async function cardsTest(home) {
  const cards = Array.from({ length: 30 }, (_, i) => card(i)).join('');
  const { window, document } = page(home ? 'type-index' : 'type-category', `<div id="list">${cards}</div>`, home ? 'https://754081.myshoptet.com/' : undefined);
  window.eval(core);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await settle(window, 8);
  const done = () => Array.from(document.querySelectorAll('.product')).filter(c => c.querySelector('.check-product a')?.getAttribute('href'));
  assert.equal(done().length, 30);
  if (!home) assert.equal(document.querySelectorAll('.image .price-save.moved').length, 30);
  document.getElementById('list').insertAdjacentHTML('beforeend', card(99));
  await settle(window, 4);
  assert.equal(done().length, 31, 'card added later is updated');
  const last = document.querySelector('.product:last-child');
  assert.equal(last.querySelectorAll('.check-product').length, 1);
  assert.equal(last.querySelector('.check-product').nextElementSibling.className, 'availability');
  console.log(`cards (${home ? 'homepage batches' : 'category'}): initial + later cards OK`);
}

function variantsHtml() {
  const sizes = ['21', '22', '23'];
  const colors = ['1', '2'];
  const opt = (vals, label) => '<option value="">–</option>' + vals.map(v => `<option value="${v}">${label}${v}</option>`).join('');
  return `<div class="p-detail-inner"><div class="p-detail-inner-header"><h1>Froddo</h1></div><div class="p-image-wrapper"></div><div class="p-data-wrapper">`
    + `<div class="p-variants-block"><div class="variant-list"><select class="hidden-split-parameter" data-parameter-id="5" data-parameter-name="Veľkosť">${opt(sizes, 'EU ')}</select></div>`
    + `<div class="variant-list"><select class="hidden-split-parameter" data-parameter-id="7" data-parameter-name="Farba">${opt(colors, 'C')}</select></div></div>`
    + `<div class="buttons-wrapper social-buttons-wrapper"><div class="link-icons"><a class="link-icon print"></a></div></div>`
    + `</div></div>`;
}

async function productTest() {
  const { window, document, observed } = page('type-product type-detail', variantsHtml(), 'https://754081.myshoptet.com/froddo/');
  window.shoptet = { variantsSplit: { necessaryVariantData: {
    '5-21-7-1': { isNotSoldOut: true, availabilityName: 'Skladom' },
    '5-22-7-2': { isNotSoldOut: true, availabilityName: 'Skladom' },
    '5-23-7-1': { isNotSoldOut: false, availabilityName: 'Vypredané' },
  } } };
  window.eval(product);
  window.eval(core);
  assert.equal(observed.filter(o => o.target === document.body).length, 1, 'core and product share one body observer');
  document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await settle(window);
  const pills = document.querySelectorAll('.custom-variant-pill');
  assert.equal(pills.length, 3);
  const changes = [];
  document.addEventListener('change', e => changes.push(e.target.getAttribute('data-parameter-id')), true);
  const pill = Array.from(pills).find(p => p.dataset.value === '22');
  pill.click();
  assert(pill.classList.contains('active'), 'pill is highlighted inside the click');
  assert.equal(changes.length, 0, 'Shoptet change events wait until after paint');
  assert.equal(document.querySelector('[data-parameter-id="5"]').value, '');
  await settle(window, 3);
  assert.equal(document.querySelector('[data-parameter-id="5"]').value, '22');
  assert.equal(document.querySelector('[data-parameter-id="7"]').value, '2');
  assert(changes.length >= 2);
  assert(document.querySelector('.custom-variant-pill[data-value="22"]').classList.contains('active'));

  const actions = document.querySelector('.adtl-hw-actions');
  assert(actions, 'help widget built');
  const fav = document.createElement('div');
  fav.id = 'dkLabFavouriteDiv';
  document.body.appendChild(fav);
  await settle(window);
  assert.equal(fav.parentNode, actions, 'late favourite button is moved');

  document.querySelector('[data-parameter-id="5"]').value = '';
  const chart = Array.from(document.querySelectorAll('button.adtl-hw-pill')).find(b => b.textContent.includes('Veľkostná'));
  chart.click();
  const row = Array.from(document.querySelectorAll('.adtl-sc-row')).find(r => r.textContent.includes('EU 21'));
  changes.length = 0;
  row.click();
  assert(!document.getElementById('adtl-sizechart-modal'), 'size chart closes inside the click');
  assert.equal(changes.length, 0);
  await settle(window, 3);
  assert.equal(document.querySelector('[data-parameter-id="5"]').value, '21');
  assert.equal(document.querySelector('[data-parameter-id="7"]').value, '1');
  console.log('product: shared observer, size pills and size chart defer Shoptet work after paint, late favourite OK');
}

async function filtersTest() {
  const { window, document } = page('type-category', '<div id="category-filter-hover"></div>');
  window.eval(core);
  document.dispatchEvent(new window.Event('DOMContentLoaded'));
  document.body.insertAdjacentHTML('beforeend', '<div id="filters"><div class="filter-section-parametric-id-16"></div><div class="filter-section-parametric-id-5"></div></div>');
  await settle(window);
  await new Promise(r => setTimeout(r, 80));
  const order = Array.from(document.getElementById('category-filter-hover').children).map(e => e.className);
  assert.deepEqual(order, ['filter-section-parametric-id-5', 'filter-section-parametric-id-16']);
  console.log('filters: late #filters found without a separate body observer OK');
}

(async () => {
  await routerTest();
  await cardsTest(false);
  await cardsTest(true);
  await productTest();
  await filtersTest();
  console.log('all v9 tests passed');
})().catch(err => { console.error(err); process.exit(1); });
