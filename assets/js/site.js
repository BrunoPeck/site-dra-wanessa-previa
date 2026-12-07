/* Interações gerais: fecha o menu do celular ao clicar, registra cliques no WhatsApp (dataLayer, se houver GA no futuro)
   e esconde o botão flutuante quando o rodapé aparece. */
(function () {
  'use strict';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (a && window.dataLayer) window.dataLayer.push({ event: 'whatsapp_click', origem: a.getAttribute('data-wa') });
    var m = document.querySelector('.menu-mob[open]');
    if (m && !e.target.closest('.menu-mob')) m.removeAttribute('open');
    if (m && e.target.closest('.menu-mob nav a')) m.removeAttribute('open');
  });
  var fixo = document.querySelector('[data-wa-fixo]');
  var rod = document.querySelector('.rodape');
  // esconde o botão flutuante quando o rodapé ou o botão principal do topo da página estão na tela
  var alvos = [rod, document.querySelector('.hero-botoes')].filter(Boolean);
  if (fixo && alvos.length && 'IntersectionObserver' in window) {
    var vis = new Set();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
      fixo.classList.toggle('oculto', vis.size > 0);
    });
    alvos.forEach(function (a) { io.observe(a); });
  }
})();
