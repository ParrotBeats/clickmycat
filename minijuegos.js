/* =====================================================================
   PURR TYCOON - Pestaña MINIJUEGOS: orden, nombres y recompensa diaria
   1) ORDEN: los minijuegos van de mayor a menor rentabilidad para ti (los que más
      anuncios generan van primero). Se ordena por cuántos momentos de anuncio tiene cada
      juego: ayuda con anuncio (se puede repetir cada minuto), última oportunidad o revancha,
      duplicar el premio y +3 partidas. Es una estimación: cuando tengas datos reales de tu
      red de anuncios, cambia el orden en la lista ORDEN de abajo (solo hay que reordenar las letras).
   2) Se esconden de esa pestaña el Catnip, la Ruleta diaria y los Premios diarios: ya están en
      la pantalla principal (Catnip y Ruleta son los botones grandes a los lados del gato).
   3) PREMIOS DIARIOS: botón 🎁 en la pantalla principal, entre tus diamantes y el Catnip, con
      el día de tu racha (ej. 3/7). Al tocarlo se abre el calendario de 7 días.
   4) NOMBRES: "Worldly" se parece demasiado a "Wordle" (marca registrada del New York Times) y
      "Connect Four / Connect 4" es marca registrada de Hasbro. Se cambian por nombres cortos y
      descriptivos: "Palabra secreta" y "Alinea 4". Los demás (Triki, Sopa de letras, Puntos y cajas,
      Damas, Sudoku) son nombres de juegos tradicionales o genéricos.
   Este archivo se carga DESPUÉS de sudoku.js. No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  // Orden de los minijuegos (de más a menos anuncios): sd Sudoku · wl Palabra secreta · ws Sopa de letras · tt Triki · c4 Alinea 4 · dp Puntos y cajas · dm Damas
  const ORDEN = ['sd', 'wl', 'ws', 'tt', 'c4', 'dp', 'dm'];
  // -----------------------------------------------------------------

  // ---------- Nombres nuevos
  Object.assign(I18N.en, { wlTitle: 'Secret Word', c4Title: 'Line Up 4', c4Desc: `Line up four before the mouse does! Win 💎${C4_WINR} (draw 💎${C4_DRAWR})` });
  Object.assign(I18N.es, { wlTitle: 'Palabra secreta', c4Title: 'Alinea 4', c4Desc: `¡Alinea cuatro antes que el ratón! Gana 💎${C4_WINR} (empate 💎${C4_DRAWR})` });

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
#tab-play>.card{display:none!important}
.giftfab{position:absolute;right:12px;top:46px;z-index:3;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:15px;line-height:1;padding:0;background:#2b2147;box-shadow:0 0 0 2px #ff9f1c,0 2px 0 #120d1f}
.giftfab small{position:absolute;right:-9px;top:-7px;padding:0 4px;border-radius:99px;background:#2b1a3a;color:#ffd45e;font-size:9px;font-weight:900;line-height:14px;white-space:nowrap;box-shadow:0 0 0 1.5px #ff9f1c}
.giftfab:active{transform:scale(.94)}
`;
  document.head.appendChild(st);

  // ---------- Orden y nombre de las tarjetas
  const keyOf = c => { const b = c.querySelector('button[id]'), m = b && /^(wl|tt|c4|ws|dp|dm|sd)(Play|More)$/.exec(b.id); return m ? m[1] : ''; };
  const _renderMinigames = renderMinigames;
  renderMinigames = function () {
    _renderMinigames();
    const root = $('minigames-root'), cards = [...root.children].filter(c => c.classList.contains('wlcard'));
    const wl = cards.find(c => keyOf(c) === 'wl'); if (wl) { const b = wl.querySelector('.info b'); if (b) b.textContent = t('wlTitle'); }
    cards.sort((a, b) => ORDEN.indexOf(keyOf(a)) - ORDEN.indexOf(keyOf(b))).forEach(c => root.appendChild(c));
  };

  // ---------- Botón de premios diarios en la pantalla principal (entre los diamantes y el Catnip)
  const gift = document.createElement('button'); gift.id = 'giftBtn'; gift.className = 'giftfab'; gift.setAttribute('aria-label', 'Daily rewards');
  gift.innerHTML = '🎁<small id="giftDay"></small>';
  document.querySelector('.hud').appendChild(gift);
  gift.addEventListener('click', e => { e.stopPropagation(); $('dailyOpen').click(); });

  let placeKey = '', dayTxt = '';
  function tick() {
    const n = Math.max(1, (S.streak && S.streak.n) || 1), txt = n + '/7';
    if (txt !== dayTxt) { dayTxt = txt; $('giftDay').textContent = txt; }
    const hud = document.querySelector('.hud'), hr = hud.getBoundingClientRect(), d = $('diaBtn').getBoundingClientRect();
    const key = [Math.round(d.bottom), Math.round(d.right), Math.round(hr.top), Math.round(hr.right)].join('|'); if (key === placeKey) return; placeKey = key;
    gift.style.top = Math.round(d.bottom - hr.top + 2) + 'px'; gift.style.right = Math.round(hr.right - d.right + 16) + 'px';
  }
  tick(); setInterval(tick, 700); window.addEventListener('resize', () => { placeKey = ''; });

  applyI18n(); renderAll();
})();
