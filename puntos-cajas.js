/* =====================================================================
   PURR TYCOON - MINIJUEGO: PUNTOS Y CAJAS (tablero de 5 x 4 cajas)
   - Tú eres el gato 🐱 (rosa) y el bot es el ratón 🐭 (azul). Cada jugador UNE dos puntos
     vecinos: arrastrando de un punto a otro, o tocando un punto y luego el siguiente.
     La línea se dibuja con una animación lenta, de un punto al otro, y el último
     segmento queda brillando. Quien cierra una caja se la queda y juega otra vez.
     Gana quien cierre más cajas (son 20: puede haber empate).
   - 3 partidas gratis al día, +3 viendo un anuncio (las veces que quieras).
     Cada partida cuenta cuando EMPIEZA (ganes, pierdas, empates o te rindas).
   - Recompensa: ganar 6 diamantes, empatar 2, perder o rendirte 0. x2 viendo un anuncio.
   - Si sales del juego, la partida queda guardada y continúa donde la dejaste.
   - Dificultad media: el ratón cierra casi siempre las cajas que puede y casi siempre evita
     regalarte cajas, pero no conoce las estrategias avanzadas de cadenas. Se puede ganar.
   Este archivo se carga DESPUÉS de app.js. No toques nada aquí.
   ===================================================================== */
(function () {
  // ---------- Ajustes (puedes cambiar estos números)
  const C = 5, R = 4;                                   // columnas y filas de CAJAS
  const DP_FREE = 3, DP_MORE = 3;                        // partidas gratis por día / partidas extra por anuncio
  const DP_WIN = 6, DP_DRAW = 2;                         // diamantes por ganar / empatar
  const DP_DRAW_MS = 750;                                // lo que tarda en dibujarse una línea (milisegundos). Más número = más lento
  const BOT = { take: 0.75, safe: 0.72, min: 0.55 };      // probabilidad de que el ratón: cierre una caja disponible / evite regalarte una / regale lo mínimo cuando no le queda otra

  const NB = C * R, HN = (R + 1) * C, VN = R * (C + 1), NE = HN + VN, CW = C + 1; // CW = puntos por fila

  // ---------- Geometría: cada caja tiene 4 líneas (arriba, abajo, izquierda, derecha)
  const BE = [], EB = Array.from({ length: NE }, () => []);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const b = r * C + c, es = [r * C + c, (r + 1) * C + c, HN + r * (C + 1) + c, HN + r * (C + 1) + c + 1];
    BE.push(es); es.forEach(e => EB[e].push(b));
  }
  // Puntos: índice = fila * (columnas + 1) + columna. Línea entre dos puntos vecinos:
  const isNb = (a, b) => { const ra = Math.floor(a / CW), ca = a % CW, rb = Math.floor(b / CW), cb = b % CW; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; };
  const edgeOf = (a, b) => {
    const ra = Math.floor(a / CW), ca = a % CW, rb = Math.floor(b / CW), cb = b % CW;
    return ra === rb ? ra * C + Math.min(ca, cb) : HN + Math.min(ra, rb) * CW + ca;
  };
  const nbrs = a => {
    const r = Math.floor(a / CW), c = a % CW, o = [];
    if (r > 0) o.push(a - CW); if (r < R) o.push(a + CW); if (c > 0) o.push(a - 1); if (c < C) o.push(a + 1);
    return o;
  };

  // ---------- Textos
  Object.assign(I18N.en, { dpTitle: 'Dots & Boxes', dpDesc: 'Close more boxes than the mouse! Win 💎6 (draw 💎2)', dpAgain: 'Box! Go again', dpHint: 'Drag from one dot to another (or tap two dots)' });
  Object.assign(I18N.es, { dpTitle: 'Puntos y cajas', dpDesc: '¡Cierra más cajas que el ratón! Gana 💎6 (empate 💎2)', dpAgain: '¡Caja! Juegas otra vez', dpHint: 'Arrastra de un punto a otro (o toca dos puntos)' });

  // ---------- Anuncios: se registran los dos tipos nuevos (sin tope diario, como los demás minijuegos)
  KIND.dpmore = ['dpmore', 'dpmore']; KIND.dpdbl = ['dpdbl', 'dpdbl'];
  AD_CFG.dpmore = Infinity; AD_CFG.dpdbl = Infinity;

  // ---------- Contadores diarios nuevos (se completan solos y no se pueden reiniciar importando una copia vieja)
  const NUM = ['dpgames', 'dpextra', 'dpmore', 'dpdbl'], MIR = ['dpgames', 'dpextra'], MKEY = 'purr_dp_daily';
  let syncDay = null;
  function mirror() { try { const o = { day: S.daily.day }; MIR.forEach(k => { o[k] = S.daily[k]; }); localStorage.setItem(MKEY, JSON.stringify(o)); } catch (e) {} }
  function fixDaily() {
    const d = S.daily; let bad = false;
    NUM.forEach(k => { if (!Number.isFinite(d[k])) { d[k] = 0; bad = true; } });
    if (bad || syncDay !== d.day) {
      syncDay = d.day;
      try { const m = JSON.parse(localStorage.getItem(MKEY) || 'null'); if (m && m.day === d.day) MIR.forEach(k => { if (Number.isFinite(m[k]) && m[k] > d[k]) d[k] = m[k]; }); } catch (e) {}
      mirror();
    }
  }
  const _dailyReset = dailyReset;
  dailyReset = function () { _dailyReset(); fixDaily(); };
  fixDaily();

  const left = () => DP_FREE + S.daily.dpextra - S.daily.dpgames;

  // Si había una partida guardada con otro tamaño de tablero, se cierra: se paga el premio pendiente o se devuelve la partida
  function sanity() {
    const g = S.dp; if (!g || (g.e && g.e.length === NE && g.b && g.b.length === NB)) return;
    if (g.done && g.reward) S.diamonds += g.reward; else if (!g.done) S.daily.dpgames = Math.max(0, S.daily.dpgames - 1);
    S.dp = null; mirror(); save();
  }
  sanity();

  // ---------- Estilos (fondo sólido: se ve bien sobre el fondo con iconos)
  const st = document.createElement('style');
  st.textContent = `
.dpscore{display:flex;gap:18px;justify-content:center;font-weight:900;font-size:22px;margin-top:4px}
.dpscore .s1{color:#ff6f9c}.dpscore .s2{color:#6cb4ff}
.dphint{display:block;font-size:12px;font-weight:800;opacity:.8;margin-top:2px}
.dpboard{--d:12px;--e:min(68px,calc((min(100vw,440px) - 24px - (var(--c) + 1) * var(--d)) / var(--c)));--dpdur:${DP_DRAW_MS}ms;display:grid;grid-template-columns:repeat(var(--c),var(--d) var(--e)) var(--d);grid-template-rows:repeat(var(--r),var(--d) var(--e)) var(--d);justify-content:center;margin:8px 0 10px;padding:10px;background:#1e1636;border-radius:18px;box-shadow:0 5px 0 #0d0818,0 0 20px #7c5cff44;touch-action:none;user-select:none;-webkit-user-select:none}
.dpd{width:var(--d);height:var(--d);border-radius:50%;background:#fff;box-shadow:0 0 6px #fff8;position:relative;z-index:3;transition:transform .15s,background .15s,box-shadow .15s}
.dpd.cand{animation:dpcand .9s ease-in-out infinite}
.dpd.sel{transform:scale(1.9);background:#ffd45e;box-shadow:0 0 14px #ffd45e;animation:none}
.dpd.tgt{transform:scale(1.9);background:#9bffd9;box-shadow:0 0 14px #9bffd9;animation:none}
@keyframes dpcand{50%{transform:scale(1.7);box-shadow:0 0 12px #fff}}
.dpe{position:relative;pointer-events:none;z-index:1}
.dpe.h{background:repeating-linear-gradient(90deg,#a99ddf 0 5px,transparent 5px 10px) center/100% 3px no-repeat}
.dpe.v{background:repeating-linear-gradient(180deg,#a99ddf 0 5px,transparent 5px 10px) center/3px 100% no-repeat}
.dpe.p1:not(.anim),.dpe.p2:not(.anim){background:none}
.dpe::before{content:"";position:absolute;border-radius:99px;background:transparent;transition:background .15s}
.dpe.h::before{left:-2px;right:-2px;top:50%;height:8px;transform:translateY(-50%)}
.dpe.v::before{top:-2px;bottom:-2px;left:50%;width:8px;transform:translateX(-50%)}
.dpe.p1::before{background:#ff6f9c}.dpe.p2::before{background:#4a9bff}
.dpe.pre::before{background:#ffffffd9}
.dpe.last::before{box-shadow:0 0 10px #fff,0 0 4px #fff}
.dpe.h.fw::before{transform-origin:0 50%}.dpe.h.rv::before{transform-origin:100% 50%}
.dpe.v.fw::before{transform-origin:50% 0}.dpe.v.rv::before{transform-origin:50% 100%}
.dpe.anim.h::before{animation:dpgh var(--dpdur) cubic-bezier(.45,0,.3,1) both}
.dpe.anim.v::before{animation:dpgv var(--dpdur) cubic-bezier(.45,0,.3,1) both}
@keyframes dpgh{from{transform:translateY(-50%) scaleX(0)}to{transform:translateY(-50%) scaleX(1)}}
@keyframes dpgv{from{transform:translateX(-50%) scaleY(0)}to{transform:translateX(-50%) scaleY(1)}}
.dpe.anim::after{content:"";position:absolute;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 0 12px 4px #fff;transform:translate(-50%,-50%);opacity:0;z-index:4}
.dpe.anim.h::after{top:50%}.dpe.anim.v::after{left:50%}
.dpe.anim.h.fw::after{animation:dpthf var(--dpdur) cubic-bezier(.45,0,.3,1) both}
.dpe.anim.h.rv::after{animation:dpthr var(--dpdur) cubic-bezier(.45,0,.3,1) both}
.dpe.anim.v.fw::after{animation:dptvf var(--dpdur) cubic-bezier(.45,0,.3,1) both}
.dpe.anim.v.rv::after{animation:dptvr var(--dpdur) cubic-bezier(.45,0,.3,1) both}
@keyframes dpthf{0%{left:0;opacity:1}92%{opacity:1}100%{left:100%;opacity:0}}
@keyframes dpthr{0%{left:100%;opacity:1}92%{opacity:1}100%{left:0;opacity:0}}
@keyframes dptvf{0%{top:0;opacity:1}92%{opacity:1}100%{top:100%;opacity:0}}
@keyframes dptvr{0%{top:100%;opacity:1}92%{opacity:1}100%{top:0;opacity:0}}
.dpb{display:grid;place-items:center;font-size:calc(var(--e)*.5);line-height:1;border-radius:8px;background:#251c42;transition:background .2s}
.dpb.o1{background:#7a3358}.dpb.o2{background:#2c4f8f}
.dpb span.pop{animation:bump .35s}
`;
  document.head.appendChild(st);

  // ---------- Pantalla del juego (misma estructura que los otros minijuegos)
  const dpg = document.createElement('div'); dpg.className = 'wlg'; dpg.id = 'dpg'; dpg.hidden = true;
  dpg.innerHTML = '<div id="dpBg" class="mgbg"></div><div class="wlbox ttbox"><div class="wlbar"><button id="dpClose" aria-label="Close">✕</button><div class="wlt"><span>🔲</span><b id="dpTitle"></b></div><div class="wlinfo" id="dpInfo"></div></div><div class="ttstatus" id="dpMsg"></div><div class="dpscore" id="dpScore"></div><div class="dpboard" id="dpBoard" style="--c:' + C + ';--r:' + R + '"></div><div class="wlact" id="dpAct"></div></div>';
  $('app').appendChild(dpg);

  // ---------- Lógica del juego
  let dpTimer = 0, dpShowAt = 0, dpRevT = 0;
  let dpFresh = new Set(), dpHold = new Set(), dpBusy = false, dpAnim = null, dpMover = 1; // dpBusy = hay una línea dibujándose
  let dpSel = -1, dpDrag = null, dpCtr = null;                                              // punto seleccionado / arrastre en curso
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const sides = (g, b) => { const e = BE[b]; return (g.e[e[0]] ? 1 : 0) + (g.e[e[1]] ? 1 : 0) + (g.e[e[2]] ? 1 : 0) + (g.e[e[3]] ? 1 : 0); };
  const gainOf = (g, e) => { let n = 0; for (const b of EB[e]) if (!g.b[b] && sides(g, b) === 3) n++; return n; };    // cajas que cerraría la línea e
  const scores = (g, hold) => { let p = 0, m = 0; g.b.forEach((o, i) => { if (hold && hold.has(i)) return; if (o === 1) p++; else if (o === 2) m++; }); return [p, m]; };

  function apply(g, e, who) { // dibuja la línea y devuelve cuántas cajas cerró
    g.e[e] = who; g.last = e; let n = 0;
    for (const b of EB[e]) if (!g.b[b] && sides(g, b) === 4) { g.b[b] = who; n++; dpFresh.add(b); }
    return n;
  }
  function giveAway(g, e) { // cuántas cajas podría tomar el rival (de forma voraz) si se dibuja e
    const t = { e: g.e.slice(), b: g.b.slice() }; t.e[e] = 1;
    for (const b of EB[e]) if (!t.b[b] && sides(t, b) === 4) t.b[b] = 1;
    let n = 0, again = true;
    while (again) {
      again = false;
      for (let x = 0; x < NE; x++) {
        if (t.e[x]) continue; const k = gainOf(t, x); if (!k) continue;
        t.e[x] = 1; for (const b of EB[x]) if (!t.b[b] && sides(t, b) === 4) t.b[b] = 1; n += k; again = true;
      }
    }
    return n;
  }
  function pick(g) { // elección del ratón
    const free = []; for (let e = 0; e < NE; e++) if (!g.e[e]) free.push(e);
    const take = free.filter(e => gainOf(g, e) > 0);
    if (take.length && Math.random() < BOT.take) { const mx = Math.max(...take.map(e => gainOf(g, e))); return rnd(take.filter(e => gainOf(g, e) === mx)); }
    const safe = free.filter(e => !EB[e].some(b => !g.b[b] && sides(g, b) === 2)); // no deja una caja con 3 lados
    if (safe.length) return Math.random() < BOT.safe ? rnd(safe) : rnd(free);
    if (Math.random() >= BOT.min) return rnd(free);
    let best = 1e9, bs = [];
    free.forEach(e => { const n = giveAway(g, e); if (n < best) { best = n; bs = [e]; } else if (n === best) bs.push(e); }); // si debe regalar, regala lo menos posible
    return rnd(bs);
  }

  function check(g, delay) { // fin de partida (delay = lo que falta para que termine de dibujarse la última línea)
    if (g.done || !g.b.every(Boolean)) return;
    const [p, m] = scores(g); g.done = p > m ? 1 : p < m ? 2 : 3; g.reward = g.done === 1 ? DP_WIN : g.done === 3 ? DP_DRAW : 0;
    dpShowAt = Date.now() + (delay || 0) + 700;
    setTimeout(() => { if (g.done === 1) { Snd.fanfare(); confetti(); } else if (g.done === 2) Snd.tone('triangle', 330, 150, 0.5, 0.2); else if (g.done === 3) Snd.fx('empate'); }, (delay || 0) + 700);
    save(true);
  }

  function render() {
    const g = S.dp; if (!g) return;
    const wait = g.done && Date.now() < dpShowAt; if (wait) { clearTimeout(dpRevT); dpRevT = setTimeout(render, dpShowAt - Date.now() + 30); }
    const fresh = dpFresh; dpFresh = new Set();
    let h = '';
    for (let rr = 0; rr <= 2 * R; rr++) for (let cc = 0; cc <= 2 * C; cc++) {
      if (rr % 2 === 0 && cc % 2 === 0) { h += `<i class="dpd" data-d="${(rr / 2) * CW + cc / 2}"></i>`; continue; }
      if (rr % 2 === 1 && cc % 2 === 1) {
        const b = ((rr - 1) / 2) * C + (cc - 1) / 2, o = dpHold.has(b) ? 0 : g.b[b]; // las cajas recién cerradas aparecen cuando termina de dibujarse la línea
        h += `<div class="dpb ${o ? 'o' + o : ''}">${o ? `<span class="${fresh.has(b) ? 'pop' : ''}">${o === 1 ? '🐱' : '🐭'}</span>` : ''}</div>`; continue;
      }
      const hor = rr % 2 === 0, e = hor ? (rr / 2) * C + (cc - 1) / 2 : HN + ((rr - 1) / 2) * CW + cc / 2;
      const an = dpAnim && dpAnim.e === e ? ` anim ${dpAnim.rev ? 'rv' : 'fw'}` : '';
      h += `<i class="dpe ${hor ? 'h' : 'v'}${g.e[e] ? ' p' + g.e[e] : ''}${g.last === e ? ' last' : ''}${an}" data-e="${e}"></i>`;
    }
    $('dpBoard').innerHTML = h;
    const [p, m] = scores(g, dpHold);
    $('dpScore').innerHTML = `<span class="s1">🐱 ${p}</span><span class="s2">🐭 ${m}</span>`;
    $('dpInfo').textContent = t('wlLeft', { n: Math.min(3, left()), m: 3 });
    const next = `<button id="dpAgain" class="go">▶ ${t('wlAgain')}</button>`, exit = `<button id="dpExit">${t('wlExit')}</button>`;
    let msg = '', act = '';
    if (!g.done) {
      const thinking = `🐭 ${t('ttThinking')}<i class="dots"></i>`;
      if (dpBusy) msg = dpMover === 2 ? thinking : '';
      else if (g.turn === 1) msg = (g.again ? `😸 ${t('dpAgain')}` : t('ttYour')) + (g.e.filter(Boolean).length < 4 ? `<small class="dphint">${t('dpHint')}</small>` : '');
      else msg = thinking;
      act = `<button id="dpGive">🏳 ${t('wlGive')}</button>`;
    } else if (wait) { msg = ''; act = ''; }
    else {
      msg = g.done === 1 ? `😸 ${t('ttWin')}` : g.done === 2 ? `😿 ${t('ttLose')}` : `😺 ${t('ttDraw')}`;
      act = g.reward ? `<button id="dpClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="dpX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>` : g.done === 2 && !g.gaveUp ? exit + `<button id="dpRematch" class="ad">🎬 ${t('ttRematch')}</button>` : exit + next;
    }
    $('dpMsg').innerHTML = msg; $('dpAct').innerHTML = act;
    paintSel();
  }

  // ---------- Selección de puntos (resalta el punto elegido y a qué puntos puede unirse)
  function paintSel() {
    const g = S.dp, b = $('dpBoard'); if (!g) return;
    b.querySelectorAll('.dpd.sel,.dpd.cand,.dpd.tgt,.dpe.pre').forEach(x => x.classList.remove('sel', 'cand', 'tgt', 'pre'));
    if (g.done || g.turn !== 1 || dpBusy) return;
    const s = dpDrag ? dpDrag.s : dpSel; if (s < 0) return;
    const dot = i => b.querySelector(`.dpd[data-d="${i}"]`);
    if (dot(s)) dot(s).classList.add('sel');
    nbrs(s).forEach(n => { if (!g.e[edgeOf(s, n)] && dot(n)) dot(n).classList.add('cand'); });
    if (dpDrag && dpDrag.t >= 0) {
      if (dot(dpDrag.t)) { dot(dpDrag.t).classList.remove('cand'); dot(dpDrag.t).classList.add('tgt'); }
      const el = b.querySelector(`.dpe[data-e="${edgeOf(s, dpDrag.t)}"]`); if (el) el.classList.add('pre');
    }
  }
  function centers() {
    const a = [...$('dpBoard').querySelectorAll('.dpd')].map(el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    a.spacing = a.length > 1 ? Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y) : 40; return a;
  }
  function nearest(x, y) { let bi = -1, bd = 1e9; dpCtr.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; bi = i; } }); return { i: bi, d: bd }; }
  const canJoin = (a, b) => S.dp && !S.dp.done && S.dp.turn === 1 && !dpBusy && isNb(a, b) && !S.dp.e[edgeOf(a, b)];

  const board = $('dpBoard');
  board.addEventListener('pointerdown', e => {
    const g = S.dp; if (!g || g.done || g.turn !== 1 || dpBusy) return; e.preventDefault(); Snd.init();
    dpCtr = centers(); const near = nearest(e.clientX, e.clientY); if (near.i < 0 || near.d > dpCtr.spacing * 0.75) return;
    try { board.setPointerCapture(e.pointerId); } catch (x) {}
    if (dpSel >= 0 && dpSel !== near.i && canJoin(dpSel, near.i)) { const a = dpSel; dpSel = -1; dpDrag = null; move(edgeOf(a, near.i), a > near.i); return; } // toque 1 + toque 2
    dpDrag = { s: near.i, t: -1, moved: false }; paintSel();
  });
  board.addEventListener('pointermove', e => {
    if (!dpDrag || !dpCtr) return; const near = nearest(e.clientX, e.clientY);
    if (near.i !== dpDrag.s) { dpDrag.moved = true; dpDrag.t = canJoin(dpDrag.s, near.i) ? near.i : -1; } else dpDrag.t = -1;
    paintSel();
  });
  const endDrag = e => {
    if (!dpDrag) return; const d = dpDrag; dpDrag = null;
    if (e.type === 'pointercancel') { paintSel(); return; }
    if (d.moved && d.t >= 0) { dpSel = -1; move(edgeOf(d.s, d.t), d.s > d.t); return; }         // arrastre: une los dos puntos
    dpSel = d.moved ? d.s : (dpSel === d.s ? -1 : d.s);                                          // toque: elige / quita el punto
    paintSel();
  };
  board.addEventListener('pointerup', endDrag); board.addEventListener('pointercancel', endDrag);

  // ---------- Jugadas
  function commit(e, who, rev) { // dibuja la línea (con animación), y cuando termina sigue el juego
    const g = S.dp; dpFresh = new Set();
    const n = apply(g, e, who); dpHold = new Set(dpFresh); dpFresh = new Set();
    dpBusy = true; dpMover = who; dpAnim = { e, rev: !!rev }; dpSel = -1; dpDrag = null;
    Snd.pop(who === 1 ? 1.1 : 0.7);
    check(g, DP_DRAW_MS);
    if (!g.done) { g.again = who === 1 && n ? 1 : 0; if (!n) g.turn = 3 - who; }
    save(); render();
    setTimeout(() => {
      if (S.dp !== g) return;
      dpBusy = false; dpAnim = null; dpFresh = dpHold; dpHold = new Set(); if (n) Snd.fx(who === 1 ? 'jugada' : 'jugada-raton');   // acierto: suena como el turno del gato / del ratón en el Triki
      render(); if (!g.done && g.turn === 2) bot(who === 2 && n > 0);
    }, DP_DRAW_MS + 60);
  }
  function move(e, rev) { const g = S.dp; if (!g || g.done || g.turn !== 1 || g.e[e] || dpBusy) return; Snd.init(); commit(e, 1, rev); }
  function bot(more) { // el ratón "piensa" un momento antes de cada jugada
    const g = S.dp; if (!g || g.done || g.turn !== 2 || dpBusy) return; clearTimeout(dpTimer); render();
    dpTimer = setTimeout(() => { if (S.dp !== g || g.done || g.turn !== 2 || dpBusy) return; commit(pick(g), 2, Math.random() < 0.5); }, more ? 450 : 800 + Math.random() * 500);
  }

  const openDP = () => { $('dpBg').innerHTML = $('bg').innerHTML; $('dpTitle').textContent = t('dpTitle'); dpg.hidden = false; render(); };
  function closeDP() { dpSel = -1; dpDrag = null; if (S.dp && S.dp.done && S.dp.reward) claim(1); dpg.hidden = true; renderMinigames(); save(); }

  function start(free) {            // free = revancha ganada con un anuncio: no gasta una de las partidas del día
    sanity();
    if (S.dp && !S.dp.done) { dpSel = -1; check(S.dp, 0); openDP(); return bot(false); }   // continuar la partida donde quedó
    if (!free && left() <= 0) return askNoGames({ more: moreGames, start: start, exit: dpg.hidden ? null : closeDP });
    if (!free) { S.daily.dpgames++; mirror(); }                                                              // la partida cuenta desde que empieza
    S.dp = { e: Array(NE).fill(0), b: Array(NB).fill(0), turn: 1, done: 0, reward: 0, last: -1, again: 0 };
    dpFresh = new Set(); dpHold = new Set(); dpBusy = false; dpAnim = null; dpSel = -1; dpDrag = null; save(true); Snd.init(); openDP();
  }

  function claim(x) {
    const g = S.dp; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true);
    toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!dpg.hidden) render();
  }
  function giveUp() { const g = S.dp; if (!g || g.done) return; askConfirm(t('wlGiveAsk'), ok => { if (!ok) return; g.done = 2; g.gaveUp = 1; g.reward = 0; dpShowAt = 0; dpSel = -1; save(true); render(); }); }
  async function moreGames() {
    if (left() > 0) return true;
    if (await AdGate.show('dpmore')) { S.daily.dpextra += DP_MORE; mirror(); save(true); toast(t('wlMoreOk', { n: DP_MORE })); renderMinigames(); if (!dpg.hidden) render(); return true; }
    return false;
  }

  dpg.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    switch (b.id) {
      case 'dpClose': case 'dpExit': closeDP(); break; case 'dpGive': giveUp(); break; case 'dpClaim': claim(1); break;
      case 'dpX2': if (await AdGate.show('dpdbl')) claim(2); break; case 'dpAgain': start(); break; case 'dpRematch': if (await AdGate.show('rematch')) start(true); break; case 'dpMore': moreGames(); break;
    }
  });

  // ---------- Tarjeta en el menú de Minijuegos
  const _renderMinigames = renderMinigames;
  renderMinigames = function () {
    sanity(); _renderMinigames();
    const g = S.dp, l = left();
    const btn = g && !g.done ? `<button class="buy can" id="dpPlay">${t('wlResume')}</button>`
      : `<button class="buy can" id="dpPlay">${t('wlPlay')}</button>`;   // sin partidas también dice Jugar: al tocarlo sale el aviso con el anuncio
    $('minigames-root').insertAdjacentHTML('beforeend', `<div class="card wlcard"><span class="ico big">🔲</span><div class="info"><b>${t('dpTitle')}</b><small>${t('dpDesc')}</small></div>${btn}</div>`);
  };
  $('minigames-root').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'dpPlay') start(); else if (b.id === 'dpMore') moreGames();
  });

  // La patita de la suerte no aparece mientras juegas
  const _luckyTick = luckyTick;
  luckyTick = function () { if (!dpg.hidden) return; _luckyTick(); };

  renderAll(); // muestra la tarjeta nueva
})();
