/* Click My Cat - X para cerrar en las ventanitas.
   REGLA DEL JUEGO: toda ventana emergente debe tener una ✕ arriba para cerrarla en cualquier momento.
   Este archivo le pone la ✕ a las ventanas de información (tutorial, explicación del Reinicio, info de minijuegos, ruleta).
   Se carga al final. Si creas una ventana nueva, dale su ✕ (clase "xwin" o "mclose"). */
(function () {
  const st = document.createElement('style');
  st.textContent = '.xwin{position:absolute;top:8px;right:8px;width:34px;height:34px;border-radius:50%;background:#ffffff26;color:#fff;font:900 17px/1 system-ui,sans-serif;padding:0;z-index:3;animation:xwIn .35s .12s cubic-bezier(.2,1.4,.4,1) both}.xwin:active{transform:scale(.9)}@keyframes xwIn{from{opacity:0;transform:scale(.3) rotate(-90deg)}to{opacity:1;transform:none}}';
  document.head.appendChild(st);
  const ov = document.getElementById('infoOv'); if (!ov) return;
  const poner = () => { const ib = ov.querySelector('.ib'); if (ib && !ib.querySelector('.xwin')) ib.insertAdjacentHTML('afterbegin', '<button class="xwin" data-ic="1" data-rc="1" type="button" aria-label="Close">✕</button>'); };
  new MutationObserver(poner).observe(ov, { childList: true }); poner();
})();
