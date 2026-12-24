
(function(){
  var panel=document.getElementById('menu');
  var burger=document.getElementById('menuBtn');
  if(!panel||!burger||panel.classList.contains('cl-panel'))return;
  var cfg={
    knot:{brand:'Knotwise',mark:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 22c6-10 14-14 20-12-1 6-6 12-14 13"/><circle cx="16" cy="16" r="4.5"/><path d="M6 22l-1 5M26 10l1-5"/></svg>',
      groups:[['Learn',[['Try the coach card','#try'],['Lessons and mastery','#lessons']]],
              ['Glasses',[['Why glasses','#why'],['Lens Studio build plan','#build']]],
              ['Proof',[['Proof, sample, not yet','#proof'],['Rope maths and review','#depth']]]],
      plain:['Proof and roadmap','#limits'],
      ctas:[['Try the coach','#try'],['See the Lens plan','#build']]},
    fearless:{brand:'Fearless Ledger',mark:'<svg class="fl-logo" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="flGradPanel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00aeef"/><stop offset=".55" stop-color="#2b4bff"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="13" fill="url(#flGradPanel)"/><path d="M24 9l10 3.4V22c0 7-4.2 12.3-10 15-5.8-2.7-10-8-10-15v-9.6z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M18.5 19h11M18.5 24h11M18.5 29h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
      groups:[['Scoring',[['Scoring weights','#weights'],['Ban targets and risk','#depth']]],
              ['Planner',[['Draft planner','#planner'],['Pool cliffs','#pools']]],
              ['Series',[['Series projection','#projection'],['Coach data','#coachdata']]],
              ['Coach',[['Coach brief','#brief']]]],
      plain:['Method, proof and roadmap','#method'],
      ctas:[['Start planning','#weights'],['Read the method','#method']]}
  };
  var key=document.title.toLowerCase().indexOf('knotwise')>-1?'knot':'fearless';
  var c=cfg[key];
  document.body.classList.remove('navstyle-bold','navstyle-brex');
  document.body.classList.add('cl-nav');
  var word=burger.querySelector('.navstyle-menuword'); if(word)word.remove();
  /* Panel must live at body level: inside the blurred sticky header its
     fixed positioning is trapped against the header at the document top,
     so opening it down the page left it sitting at the top (DoN, 24 Dec). */
  document.body.appendChild(panel);
  panel.classList.add('cl-panel');
  panel.setAttribute('aria-label','Main');
  var chev='<svg class="cl-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
  var html='<div class="cl-head"><a class="cl-brand" href="#top">'+c.mark+'<span>'+c.brand+'</span></a>'
    +'<div class="cl-head-actions">'
    +'<button type="button" class="cl-icon-btn cl-search-btn" aria-label="Search menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></button>'
    +'<button type="button" class="cl-icon-btn cl-close" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>'
    +'</div></div>'
    +'<div class="cl-search"><input type="search" placeholder="Search menu" aria-label="Search menu"></div>'
    +'<div class="cl-rows">';
  c.groups.forEach(function(g,i){
    html+='<div class="cl-group"><button type="button" class="cl-row" aria-expanded="false" aria-controls="cl-sub-'+i+'"><span>'+g[0]+'</span>'+chev+'</button>'
      +'<div class="cl-sub" id="cl-sub-'+i+'">';
    g[1].forEach(function(l){html+='<a href="'+l[1]+'"><span>'+l[0]+'</span><span aria-hidden="true">&rarr;</span></a>';});
    html+='</div></div>';
  });
  html+='<div class="cl-plain"><a class="cl-row" href="'+c.plain[1]+'"><span>'+c.plain[0]+'</span></a></div>'
    +'<p class="cl-none" role="status">Nothing in the menu matches that search.</p></div>'
    +'<div class="cl-foot"><a class="cl-cta cl-cta-solid" href="'+c.ctas[0][1]+'">'+c.ctas[0][0]+'</a>'
    +'<a class="cl-cta cl-cta-outline" href="'+c.ctas[1][1]+'">'+c.ctas[1][0]+'</a></div>';
  panel.innerHTML=html;
  function close(){
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden','true');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded','false');
    burger.setAttribute('aria-label','Open menu');
    document.body.classList.remove('cl-open','menu-open','menuOpen','nav-open');
    panel.querySelectorAll('.cl-group.open').forEach(function(g){
      g.classList.remove('open');g.querySelector('.cl-row').setAttribute('aria-expanded','false');
    });
    var sb=panel.querySelector('.cl-search'); if(sb)sb.classList.remove('open');
    var si=panel.querySelector('.cl-search input'); if(si&&si.value){si.value='';filter('');}
  }
  // Any menu link (group item, plain row, CTA, brand) closes the fixed
  // panel before the anchor jump, so scrolling back up never finds the
  // menu still sitting over the top of the page.
  panel.addEventListener('click',function(e){
    if(e.target.closest('a[href^="#"]')) close();
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  window.addEventListener('hashchange',function(){ if(panel.classList.contains('open')) close(); });
  panel.querySelector('.cl-close').addEventListener('click',close);
  panel.querySelectorAll('.cl-group').forEach(function(group){
    var btn=group.querySelector('.cl-row');
    btn.addEventListener('click',function(){
      var willOpen=!group.classList.contains('open');
      panel.querySelectorAll('.cl-group.open').forEach(function(o){
        o.classList.remove('open');o.querySelector('.cl-row').setAttribute('aria-expanded','false');
      });
      group.classList.toggle('open',willOpen);
      btn.setAttribute('aria-expanded',String(willOpen));
    });
  });
  var searchBtn=panel.querySelector('.cl-search-btn');
  var searchBox=panel.querySelector('.cl-search');
  var input=searchBox.querySelector('input');
  searchBtn.addEventListener('click',function(){
    var open=searchBox.classList.toggle('open');
    searchBtn.setAttribute('aria-expanded',String(open));
    if(open)input.focus(); else {input.value='';filter('');}
  });
  function filter(q){
    q=q.trim().toLowerCase();var any=false;
    panel.querySelectorAll('.cl-group').forEach(function(group){
      var groupName=group.querySelector('.cl-row span').textContent.toLowerCase();
      var hits=0;
      group.querySelectorAll('.cl-sub a').forEach(function(a){
        var hit=!q||groupName.indexOf(q)>-1||a.textContent.toLowerCase().indexOf(q)>-1;
        a.style.display=hit?'':'none'; if(hit)hits++;
      });
      group.style.display=hits?'':'none'; if(hits)any=true;
      if(q&&hits){group.classList.add('open');group.querySelector('.cl-row').setAttribute('aria-expanded','true');}
    });
    var plain=panel.querySelector('.cl-plain');
    var plainHit=!q||plain.textContent.toLowerCase().indexOf(q)>-1;
    plain.style.display=plainHit?'':'none'; if(plainHit)any=true;
    panel.querySelector('.cl-none').classList.toggle('show',!any);
  }
  input.addEventListener('input',function(){filter(input.value);});
  panel.setAttribute('aria-hidden',panel.classList.contains('open')?'false':'true');
  new MutationObserver(function(){
    var open=panel.classList.contains('open');
    document.body.classList.toggle('cl-open',open);
    panel.setAttribute('aria-hidden',open?'false':'true');
  }).observe(panel,{attributes:true,attributeFilter:['class']});
  if(/[?&#]cl=open/.test(location.href)&&!panel.classList.contains('open'))burger.click();
  if(/[?&#]cl=search/.test(location.href)){if(!panel.classList.contains('open'))burger.click();searchBtn.click();}
})();
