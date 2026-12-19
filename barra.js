/* =====================================================================
   PURR TYCOON - BARRA SUPERIOR
   Una barrita fija arriba de todo, siempre visible (en el juego principal y dentro de los minijuegos):
     izquierda: [✕ cerrar minijuego] (solo dentro de un minijuego)  y la cuenta atrás del reinicio con su "i"
     derecha:   el regalo diario 🎁 y el botón de pantalla completa
   Antes el reinicio flotaba entre las monedas y los diamantes, y el regalo estaba debajo de los diamantes.
   Aquí se MUEVEN esos mismos botones (siguen funcionando igual); no se duplican.
   También acomoda los minijuegos: su contenido baja un poco para no quedar debajo de la barra y se
   centra en la pantalla (en pantallas altas o en pantalla completa ya no se pega arriba).
   Se puede cambiar lo que está dentro del recuadro de AJUSTES. Se carga DESPUÉS de reinicio.js y
   minijuegos.js, y ANTES de pantalla.js.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const ALTO = 40;   // alto de la barra en píxeles
  // -----------------------------------------------------------------

  const doc = document, app = doc.getElementById('app'), hud = doc.querySelector('.hud');
  if (!app || !hud) return;

  const st = doc.createElement('style');
  st.textContent = `
:root{--tb:calc(${ALTO}px + env(safe-area-inset-top,0px))}
#tbSpacer{flex:0 0 ${ALTO}px;height:${ALTO}px}   /* el #app ya deja libre la zona segura de arriba: aquí solo va el alto de la barra (antes se sumaba dos veces) */
#topbar{position:fixed;top:0;left:0;right:0;height:var(--tb);box-sizing:border-box;padding:env(safe-area-inset-top,0px) 10px 0;z-index:125;display:flex;align-items:center;justify-content:space-between;gap:8px;pointer-events:none}
#topbar>div{display:flex;align-items:center;gap:10px;min-width:0}
#topbar button,#topbar .rsi{pointer-events:auto}
body.inmg #topbar{background:linear-gradient(#120d1f 55%,#120d1f00)}
.tbb{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;padding:0;background:#2b2147;color:#fff;box-shadow:0 0 0 2px #ffffff26,0 2px 0 #120d1f;font-size:16px;line-height:1}
.tbb:active{transform:scale(.94)}
#tbClose{display:none;font-weight:900}
body.inmg #tbClose{display:grid}
#fsBtn{color:#cbbfff}
#fsBtn[hidden]{display:none}
/* el reinicio y el regalo ya existentes se acomodan dentro de la barra */
#topbar .rswrap{position:static!important;left:auto!important;top:auto!important;transform:none!important;margin:0}
#topbar .giftfab{position:relative!important;right:auto!important;top:auto!important;width:auto;height:34px;padding:0 10px 0 8px;border-radius:99px;display:flex;align-items:center;gap:4px;font-size:16px}
#topbar .giftfab small{position:static;padding:0;background:none;box-shadow:none;font-size:12px;line-height:1;color:#ffd45e}
/* en los minijuegos el ✕ de siempre se esconde: el de la barra hace lo mismo */
.wlg .wlbar>button[id$="Close"]{display:none!important}
/* botón "¿Cómo jugar?" (solo dentro de un minijuego): reemplaza al botoncito "i" de cada minijuego */
#topbar>#tbM{flex:1 1 auto;min-width:0;display:none;justify-content:center}
body.inmg #topbar>#tbM{display:flex;animation:tbHowIn .35s cubic-bezier(.2,1.4,.4,1) both}
#tbHow{max-width:none;min-height:36px;padding:4px 12px;border-radius:10px;white-space:nowrap;background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;font:900 13px/1.1 system-ui,sans-serif;text-align:center;box-shadow:0 3px 0 #1a8a66;animation:tbHowPulse 2.4s ease-in-out infinite}
#tbHow:active{transform:scale(.94)}
@media (max-width:380px){#tbHow{font-size:12px;padding:4px 8px}#tbHow .q{display:none}}
@keyframes tbHowIn{from{opacity:0;transform:translateY(-14px) scale(.7)}to{opacity:1;transform:none}}
@keyframes tbHowPulse{50%{box-shadow:0 3px 0 #1a8a66,0 0 0 4px #35d6a055}}
.wlg .wlbar .infob{display:none!important}
/* los minijuegos empiezan debajo de la barra y su contenido se centra (arriba el título; el resto, al centro) */
.wlg{padding-top:var(--tb)!important;box-sizing:border-box}
.wlg .wlbox>*{order:2}
.wlg .wlbox>.wlbar{order:0}
.wlg .wlbox::before,.wlg .wlbox::after{content:"";flex:1 1 0;min-height:0;order:1}
.wlg .wlbox::after{order:3}
`;
  doc.head.appendChild(st);

  // ---------- La barra (fija) y un espacio del mismo alto en el juego principal para que no tape las monedas
  const bar = doc.createElement('div'); bar.id = 'topbar';
  bar.innerHTML = '<div id="tbL"><button id="tbClose" class="tbb" type="button" aria-label="Close">✕</button></div><div id="tbM"><button id="tbHow" class="tbb" type="button"></button></div><div id="tbR"><button id="fsBtn" class="tbb" type="button" hidden></button></div>';
  doc.body.appendChild(bar);
  const sp = doc.createElement('div'); sp.id = 'tbSpacer'; app.insertBefore(sp, app.firstChild);

  const rs = doc.getElementById('rsWrap'); if (rs) doc.getElementById('tbL').appendChild(rs);                 // cuenta atrás del reinicio (con su "i")
  const gf = doc.getElementById('giftBtn'); if (gf) doc.getElementById('tbR').insertBefore(gf, doc.getElementById('fsBtn')); // regalo diario

  // ---------- ✕ de la barra: cierra el minijuego que esté abierto (usa su propio botón de cerrar)
  const abierto = () => doc.querySelector('.wlg:not([hidden])');
  doc.getElementById('tbClose').addEventListener('click', e => {
    e.stopPropagation(); const w = abierto(), b = w && w.querySelector('.wlbar>button[id$="Close"]'); if (b) b.click();
  });
  // ---------- "¿Cómo jugar?": abre la explicación del minijuego que esté abierto (la misma de antes, ahora siempre a la vista)
  const INFO = [['wlg', 'wl'], ['ttg', 'tt'], ['c4g', 'c4'], ['wsg', 'ws'], ['dpg', 'dp'], ['dmg', 'dm'], ['sdg', 'sd']];
  const how = doc.getElementById('tbHow');
  function pintarHow() {
    const w = abierto(), k = w && (INFO.find(p => p[0] === w.id) || [])[1];
    if (k) how.dataset.info = k; else delete how.dataset.info;
    const tx = typeof t === 'function' ? t('tutBtn') : '❓';
    if (how.dataset.tx !== tx) { how.dataset.tx = tx; how.innerHTML = '<span class="q">❓</span> ' + tx.replace(/^❓\s*/, '').replace(/</g, '&lt;'); }
  }
  setInterval(pintarHow, 300);
  const marcar = () => doc.body.classList.toggle('inmg', !!abierto());
  new MutationObserver(marcar).observe(doc.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  marcar();
})();
