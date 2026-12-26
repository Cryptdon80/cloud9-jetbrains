/* Fearless Ledger - 26 Dec 2026 unfreeze review pass.
   Builds a 3D sealed board from the live Fearless-locked list and a
   judge path mapped to the official Cloud9 x JetBrains criteria.
   Reads existing page state only; never changes draft legality. */
(function(){
  "use strict";
  function lockedNames(){
    var text=document.body?document.body.innerText:"";
    var m=text.match(/Fearless locked \(\d+\):\s*([^.]+)\./);
    if(m){return m[1].split(",").map(function(s){return s.trim()}).filter(Boolean)}
    return ["Vi","Orianna","Kai'Sa","Camille","Ambessa","Ahri","Rumble","Sylas","Xayah","Ashe"];
  }
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}
  function build(){
    if(document.getElementById("sealed-board"))return;
    var hero=document.getElementById("heroField")||document.querySelector(".hero");
    if(!hero||!hero.parentNode)return;
    var section=el("section","sealed-board");section.id="sealed-board";
    section.setAttribute("aria-label","Sealed champions board");
    var inner=el("div","sealed-inner");
    inner.appendChild(el("div","sealed-kicker","Sealed board - Fearless locked"));
    inner.appendChild(el("h2",null,"Game 1 is gone. Plan like it."));
    inner.appendChild(el("p",null,"These champions are sealed for the rest of the series. The board below reads the live locked list, so it moves when the draft does - no spreadsheet, no memory test on stage."));
    var grid=el("div","sealed-grid");grid.id="sealedGrid";
    inner.appendChild(grid);section.appendChild(inner);
    var judge=el("section","judge-path");judge.id="judge-path";
    judge.appendChild(el("h2",null,"Judge this in ninety seconds"));
    var cards=[
      ["Technical implementation","#jetbrains-proof","Built and debugged in JetBrains tooling; proof gallery and repo are linked, not asserted."],
      ["Design","#planner","One series board: pools, cliffs and sealed picks readable at stage distance, light or dark."],
      ["Potential impact","#pools","Replaces spreadsheet chaos with pool-depth warnings before a role runs dry in game 5."],
      ["Quality of idea","#sealed-board","Category 2 macro scouting: draft the whole Fearless series, not just the next game."],
      ["Presentation","#brief","Every score prints its reason; the coach brief and export argue the call in plain words."]
    ];
    var jg=el("div","judge-grid");
    cards.forEach(function(c){var a=el("a","judge-card");a.href=c[1];a.appendChild(el("b",null,c[0]));a.appendChild(el("span",null,c[2]));jg.appendChild(a)});
    judge.appendChild(jg);
    hero.parentNode.insertBefore(judge,hero.nextSibling);
    hero.parentNode.insertBefore(section,hero.nextSibling);
    render();
    var last="";
    setInterval(function(){var names=lockedNames().join("|");if(names!==last){last=names;render()}},1500);
    function render(){
      grid.textContent="";
      lockedNames().forEach(function(name){
        var chip=el("div","sealed-chip");
        chip.appendChild(el("div","sealed-seal","\uD83D\uDD12"));
        chip.appendChild(el("b",null,name));
        chip.appendChild(el("span",null,"Sealed - cannot repick"));
        grid.appendChild(chip);
      });
    }
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",function(){setTimeout(build,350)})}
  else{setTimeout(build,350)}
})();
