/* =====================================================================
   PURR TYCOON - Botones simétricos: CATNIP (derecha) y RULETA (izquierda)
   - Catnip: ícono 🌿 + letrero "CATNIP x7" + precio abajo.
   - Ruleta: ruleta dibujada de verdad + letrero "RULETA" + abajo "¡GRATIS!" si tienes el
     giro gratis, o el precio del siguiente giro con diamantes (💎 5, 8, 12). Ya no tiene
     cuenta atrás: la única cuenta atrás del juego es la de REINICIO (arriba, junto a tus monedas).
   Este archivo se carga DESPUÉS de app.js. No toques nada aquí.
   ===================================================================== */
(function () {
  // ---- Estilos (se agregan solos, no hay que tocar styles.css)
  const st = document.createElement('style');
  st.textContent = `
.wheel-fab,.nip-fab{width:86px;height:86px;gap:2px}
.wheel-fab .wi,.nip-fab .ni{height:40px;display:grid;place-items:center;line-height:1}
.nip-fab .ni{font-size:30px}
.wheel-fab .wi svg{width:40px;height:40px;display:block;overflow:visible;filter:drop-shadow(0 2px 0 #0006)}
.wspin{transform-box:view-box;transform-origin:50% 50%;animation:wspin 14s linear infinite}
@keyframes wspin{to{transform:rotate(360deg)}}
.wheel-fab b.fab-lab,.nip-fab b.fab-lab{font-size:11px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;line-height:1;white-space:nowrap}
.fab-lab span{font-size:14px;letter-spacing:0}
.wheel-fab .fab-lab{color:#2b1a3a}
.nip-fab .fab-lab{color:#05261c}
.wheel-fab em.wt,.nip-fab em{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);min-width:78px;text-align:center;font-style:normal;font-size:12px;font-weight:900;padding:3px 9px;border-radius:99px;white-space:nowrap}
.wheel-fab em.wt{background:#2b1a3a;color:#ffd45e;box-shadow:0 0 0 2px #ff9f1c}
.wheel-fab em.wt.free{background:#ff3d5a;color:#fff;box-shadow:0 0 0 2px #fff;animation:pulse .9s infinite}
@media (prefers-reduced-motion:reduce){.wspin{animation:none}}
`;
  document.head.appendChild(st);

  // ---- Ruleta dibujada (8 gajos de colores, borde dorado con clavijas, centro y flecha)
  function wheelSVG() {
    const cols = ['#ff6f9c', '#7c5cff', '#ffb52e', '#35d6a0'], N = 8, R = 41; let seg = '', pegs = '';
    for (let k = 0; k < N; k++) {
      const a0 = (k * 360 / N - 90) * Math.PI / 180, a1 = ((k + 1) * 360 / N - 90) * Math.PI / 180;
      const x0 = 50 + R * Math.cos(a0), y0 = 50 + R * Math.sin(a0), x1 = 50 + R * Math.cos(a1), y1 = 50 + R * Math.sin(a1);
      seg += `<path d="M50 50L${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${cols[k % 4]}"/>`;
      pegs += `<circle cx="${(50 + 44.5 * Math.cos(a0)).toFixed(2)}" cy="${(50 + 44.5 * Math.sin(a0)).toFixed(2)}" r="2.4" fill="#fff" stroke="#8a4300" stroke-width=".8"/>`;
    }
    return `<svg viewBox="0 0 100 100"><g class="wspin"><circle cx="50" cy="50" r="48" fill="#ffd45e" stroke="#8a4300" stroke-width="2"/>${seg}<circle cx="50" cy="50" r="41" fill="none" stroke="#8a4300" stroke-width="1.5"/>${pegs}<circle cx="50" cy="50" r="10" fill="#2a1f4a" stroke="#ffd45e" stroke-width="3"/><circle cx="50" cy="50" r="3" fill="#ffd45e"/></g><path d="M42 -2H58L50 15Z" fill="#ff3d5a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;
  }

  // ---- Reconstruye el contenido de los dos botones (mantiene los mismos ids que usa el juego)
  $('wheelBtn').innerHTML = `<span class="wi">${wheelSVG()}</span><b class="fab-lab" id="wheelLab">Ruleta</b><small id="wheelSub" hidden></small><em class="wt" id="wheelTime"></em><i class="badge" id="wBadge" hidden>1</i>`;
  $('nipMain').innerHTML = `<span class="ni">🌿</span><b class="fab-lab">Catnip <span id="nipMainSub">x7</span></b><small id="nipReset" hidden></small><em id="nipMainPrice">💎 10</em>`;

  // ---- La ruleta del menú de Minijuegos usa el mismo dibujo nuevo
  const menuIco = $('wheelOpen').closest('.card').querySelector('.ico');
  if (menuIco) menuIco.innerHTML = wheelSVG();

  // ---- Texto de abajo de la ruleta: "¡GRATIS!" si tienes el giro gratis; si no, el precio del siguiente giro con diamantes (o 🎬 si ya los usaste todos)
  function tick() {
    const es = lang === 'es', free = S.daily.free < 1, el = $('wheelTime'), canD = S.daily.dSpins < DSPIN_CAP;
    $('wheelLab').textContent = es ? 'Ruleta' : 'Wheel';
    el.textContent = free ? (es ? '¡GRATIS!' : 'FREE!') : canD ? '💎 ' + dspinPrice(S.daily.dSpins) : '🎬';
    el.classList.toggle('free', free);
  }
  tick(); setInterval(tick, 250);
})();
