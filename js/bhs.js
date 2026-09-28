/* Moja Droga — sekcja Bahasa (Indonezja): render list, karty tekstu, mowa id-ID.
   Wszystkie elementy sa sprawdzane przez if — aplikacja musi dzialac takze,
   gdy HTML pochodzi ze starszej wersji (cache) i nie ma jeszcze tej zalozki. */
'use strict';

/* ══════════════════════════════
   BAHASA — POMOCNIKI
══════════════════════════════ */
var curBhsItemData=null; /* {item, key, gid} — do przemalowania po zmianie jezyka */
var bhsTryEl=null;       /* licznik prob w karcie (element tworzony dynamicznie) */
var bhsListScroll=0;

function bhsTabKey(gid){return gid==='pantun'?'tabPantun':gid==='idiom'?'tabIdiom':'tabTwist';}
function bhsStats(gid){
  var g=bhsGroup(gid),d=0;
  for(var i=0;i<g.items.length;i++){if(ST.done[bhsKey(g.id,g.items[i].id)])d++;}
  return {done:d,total:g.items.length};
}
function bhsTryN(key){var t=ST.bhsTry;return (t&&typeof t[key]==='number'&&isFinite(t[key]))?t[key]:0;}
function bhsTryAll(){var n=0,t=ST.bhsTry||{};for(var k in t){if(typeof t[k]==='number'&&isFinite(t[k]))n+=t[k];}return n;}
/* licznik prob + zabawa: co kilka prob aplikacja zagaduje */
function bhsBumpTry(key){
  if(!key)return 0;
  if(!ST.bhsTry||typeof ST.bhsTry!=='object'||Array.isArray(ST.bhsTry))ST.bhsTry={};
  var n=bhsTryN(key)+1;ST.bhsTry[key]=n;save();
  if(n===3)toast(bt('try3'));
  else if(n===5)toast(bt('try5'));
  else if(n===10)toast(bt('try10'));
  if(bhsTryEl)bhsTryEl.textContent=String(n);
  return n;
}
/* pierwsza linia tekstu (pantun ma cztery) */
function bhsLine1(s){var p=String(s||'').split('\n');return p[0]||'';}
function bhsPlain(s){return String(s||'').replace(/\n+/g,' — ');}

/* ══════════════════════════════
   BAHASA — WIDOK GLÓWNY
══════════════════════════════ */
function renderBhsHome(){
  var list=document.getElementById('b-itemList');
  if(!list)return; /* starszy HTML bez tej zalozki */
  syncLangBtns();
  var pill=document.getElementById('bSzPill');
  if(pill)pill.querySelectorAll('.sz-btn').forEach(function(b){
    b.classList.toggle('on',b.dataset.sc===ST.scale);
    b.style.fontSize=b.dataset.sc==='0.85'?'10px':b.dataset.sc==='1'?'12px':'14px';
  });
  var ttl=document.getElementById('b-homeTitle'),sub=document.getElementById('b-homeSub');
  if(ttl)ttl.textContent=bt('title');
  if(sub)sub.textContent=bt('sub');
  /* trzy zakładki grup */
  var gid=ST.bhsGroup||'twist';
  BHS_GROUPS.forEach(function(g){
    var b=document.getElementById('bTab-'+g.id);if(!b)return;
    var on=g.id===gid;
    b.classList.toggle('on',on);
    b.setAttribute('aria-pressed',on?'true':'false');
    b.textContent=bt(bhsTabKey(g.id));
  });
  var g=bhsGroup(gid),s=bhsStats(g.id);
  var hdr=document.getElementById('b-listHdr');
  if(hdr)hdr.textContent=bt('listHdr')+' · '+g.title[ST.lang];
  var rnd=document.getElementById('bRndBtn');
  if(rnd)rnd.textContent='🎲 '+bt('rnd');
  /* statystyki: w grupie / wszystkie proby / laczny pierscien */
  var sd=document.getElementById('bStGrp'),ld=document.getElementById('bLblGrp');
  if(sd)sd.textContent=s.done+'/'+s.total;
  if(ld)ld.textContent=g.title[ST.lang];
  var st=document.getElementById('bStTry'),lt=document.getElementById('bLblTry');
  if(st)st.textContent=String(bhsTryAll());
  if(lt)lt.textContent=bt('stTry');
  var pct=BHS_TOTAL?bhsDoneAll()/BHS_TOTAL:0;
  var sa=document.getElementById('bStAll'),la=document.getElementById('bLblAll'),ring=document.getElementById('bRingFg');
  if(sa)sa.textContent=Math.round(pct*100)+'%';
  if(la)la.textContent=bt('stAll');
  if(ring){ring.style.strokeDasharray='100.53';ring.style.strokeDashoffset=(100.53*(1-pct)).toFixed(1);}
  renderBhsList();
}
function bhsDoneAll(){
  var n=0;
  for(var i=0;i<BHS_GROUPS.length;i++){
    var g=BHS_GROUPS[i];
    for(var j=0;j<g.items.length;j++){if(ST.done[bhsKey(g.id,g.items[j].id)])n++;}
  }
  return n;
}
/* lista biezacej grupy: row = tekst ID + tlumaczenie + poziom trudnosci */
function renderBhsList(){
  var list=document.getElementById('b-itemList');
  if(!list)return;
  var gid=ST.bhsGroup||'twist',g=bhsGroup(gid);
  list.innerHTML='';
  g.items.forEach(function(item){
    var ky=bhsKey(g.id,item.id);
    var row=document.createElement('div');
    row.className='item-row';row.setAttribute('role','button');row.setAttribute('tabindex','0');
    row.setAttribute('aria-label',bhsPlain(item.idn));
    var chk=document.createElement('span');chk.className='i-chk';chk.setAttribute('aria-hidden','true');
    if(typeof setChk==='function')setChk(chk,!!ST.done[ky]);
    var bd=document.createElement('div');bd.className='i-body';
    var t=document.createElement('div');t.className='i-ttl';
    t.textContent=blv(item.lvl)+'  '+bhsLine1(item.idn)+(item.idn.indexOf('\n')>-1?' …':'');
    var d=document.createElement('div');d.className='i-desc';
    d.textContent=(item.tr&&item.tr[ST.lang])?bhsLine1(item.tr[ST.lang]):'';
    bd.appendChild(t);bd.appendChild(d);
    var ar=document.createElement('span');ar.className='i-arr';ar.textContent='›';
    row.appendChild(chk);row.appendChild(bd);row.appendChild(ar);
    row.addEventListener('click',function(){bhsListScroll=list.scrollTop;openBhsItem(item,ky,g.id);});
    row.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();bhsListScroll=list.scrollTop;openBhsItem(item,ky,g.id);}
    });
    list.appendChild(row);
  });
}
/* przelaczenie grupy z crossfade (jak B1/B2 w angielskim) */
function switchBhsGroup(gid){
  if(ST.bhsGroup===gid)return;
  ST.bhsGroup=gid;save();
  var el=document.getElementById('b-itemList');
  if(el)el.classList.add('xfade');
  if(typeof reducedMotion==='function'&&reducedMotion()){renderBhsHome();return;}
  if(el)el.classList.add('out');
  setTimeout(function(){renderBhsHome();if(el)el.classList.remove('out');},120);
}

/* ══════════════════════════════
   BAHASA — KARTA TEKSTU
══════════════════════════════ */
function bhsLbl(txt){var d=document.createElement('div');d.className='bhs-lbl';d.textContent=txt;return d;}
function bhsBtn(txt,ghost){
  var b=document.createElement('button');
  b.type='button';b.className='bhs-btn'+(ghost?' bhs-ghost':'');b.textContent=txt;
  return b;
}
/* wiele linii tekstu bez innerHTML (br = nowy wiersz) */
function bhsLines(el,s){
  var parts=String(s===undefined||s===null?'':s).split('\n');
  for(var i=0;i<parts.length;i++){
    if(i)el.appendChild(document.createElement('br'));
    var sp=document.createElement('span');sp.textContent=parts[i];el.appendChild(sp);
  }
}
function openBhsItem(item,ky,gid){
  var scroll=document.getElementById('b-itemScroll');
  if(!scroll)return; /* starszy HTML */
  var g=bhsGroup(gid||ST.bhsGroup);
  curBhsItemData={item:item,key:ky,gid:g.id};
  var top=document.getElementById('b-itemTopTtl');
  if(top)top.textContent=g.title[ST.lang];
  var pb=document.getElementById('pbarBitem');
  if(pb){var gs=bhsStats(g.id);pb.style.width=(gs.total?Math.round(gs.done/gs.total*100):0)+'%';}
  scroll.innerHTML='';scroll.scrollTop=0;bhsTryEl=null;

  /* kartka „liść bananowca" z tekstem i przyciskami mowy */
  var card=document.createElement('section');card.className='bhs-card';card.setAttribute('aria-label',bt('idLbl'));
  card.appendChild(bhsLbl('🇮🇩 '+bt('idLbl')));
  var lvl=document.createElement('span');lvl.className='bhs-lvl';lvl.textContent=blv(item.lvl);card.appendChild(lvl);
  var txt=document.createElement('p');txt.className='bhs-text';txt.setAttribute('lang','id');
  bhsLines(txt,item.idn);
  card.appendChild(txt);
  var btns=document.createElement('div');btns.className='bhs-btns';
  var bRead=bhsBtn('🔊 '+bt('read'),false);
  var bSlow=bhsBtn('🐢 '+bt('slow'),true);
  var bFast=bhsBtn('🐇 '+bt('fast'),true);
  var bDrill=bhsBtn('🔁 '+bt('drill'),true);
  var bCopy=bhsBtn('📋 '+bt('copy'),true);
  btns.appendChild(bRead);btns.appendChild(bSlow);btns.appendChild(bFast);btns.appendChild(bDrill);btns.appendChild(bCopy);
  card.appendChild(btns);
  scroll.appendChild(card);

  /* wymowa po polsku */
  if(item.ph){
    scroll.appendChild(bhsLbl(bt('phLbl')));
    var ph=document.createElement('div');ph.className='bhs-ph';
    bhsLines(ph,item.ph);
    scroll.appendChild(ph);
  }
  /* tlumaczenie */
  scroll.appendChild(bhsLbl(bt('trLbl')));
  var tr=document.createElement('p');tr.className='bhs-tr';tr.setAttribute('lang',ST.lang);
  bhsLines(tr,(item.tr&&item.tr[ST.lang])||'');
  scroll.appendChild(tr);
  /* doslownie (idiomy) */
  if(item.lit&&item.lit[ST.lang]){
    scroll.appendChild(bhsLbl(bt('litLbl')));
    var lit=document.createElement('div');lit.className='id-ex';lit.setAttribute('lang',ST.lang);
    lit.textContent=item.lit[ST.lang];
    scroll.appendChild(lit);
  }
  /* komentarz sekcji */
  if(item.note&&item.note[ST.lang]){
    var tip=document.createElement('div');tip.className='id-tip';
    var th=document.createElement('div');th.className='id-tip-hdr';th.textContent='💡 '+bt(g.lblKey);
    var tp=document.createElement('div');tp.textContent=item.note[ST.lang];
    tip.appendChild(th);tip.appendChild(tp);
    scroll.appendChild(tip);
  }
  /* licznik prob + wskazowka */
  var rowT=document.createElement('div');rowT.className='bhs-try';
  var ico=document.createElement('span');ico.setAttribute('aria-hidden','true');ico.textContent='🔁';
  var num=document.createElement('b');num.textContent=String(bhsTryN(ky));bhsTryEl=num;
  var lblT=document.createElement('span');lblT.textContent=bt('tryLbl');
  var hint=document.createElement('span');hint.className='bhs-hint';hint.textContent=bt('hint');
  rowT.appendChild(ico);rowT.appendChild(num);rowT.appendChild(lblT);rowT.appendChild(hint);
  scroll.appendChild(rowT);

  /* „ogarnąłem to" */
  var doneRow=document.createElement('div');doneRow.className='id-done-row';doneRow.setAttribute('role','checkbox');
  var chk=document.createElement('span');chk.className='i-chk';chk.setAttribute('aria-hidden','true');
  if(typeof setChk==='function')setChk(chk,!!ST.done[ky]);
  var dl=document.createElement('span');dl.className='id-done-lbl';dl.textContent=bt('doneLbl');
  doneRow.appendChild(chk);doneRow.appendChild(dl);
  doneRow.addEventListener('click',function(){
    var now=!ST.done[ky];
    if(now)ST.done[ky]=true;else delete ST.done[ky];
    save();
    if(typeof setChk==='function')setChk(chk,now);
    if(navigator.vibrate)navigator.vibrate(10);
    toast(now?it('doneOn'):it('doneOff'),now?'ok':null);
    if(typeof touchAct==='function')touchAct();
    if(typeof checkDoneMilestones==='function')checkDoneMilestones();
    bhsCheckGroup(g.id);
  });
  scroll.appendChild(doneRow);

  /* mowa: pojedyncze odtworzenie / wolno / szybko / trening 3x */
  bRead.addEventListener('click',function(){if(bhsSpeak(item.idn,0.95,bRead))bhsBumpTry(ky);});
  bSlow.addEventListener('click',function(){if(bhsSpeak(item.idn,0.6,bSlow))bhsBumpTry(ky);});
  bFast.addEventListener('click',function(){if(bhsSpeak(item.idn,1.2,bFast))bhsBumpTry(ky);});
  bDrill.addEventListener('click',function(){bhsDrill(item.idn,ky,bDrill);});
  bCopy.addEventListener('click',function(){if(typeof copyTxt==='function')copyTxt(bhsPlain(item.idn));});

  showV('vb-item','fwd');
}
/* czy cała grupa opanowana — jedna naklejka na grupe */
function bhsCheckGroup(gid){
  var g=bhsGroup(gid),s=bhsStats(g.id);
  if(s.total&&s.done===s.total){
    if(!ST.milestones||typeof ST.milestones!=='object'||Array.isArray(ST.milestones))ST.milestones={};
    var mk='bhsall_'+g.id;
    if(!ST.milestones[mk]){ST.milestones[mk]=1;save();toast(bt('grpDone'),'ok');if(typeof confetti==='function')confetti();}
  }
}

/* ══════════════════════════════
   BAHASA — MOWA (SpeechSynthesis, język id-ID)
══════════════════════════════ */
function bhsVoice(){
  try{
    var vs=window.speechSynthesis.getVoices()||[];
    for(var i=0;i<vs.length;i++){
      var lg=(vs[i].lang||'').toLowerCase().replace('_','-');
      if(lg==='id'||lg.indexOf('id-')===0||lg.indexOf('ind-')===0||lg.indexOf('ms-')===0)return vs[i];
    }
  }catch(e){}
  return null;
}
function bhsCanSpeak(){
  try{return typeof window!=='undefined'&&'speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';}
  catch(e){return false;}
}
function bhsSpeak(text,rate,btn){
  var orig=btn?btn.textContent:'';
  if(!bhsCanSpeak()){toast(bt('noVoice'),'err');return false;}
  try{
    window.speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(bhsPlain(text));
    u.lang='id-ID';u.rate=rate||1;u.pitch=1;
    var v=bhsVoice();if(v)u.voice=v;
    if(btn)btn.textContent='… '+bt('reading');
    u.onend=u.onerror=function(){if(btn)btn.textContent=orig;};
    setTimeout(function(){if(btn&&btn.textContent!==orig)btn.textContent=orig;},12000);
    window.speechSynthesis.speak(u);
    if(navigator.vibrate)navigator.vibrate(10);
    return true;
  }catch(e){toast(bt('noVoice'),'err');if(btn)btn.textContent=orig;return false;}
}
/* trening: trzy przejscia coraz szybciej — jak na lekcji wymowy */
function bhsDrill(text,ky,btn){
  if(!bhsCanSpeak()){toast(bt('noVoice'),'err');return;}
  var orig=btn?btn.textContent:'',rates=[0.65,0.9,1.15],i=0;
  try{
    window.speechSynthesis.cancel();
    function once(){
      try{
        var u=new SpeechSynthesisUtterance(bhsPlain(text));
        u.lang='id-ID';u.rate=rates[i];u.pitch=1;
        var v=bhsVoice();if(v)u.voice=v;
        if(btn)btn.textContent='… '+(i+1)+'/3';
        u.onend=function(){i++;if(i<rates.length)setTimeout(once,340);else{if(btn)btn.textContent=orig;bhsBumpTry(ky);}};
        u.onerror=function(){if(btn)btn.textContent=orig;};
        window.speechSynthesis.speak(u);
      }catch(e){if(btn)btn.textContent=orig;}
    }
    once();
    if(navigator.vibrate)navigator.vibrate(10);
  }catch(e){toast(bt('noVoice'),'err');if(btn)btn.textContent=orig;}
}

/* ══════════════════════════════
   BAHASA — PRZEMALOWANIE I ZDARZENIA
══════════════════════════════ */
/* wywolywane przez toggleLang — trzyma aktualny widok */
function rerenderBhs(){
  if(curBhsItemData&&document.getElementById('b-itemScroll')){
    openBhsItem(curBhsItemData.item,curBhsItemData.key,curBhsItemData.gid);
    return;
  }
  renderBhsHome();
}
(function(){
  var lb=document.getElementById('bLangBtn');if(lb)lb.addEventListener('click',toggleLang);
  var tb=document.getElementById('bThemeBtn');
  if(tb)tb.addEventListener('click',function(){ST.theme=ST.theme==='dark'?'light':'dark';save();applyTheme();});
  var pill=document.getElementById('bSzPill');
  if(pill)pill.querySelectorAll('.sz-btn').forEach(function(b){
    b.addEventListener('click',function(){ST.scale=b.dataset.sc;save();applyScale();});
  });
  var bk=document.getElementById('bBackItem');
  if(bk)bk.addEventListener('click',function(){
    showV('vb-home','back');
    renderBhsHome();
    var list=document.getElementById('b-itemList');
    if(list)list.scrollTop=bhsListScroll;
  });
  BHS_GROUPS.forEach(function(g){
    var b=document.getElementById('bTab-'+g.id);if(!b)return;
    b.addEventListener('click',function(){switchBhsGroup(g.id);});
  });
  var rnd=document.getElementById('bRndBtn');
  if(rnd)rnd.addEventListener('click',function(){
    var g=bhsGroup(ST.bhsGroup);
    if(!g.items.length)return;
    var pick=g.items[Math.floor(Math.random()*g.items.length)];
    openBhsItem(pick,bhsKey(g.id,pick.id),g.id);
  });
})();
