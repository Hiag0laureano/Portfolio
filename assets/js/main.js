(function () {
  "use strict";

  // Ano dinâmico no rodapé
  var ano = document.getElementById("anoAtual");
  if (ano) ano.textContent = String(new Date().getFullYear());

  // Menu mobile
  var button = document.getElementById("menuButton");
  var menu = document.getElementById("menuMobile");
  if (button && menu) {
    button.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-label", "Abrir menu");
      }
    });
  }

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  // Rolagem suave (Lenis), se a biblioteca carregou
  var lenis = null;
  if (typeof window.Lenis === "function") {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    var raf = function (time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  // Âncoras internas respeitando o Lenis e o cabeçalho fixo
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
      history.replaceState(null, "", id);
    });
  });

  // Construção ao rolar (referência: vídeo Leo Bortolazzi)
  if (!reducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("building");
    document.querySelectorAll(".reveal").forEach(function(el,i){
      if(!el.dataset.label) el.dataset.label = el.tagName.toLowerCase() + "-" + (i+1);
    });
    var prog=document.createElement("div"); prog.className="build-progress"; document.body.appendChild(prog);
    var total=document.querySelectorAll("section").length, done=0;
    var cursorSVG = '<svg viewBox="0 0 24 24" fill="#fff" stroke="#111" stroke-width="1.5"><path d="M4 2 L20 12 L12 13 L9 21 Z"/></svg>';
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        var sec = en.target; io.unobserve(sec); sec.classList.add("constructing");
        prog.textContent="Construindo página… "+(++done)+"/"+total+" seções"; prog.classList.add("on");
        setTimeout(function(){ sec.classList.remove("constructing"); if(done>=total) prog.classList.remove("on"); }, 3200);
        var items = sec.querySelectorAll(".reveal");
        // 3 cursores que se espalham pela seção
        sec.style.position = sec.style.position || "relative";
        for(var k=0;k<3;k++){
          var cur=document.createElement("span"); cur.className="fake-cursor"; cur.innerHTML=cursorSVG;
          cur.style.left="50%"; cur.style.top="10%"; sec.appendChild(cur);
          (function(cur,k){
            requestAnimationFrame(function(){
              cur.style.left=(15+k*32)+"%"; cur.style.top=(25+k*22)+"%";
            });
            setTimeout(function(){ cur.style.opacity="0"; }, 2200);
            setTimeout(function(){ cur.remove(); }, 3400);
          })(cur,k);
        }
        items.forEach(function(el,idx){
          setTimeout(function(){ el.classList.add("built"); }, 400 + idx*520);
        });
      });
    },{threshold:0.12});
    document.querySelectorAll("section").forEach(function(sec){ io.observe(sec); });
  }
})();

// Borda dos cards desenhando lado a lado no hover
document.querySelectorAll('.project-card').forEach(function(card){
  var lines=card.querySelectorAll('.tl'); var anims=[];
  card.addEventListener('mouseenter',function(){
    anims=Array.from(lines).map(function(el,i){
      var vertical=el.classList.contains('r')||el.classList.contains('l');
      return el.animate(
        [{transform:vertical?'scaleY(0)':'scaleX(0)'},{transform:vertical?'scaleY(1)':'scaleX(1)'}],
        {duration:450,delay:i*450,easing:'ease',fill:'forwards'});
    });
  });
  card.addEventListener('mouseleave',function(){anims.forEach(function(a){a.cancel();});});
});
