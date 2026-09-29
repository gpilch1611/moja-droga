/* Moja Droga — stan aplikacji: storage (mdv4), motyw, skala, sekcja, widoki, scroll, toast */
'use strict';

/* ══════════════════════════════
   STATE & STORAGE (versioned)
══════════════════════════════ */
var LS_KEY='mdv4',LS_LEGACY='mdv3',DATA_VER=1;
var DEF={v:DATA_VER,sect:'islam',lang:'pl',theme:'light',scale:'1',cityId:'krakow',sortReversed:false,engLevel:'b1',pvVer:'2',bhsGroup:'twist',bhsLvl:0,bhsInfo:0,bhsTry:{},done:{},lastEng:null,act:{},bestStreak:0,prayers:{},seenWiggle:false,milestones:{},lastExport:0,wakeLock:false,saverDay:''};
function pick(v,allowed,fallback){v=String(v);return allowed.indexOf(v)>-1?v:fallback;}
function sanitizeState(s){
  s=(s&&typeof s==='object')?s:{};
  var st=Object.assign({},DEF,s);
  st.lang=pick(st.lang,['pl','en'],'pl');
  st.theme=pick(st.theme,['light','dark'],'light');
  st.scale=pick(st.scale,['0.85','1','1.2'],'1');
  st.engLevel=pick(st.engLevel,['b1','b2'],'b1');
  st.pvVer=pick(st.pvVer,['2','3','4'],'2');
  st.sect=pick(st.sect,['islam','eng','wed','bhs'],'islam');
  st.bhsGroup=pick(st.bhsGroup,['twist','pantun','idiom'],'twist');
  st.bhsLvl=(st.bhsLvl===1||st.bhsLvl===2||st.bhsLvl===3)?st.bhsLvl:0;
  st.bhsInfo=st.bhsInfo?1:0;
  if(!st.bhsTry||typeof st.bhsTry!=='object'||Array.isArray(st.bhsTry))st.bhsTry={};
  if(typeof st.cityId!=='string')st.cityId='krakow';
  if(!st.done||typeof st.done!=='object'||Array.isArray(st.done))st.done={};
  if(!st.lastEng||typeof st.lastEng!=='object')st.lastEng=null;
  if(!st.act||typeof st.act!=='object'||Array.isArray(st.act))st.act={};
  if(!st.milestones||typeof st.milestones!=='object'||Array.isArray(st.milestones))st.milestones={};
  st.bestStreak=(typeof st.bestStreak==='number'&&isFinite(st.bestStreak)&&st.bestStreak>=0)?Math.floor(st.bestStreak):0;
  st.seenWiggle=!!st.seenWiggle;
  if(!st.prayers||typeof st.prayers!=='object'||Array.isArray(st.prayers))st.prayers={};
  for(var pk in st.prayers){
    var pa=Array.isArray(st.prayers[pk])?st.prayers[pk].filter(function(x,xi,xa){return['fajr','dhuhr','asr','maghrib','isha'].indexOf(x)>-1&&xa.indexOf(x)===xi;}):[];
    if(pa.length)st.prayers[pk]=pa.slice(0,5);else delete st.prayers[pk];
  }
  st.sortReversed=!!st.sortReversed;
  st.lastExport=(typeof st.lastExport==='number'&&isFinite(st.lastExport)&&st.lastExport>0)?st.lastExport:0;
  st.wakeLock=!!st.wakeLock;
  if(typeof st.saverDay!=='string')st.saverDay='';
  st.v=DATA_VER;
  return st;
}
function loadState(){
  var raw=null;
  try{raw=localStorage.getItem(LS_KEY)||localStorage.getItem(LS_LEGACY);}catch(e){}
  var parsed=null;
  if(raw){try{parsed=JSON.parse(raw);}catch(e){parsed=null;}}
  return sanitizeState(parsed);
}
var ST=loadState();
var saveErrShown=false;
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(ST));}catch(e){if(!saveErrShown){saveErrShown=true;if(typeof it==='function')toast(it('saveErr'),'err');}}}

var APP=document.getElementById('app');

function resolvedTheme(){return ST.theme==='dark'?'dark':'light';}
function applyMeta(){var d=resolvedTheme()==='dark',m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',ST.sect==='eng'?(d?'#0D1117':'#F5F8FD'):ST.sect==='wed'?(d?'#1E1018':'#FDF0F5'):ST.sect==='bhs'?(d?'#0B1A17':'#F0F7F3'):(d?'#0E1C18':'#F4EFE6'));}
function updateThemeBtns(){var ico=ST.theme==='dark'?'🌙':'☀';var ib=document.getElementById('iThemeBtn'),eb=document.getElementById('eThemeBtn'),wb=document.getElementById('wThemeBtn'),bb=document.getElementById('bThemeBtn');if(ib)ib.textContent=ico;if(eb)eb.textContent=ico;if(wb)wb.textContent=ico;if(bb)bb.textContent=ico;}
function applyTheme(){document.documentElement.setAttribute('data-theme',resolvedTheme());applyMeta();updateThemeBtns();}
applyTheme();

function applyScale(){
  document.documentElement.style.setProperty('--scale',ST.scale);
  document.querySelectorAll('.sz-btn').forEach(function(b){
    b.classList.toggle('on',b.dataset.sc===ST.scale);
    b.style.fontSize=b.dataset.sc==='0.85'?'10px':b.dataset.sc==='1'?'12px':'14px';
  });
}
applyScale();

function applySect(){
  APP.setAttribute('data-sect',ST.sect);
  document.documentElement.setAttribute('data-sect',ST.sect);
  applyMeta();
  /* guard: gdy HTML pochodzi ze starszej wersji (cache), elementy moga nie istniec */
  [['bnIslam','islam'],['bnEng','eng'],['bnWed','wed'],['bnBhs','bhs']].forEach(function(p){
    var b=document.getElementById(p[0]);if(!b)return;
    b.classList.toggle('on',ST.sect===p[1]);
    b.setAttribute('aria-current',ST.sect===p[1]?'page':'false');
  });
}
applySect();

function applyLangChrome(){
  var el=document.getElementById('bnEngLbl');if(el)el.textContent=ST.lang==='pl'?'Angielski':'English';
  var bl=document.getElementById('bnBhsLbl');if(bl)bl.textContent=ST.lang==='pl'?'Bahasa':'Indo';
  document.title=IS[ST.lang].appTitle;
}

var toastEl=null,toastT=null;
/* type: 'ok' (sukces), 'err' (blad) lub brak (neutralny) */
function toast(msg,type){
  if(!toastEl){
    toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');
    toastEl.innerHTML='<span class="toast-ico" aria-hidden="true"></span><span class="toast-txt"></span>';
    document.body.appendChild(toastEl);
  }
  toastEl.querySelector('.toast-ico').textContent=type==='ok'?'✓':type==='err'?'!':'';
  toastEl.querySelector('.toast-ico').hidden=!type;
  toastEl.querySelector('.toast-txt').textContent=msg;
  toastEl.classList.remove('ok','err');
  if(type==='ok')toastEl.classList.add('ok');
  else if(type==='err')toastEl.classList.add('err');
  toastEl.classList.add('show');
  clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('show');},1600);
}

var VIEWS=['vi-home','vi-list','vi-letters','vi-prayer','ve-home','ve-topic','ve-item','vw-home','vb-home','vb-item'];
var VIEW_SCROLL={};
var RESTORE_VIEWS={'vi-home':1,'ve-home':1,'ve-topic':1,'vw-home':1,'vb-home':1};
function viewScroller(id){var v=document.getElementById(id);return v?v.querySelector('.entry-list,.detail-scroll,.pscroll,.id-scroll,.wed-scroll,.bhs-scroll'):null;}
var raf=(typeof requestAnimationFrame==='function')?requestAnimationFrame:function(f){return setTimeout(f,0);};
/* dir: 'fwd' = w glab (wsuwa z prawej), 'back' = powrot (wsuwa z lewej), brak = fade z dolu */
function showV(id,dir){
  var cur=currentView();
  if(cur&&cur!==id){var sc=viewScroller(cur);if(sc)VIEW_SCROLL[cur]=sc.scrollTop;}
  if(!document.getElementById(id)){ /* widok z nowszej wersji, a HTML z cache — nie wywalaj aplikacji */
    id=document.getElementById('vi-home')?'vi-home':(document.getElementById('ve-home')?'ve-home':id);
  }
  VIEWS.forEach(function(v){
    var el=document.getElementById(v),on=v===id;
    if(!el)return;
    el.classList.remove('v-fwd','v-back');
    el.classList.toggle('active',on);
    if(on&&dir==='fwd')el.classList.add('v-fwd');
    else if(on&&dir==='back')el.classList.add('v-back');
  });
  var y=(RESTORE_VIEWS[id]&&VIEW_SCROLL[id]!==undefined)?VIEW_SCROLL[id]:0;
  raf(function(){var t=viewScroller(id);if(t)t.scrollTop=y;});
}
function currentView(){var a=document.querySelector('.view.active');return a?a.id:null;}

/* Central re-render — used after language change so detail views update too */
var curIslamEntry=null;
function rerender(){
  applyScale();
  applyLangChrome();
  syncLangBtns();
  var v=currentView();
  if(v==='vi-home'){renderIslam();refreshP();}
  else if(v==='vi-list'){if(curIslamEntry)openIslamList(curIslamEntry);refreshP();}
  else if(v==='vi-letters'){openIslamLetters();refreshP();}
  else if(v==='vi-prayer'){openIslamPrayer();refreshP();}
  else if(v==='ve-home'){renderEngHome();}
  else if(v==='ve-topic'){if(curEngTopic)openEngTopic(curEngTopic.id);}
  else if(v==='ve-item'){if(curEngItemData)openEngItem(curEngItemData.item,curEngItemData.key);}
  else if(v==='vw-home'){if(typeof renderWedding==='function')renderWedding();}
  else if(v==='vb-home'){if(typeof renderBhsHome==='function')renderBhsHome();}
  else if(v==='vb-item'){if(typeof openBhsItem==='function'&&typeof curBhsItemData!=='undefined'&&curBhsItemData)openBhsItem(curBhsItemData.item,curBhsItemData.key,curBhsItemData.gid);}
}
function setLang(l){ST.lang=l;save();document.documentElement.setAttribute('lang',l);rerender();}
function toggleLang(){setLang(ST.lang==='pl'?'en':'pl');}
function syncLangBtns(){
  var cur=ST.lang==='pl'?'PL':'EN';
  ['iLangBtn','eLangBtn','wLangBtn','bLangBtn'].forEach(function(id){
    var b=document.getElementById(id);
    if(!b)return;
    b.textContent=cur;
    b.classList.toggle('en',ST.lang==='en');
  });
}


