(function(){
  var KEY='fearless-theme';
  function current(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light';}
  function apply(theme){
    document.documentElement.setAttribute('data-theme',theme);
    try{localStorage.setItem(KEY,theme);}catch(e){}
    var btn=document.getElementById('themeBtn');
    if(btn){
      var dark=theme==='dark';
      btn.setAttribute('aria-pressed',dark?'true':'false');
      btn.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
      btn.title=dark?'Light mode':'Dark mode';
    }
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',theme==='dark'?'#04070d':'#0e121a');
  }
  function init(){
    apply(current());
    var btn=document.getElementById('themeBtn');
    if(btn)btn.addEventListener('click',function(){apply(current()==='dark'?'light':'dark');});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  if(typeof module!=='undefined'&&module.exports)module.exports={key:KEY};
})();
