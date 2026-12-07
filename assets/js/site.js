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
  if (fixo && rod && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { fixo.classList.toggle('oculto', es[0].isIntersecting); }).observe(rod);
  }
})();
