/* =====================================================================
   PURR TYCOON - Pirámides completas (solo visual, NO cambia la economía)
   - La pirámide de cada edificio ahora se completa con 10 unidades (4 filas).
   - Pirámide completa: brilla dorada y aparece una estrella arriba.
   - Las 5 pirámides de un gato completas: corona 👑, brillo dorado en el gato,
     corona en su miniatura y una pequeña celebración (una sola vez).
   Este archivo se carga DESPUÉS de app.js. No toques nada aquí.
   ===================================================================== */
(function () {
  const CAP = 10, ROWS = 4;

  // ---- Estilos (se agregan solos, no hay que tocar styles.css)
  const st = document.createElement('style');
  st.textContent = `
#pile{--s:min(4.6vw,24px)}
.pstar{position:absolute;left:50%;bottom:calc(var(--s)*2.7);transform:translateX(-50%);font-size:calc(var(--s)*.95);line-height:1;filter:drop-shadow(0 0 6px #ffd45e);animation:pstar 1.6s ease-in-out infinite}
@keyframes pstar{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.25) rotate(12deg)}}
.pyr.full .pi{filter:drop-shadow(0 0 4px #ffd45e) drop-shadow(0 1px 0 #0006)}
.stage.perfect:not(.crit) .cat-svg{filter:drop-shadow(0 0 14px #ffd45e)}
.chip.gold{box-shadow:0 0 12px #ffd45e99,0 3px 0 #3d254722}
.chip .crown{position:absolute;top:-9px;left:50%;transform:translateX(-50%);font-style:normal;font-size:14px;pointer-events:none}
`;
  document.head.appendChild(st);

  // ---- Pirámide de 4 filas (4+3+2+1 = 10 objetos)
  SLOTS.length = 0;
  for (let r = 0; r < ROWS; r++) {
    const m = ROWS - r;
    Array.from({ length: m }, (_, p) => p - (m - 1) / 2).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b).forEach(x => SLOTS.push({ r, x }));
  }

  const catDone = i => BUILDINGS.every((_, j) => S.own[i][j] >= CAP) && (!window.accDone || accDone(i));

  renderPile = function () {
    let h = '';
    BUILDINGS.forEach((b, j) => {
      const own = S.own[S.cur][j], n = Math.min(own, CAP); if (!n) return;
      const sl = SLOTS.slice(0, n); let rows = '';
      for (let r = 0; r < ROWS; r++) {
        const it = sl.filter(q => q.r === r).map(q => `<span class="pi" style="--x:${q.x};--r:${r}">${b.e}</span>`).join('');
        if (it) rows += `<div class="prow" style="animation-delay:${r * 0.12}s">${it}</div>`;
      }
      const full = own >= CAP;
      h += `<div class="pyr${full ? ' full' : ''}" data-pg="${j}" style="left:${PILE_X[j]}%">${rows}${full ? '<span class="pstar">⭐</span>' : ''}</div>`;
    });
    $('pile').innerHTML = h;
  };

  // ---- Gato actual: corona en el nombre y brillo dorado
  const _renderCat = renderCat;
  renderCat = function () {
    _renderCat();
    const pv = prevIdx >= 0 && !S.cats[prevIdx], i = pv ? prevIdx : S.cur, done = !pv && catDone(i);
    $('stage').classList.toggle('perfect', done);
    if (done) { const n = $('catName'); n.innerHTML = n.innerHTML.replace(' · <span', ' 👑 · <span'); }
  };

  // ---- Miniaturas: corona en los gatos completados
  const _renderStrip = renderStrip;
  renderStrip = function () {
    _renderStrip();
    document.querySelectorAll('#strip .chip[data-cat]').forEach(c => {
      const i = +c.dataset.cat;
      if (S.cats[i] && catDone(i)) { c.classList.add('gold'); c.insertAdjacentHTML('beforeend', '<i class="crown">👑</i>'); }
    });
  };

  // ---- Tienda: estrella junto al edificio con pirámide completa
  const _renderShop = renderShop;
  renderShop = function () {
    _renderShop();
    if (isPv()) return;
    document.querySelectorAll('#tab-shop .row').forEach((r, j) => {
      if (S.own[S.cur][j] >= CAP) { const b = r.querySelector('.info b'); if (b) b.textContent += ' ⭐'; }
    });
  };

  // ---- Celebración (una sola vez) al completar las 5 pirámides de un gato
  const _buyBuilding = buyBuilding;
  buyBuilding = function (j) {
    const i = S.cur, before = catDone(i);
    _buyBuilding(j);
    if (!before && catDone(i)) {
      const n = CATS[i].name;
      toast(lang === 'es' ? `👑 ¡${n} completó todas sus pirámides!` : `👑 ${n} completed all its pyramids!`);
      Snd.fanfare(); confetti(); renderCat(); renderStrip();
    }
  };

  renderAll(); // aplica los cambios a la partida ya cargada
})();
