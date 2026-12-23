
(function(){
  var panel=document.getElementById('menu');
  var burger=document.getElementById('menuBtn');
  if(!panel||!burger||panel.classList.contains('cl-panel'))return;
  var cfg={
    knot:{brand:'Knotwise',mark:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 22c6-10 14-14 20-12-1 6-6 12-14 13"/><circle cx="16" cy="16" r="4.5"/><path d="M6 22l-1 5M26 10l1-5"/></svg>',
      groups:[['Learn',[['Try the coach card','#try'],['Lessons and mastery','#lessons']]],
              ['Glasses',[['Why glasses','#why'],['Lens Studio build plan','#build']]],
              ['Proof',[['Proof, sample, not yet','#proof'],['Rope maths and review','#depth']]]],
      plain:['Honest limits','#limits'],
      ctas:[['Try the coach','#try'],['See the Lens plan','#build']]},
    fearless:{brand:'Fearless Ledger',mark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
      groups:[['Scoring',[['Scoring weights','#weights'],['Ban targets and risk','#depth']]],
              ['Planner',[['Draft planner','#planner'],['Pool cliffs','#pools']]],
              ['Series',[['Series projection','#projection'],['Coach data','#coachdata']]],
              ['Coach',[['Coach brief','#brief']]]],
      plain:['Method and limits','#method'],
      ctas:[['Start planning','#weights'],['Read the method','#method']]}
  };
  var key=document.title.toLowerCase().indexOf('knotwise')>-1?'knot':'fearless';
  var c=cfg[key];
  document.body.classList.remove('navstyle-bold','navstyle-brex');
  document.body.classList.add('cl-nav');
  var word=burger.querySelector('.navstyle-menuword'); if(word)word.remove();
  if(burger.parentNode)burger.parentNode.appendChild(panel);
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
  function close(){ if(panel.classList.contains('open')) burger.click(); }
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
  new MutationObserver(function(){
    document.body.classList.toggle('cl-open',panel.classList.contains('open'));
  }).observe(panel,{attributes:true,attributeFilter:['class']});
  if(/[?&#]cl=open/.test(location.href)&&!panel.classList.contains('open'))burger.click();
  if(/[?&#]cl=search/.test(location.href)){if(!panel.classList.contains('open'))burger.click();searchBtn.click();}
})();
