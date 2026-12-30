/* HELLO — movimento suave (sem bibliotecas).
   Cada bloco de uma seção aparece junto, de uma vez. Respeita "reduzir movimento". */
(function(){
"use strict";
var d=document,h=d.documentElement;
var q=function(s,r){return(r||d).querySelector(s)},qa=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
var rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
var wide=function(){return innerWidth>900};
var MO=h.classList.contains("mo")&&!rm;

/* ---------- 1. Faixa: duplica a lista para o loop ficar contínuo ---------- */
var mqt=q(".mq-t");if(mqt){var ul=q("ul",mqt);if(ul)mqt.appendChild(ul.cloneNode(true))}

/* ---------- 2. Blocos que entram em cena (um por parte da página) ----------
   Todos com o mesmo atraso dentro da mesma seção: o texto e as imagens
   de uma seção aparecem ao mesmo tempo. */
function tag(sel,delay){qa(sel).forEach(function(e){if(e.hasAttribute("data-r"))return;e.setAttribute("data-r","");if(delay)e.style.setProperty("--d",delay+"s")})}
if(MO){
 tag(".hx .hxt",.15);                                   /* início: todo o texto junto */
 tag("#conheca .two>*");                                /* fotos + texto */
 tag("#aparelhos .ap>*");
 tag("#acessorios .two>*");
 tag("#diferenciais .pqc");
 tag("#como .w");
 tag("#avaliacoes .w");
 tag("#orcamento .oc>*");
 tag("#contato .two>*");
 tag(".ft .fr1");tag(".ft .fr2");

}
var io=null;
function observe(){
 if(!MO||!("IntersectionObserver" in window)){qa("[data-r]").forEach(function(e){e.classList.add("in")});return}
 io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.1,rootMargin:"0px 0px -4% 0px"});
 qa("[data-r]").forEach(function(e){io.observe(e)})
}

/* ---------- 3. Abertura → libera o início ---------- */
var started=false;
function start(){if(started)return;started=true;h.classList.add("go");observe();countUp()}
var pre=q("#pre");
if(!MO||!pre){if(pre)pre.remove();start()}
else{var seen=false;try{seen=sessionStorage.getItem("hello-pre")==="1"}catch(e){}
 if(seen){pre.remove();start()}
 else{try{sessionStorage.setItem("hello-pre","1")}catch(e){}
  setTimeout(function(){pre.classList.add("out");setTimeout(start,350);setTimeout(function(){pre.remove()},1100)},1400)}}
setTimeout(start,4200); /* rede de segurança */

/* ---------- 4. Contador das avaliações ---------- */
function countUp(){var el=q("#tn1");if(!el||!MO)return;var m=el.textContent.match(/^(\d+)(.*)$/);if(!m)return;
 var to=+m[1],rest=m[2],t0=null;
 function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/1800),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e)+rest;if(p<1)requestAnimationFrame(f)}
 requestAnimationFrame(f)}

/* ---------- 5. Cartões flutuantes do início ---------- */
(function(){var a=q("#fl1"),c=q("#fl2"),hc=q("#hc");
 var np=(typeof C==="object"&&C.nota||"").split(" no ");if(a)a.textContent=np[0]||"Avaliações";
 if(c&&hc&&hc.textContent)c.textContent=hc.textContent})();

/* ---------- 6. Rolagem: cabeçalho que encolhe e some, botão do WhatsApp ---------- */
var hd=q("header"),fab=q(".fab"),nav=q("#nav"),lastY=scrollY,tk=false;
function onScroll(){tk=false;var y=scrollY,open=nav&&nav.classList.contains("open");
 if(hd){hd.classList.toggle("scrolled",y>24);
  if(open||y<=480||y<lastY-6)hd.classList.remove("hide");else if(y>lastY+6)hd.classList.add("hide")}
 if(fab)fab.classList.toggle("show",y>420);
 if(MO&&innerHeight+y>=h.scrollHeight-6)qa("[data-r]:not(.in)").forEach(function(e){e.classList.add("in")});
 lastY=y}
addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* ---------- 7. Ponteiro: brilho nas avaliações e no início, botões com leve ímã ---------- */
if(fine){
 d.addEventListener("pointermove",function(e){
  var t=e.target&&e.target.closest?e.target.closest(".rc2"):null;
  if(t){var r=t.getBoundingClientRect();t.style.setProperty("--mx",(e.clientX-r.left)+"px");t.style.setProperty("--my",(e.clientY-r.top)+"px")}
  var hx=e.target&&e.target.closest?e.target.closest(".hx"):null;
  if(hx&&wide()){var b=hx.getBoundingClientRect();hx.style.setProperty("--gx",(e.clientX-b.left)+"px");hx.style.setProperty("--gy",(e.clientY-b.top)+"px")}
 },{passive:true});
 if(!rm)qa(".bt").forEach(function(b){
  b.addEventListener("pointermove",function(e){if(!wide())return;var r=b.getBoundingClientRect();
   b.style.translate=((e.clientX-r.left-r.width/2)*.12).toFixed(1)+"px "+((e.clientY-r.top-r.height/2)*.18).toFixed(1)+"px"});
  b.addEventListener("pointerleave",function(){b.style.translate=""})})}

/* ---------- 8. Avaliações passam sozinhas e pausam quando a pessoa interage ---------- */
var rb=q("#rb");
if(rb&&!rm){var paused=false,seeing=false,resume=null,sec=q("#avaliacoes");
 if(sec&&"IntersectionObserver" in window)new IntersectionObserver(function(es){seeing=es[0].isIntersecting},{threshold:.35}).observe(sec);
 function pause(){paused=true;clearTimeout(resume)}
 function back(){clearTimeout(resume);resume=setTimeout(function(){paused=false},6000)}
 ["pointerenter","focusin","pointerdown","touchstart","wheel"].forEach(function(ev){rb.addEventListener(ev,pause,{passive:true})});
 ["pointerleave","focusout","touchend"].forEach(function(ev){rb.addEventListener(ev,back,{passive:true})});
 setInterval(function(){if(paused||!seeing||d.hidden)return;
  var max=rb.scrollWidth-rb.clientWidth,c=rb.querySelector(".rc2:not(.sk)");if(max<=4||!c)return;
  if(rb.scrollLeft>=max-6)rb.scrollTo({left:0,behavior:"smooth"});
  else rb.scrollBy({left:c.getBoundingClientRect().width+20,behavior:"smooth"})},5000)}

/* ---------- 9. Prévia da mensagem pisca de leve quando muda ---------- */
var pv=q("#pv");
if(pv&&"MutationObserver" in window&&!rm){var box=pv.parentNode;
 new MutationObserver(function(){box.classList.remove("flash");void box.offsetWidth;box.classList.add("flash")}).observe(pv,{childList:true,characterData:true,subtree:true})}
})();
