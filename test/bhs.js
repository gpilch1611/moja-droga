/* Moja Droga — test sekcji Bahasa (Indonezja)
   Uruchomienie: node test/bhs.js
   1) integralnosc danych: grupy, tlumaczenia PL/EN, linie pantun, unikalne id
   2) render na atrapie DOM: renderBhsHome(), openBhsItem(), licznik prob, mowa */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*\bsrc="(js\/[^"]+\.js)"/g)].map(m => m[1]);
const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));

let errors = 0;
const fail = m => { errors++; console.error('  ✗ ' + m); };
const ok = m => console.log('  ✓ ' + m);

/* ── 1. DANE (js/bhs-data.js w osobnym kontekscie) ── */
console.log('test/bhs.js — sekcja Bahasa: dane + render');
const dctx = vm.createContext({ console });
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'bhs-data.js'), 'utf8'), dctx, { filename: 'js/bhs-data.js' });
const GROUPS = dctx.BHS_GROUPS, L10N = dctx.BHS;
if (!Array.isArray(GROUPS) || GROUPS.length !== 3) fail('oczekiwano 3 grup tresci, jest ' + (GROUPS && GROUPS.length));
else ok('grupy tresci: ' + GROUPS.map(g => g.id + ' (' + g.items.length + ')').join(', '));

const plKeys = Object.keys(L10N.pl), enKeys = Object.keys(L10N.en);
const missEn = plKeys.filter(k => enKeys.indexOf(k) === -1);
const missPl = enKeys.filter(k => plKeys.indexOf(k) === -1);
if (missEn.length || missPl.length) fail('slownik BHS rozjedzie sie PL/EN (brak EN: ' + missEn + ', brak PL: ' + missPl + ')');
else ok('slownik BHS spojny PL/EN (' + plKeys.length + ' kluczy)');

const seen = new Set();
let total = 0;
GROUPS.forEach(g => {
  ['pl', 'en'].forEach(l => {
    if (!g.title[l] || !g.sub[l]) fail('grupa ' + g.id + ': brak title/sub [' + l + ']');
    if (plKeys.indexOf(g.lblKey) === -1) fail('grupa ' + g.id + ': lblKey „' + g.lblKey + '” nie istnieje w slowniku');
  });
  if (g.items.length < 6) fail('grupa ' + g.id + ': tylko ' + g.items.length + ' elementow (min. 6)');
  g.items.forEach(it => {
    total++;
    const tag = g.id + '/' + it.id;
    if (seen.has(tag)) fail('zduplikowane id: ' + tag);
    seen.add(tag);
    if (!it.id || !/^[a-z0-9-]+$/.test(it.id)) fail(tag + ': id musi byc prostym slownem (a-z0-9-)');
    if (!it.idn) fail(tag + ': brak tekstu idn');
    if (!it.ph) fail(tag + ': brak wymowy ph');
    if (typeof it.lvl !== 'number' || it.lvl < 1 || it.lvl > 3) fail(tag + ': zly poziom lvl');
    ['tr', 'note'].forEach(f => ['pl', 'en'].forEach(l => {
      if (!it[f] || !it[f][l]) fail(tag + ': brak ' + f + '.' + l);
    }));
    if (g.id === 'pantun' && (it.idn.match(/\n/g) || []).length !== 3) fail(tag + ': pantun powinien miec 4 linie');
    if (g.id === 'idiom' && (!it.lit || !it.lit.pl || !it.lit.en)) fail(tag + ': idiomy wymaga lit.pl / lit.en');
  });
});
if (dctx.BHS_TOTAL !== total) fail('BHS_TOTAL = ' + dctx.BHS_TOTAL + ', a elementow jest ' + total);

/* ── 2. RENDER NA ATRAPIE DOM (nowy HTML, wszystkie skryty) ── */
function mkClassList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach(x => set.add(x)),
    remove: (...c) => c.forEach(x => set.delete(x)),
    toggle: (c, on) => { const v = on === undefined ? !set.has(c) : !!on; v ? set.add(c) : set.delete(c); return v; },
    contains: c => set.has(c)
  };
}
function mkEl(tag, id) {
  const el = {
    tagName: (tag || 'div').toUpperCase(), id: id || '', children: [], hidden: false, scrollTop: 0,
    textContent: '', value: '', className: '', title: '', disabled: false, parentNode: null,
    style: { setProperty: () => {}, removeProperty: () => {} }, dataset: {}, classList: mkClassList(),
    _h: {}, addEventListener(t, h) { (el._h[t] = el._h[t] || []).push(h); }, removeEventListener: () => {},
    appendChild(c) { el.children.push(c); c.parentNode = el; return c; },
    insertBefore(c) { el.children.unshift(c); c.parentNode = el; return c; },
    remove: () => {}, setAttribute: () => {}, getAttribute: () => null, removeAttribute: () => {},
    querySelector: () => mkEl('span'), querySelectorAll: () => [], closest: () => null,
    contains: () => false, focus: () => {}, select: () => {},
    click() { (el._h.click || []).forEach(h => h({ target: el, preventDefault: () => {}, key: '' })); },
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 320, height: 100 })
  };
  let htmlSrc = '';
  Object.defineProperty(el, 'innerHTML', {
    get: () => htmlSrc,
    set: v => { htmlSrc = String(v); if (htmlSrc === '') el.children.length = 0; }
  });
  return el;
}
const byId = new Map();
const mk = id => {
  if (!byId.has(id)) byId.set(id, mkEl('div', id));
  const el = byId.get(id);
  el.parentNode = el.parentNode || mkEl('div');
  return el;
};
const timers = [];
const store = {};
const Utt = function (t) { this.text = t; };
const spoken = [];
const document = {
  documentElement: mkEl('html'), body: mkEl('body'), title: '',
  getElementById: id => (htmlIds.has(id) ? mk(id) : null),
  querySelector: () => null, querySelectorAll: () => [],
  createElement: t => mkEl(t), createDocumentFragment: () => mkEl('fragment'),
  createTextNode: t => ({ nodeType: 3, textContent: String(t), appendChild: () => {} }),
  addEventListener: () => {}, removeEventListener: () => {},
  execCommand: () => true, hidden: false, visibilityState: 'visible'
};
const win = {
  document, localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  setTimeout: (fn, ms) => { timers.push({ fn, ms: ms || 0 }); return timers.length; },
  clearTimeout: () => {}, clearInterval: () => {}, setInterval: () => 0,
  navigator: { vibrate: () => true, clipboard: null },
  location: { search: '', href: 'http://localhost/index.html', reload: () => {} },
  speechSynthesis: { speak: u => spoken.push(u), cancel: () => {}, getVoices: () => [{ lang: 'id-ID', name: 'stub' }] },
  SpeechSynthesisUtterance: Utt,
  matchMedia: () => ({ matches: false, addEventListener: () => {}, addListener: () => {} }),
  Intl, URLSearchParams, JSON, Math, Date, String, Number, Array, Object, Promise, isFinite, isNaN, parseInt, parseFloat, Set, Map,
  console: { log: () => {}, warn: () => {}, error: () => {} },
  fetch: () => Promise.resolve({ text: () => Promise.resolve('') }),
  MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; this.takeRecords = () => []; }
};
win.window = win; win.self = win; win.globalThis = win; win.addEventListener = () => {}; win.removeEventListener = () => {};
const ctx = vm.createContext(win);
scripts.forEach(rel => {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel }); }
  catch (e) { fail('blad ladowania ' + rel + ': ' + e.message); }
});
ok('skryty wczytane na atrapie DOM: ' + scripts.length + ' plikow');
function drain(maxMs) {
  let n = 0;
  while (timers.length && n++ < 300) {
    const t = timers.shift();
    if (t.ms <= maxMs) { try { t.fn(); } catch (e) { fail('setTimeout: ' + e.message); } }
  }
}

/* ── 3. ZACHOWANIE SEKCJI ── */
ok('dane kompletne, BHS_TOTAL = ' + total);
function find(el, cls) {
  if (String(el.className || '').split(' ').indexOf(cls) > -1) return el;
  for (const c of (el.children || [])) { const r = find(c, cls); if (r) return r; }
  return null;
}
const lvlCount = (gid, n) => GROUPS.find(g => g.id === gid).items.filter(i => !n || i.lvl === n).length;

vm.runInContext("ST.sect='bhs';ST.bhsGroup='twist';ST.bhsLvl=0;renderBhsHome();", ctx);drain(400);
const list = byId.get('b-itemList'), nTwist = GROUPS[0].items.length;
if (!list || list.children.length !== nTwist + 1) fail('renderBhsHome: ' + (list ? list.children.length : 0) + ' elementow, byc ma ' + (nTwist + 1) + ' (kartka wstepna + wiersze)');
else ok('renderBhsHome: kartka wstepna + ' + nTwist + ' wierszy listy');
if (!find(list, 'bhs-intro')) fail('brak kartki wstepnej tlumaczacej grupe');
else ok('kartka wstepna: „' + find(list, 'bhs-intro').textContent.slice(0, 40) + '…”');
const firstTtl = list.children[1].children[1].children[0].textContent;
if (/🌱|🌶️|🔥|Lekkie|Srednie|Ogniste/.test(firstTtl)) fail('w tytule wiersza zostal poziom: „' + firstTtl + '”');
else ok('tytul wiersza bez poziomu: „' + firstTtl + '”');
const cAll = byId.get('bLvl-0'), cE = byId.get('bLvl-1');
if (!cAll || cAll.children.length !== 2 || cAll.children[0].textContent !== L10N.pl.lvlAll) fail('chip „Wszystkie” zle zbudowany');
else ok('sitko: „' + cAll.children[0].textContent + ' ' + cAll.children[1].textContent + '” · „' + cE.children[0].textContent + ' ' + cE.children[1].textContent + '”');
const nEasy = lvlCount('twist', 1);
cE.click();drain(400);
if (vm.runInContext('ST.bhsLvl', ctx) !== 1) fail('klik w sitko nie ustawil ST.bhsLvl');
else if (list.children.length !== nEasy + 1) fail('po filtrze 🌱: ' + list.children.length + ' elementow, byc ma ' + (nEasy + 1));
else ok('klik w sitko 🌱 → ' + nEasy + ' lekkich w liscie · naglowek: „' + byId.get('b-listHdr').textContent + '”');
if (find(list, 'bhs-row').children[2].hidden !== true) fail('przy wybranym sitku emotka poziomu ma byc ukryta');
else ok('przy wybranym sitku emotka poziomu ukryta');
byId.get('bLvl-3').click();drain(400);
if (list.children.length !== lvlCount('twist', 3) + 1) fail('filtr 🔥 w lamancach: ' + list.children.length + ' elementow, byc ma ' + (lvlCount('twist', 3) + 1));
else {
  vm.runInContext("switchBhsGroup('pantun')", ctx);drain(400);
  const empty = find(list, 'bhs-empty');
  if (!empty || list.children.length !== 2) fail('pantun z filtrem 🔥 (0 elementow): ' + list.children.length + ' elementow, ma byc wstep + kartka pustego stanu');
  else if (!byId.get('bLvl-3').disabled) fail('chip 🔥 bez elementow powinien byc zablokowany');
  else ok('pusty stan (pantun × 🔥): „' + empty.textContent.trim().slice(0, 44) + '…” · chip 🔥 zablokowany');
  vm.runInContext("switchBhsGroup('twist')", ctx);drain(400);
}
byId.get('bLvl-0').click();drain(400);
if (list.children.length !== nTwist + 1) fail('powrot do „Wszystkie” nie przywrócil listy');
else ok('powrot do 🍃 Wszystkie → znow ' + nTwist + ' wierszy');
const grp = byId.get('bStGrp').textContent;
if (!/^\d+\/\d+$/.test(grp)) fail('licznik grupy ma format „' + grp + '”');
else ok('licznik grupy: ' + grp + ' · pierscien: ' + byId.get('bStAll').textContent + ' · prob: ' + byId.get('bStTry').textContent);
if (byId.get('bTab-idiom').textContent !== L10N.pl.tabIdiom) fail('etykieta zakladki idiom: „' + byId.get('bTab-idiom').textContent + '”');
else ok('zakladki grup tlumaczone: ' + byId.get('bTab-twist').textContent + ' / ' + byId.get('bTab-pantun').textContent + ' / ' + byId.get('bTab-idiom').textContent);

/* pantun: kartka tlumaczaca + rym a-b-a-b w karcie */
vm.runInContext("switchBhsGroup('pantun')", ctx);drain(400);
if (!find(list, 'bhs-what')) fail('na grupie pantun brak kartki tlumaczacej czym jest pantun');
else ok('kartka tlumaczaca: „' + find(list, 'bhs-what').children[0].textContent + '”');
if (byId.get('bInfoBtn').hidden !== true) fail('przy otwartej kartce ❓ ma byc ukryte');
find(list, 'bhs-what-btn').click();drain(400);
if (vm.runInContext('ST.bhsInfo', ctx) !== 1) fail('klik „Jasne” nie zapisal ST.bhsInfo');
else if (find(list, 'bhs-what') || !find(list, 'bhs-intro')) fail('po zamkneciu ma zostac cienki wstep, nie pelna kartka');
else if (byId.get('bInfoBtn').hidden !== false) fail('po zamkneciu kartki ❓ ma byc widoczne');
else ok('„' + L10N.pl.pantunOk + '” → kartka zwinieta w jeden wiersz, ❓ w naglowku');
byId.get('bInfoBtn').click();drain(400);
if (!find(list, 'bhs-what')) fail('❓ nie przywrocilo kartki tlumaczacej');
else ok('❓ przywraca tlumaczenie pantun');

const key0 = vm.runInContext('(function(){var g=BHS_GROUPS[1];openBhsItem(g.items[0],bhsKey(g.id,g.items[0].id),g.id);return bhsKey(g.id,g.items[0].id);})()', ctx);drain(400);
const card = byId.get('b-itemScroll');
if (!card || card.children.length < 5) fail('openBhsItem: karta ma tylko ' + (card ? card.children.length : 0) + ' sekcji');
else ok('karta pantun: ' + card.children.length + ' sekcji (tekst tlumaczenie, przyklad, legenda)');
const txt = find(card, 'bhs-text');
if (!txt || txt.children.length !== 4) fail('pantun ma ' + (txt ? txt.children.length : 0) + ' wersow, byc ma 4');
else {
  const letters = txt.children.map(ln => ln.children[0] ? ln.children[0].textContent : '?').join('');
  if (letters !== 'abab') fail('literki rymu: „' + letters + '”, byc ma „abab”');
  else ok('wersy oznaczone rymem ' + letters + ' · legenda: „' + (find(card, 'bhs-legend') || { textContent: '?' }).textContent + '”');
}
if (find(card, 'bhs-lvl')) fail('w karcie zostala etykieta poziomu trudnosci');
else ok('w karcie brak etykiety poziomu — zostaje tylko w sitku');

const n1 = vm.runInContext('bhsBumpTry("' + key0 + '")', ctx);
const n2 = vm.runInContext('bhsBumpTry("' + key0 + '")', ctx);
if (n1 !== 1 || n2 !== 2) fail('licznik prob zwrocil ' + n1 + ' i ' + n2);
else ok('licznik prob: 1 → 2, w localStorage: ' + (/bhsTry/.test(store.mdv4 || '') ? 'zapisany' : 'BRAK'));

if (!vm.runInContext('bhsSpeak("Kuku kaki kakekku kaku",0.95,null)', ctx) || !spoken.length) fail('bhsSpeak nie wywolal speechSynthesis.speak()');
else ok('bhsSpeak: speak() wywolane (lang=' + spoken[0].lang + ', rate=' + spoken[0].rate + ')');
const before = spoken.length;
vm.runInContext('(function(){var b={textContent:"Trening",addEventListener:function(){}};bhsDrill("Tes", "k", b);})()', ctx);
if (spoken.length <= before) fail('bhsDrill nie wystawil zadnego speak()');
else ok('bhsDrill: trening 3× wystartowal (rate=' + spoken[spoken.length - 1].rate + ')');

vm.runInContext('switchBhsGroup("idiom")', ctx);drain(400);
const nIdiom = GROUPS[2].items.length;
if (list.children.length !== nIdiom + 1) fail('switchBhsGroup: ' + list.children.length + ' elementow, byc ma ' + (nIdiom + 1));
else ok('switchBhsGroup: lista „Idiomy” = ' + list.children.length + ' wierszy (ST.bhsGroup=' + vm.runInContext('ST.bhsGroup', ctx) + ')');

vm.runInContext('setLang("en");renderBhsHome();', ctx);drain(400);
const ttl = byId.get('b-homeTitle').textContent;
if (ttl !== L10N.en.title) fail('po zmianie jezyka tytul = „' + ttl + '”');
else ok('przelaczenie jezyka PL → EN: tytul „' + ttl + '”, nawigacja „' + byId.get('bnBhsLbl').textContent + '”');

vm.runInContext('ST.done[bhsKey("idiom",BHS_GROUPS[2].items[0].id)]=true;renderBhsHome();refreshP&&refreshP();', ctx);drain(400);
const grp2 = byId.get('bStGrp').textContent;
if (!/^1\/\d+$/.test(grp2)) fail('po odhaczeniu licznik = „' + grp2 + '”');
else ok('odhaczenie elementu: licznik grupy ' + grp + ' → ' + grp2);

/* ── 4. ODPORNOŚĆ NA REGRESJĘ WYGLĄDU I BRUDNY STAN ── */
const css = fs.readFileSync('css/style.css', 'utf8');
const bhsSrc = fs.readFileSync('js/bhs.js', 'utf8');
if (/className='item-row|className="item-row|item-title/.test(bhsSrc)) fail('Bahasa znowu uzywa wspolnej listy z sekcji Islam (.item-row/.item-title)');
else ok('lista Bahasa na wlasnych klasach (.bhs-row), nie na .item-row z Islamu');
const needCss = ['.bhs-lvls{', '.bhs-lv{', '.bhs-lv.on{', '.bhs-row{', '.bhs-row-t{', '.bhs-what{', '.bhs-rh{', '.bhs-rh-a{', '.bhs-legend{', '.bhs-empty{', '.bhs-info-btn{', '.bhs-intro{'];
const missing = needCss.filter(s => css.indexOf(s) < 0);
if (missing.length) fail('w CSS brakuje regul: ' + missing.join(', '));
else ok('wszystkie ' + needCss.length + ' regul CSS dla nowego UI na miejscu');
const a = css.indexOf('.bhs-hdr{'), z = css.indexOf('/* ── BOTTOM NAV');
const bhsCss = css.slice(a, z > a ? z : undefined);
if (/color:\s*#(fff|ffffff)\b/i.test(bhsCss)) fail('w bloku Bahasa zostalo sztywne color:#fff — w dark mode to kontrast ~1.8:1');
else ok('blok Bahasa (wiersze ' + css.slice(0, a).split('\n').length + '–' + css.slice(0, z).split('\n').length + ') bez sztywnego #fff — wszystko przez --on-accent');
const s9 = vm.runInContext('(function(){var s=sanitizeState({bhsLvl:9,bhsInfo:7,done:[]});return [s.bhsLvl,s.bhsInfo,JSON.stringify(s.done)].join("|");})()', ctx);
if (s9 !== '0|1|{}') fail('brudny stan dal „' + s9 + '”, oczekiwano „0|1|{}”');
else ok('brudny stan po sanitizacji: bhsLvl 9 → 0 · bhsInfo 7 → 1 · done [] → {}');
byId.get('bLvl-2').click();drain(200);
if (!/"bhsLvl":2/.test(store.mdv4 || '')) fail('klik w chip nie zapisal poziomu: ' + (store.mdv4 || '(pusty)').slice(0, 70));
else ok('poziom zapisany w localStorage (\"bhsLvl\":2) · klucz \"bhsInfo\": ' + (/"bhsInfo":/.test(store.mdv4) ? 'tak' : 'NIE'));

console.log('');
if (errors) { console.error('PORAZKA: ' + errors + ' problem(ow)'); process.exit(1); }
console.log('WSZYSTKO OK');