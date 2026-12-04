/* =====================================================================
   PURR TYCOON - ALINEA 4: que se vea claro que la ficha CAE (gravedad)
   Algunos niños no entienden que las fichas caen hacia abajo. Ahora:
   - Una patita (de gato cuando juegas tú, de ratón cuando juega el ratón) aparece arriba de la
     columna elegida, sostiene la ficha, la suelta, y la ficha CAE por la columna acelerando,
     rebota un poquito al llegar al fondo (o encima de otra ficha) y la patita se va.
   - Mientras es tu turno, unas flechitas ▼ parpadean arriba de las columnas libres.
   - En tus primeras jugadas sale una frase corta: "Toca una columna: tu ficha cae hasta el fondo".
   - La jugada se guarda al instante (si cierras el juego a mitad de la animación no se pierde nada).
   Se puede cambiar lo que está dentro del recuadro de AJUSTES (justo debajo).
   Este archivo se carga DESPUÉS de minijuegos.js. No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const ENTER_MS = 200;     // la patita baja con la ficha
  const HOLD_MS = 160;      // la patita sostiene la ficha un momento antes de soltarla
  const FALL_BASE = 240;    // caída: tiempo base (ms)...
  const FALL_PER_ROW = 120; // ...más esto por la raíz de la altura (más alto = cae más lento)
  const BOUNCE_MS = 260;    // rebote al llegar
  const HINT_MOVES = 2;     // la frase de ayuda sale hasta que hayas puesto esta cantidad de fichas
  // -----------------------------------------------------------------

  Object.assign(I18N.en, { c4Hint: 'Tap a column: your piece drops to the bottom ⬇️' });
  Object.assign(I18N.es, { c4Hint: 'Toca una columna: tu ficha cae hasta el fondo ⬇️' });

  const st = document.createElement('style');
  st.textContent = `
#c4Fx{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden}
#c4Fx .fx{position:absolute;will-change:transform,opacity}
#c4Fx .fxd{position:absolute;display:grid;place-items:center;border-radius:50%;line-height:1;will-change:transform}
#c4Fx .fxd.p1{background:radial-gradient(circle at 35% 30%,#ffd1e0,#ff6f9c 60%,#c43d6b);box-shadow:inset 0 -3px 0 #8a2447,0 4px 8px #0008}
#c4Fx .fxd.p2{background:radial-gradient(circle at 35% 30%,#bfe0ff,#4a9bff 60%,#2a5fc4);box-shadow:inset 0 -3px 0 #1a3f8a,0 4px 8px #0008}
#c4Fx .fxp{position:absolute;overflow:visible;filter:drop-shadow(0 3px 2px #0007)}
#c4Fx .fxp svg{display:block;width:100%;height:100%;overflow:visible}
.c4board{margin-top:26px!important}
.c4c:nth-child(-n+7):not(:disabled)::before{content:"▼";position:absolute;top:-22px;left:50%;transform:translateX(-50%);color:#ffd45e;font-size:14px;line-height:1;text-shadow:0 1px 2px #000a;animation:c4arrow 1s ease-in-out infinite;pointer-events:none}
.c4board.c4busy .c4c::before{display:none}
@keyframes c4arrow{0%,100%{transform:translate(-50%,-3px);opacity:.55}50%{transform:translate(-50%,3px);opacity:1}}
#c4Msg .c4hint{display:block;font-size:12.5px;font-weight:800;opacity:.9;margin-top:2px}
@media (prefers-reduced-motion:reduce){.c4c:nth-child(-n+7):not(:disabled)::before{animation:none}}
`;
  document.head.appendChild(st);

  const c4g = $('c4g'), fx = document.createElement('div'); fx.id = 'c4Fx'; c4g.appendChild(fx);
  const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let anim = null; // { idx } mientras una ficha está cayendo

  // ---------- Patita (gato: naranja con rayas · ratón: gris azulado con deditos rosas)
  function pawSVG(who) {
    const cat = who === 1, fur = cat ? '#ffb768' : '#b7c3ea', dark = cat ? '#e58a2f' : '#8b9ddc', tip = cat ? '#ffb768' : '#ffb3c7', ol = '#3d2547';
    return `<svg viewBox="0 0 100 110" xmlns="http://www.w3.org/2000/svg">
<rect x="28" y="-600" width="44" height="660" rx="22" fill="${fur}" stroke="${ol}" stroke-width="3"/>
<rect x="29.5" y="12" width="41" height="7" fill="${dark}"/><rect x="29.5" y="30" width="41" height="7" fill="${dark}"/>
<rect x="24" y="44" width="52" height="13" rx="6.5" fill="#fff" stroke="${ol}" stroke-width="3"/>
<ellipse cx="50" cy="66" rx="40" ry="28" fill="${fur}" stroke="${ol}" stroke-width="3"/>
<circle cx="21" cy="84" r="11" fill="${fur}" stroke="${ol}" stroke-width="3"/><circle cx="41" cy="92" r="11" fill="${fur}" stroke="${ol}" stroke-width="3"/>
<circle cx="61" cy="92" r="11" fill="${fur}" stroke="${ol}" stroke-width="3"/><circle cx="80" cy="84" r="11" fill="${fur}" stroke="${ol}" stroke-width="3"/>
<circle cx="21" cy="88" r="4.5" fill="${tip}" opacity=".9"/><circle cx="41" cy="96" r="4.5" fill="${tip}" opacity=".9"/><circle cx="61" cy="96" r="4.5" fill="${tip}" opacity=".9"/><circle cx="80" cy="88" r="4.5" fill="${tip}" opacity=".9"/>
</svg>`;
  }

  // ---------- Animación: la patita baja con la ficha, la suelta, la ficha cae y rebota, la patita se va
  function dropAnim(idx, who, done) {
    const board = $('c4Board'), cell = board.children[idx], root = c4g.getBoundingClientRect();
    if (!cell) return done();
    const cr = cell.getBoundingClientRect(), br = board.getBoundingClientRect();
    const size = cr.width * 0.92, cx = cr.left - root.left + cr.width / 2, targetCy = cr.top - root.top + cr.height / 2;
    const hoverCy = br.top - root.top - size * 0.62;                         // la ficha espera encima del tablero
    const dist = targetCy - hoverCy;
    if (!(cr.width > 0 && cr.height > 0) || !isFinite(dist)) return done();   // el juego está cerrado (no se puede medir el tablero): la jugada se guarda, sin animación
    fx.innerHTML = ''; fx.hidden = false;
    const disc = document.createElement('div'); disc.className = 'fxd p' + who; disc.textContent = who === 1 ? '🐱' : '🐭';
    disc.style.cssText = `width:${size}px;height:${size}px;left:${cx - size / 2}px;top:${hoverCy - size / 2}px;font-size:${cr.width * 0.58}px`;
    fx.appendChild(disc);
    if (REDUCE) {                                                           // sin patita: solo cae
      const a = disc.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${dist}px)` }], { duration: 260, easing: 'cubic-bezier(.55,0,.95,.55)', fill: 'forwards' });
      a.onfinish = () => { fx.innerHTML = ''; done(); }; return;
    }
    const pw = cr.width * 1.55, ph = pw * 1.1;                              // la patita sostiene la ficha por arriba
    const paw = document.createElement('div'); paw.className = 'fxp'; paw.innerHTML = pawSVG(who);
    paw.style.cssText = `width:${pw}px;height:${ph}px;left:${cx - pw / 2}px;top:${hoverCy - size / 2 - ph * 0.76}px`;
    fx.appendChild(paw);
    const lift = size * 2.4, fall = FALL_BASE + FALL_PER_ROW * Math.sqrt(Math.max(1, dist / cr.height));
    // 1) entra: la patita baja con la ficha
    const grp = [paw, disc];
    grp.forEach(e => e.animate([{ transform: `translateY(${-lift}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: ENTER_MS, easing: 'ease-out', fill: 'both' }));
    // 2) sostiene un momentito (se mueve un poquito) y 3) suelta: la patita sube y la ficha cae acelerando
    setTimeout(() => {
      grp.forEach(e => e.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(2px) rotate(-2deg)' }, { transform: 'translateY(0) rotate(2deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: HOLD_MS, easing: 'ease-in-out', fill: 'both' }));
    }, ENTER_MS);
    setTimeout(() => {
      paw.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-lift}px)`, opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      const f = disc.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${dist}px)` }], { duration: fall, easing: 'cubic-bezier(.55,0,.95,.55)', fill: 'forwards' });   // gravedad: va cada vez más rápido
      f.onfinish = () => {
        Snd.pop(who === 1 ? 1.1 : 0.7);
        const b = disc.animate([{ transform: `translateY(${dist}px) scale(1.06,.94)` }, { transform: `translateY(${dist - cr.height * 0.26}px)`, offset: .45 }, { transform: `translateY(${dist}px)` }], { duration: BOUNCE_MS, easing: 'ease-out', fill: 'forwards' });   // rebote
        b.onfinish = () => { fx.innerHTML = ''; done(); };
      };
    }, ENTER_MS + HOLD_MS);
  }

  // El dibujo del tablero esconde la ficha que todavía está cayendo, y agrega la frase de ayuda
  const _renderC4 = renderC4;
  renderC4 = function () {
    _renderC4();
    if (anim) { const el = $('c4Board').children[anim.idx], d = el && el.querySelector('.disc'); if (d) d.style.visibility = 'hidden'; }
    $('c4Board').classList.toggle('c4busy', !!anim);
    $('c4Msg').style.visibility = anim ? 'hidden' : '';                                                 // mientras cae la ficha, el mensaje no tapa la patita
    const g = S.c4; if (g && !g.done && g.turn === 1 && !anim && g.b.filter(v => v === 1).length < HINT_MOVES) $('c4Msg').insertAdjacentHTML('beforeend', `<small class="c4hint">${t('c4Hint')}</small>`);
  };

  // ---------- Tu jugada: el gato suelta la ficha
  c4Move = function (col) {
    const g = S.c4; if (!g || g.done || g.turn !== 1 || anim) return; const r = c4Drop(g.b, col); if (r < 0) return; Snd.init();
    const idx = r * C4_W + col; g.b[idx] = 1; c4Fresh = -1; c4Check();                                   // la jugada se guarda al instante
    if (g.done) c4ShowAt = Math.max(c4ShowAt, Date.now() + 1500);                                       // el resultado se muestra cuando termina la caída
    else { g.turn = 2; save(); }
    anim = { idx }; renderC4();
    dropAnim(idx, 1, () => { anim = null; if (S.c4 !== g) return; renderC4(); if (!g.done && g.turn === 2) c4Bot(); });
  };

  // ---------- Jugada del ratón: el ratón suelta la ficha
  c4Bot = function () {
    const g = S.c4; if (!g || g.done || g.turn !== 2) return; clearTimeout(c4Timer); renderC4();
    c4Timer = setTimeout(() => {
      if (S.c4 !== g || g.done || g.turn !== 2 || anim) return;
      const col = c4Pick(g.b, 2, C4_BOT.depth, C4_BOT.err), r = c4Drop(g.b, col), idx = r * C4_W + col;
      g.b[idx] = 2; c4Fresh = -1; g.turn = 1; c4Check(); if (!g.done) save(); else c4ShowAt = Math.max(c4ShowAt, Date.now() + 1500);
      anim = { idx }; renderC4();
      dropAnim(idx, 2, () => { anim = null; if (S.c4 === g) renderC4(); });
    }, 1000 + Math.random() * 800);
  };

  // Si empiezas otra partida mientras cae una ficha, se limpia la animación
  const _c4Start = c4Start;
  c4Start = function (free) { anim = null; fx.innerHTML = ''; _c4Start(free); };
})();
