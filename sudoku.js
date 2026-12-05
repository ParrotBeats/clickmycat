/* =====================================================================
   PURR TYCOON - Minijuego: SUDOKU
   - Cuadrícula de 9x9: cada fila, cada columna y cada cuadro de 3x3 debe llevar
     los números del 1 al 9 sin repetir. Dificultad MEDIA: cada tablero tiene una sola
     solución, se resuelve sin adivinar, pero hay que pensar (no es de los fáciles).
   - ERRORES: tienes derecho a 3. Al 4.º pierdes. Con un anuncio puedes tener una
     última oportunidad (una sola por partida).
   - AYUDA (💡): con un anuncio se revela una casilla. Misma regla que en Worldly:
     una ayuda cada 1 minuto (la espera se comparte con las ayudas de Worldly y Sopa de letras).
   - Al tocar un número (en el tablero o en el teclado) se marcan todos los iguales.
   - Teclado de números GRANDE (dos filas) con la cantidad que FALTA de cada uno en la esquina.
   - Los cuadros de 3x3 se distinguen bien: línea gruesa clara entre ellos y fondo alternado.
   - Notas ✏️, borrar ⌫, deshacer ↩, cronómetro, filas/columnas/cuadros que brillan al completarse.
   - PREMIO: 💎 base por ganar + extra por no cometer errores + extra por no usar ayudas.
     Se puede duplicar con un anuncio. Mismas reglas que los demás minijuegos: 3 partidas
     gratis al día + 3 más por cada anuncio, botón Rendirme y la partida se guarda si sales.
   - Estadísticas (solo para presumir, no cambian la economía): racha de victorias y mejor tiempo.
   Se puede cambiar lo que está dentro del recuadro de AJUSTES (justo debajo).
   Este archivo se carga DESPUÉS de damas.js. No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const SD_FREE = 3;         // partidas gratis al día
  const SD_MORE = 3;         // partidas que da cada anuncio
  const SD_WIN = 10;         // 💎 por completar el sudoku
  const SD_PERFECT = 2;      // 💎 extra si lo completas sin ningún error
  const SD_NOHELP = 2;       // 💎 extra si lo completas sin usar ayudas
  const SD_MAX_ERR = 3;      // errores permitidos: al siguiente (el 4.º) pierdes
  const SD_CLUES = 33;       // números que vienen puestos al empezar (menos = más difícil; 33 = medio)
  const SD_MIN_HIDDEN = 8;   // el tablero debe necesitar al menos tantos "números escondidos" (que solo caben en un lugar) para que no sea fácil
  // -----------------------------------------------------------------

  window.SD_CFG = { win: SD_WIN, perfect: SD_PERFECT, nohelp: SD_NOHELP, errs: SD_MAX_ERR }; // lo lee tutorial.js para el texto de información

  // ---------- Textos
  Object.assign(I18N.en, {
    sdTitle: 'Sudoku', sdDesc: `Fill the grid. Win 💎${SD_WIN} (up to 💎${SD_WIN + SD_PERFECT + SD_NOHELP})`, sdErr: 'Mistakes', sdUndo: 'Undo', sdErase: 'Erase', sdNotes: 'Notes', sdHelp: 'Hint', sdOn: 'ON', sdOff: 'OFF',
    sdLastErr: 'One more mistake and you lose!', sdErrToast: '❌ Mistake {n}/{m}', sdPrep: 'Tap a square, then a number',
    sdWin: 'Solved in {s}!', sdLoseAsk: 'Too many mistakes! Want one last chance?', sdLast: 'Last chance (watch ad)', sdNoThanks: 'No thanks', sdLose: 'You lost this one',
    sdNoErr: 'no mistakes', sdNoHelp: 'no hints', sdBase: 'solved', sdStreak: 'Win streak', sdBest: 'Best time', sdNoHints: 'Nothing left to reveal',
    sdHintOk: '💡 Revealed: {c}', sdFull: 'That number is already complete'
  });
  Object.assign(I18N.es, {
    sdTitle: 'Sudoku', sdDesc: `Completa la cuadrícula. Gana 💎${SD_WIN} (hasta 💎${SD_WIN + SD_PERFECT + SD_NOHELP})`, sdErr: 'Errores', sdUndo: 'Deshacer', sdErase: 'Borrar', sdNotes: 'Notas', sdHelp: 'Ayuda', sdOn: 'SÍ', sdOff: 'NO',
    sdLastErr: '¡Un error más y pierdes!', sdErrToast: '❌ Error {n}/{m}', sdPrep: 'Toca una casilla y luego un número',
    sdWin: '¡Completado en {s}!', sdLoseAsk: '¡Demasiados errores! ¿Quieres una última oportunidad?', sdLast: 'Última oportunidad (ver anuncio)', sdNoThanks: 'No, gracias', sdLose: 'Perdiste esta vez',
    sdNoErr: 'sin errores', sdNoHelp: 'sin ayudas', sdBase: 'completado', sdStreak: 'Racha de victorias', sdBest: 'Mejor tiempo', sdNoHints: 'No queda nada por revelar',
    sdHintOk: '💡 Revelado: {c}', sdFull: 'Ese número ya está completo'
  });

  // ---------- Anuncios: se registran los tres tipos nuevos (sin tope diario, como los demás minijuegos)
  KIND.sdmore = ['sdmore', 'sdmore']; KIND.sdlast = ['sdlast', 'sdlast']; KIND.sddbl = ['sddbl', 'sddbl'];
  AD_CFG.sdmore = Infinity; AD_CFG.sdlast = Infinity; AD_CFG.sddbl = Infinity;

  // ---------- Contadores diarios nuevos (se completan solos y no se pueden reiniciar importando una copia vieja)
  const NUM = ['sdgames', 'sdextra', 'sdmore', 'sdlast', 'sddbl'], MIR = ['sdgames', 'sdextra'], MKEY = 'purr_sd_daily';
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

  const left = () => SD_FREE + S.daily.sdextra - S.daily.sdgames;

  // ---------- Generador de tableros (rápido: unos pocos milisegundos)
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ROW = i => (i / 9) | 0, COL = i => i % 9, BOX = i => ((((i / 9) | 0) / 3) | 0) * 3 + (((i % 9) / 3) | 0);
  const POP = new Uint8Array(1024); for (let i = 1; i < 1024; i++) POP[i] = POP[i >> 1] + (i & 1);
  const PEERS = Array.from({ length: 81 }, (_, i) => { const r = []; for (let j = 0; j < 81; j++) if (j !== i && (ROW(j) === ROW(i) || COL(j) === COL(i) || BOX(j) === BOX(i))) r.push(j); return r; });
  const UNITS = []; // por cada k: fila k, columna k, cuadro k
  for (let k = 0; k < 9; k++) { const r = [], c = [], b = []; for (let i = 0; i < 81; i++) { if (ROW(i) === k) r.push(i); if (COL(i) === k) c.push(i); if (BOX(i) === k) b.push(i); } UNITS.push(r, c, b); }

  // Cuenta cuántas soluciones tiene un tablero (se detiene en "limit"); con random=true crea un tablero completo al azar
  function solve(grid, limit, random) {
    const g = Int8Array.from(grid), rows = new Int16Array(9), cols = new Int16Array(9), bxs = new Int16Array(9);
    for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i]; rows[ROW(i)] |= b; cols[COL(i)] |= b; bxs[BOX(i)] |= b; }
    let count = 0, sol = null;
    const rec = () => {
      let best = -1, bm = 0, bn = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) {
        const av = ~(rows[ROW(i)] | cols[COL(i)] | bxs[BOX(i)]) & 0x3FE, n = POP[av];
        if (n < bn) { best = i; bm = av; bn = n; if (n <= 1) break; }
      }
      if (best < 0) { count++; if (!sol) sol = Int8Array.from(g); return count >= limit; }
      if (!bn) return false;
      const r = ROW(best), c = COL(best), b = BOX(best), ds = [];
      for (let d = 1; d <= 9; d++) if (bm & (1 << d)) ds.push(d);
      if (random) shuffle(ds);
      for (const d of ds) {
        const bit = 1 << d; g[best] = d; rows[r] |= bit; cols[c] |= bit; bxs[b] |= bit;
        if (rec()) return true;
        g[best] = 0; rows[r] &= ~bit; cols[c] &= ~bit; bxs[b] &= ~bit;
      }
      return false;
    };
    rec(); return { count, sol };
  }
  // Resuelve como una persona (sin adivinar): casillas con un solo número posible y números que solo caben en un lugar
  function logic(p) {
    const g = Int8Array.from(p), cand = new Int16Array(81);
    const calc = () => { for (let i = 0; i < 81; i++) { if (g[i]) { cand[i] = 0; continue; } let m = 0x3FE; for (const q of PEERS[i]) if (g[q]) m &= ~(1 << g[q]); cand[i] = m; } };
    let hidden = 0;
    for (;;) {
      calc(); let done = true; for (let i = 0; i < 81; i++) if (!g[i]) { done = false; break; }
      if (done) return { ok: true, hidden };
      let prog = false;
      for (let i = 0; i < 81; i++) if (!g[i] && POP[cand[i]] === 1) { g[i] = 31 - Math.clz32(cand[i]); prog = true; calc(); }
      if (prog) continue;
      outer: for (const u of UNITS) for (let d = 1; d <= 9; d++) {
        let pos = -1, n = 0, has = false;
        for (const i of u) { if (g[i] === d) { has = true; break; } if (!g[i] && (cand[i] & (1 << d))) { n++; pos = i; } }
        if (!has && n === 1) { g[pos] = d; hidden++; prog = true; break outer; }
      }
      if (!prog) return { ok: false, hidden };
    }
  }
  function makePuzzle() {
    let fallback = null;
    for (let a = 0; a < 120; a++) {
      const full = solve(new Int8Array(81), 1, true).sol, p = Int8Array.from(full); let clues = 81;
      for (const k of shuffle(Array.from({ length: 41 }, (_, i) => i))) {          // se quitan números por parejas simétricas, cuidando que siga habiendo UNA sola solución
        if (clues <= SD_CLUES) break;
        const x = k, y = 80 - k, sx = p[x], sy = p[y]; p[x] = 0; p[y] = 0;
        if (solve(p, 2).count !== 1) { p[x] = sx; p[y] = sy; } else clues -= x === y ? 1 : 2;
      }
      if (clues > SD_CLUES + 2) continue;
      const L = logic(p); if (!L.ok) continue;                                     // siempre se puede resolver pensando
      if (L.hidden >= SD_MIN_HIDDEN) return { p, full };                           // ... pero no es trivial
      if (!fallback) fallback = { p, full };
    }
    if (fallback) return fallback;
    const full = solve(new Int8Array(81), 1, true).sol; return { p: Int8Array.from(full), full };  // (nunca debería pasar)
  }

  // ---------- Estado de la partida
  // S.sd = { p: tablero inicial (81 cifras, 0 = vacío), s: solución, v: lo que hay ahora, n: notas (bits 1-9), err, hint, sec, done, reward, hc: casillas reveladas, extra, declined, gaveUp }
  // done: 0 jugando · 1 ganó · 2 perdió
  const sol = (g, i) => +g.s[i];
  const given = (g, i) => g.p[i] !== '0';
  const locked = (g, i) => given(g, i) || g.v[i] === sol(g, i);                  // casillas fijas: las que venían puestas y las que ya están bien
  const remaining = (g, d) => { let n = 0; for (let i = 0; i < 81; i++) if (g.v[i] === d && sol(g, i) === d) n++; return 9 - n; };
  const isValid = g => g && g.p && g.p.length === 81 && g.s && g.s.length === 81 && Array.isArray(g.v) && g.v.length === 81 && Array.isArray(g.n) && g.n.length === 81;
  const stats = () => (S.sdst = Object.assign({ w: 0, l: 0, best: 0, streak: 0, top: 0 }, S.sdst));

  function sanity() {
    const g = S.sd; if (!g || isValid(g)) return;
    if (g.done && g.reward) S.diamonds += g.reward; else if (!g.done) S.daily.sdgames = Math.max(0, S.daily.sdgames - 1);
    S.sd = null; mirror(); save();
  }
  sanity();

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
#sdg .wlbox{padding-left:6px;padding-right:6px}
#sdg .wlbar,#sdg .wlact,#sdg .ttstatus{padding-left:4px;padding-right:4px}
#sdg .ttstatus{font-size:16px;min-height:24px;margin-top:2px}
#sdg .ttstatus b.hot{color:#ff6f9c}
#sdg .sdhint{display:block;font-size:11.5px;font-weight:800;opacity:.9;margin-top:2px}
#sdg .sdhint.hot{color:#ff9fb4}
#sdg .sdrew{display:block;font-size:12.5px;font-weight:800;color:#ffd45e;margin-top:3px}
.sdboard{--bw:min(calc(100vw - 24px),calc(100dvh - 288px),440px);width:var(--bw);height:var(--bw);margin:2px auto;display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr);border-radius:10px;overflow:hidden;background:#0d0818;box-shadow:0 0 0 3px #d8cfff,0 6px 0 3px #0d0818,0 0 24px #7c5cff55;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.sdc{position:relative;display:grid;place-items:center;background:#34295a;color:#fff;font-weight:900;font-size:calc(var(--bw)/9*.56);line-height:1;cursor:pointer;touch-action:manipulation;box-shadow:inset 0 0 0 .5px #ffffff26}
.sdc.br{border-right:3px solid #d8cfff}.sdc.bb{border-bottom:3px solid #d8cfff}
.sdc.t1{background-image:linear-gradient(#00000040,#00000040)}
.sdc.giv{color:#fff;background:#3d3168}
.sdc.usr{color:#8fd3ff}
.sdc.hnt{color:#7cf0c9}
.sdc.bad{color:#ff7a8f;background:#5a2547}
.sdc.pr{background:#43377a}
.sdc.giv.pr{background:#4b3e86}
.sdc.same{background:#6a55c4}
.sdc.sel{background:#7c5cff;box-shadow:inset 0 0 0 3px #ffd45e;z-index:1}
.sdc.bad.sel{background:#8a3a6a}
.sdc.shk{animation:sdshake .4s}
@keyframes sdshake{20%,60%{transform:translateX(-4px)}40%,80%{transform:translateX(4px)}}
.sdc.fl{animation:sdflash .7s ease-out;animation-delay:var(--d,0s)}
@keyframes sdflash{0%{background:#ffd45e;color:#2b1a3a;transform:scale(1.12)}100%{transform:scale(1)}}
.sdn9{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:7%;pointer-events:none}
.sdn9 b{display:grid;place-items:center;font-size:calc(var(--bw)/9*.22);font-weight:800;color:#c9bff5;line-height:1}
.sdn9 b.hl{color:#ffd45e;font-size:calc(var(--bw)/9*.27)}
.sdtools{width:100%;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px}
.sdtools:empty,#sdAct:empty,.sdpad:empty{display:none}
.sdtools button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:6px 2px;border-radius:12px;background:#3a2d55;color:#fff;font-weight:900;min-width:0;box-shadow:0 3px 0 #1b1230}
.sdtools button span{font-size:19px;line-height:1.1}
.sdtools button small{font-size:10.5px;font-weight:800;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sdtools button.on{background:linear-gradient(180deg,#ffb52e,#ff9f1c);color:#2b1a3a;box-shadow:0 3px 0 #a14d2e}
.sdtools button.ad{background:linear-gradient(90deg,#ff9f1c,#ff6f9c);color:#2b1a3a;box-shadow:0 3px 0 #b8416a}
.sdtools button.ad.cool{opacity:.65}
.sdtools button:active{transform:translateY(2px)}
.sdpad{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px;width:100%;box-sizing:border-box}
.sdn{position:relative;flex:0 0 calc((100% - 24px)/5);height:50px;border-radius:12px;background:#4a3d78;color:#fff;font-weight:900;font-size:28px;line-height:1;display:grid;place-items:center;box-shadow:0 3px 0 #1b1230;padding:0;min-width:0}
.sdn small{position:absolute;right:6px;bottom:3px;font-size:12px;font-weight:900;color:#d9ceff;line-height:1}
.sdn.on{background:#7c5cff;box-shadow:0 3px 0 #3d2c9a,0 0 0 2px #ffd45e}
.sdn.note{background:#5b4a1f;color:#ffd45e}
.sdn:disabled{opacity:.28;box-shadow:none}
.sdn:active:not(:disabled){transform:translateY(2px)}
#sdAct button{min-width:42%}
@media (prefers-reduced-motion:reduce){.sdc.shk,.sdc.fl{animation:none}}
`;
  document.head.appendChild(st);

  // ---------- Pantalla del juego (misma estructura que los otros minijuegos)
  const sdg = document.createElement('div'); sdg.className = 'wlg'; sdg.id = 'sdg'; sdg.hidden = true;
  sdg.innerHTML = '<div id="sdBg" class="mgbg"></div><div class="wlbox ttbox"><div class="wlbar"><button id="sdClose" aria-label="Close">✕</button><div class="wlt"><span>🔢</span><b id="sdTitle"></b></div><div class="wlinfo" id="sdInfo"></div></div><div class="ttstatus" id="sdMsg"></div><div class="sdboard" id="sdBoard"></div><div class="sdtools" id="sdTools"></div><div class="sdpad" id="sdPad"></div><div class="wlact" id="sdAct"></div></div>';
  $('app').appendChild(sdg);

  let sdSel = -1, sdHL = 0, sdNotes = false, sdShowAt = 0, sdRevT = 0, sdShake = -1, sdFlash = new Set(), sdFlashT = 0, undoStack = [];

  const hlDigit = g => sdHL || (sdSel >= 0 && g.v[sdSel] ? g.v[sdSel] : 0);   // número que se marca en todo el tablero

  function statusHTML(g) {
    const hot = g.err >= SD_MAX_ERR;
    return `⏱ ${fmtTime(g.sec)} · ${t('sdErr')} <b class="${hot ? 'hot' : ''}">${g.err}/${SD_MAX_ERR}</b>${hot ? `<small class="sdhint hot">${t('sdLastErr')}</small>` : ''}`;
  }

  function render() {
    const g = S.sd; if (!g || !isValid(g)) return;
    const wait = g.done && Date.now() < sdShowAt; if (wait) { clearTimeout(sdRevT); sdRevT = setTimeout(render, sdShowAt - Date.now() + 30); }
    const hd = hlDigit(g), pe = sdSel >= 0 ? new Set(PEERS[sdSel]) : null;
    let h = '';
    for (let i = 0; i < 81; i++) {
      const v = g.v[i], r = ROW(i), c = COL(i), bad = v && v !== sol(g, i); let cls = 'sdc';
      if (c % 3 === 2 && c < 8) cls += ' br'; if (r % 3 === 2 && r < 8) cls += ' bb';
      if ((((r / 3) | 0) + ((c / 3) | 0)) % 2) cls += ' t1';
      if (v) cls += given(g, i) ? ' giv' : bad ? ' bad' : g.hc.includes(i) ? ' hnt' : ' usr';
      if (i === sdSel) cls += ' sel'; else if (pe && pe.has(i)) cls += ' pr';
      if (hd && v === hd && i !== sdSel) cls += ' same';
      if (sdShake === i) cls += ' shk';
      let style = ''; if (sdFlash.has(i)) { cls += ' fl'; style = ` style="--d:${(((i % 9) + ((i / 9) | 0)) * 0.03).toFixed(2)}s"`; }
      let inner = v ? v : '';
      if (!v && g.n[i]) { let nn = ''; for (let d = 1; d <= 9; d++) nn += g.n[i] & (1 << d) ? `<b class="${hd === d ? 'hl' : ''}">${d}</b>` : '<b></b>'; inner = `<div class="sdn9">${nn}</div>`; }
      h += `<div class="${cls}" data-i="${i}"${style}>${inner}</div>`;
    }
    $('sdBoard').innerHTML = h;
    $('sdInfo').textContent = t('wlLeft', { n: left(), m: SD_FREE + S.daily.sdextra });
    const next = left() > 0 ? `<button id="sdAgain" class="go">▶ ${t('wlAgain')} (${left()})</button>` : `<button id="sdMore" class="ad">🎬 ${t('wlMore')}</button>`, exit = `<button id="sdExit">${t('wlExit')}</button>`;
    let msg = '', act = '', tools = '', pad = '';
    if (!g.done) {
      msg = statusHTML(g);
      tools = `<button id="sdUndo"><span>↩</span><small>${t('sdUndo')}</small></button><button id="sdErase"><span>⌫</span><small>${t('sdErase')}</small></button>`
        + `<button id="sdNote" class="${sdNotes ? 'on' : ''}"><span>✏️</span><small>${t('sdNotes')} ${sdNotes ? t('sdOn') : t('sdOff')}</small></button>`
        + `<button id="sdHint" class="ad"><span>💡</span><small id="sdHintTx">${t('sdHelp')}</small></button>`
        + `<button id="sdGive"><span>🏳</span><small>${t('wlGive')}</small></button>`;
      for (let d = 1; d <= 9; d++) { const rem = remaining(g, d); pad += `<button class="sdn ${rem ? '' : 'ok'} ${hd === d ? 'on' : ''} ${sdNotes && rem ? 'note' : ''}" data-d="${d}"${rem ? '' : ' disabled'}>${d}<small>${rem || ''}</small></button>`; }
    } else if (wait) { msg = ''; }
    else if (g.done === 1) {
      const s = stats(); msg = `😸 ${t('sdWin', { s: fmtTime(g.sec) })}`;
      if (g.rewInfo) msg += `<small class="sdrew">💎${SD_WIN} ${t('sdBase')}${g.err === 0 ? ` + 💎${SD_PERFECT} ${t('sdNoErr')}` : ''}${g.hint === 0 ? ` + 💎${SD_NOHELP} ${t('sdNoHelp')}` : ''}</small>`;
      msg += `<small class="sdhint">🔥 ${t('sdStreak')}: ${s.streak} · 🏆 ${t('sdBest')}: ${s.best ? fmtTime(s.best) : '-'}</small>`;
      act = g.reward ? `<button id="sdClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="sdX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>` : next + exit;
    } else if (!g.extra && !g.gaveUp && !g.declined) { msg = `😿 ${t('sdLoseAsk')}`; act = `<button id="sdLast" class="ad">🎬 ${t('sdLast')}</button><button id="sdDecline">${t('sdNoThanks')}</button>`; }
    else { msg = `😿 ${t('sdLose')}`; act = next + exit; }
    $('sdMsg').innerHTML = msg; $('sdTools').innerHTML = tools; $('sdPad').innerHTML = pad; $('sdAct').innerHTML = act;
    sdTick(false);
  }

  // ---------- Cronómetro y espera de la ayuda (una vez por segundo)
  function sdTick(inc) {
    const g = S.sd; if (!g || g.done || sdg.hidden || !isValid(g)) return;
    if (inc) { g.sec++; if (g.sec % 15 === 0) save(); }
    const m = $('sdMsg'); if (m && inc) m.innerHTML = statusHTML(g);
    const c = Math.ceil(helpCool('sd') / 1000), b = $('sdHint'), e = $('sdHintTx');
    if (e) e.textContent = c > 0 ? `⏳ ${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}` : t('sdHelp');   // mientras hay espera, la cuenta atrás reemplaza al texto "Ayuda"
    if (b) b.classList.toggle('cool', c > 0);
  }
  setInterval(() => { if (!document.hidden && !AdGate.busy) sdTick(true); }, 1000);

  // ---------- Acciones
  function afterCorrect(g, i) {
    const d = g.v[i]; PEERS[i].forEach(j => { if (!g.v[j]) g.n[j] &= ~(1 << d); }); g.n[i] = 0;   // las notas de ese número desaparecen en su fila, columna y cuadro
    const cells = new Set();                                                                       // fila, columna o cuadro completos: brillan
    [UNITS[3 * ROW(i)], UNITS[3 * COL(i) + 1], UNITS[3 * BOX(i) + 2]].forEach(u => { if (u.every(j => g.v[j] === sol(g, j))) u.forEach(j => cells.add(j)); });
    if (cells.size) { flashCells(cells); Snd.fx('completo'); }   // fila, columna o cuadro completos: brillan y suenan
    if (g.v.every((x, j) => x === sol(g, j))) win(g);
  }
  function flashCells(cells) { sdFlash = cells; clearTimeout(sdFlashT); sdFlashT = setTimeout(() => { sdFlash = new Set(); }, 1300); }

  function settle(g, won) {                                                  // estadísticas: una sola vez por partida
    if (g.settled) return; g.settled = 1; const s = stats();
    if (won) { s.w++; s.streak++; s.top = Math.max(s.top, s.streak); if (!s.best || g.sec < s.best) s.best = g.sec; } else { s.l++; s.streak = 0; }
  }
  function win(g) {
    g.done = 1; g.reward = SD_WIN + (g.err === 0 ? SD_PERFECT : 0) + (g.hint === 0 ? SD_NOHELP : 0); g.rewInfo = 1; settle(g, true);
    const all = new Set(); for (let i = 0; i < 81; i++) all.add(i); flashCells(all);
    sdShowAt = Date.now() + 1100; sdSel = -1; sdHL = 0; Snd.fanfare(); confetti();
  }
  function loseFinal(g) { settle(g, false); }
  function lose(g) { g.done = 2; sdShowAt = 0; sdSel = -1; sdHL = 0; setTimeout(() => Snd.fx('derrota'), 450); if (g.extra) loseFinal(g); }   // si ya usó la última oportunidad, la derrota es definitiva

  function press(d) {
    const g = S.sd; if (!g || g.done || sdShowAt > Date.now()) return; Snd.init();
    if (sdSel < 0 || locked(g, sdSel)) { sdHL = sdHL === d ? 0 : d; if (sdSel >= 0 && locked(g, sdSel)) sdSel = -1; render(); return; }   // sin casilla elegida: solo se marcan todos los iguales
    if (!remaining(g, d)) return toast(t('sdFull'));
    const i = sdSel;
    if (sdNotes) {
      if (g.v[i]) return;
      undoStack.push({ i, v: g.v[i], n: g.n[i] }); g.n[i] ^= (1 << d); sdHL = d; Snd.pop(1.1); save(); render(); return;
    }
    if (g.v[i] === d) return;
    undoStack.push({ i, v: g.v[i], n: g.n[i] });
    g.v[i] = d; sdHL = 0;
    if (d === sol(g, i)) { undoStack.pop(); Snd.pop(1.3); afterCorrect(g, i); }
    else {                                                                    // error
      g.err++; sdShake = i; setTimeout(() => { sdShake = -1; }, 450);
      if (g.err > SD_MAX_ERR) lose(g); else toast(t('sdErrToast', { n: g.err, m: SD_MAX_ERR }));
    }
    save(true); render();
  }
  function erase() {
    const g = S.sd; if (!g || g.done || sdSel < 0 || locked(g, sdSel)) return; const i = sdSel;
    if (!g.v[i] && !g.n[i]) return;
    undoStack.push({ i, v: g.v[i], n: g.n[i] }); g.v[i] = 0; g.n[i] = 0; save(); render();
  }
  function undo() {
    const g = S.sd; if (!g || g.done) return;
    while (undoStack.length) {
      const u = undoStack.pop(); if (locked(g, u.i)) continue;                 // (una casilla que ya quedó bien no se toca)
      g.v[u.i] = u.v; g.n[u.i] = u.n; sdSel = u.i; save(); render(); return;   // (los errores ya cometidos no se devuelven)
    }
  }
  async function hint() {
    const g = S.sd; if (!g || g.done) return;
    if (helpCool('sd') > 0) return toast(t('adWait'));
    const open = []; for (let i = 0; i < 81; i++) if (g.v[i] !== sol(g, i)) open.push(i);
    if (!open.length) return toast(t('sdNoHints'));
    if (!(await AdGate.show('help', 'sd'))) return;
    if (S.sd !== g || g.done) return;
    const i = (sdSel >= 0 && open.includes(sdSel)) ? sdSel : open[rnd(open.length)];
    g.v[i] = sol(g, i); g.hint++; if (!g.hc.includes(i)) g.hc.push(i); sdSel = i; sdHL = 0; undoStack = undoStack.filter(u => u.i !== i);
    toast(t('sdHintOk', { c: g.v[i] })); Snd.pop(1.4); afterCorrect(g, i); save(true); render();
  }
  async function lastChance() { const g = S.sd; if (!g || g.done !== 2 || g.extra || g.gaveUp || g.declined) return; if (!(await AdGate.show('sdlast'))) return; g.extra = 1; g.done = 0; g.err = SD_MAX_ERR; save(true); render(); }
  function decline() { const g = S.sd; if (!g || g.done !== 2 || g.extra || g.gaveUp || g.declined) return; g.declined = 1; loseFinal(g); save(true); render(); }
  function giveUp() { const g = S.sd; if (!g || g.done) return; askConfirm(t('wlGiveAsk'), ok => { if (!ok || S.sd !== g || g.done) return; g.done = 2; g.gaveUp = 1; g.reward = 0; loseFinal(g); sdShowAt = 0; sdSel = -1; sdHL = 0; save(true); render(); }); }

  function tapCell(i) {
    const g = S.sd; if (!g || g.done) return; Snd.init();
    sdSel = i; sdHL = 0; render();                                            // elegir una casilla marca también todos los números iguales
  }

  const openSD = () => { $('sdBg').innerHTML = $('bg').innerHTML; $('sdTitle').textContent = t('sdTitle'); sdg.hidden = false; render(); };
  function closeSD() { sdSel = -1; sdHL = 0; if (S.sd && S.sd.done && S.sd.reward) claim(1); if (S.sd && S.sd.done === 2) loseFinal(S.sd); sdg.hidden = true; renderMinigames(); save(); }

  function start() {
    sanity();
    if (S.sd && !S.sd.done) { sdSel = -1; sdHL = 0; openSD(); return; }       // continuar la partida donde quedó
    if (S.sd && S.sd.done === 2) loseFinal(S.sd);                             // (una derrota que había quedado sin decidir se da por perdida)
    if (left() <= 0) return toast(t('wlNoGames'));
    S.daily.sdgames++; mirror();                                              // la partida cuenta desde que empieza
    const pz = makePuzzle();
    S.sd = { p: Array.from(pz.p).join(''), s: Array.from(pz.full).join(''), v: Array.from(pz.p), n: Array(81).fill(0), err: 0, hint: 0, sec: 0, done: 0, reward: 0, hc: [] };
    sdSel = -1; sdHL = 0; sdNotes = false; undoStack = []; sdFlash = new Set(); sdShowAt = 0; save(true); Snd.init(); openSD();
  }

  function claim(x) {
    const g = S.sd; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true);
    toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!sdg.hidden) render();
  }
  async function moreGames() {
    if (left() > 0) return;
    if (await AdGate.show('sdmore')) { S.daily.sdextra += SD_MORE; mirror(); save(true); toast(t('wlMoreOk', { n: SD_MORE })); renderMinigames(); if (!sdg.hidden) render(); }
  }

  sdg.addEventListener('click', async e => {
    const cell = e.target.closest('[data-i]'); if (cell) return tapCell(+cell.dataset.i);
    const nb = e.target.closest('[data-d]'); if (nb) return press(+nb.dataset.d);
    const b = e.target.closest('button'); if (!b) return;
    switch (b.id) {
      case 'sdClose': case 'sdExit': closeSD(); break; case 'sdGive': giveUp(); break; case 'sdClaim': claim(1); break;
      case 'sdX2': if (await AdGate.show('sddbl')) claim(2); break; case 'sdAgain': start(); break; case 'sdMore': moreGames(); break;
      case 'sdUndo': undo(); break; case 'sdErase': erase(); break; case 'sdNote': sdNotes = !sdNotes; render(); break;
      case 'sdHint': hint(); break; case 'sdLast': lastChance(); break; case 'sdDecline': decline(); break;
    }
  });
  document.addEventListener('keydown', e => {                                 // (también se puede jugar con el teclado de la computadora)
    if (sdg.hidden || !S.sd || S.sd.done) return;
    if (e.key >= '1' && e.key <= '9') press(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete') erase();
    else if (e.key.startsWith('Arrow') && sdSel >= 0) { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[e.key], n = sdSel + d; if (n >= 0 && n < 81 && (Math.abs(d) === 9 || ROW(n) === ROW(sdSel))) tapCell(n); }
  });

  // ---------- Tarjeta en el menú de Minijuegos
  const _renderMinigames = renderMinigames;
  renderMinigames = function () {
    sanity(); _renderMinigames();
    const g = S.sd, l = left(), s = stats();
    const btn = g && !g.done ? `<button class="buy can" id="sdPlay">${t('wlResume')}</button>`
      : l > 0 ? `<button class="buy can" id="sdPlay">${t('wlPlay')}<small>${t('wlLeft', { n: l, m: SD_FREE + S.daily.sdextra })}</small></button>`
      : `<button class="buy" id="sdMore">🎬 ${t('wlMore')}</button>`;
    $('minigames-root').insertAdjacentHTML('beforeend', `<div class="card wlcard"><span class="ico big">🔢</span><div class="info"><b>${t('sdTitle')}</b><small>${t('sdDesc')}${s.streak > 1 ? ` · 🔥${s.streak}` : ''}</small></div>${btn}</div>`);
  };
  $('minigames-root').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'sdPlay') start(); else if (b.id === 'sdMore') moreGames();
  });

  // La patita de la suerte no aparece mientras juegas
  const _luckyTick = luckyTick;
  luckyTick = function () { if (!sdg.hidden) return; _luckyTick(); };

  // Solo para pruebas (no se usa en el juego)
  window.Sudoku = { makePuzzle, solve, logic };

  renderAll(); // muestra la tarjeta nueva
})();
