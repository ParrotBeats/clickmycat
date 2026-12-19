/* =====================================================================
   PURR TYCOON - Minijuego: DAMAS (gato contra ratón)
   - Tablero de 8x8, 12 fichas por jugador. Tú eres el gato 🐱 (abajo) y juegas contra
     el ratón 🐭 (arriba). Las fichas se mueven en diagonal, hacia adelante, una casilla.
   - CAPTURA OBLIGATORIA: si puedes saltar sobre una ficha del ratón, tienes que hacerlo.
     Si tienes varias capturas posibles (con la misma ficha o con otra), tú ELIGES cuál hacer;
     no hace falta tomar la que captura más fichas. Eso sí: una vez que empiezas a saltar con una
     ficha, tienes que seguir saltando hasta que ya no pueda (se pueden encadenar varios saltos).
   - Al llegar al otro extremo la ficha se corona 👑 (dama): se mueve y captura en diagonal
     todas las casillas que quiera, también hacia atrás.
   - Gana quien deja al rival sin fichas o sin jugadas.
   - TABLAS (cuando el juego se vuelve repetitivo), de tres formas:
       1) Botón 🤝 "Pedir tablas": aparece SOLO cuando el juego se estanca (varias jugadas
          seguidas sin capturas ni avance de peones, o una posición que ya se repitió) y brilla
          para avisarte; el resto de la partida no se ve.
          El ratón acepta si no va ganando; si no acepta, hay que jugar unas jugadas más
          antes de volver a pedir.
       2) Si la misma posición se repite 3 veces, es empate automático.
       3) Si pasan 40 jugadas seguidas (entre los dos) solo moviendo damas y sin capturar, es empate.
   - MOVIMIENTO: las fichas se deslizan de una casilla a otra (y en cada salto de una
     captura la ficha saltada desaparece). El ratón primero marca la ficha que va a mover.
   - Mismas reglas que los demás minijuegos: 3 partidas gratis al día + 3 más por cada
     anuncio, botón Rendirme, premio en 💎 que se puede duplicar con un anuncio, y la
     partida se guarda si sales del juego.
   Se puede cambiar lo que está dentro del recuadro de AJUSTES (justo debajo).
   Este archivo se carga DESPUÉS de puntos-cajas.js. No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const DM_FREE = 3;       // partidas gratis al día
  const DM_MORE = 3;       // partidas que da cada anuncio
  const DM_WIN = 6;        // 💎 por ganar
  const DM_DRAW = 2;       // 💎 por empatar (perder o rendirse = 0)
  const STEP_MS = 300;     // lo que tarda cada deslizamiento de ficha (más alto = más lento)
  const QUIET_MAX = 40;    // jugadas seguidas (entre los dos) moviendo solo damas y sin capturar -> empate automático
  const DRAW_MIN_PLY = 16; // no se puede pedir tablas antes de 16 jugadas en total (8 por lado)
  const DRAW_ASK_QUIET = 6;// "juego estancado": jugadas seguidas sin capturas ni avance de peones para poder pedir tablas
  const DRAW_WAIT = 10;    // si el ratón dice que no, jugadas que hay que esperar para volver a pedir
  const DRAW_BOT_MAX = 60; // el ratón acepta tablas si su ventaja es menor a esto (100 = un peón). Más bajo = más difícil que acepte
  const BOT = { depth: 2, err: 0.35, top: 3 }; // dificultad del ratón: "depth" = cuántas jugadas adelante piensa; con probabilidad "err" juega una de sus "top" mejores jugadas al azar
  // -----------------------------------------------------------------

  window.DM_CFG = { win: DM_WIN, draw: DM_DRAW }; // lo lee tutorial.js para el texto de información

  // ---------- Textos
  Object.assign(I18N.en, {
    dmTitle: 'Checkers', dmDesc: `Beat the mouse! Win 💎${DM_WIN} (draw 💎${DM_DRAW})`, dmHint: 'Tap one of your pieces, then the green square.', dmWhere: 'Tap where to move', dmMust: 'You must capture!',
    dmDrawBtn: 'Offer draw', dmDrawThink: 'The mouse is thinking about the draw', dmDrawYes: '🤝 The mouse accepts the draw!', dmDrawNo: '🐭 The mouse refuses the draw. Keep playing!',
    dmDrawEarly: 'It is too early to offer a draw.', dmDrawNotStalled: 'You can offer a draw when the game stalls: several moves in a row with no captures or pawn moves.',
    dmDrawWait: 'The mouse said no. Play a few more moves before asking again.', dmStallHint: 'Going in circles? You can offer a draw 🤝',
    dmWhy_rep: 'Same position 3 times: draw.', dmWhy_agree: 'Draw by agreement.', dmWhy_quiet: 'Too many moves without captures: draw.', dmWhy_cap: 'Move limit reached: draw.'
  });
  Object.assign(I18N.es, {
    dmTitle: 'Damas', dmDesc: `¡Gánale al ratón! Gana 💎${DM_WIN} (empate 💎${DM_DRAW})`, dmHint: 'Toca una ficha tuya y luego la casilla verde.', dmWhere: 'Toca a dónde mover', dmMust: '¡Debes capturar!',
    dmDrawBtn: 'Pedir tablas', dmDrawThink: 'El ratón piensa si acepta las tablas', dmDrawYes: '🤝 ¡El ratón acepta las tablas!', dmDrawNo: '🐭 El ratón no acepta las tablas. ¡Sigue jugando!',
    dmDrawEarly: 'Todavía es muy pronto para pedir tablas.', dmDrawNotStalled: 'Puedes pedir tablas cuando el juego se estanca: varias jugadas seguidas sin capturas ni avance de peones.',
    dmDrawWait: 'El ratón dijo que no. Juega unas jugadas más antes de volver a pedir.', dmStallHint: '¿Das vueltas sin avanzar? Puedes pedir tablas 🤝',
    dmWhy_rep: 'La misma posición 3 veces: tablas.', dmWhy_agree: 'Tablas por acuerdo.', dmWhy_quiet: 'Demasiadas jugadas sin capturas: tablas.', dmWhy_cap: 'Límite de jugadas alcanzado: tablas.'
  });

  // ---------- Anuncios: se registran los dos tipos nuevos (sin tope diario, como los demás minijuegos)
  KIND.dmmore = ['dmmore', 'dmmore']; KIND.dmdbl = ['dmdbl', 'dmdbl'];
  AD_CFG.dmmore = Infinity; AD_CFG.dmdbl = Infinity;

  // ---------- Limpieza: las "damas chinas" de la versión anterior ya no existen
  try { localStorage.removeItem('purr_dc_daily'); } catch (e) {}
  if (S.dc) { delete S.dc; save(); }

  // ---------- Contadores diarios nuevos (se completan solos y no se pueden reiniciar importando una copia vieja)
  const NUM = ['dmgames', 'dmextra', 'dmmore', 'dmdbl'], MIR = ['dmgames', 'dmextra'], MKEY = 'purr_dm_daily';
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

  const left = () => DM_FREE + S.daily.dmextra - S.daily.dmgames;

  // ---------- Reglas
  // Casillas: índice = fila*8 + columna (fila 0 = arriba). Solo se juega en las casillas oscuras (fila + columna par).
  // Valores: 0 vacío · 1 peón del gato · 2 peón del ratón · 3 dama del gato · 4 dama del ratón
  const ownerOf = v => v === 0 ? 0 : (v % 2 === 1 ? 1 : 2);
  const isKing = v => v >= 3;
  const at = (r, c) => (r < 0 || r > 7 || c < 0 || c > 7) ? -1 : r * 8 + c;
  const D4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const fwd = p => p === 1 ? -1 : 1;           // el gato avanza hacia arriba, el ratón hacia abajo
  const lastRow = p => p === 1 ? 0 : 7;

  function startBoard() {
    const b = Array(64).fill(0);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 0) { if (r < 3) b[r * 8 + c] = 2; else if (r > 4) b[r * 8 + c] = 1; }
    return b;
  }

  // Todas las cadenas de saltos posibles de la ficha en "from": [{ path: casillas donde cae, caps: fichas capturadas }]
  function captures(b0, from) {
    const v = b0[from], p = ownerOf(v), res = [], b = b0.slice(); b[from] = 0; // la ficha que salta deja su casilla libre
    const dfs = (pos, king, path, caps) => {
      const r = pos >> 3, c = pos & 7; let any = false;
      if (!king) {
        for (const dc of [-1, 1]) {                     // los peones solo capturan hacia adelante
          const dr = fwd(p), mid = at(r + dr, c + dc), land = at(r + 2 * dr, c + 2 * dc);
          if (mid < 0 || land < 0 || ownerOf(b[mid]) !== 3 - p || caps.includes(mid) || b[land]) continue;
          any = true; const np = path.concat(land), nc = caps.concat(mid);
          if ((land >> 3) === lastRow(p)) res.push({ path: np, caps: nc }); // si llega a la última fila se corona y la jugada termina
          else dfs(land, false, np, nc);
        }
      } else {
        for (const [dr, dc] of D4) {                    // la dama salta de lejos: casillas vacías, una ficha rival, y cualquier casilla vacía detrás
          let rr = r + dr, cc = c + dc, s = at(rr, cc);
          while (s >= 0 && !b[s]) { rr += dr; cc += dc; s = at(rr, cc); }
          if (s < 0 || ownerOf(b[s]) !== 3 - p || caps.includes(s)) continue; // (una ficha ya capturada sigue estorbando, pero no se salta dos veces)
          let l = at(rr + dr, cc + dc), lr = rr + dr, lc = cc + dc;
          while (l >= 0 && !b[l]) { any = true; dfs(l, true, path.concat(l), caps.concat(s)); lr += dr; lc += dc; l = at(lr, lc); }
        }
      }
      if (!any && caps.length) res.push({ path, caps });
    };
    dfs(from, isKing(v), [], []);
    return res;
  }

  // Jugadas permitidas de un jugador: si hay captura, es obligatorio capturar, pero se puede ELEGIR cuál captura hacer
  // (cada ficha debe terminar su cadena de saltos; no hace falta tomar la que más fichas captura)
  function legal(b, p) {
    const caps = [];
    for (let i = 0; i < 64; i++) if (ownerOf(b[i]) === p) for (const s of captures(b, i)) caps.push({ from: i, to: s.path[s.path.length - 1], path: s.path, caps: s.caps, n: s.caps.length });
    if (caps.length) {
      const seen = new Map();                                              // si dos cadenas de la misma ficha terminan en la misma casilla, se queda la que captura más
      for (const m of caps) { const k = m.from + '>' + m.to, o = seen.get(k); if (!o || m.n > o.n) seen.set(k, m); }
      return [...seen.values()];
    }
    const out = [];
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (ownerOf(v) !== p) continue; const r = i >> 3, c = i & 7;
      if (!isKing(v)) { for (const dc of [-1, 1]) { const t = at(r + fwd(p), c + dc); if (t >= 0 && !b[t]) out.push({ from: i, to: t, path: [t], caps: [], n: 0 }); } }
      else for (const [dr, dc] of D4) { let t = at(r + dr, c + dc), rr = r + dr, cc = c + dc; while (t >= 0 && !b[t]) { out.push({ from: i, to: t, path: [t], caps: [], n: 0 }); rr += dr; cc += dc; t = at(rr, cc); } }
    }
    return out;
  }
  function apply(b, m) {
    const nb = b.slice(); let v = nb[m.from]; nb[m.from] = 0; m.caps.forEach(s => { nb[s] = 0; });
    if (!isKing(v) && (m.to >> 3) === lastRow(ownerOf(v))) v += 2;      // coronación: peón -> dama
    nb[m.to] = v; return nb;
  }
  const count = (b, p) => b.filter(v => ownerOf(v) === p).length;

  // Huella de una posición (tablero + a quién le toca): sirve para detectar posiciones repetidas
  function hashPos(b, turn) { let h = (2166136261 ^ turn) >>> 0; for (let i = 0; i < 64; i++) { h ^= b[i]; h = Math.imul(h, 16777619); } return h >>> 0; }
  function repNow(g) { const hs = g.hs || []; if (!hs.length) return 0; const h = hs[hs.length - 1]; let n = 0; for (const x of hs) if (x === h) n++; return n; } // cuántas veces ha aparecido la posición actual
  const stalled = g => (g.quiet || 0) >= DRAW_ASK_QUIET || repNow(g) >= 2;       // juego estancado: se puede pedir tablas
  const canAskDraw = g => (g.ply || 0) >= DRAW_MIN_PLY && stalled(g) && (g.drawAt || 0) <= (g.ply || 0);

  // ---------- El ratón: piensa unas jugadas adelante (con algo de azar para que se pueda ganar)
  function evalB(b, p) {
    let s = 0;
    for (let i = 0; i < 64; i++) {
      const v = b[i]; if (!v) continue; const o = ownerOf(v), r = i >> 3, c = i & 7; let x;
      if (isKing(v)) x = 330 - (Math.abs(r - 3.5) + Math.abs(c - 3.5)) * 2;                                      // la dama vale más en el centro
      else { const adv = o === 1 ? 7 - r : r; x = 100 + adv * 5 + (c === 0 || c === 7 ? 3 : 0) + (adv === 0 ? 6 : 0); } // el peón vale más cuanto más avanza, en los bordes y en la fila de atrás
      s += o === p ? x : -x;
    }
    return s;
  }
  function search(b, p, depth, alpha, beta, ext) {
    const ms = legal(b, p);
    if (!ms.length) return -100000 - depth;                                // sin jugadas: pierde
    if (depth <= 0) { if (ms[0].n === 0 || ext <= 0) return evalB(b, p); depth = 0; ext--; } // con capturas pendientes sigue un poco (evita errores de "horizonte")
    let best = -Infinity;
    for (const m of ms) { const sc = -search(apply(b, m), 3 - p, depth - 1, -beta, -alpha, ext); if (sc > best) best = sc; if (best > alpha) alpha = best; if (alpha >= beta) break; }
    return best;
  }
  function pick(g, cfg) {
    const o = cfg || BOT, ms = legal(g.b, 2); if (ms.length < 2) return ms[0] || null;
    const sc = ms.map(m => ({ m, s: -search(apply(g.b, m), 1, o.depth - 1, -Infinity, Infinity, 4) + Math.random() * 0.5 })).sort((a, b) => b.s - a.s);
    return Math.random() < o.err ? sc[Math.floor(Math.random() * Math.min(o.top, sc.length))].m : sc[0].m;
  }
  // ¿El ratón acepta las tablas? Sí si no va claramente mejor (o si la posición ya se repitió)
  function botAccepts(g) { return evalB(g.b, 2) <= DRAW_BOT_MAX || repNow(g) >= 2; }

  // ---------- Si había una partida guardada con otro formato, se cierra: se paga el premio pendiente o se devuelve la partida
  function sanity() {
    const g = S.dm; if (!g || (g.b && g.b.length === 64)) return;
    if (g.done && g.reward) S.diamonds += g.reward; else if (!g.done) S.daily.dmgames = Math.max(0, S.daily.dmgames - 1);
    S.dm = null; mirror(); save();
  }
  sanity();

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
#dmg .wlbox{padding-left:4px;padding-right:4px}
#dmg .wlbar,#dmg .wlact,#dmg .ttstatus,#dmg .dmscore{padding-left:6px;padding-right:6px}
#dmg .dmscore{display:flex;justify-content:center;gap:10px;font-weight:900;font-size:14px;margin:0 0 2px}
#dmg .dmscore span{padding:3px 12px;border-radius:99px;background:#2b2147}
#dmg .dmscore .s1{box-shadow:0 0 0 2px #ff6f9c}#dmg .dmscore .s2{box-shadow:0 0 0 2px #6fa0ff}
#dmg .dmhint{display:block;font-size:11.5px;font-weight:700;opacity:.8;margin-top:2px}
#dmg .wlact button:disabled{opacity:.5}
#dmg .wlact button.pulse{animation:dmdraw 1.2s ease-in-out infinite}
@keyframes dmdraw{50%{box-shadow:0 0 14px 2px #ffd45e}}
.dmboard{--bw:min(calc(100vw - 20px),calc(100dvh - 215px),440px);position:relative;width:var(--bw);height:var(--bw);margin:4px auto;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border-radius:10px;overflow:hidden;box-shadow:0 0 0 5px #2b2147,0 6px 0 5px #0d0818,0 0 24px #7c5cff55;user-select:none;-webkit-tap-highlight-color:transparent}
.dmc{position:relative;display:grid;place-items:center;touch-action:manipulation}
.dmc.l{background:#ddd0ff}.dmc.d{background:#4a3a8a;cursor:pointer}
.dmc.d.last{background:#6a52b8}
.dmc.sel{box-shadow:inset 0 0 0 3px #ffd45e}
.dmc.cand::after{content:"";position:absolute;width:34%;height:34%;border-radius:50%;background:#35d6a0;box-shadow:0 0 10px #35d6a0;animation:dmpulse .9s ease-in-out infinite}
.dmc.cap::after{background:#ff7a59;box-shadow:0 0 10px #ff7a59}
@keyframes dmpulse{50%{transform:scale(1.3)}}
.dmp{position:relative;width:80%;height:80%;border-radius:50%;display:grid;place-items:center;font-size:calc(var(--bw)/8*.46);line-height:1;box-shadow:inset 0 -3px 0 #0004,0 3px 0 #0007;pointer-events:none}
.dmp.p1{background:radial-gradient(circle at 35% 30%,#ffd6e5,#ff7aa6 58%,#d84a7f);border:2px solid #fff}
.dmp.p2{background:radial-gradient(circle at 35% 30%,#dbe7ff,#6b95ff 58%,#3f63cf);border:2px solid #fff}
.dmp.k::before{content:"👑";position:absolute;top:-24%;left:50%;transform:translateX(-50%);font-size:62%;filter:drop-shadow(0 1px 0 #0008)}
/* ficha que se desliza: vuela por encima del tablero de una casilla a otra */
.dmfly{position:absolute;width:12.5%;height:12.5%;display:grid;place-items:center;z-index:5;pointer-events:none;will-change:transform}
.dmfly .dmp{transform:scale(1.14);box-shadow:0 9px 12px #000a,inset 0 -3px 0 #0004}
.dmp.dmgone{animation:dmgone .28s ease-in forwards}
@keyframes dmgone{to{opacity:0;transform:scale(.3) rotate(40deg)}}
.dmp.pop{animation:dmpop .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes dmpop{0%{transform:scale(.7)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
.dmc.must .dmp{animation:dmglow 1s ease-in-out infinite}
@keyframes dmglow{50%{box-shadow:0 0 12px 3px #ffd45e,inset 0 -3px 0 #0004}}
.dmc.win .dmp{box-shadow:0 0 10px 2px #7cf0c9,inset 0 -3px 0 #0004}
@media (prefers-reduced-motion:reduce){.dmc.cand::after,.dmc.must .dmp,#dmg .wlact button.pulse{animation:none}}
`;
  document.head.appendChild(st);

  // ---------- Pantalla del juego (misma estructura que los otros minijuegos)
  const dmg = document.createElement('div'); dmg.className = 'wlg'; dmg.id = 'dmg'; dmg.hidden = true;
  dmg.innerHTML = '<div id="dmBg" class="mgbg"></div><div class="wlbox ttbox"><div class="wlbar"><button id="dmClose" aria-label="Close">✕</button><div class="wlt"><span>👑</span><b id="dmTitle"></b></div><div class="wlinfo" id="dmInfo"></div></div><div class="ttstatus" id="dmMsg"></div><div class="dmscore" id="dmScore"></div><div class="dmboard" id="dmBoard"></div><div class="wlact" id="dmAct"></div></div>';
  $('app').appendChild(dmg);

  const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let dmTimer = 0, dmShowAt = 0, dmRevT = 0, dmStepT = 0, dmAskT = 0;
  let dmSel = -1, dmMoves = null, dmBusy = false, dmAnim = null, dmBotFrom = -1, dmPromo = -1, dmAsking = false;

  function render() {
    const g = S.dm; if (!g) return;
    const wait = g.done && Date.now() < dmShowAt; if (wait) { clearTimeout(dmRevT); dmRevT = setTimeout(render, dmShowAt - Date.now() + 30); }
    const playing = !g.done && g.turn === 1 && !dmBusy && !dmAsking, mine = playing ? legal(g.b, 1) : [], must = mine.length > 0 && mine[0].n > 0;
    const froms = new Set(mine.map(m => m.from)), last = g.last || [-1, -1];
    let disp = g.b;
    if (dmAnim) { disp = dmAnim.before.slice(); disp[dmAnim.path[0]] = 0; dmAnim.caps.forEach(s => { if (dmAnim.gone.has(s)) disp[s] = 0; }); } // la ficha que se mueve va aparte (vuela por encima)
    const cand = new Map(); if (dmMoves && playing) dmMoves.forEach(m => cand.set(m.to, m));
    const winner = g.done === 1 ? 1 : g.done === 2 ? 2 : 0;
    let h = '';
    for (let i = 0; i < 64; i++) {
      const r = i >> 3, c = i & 7, dark = (r + c) % 2 === 0, v = disp[i]; let cls = 'dmc ' + (dark ? 'd' : 'l'), inner = '';
      if (dark && !dmBusy && (last[0] === i || last[1] === i)) cls += ' last';
      if (dmSel === i || dmBotFrom === i) cls += ' sel';
      if (cand.has(i)) cls += ' cand' + (cand.get(i).n ? ' cap' : '');
      if (froms.has(i) && must && dmSel !== i) cls += ' must';
      if (winner && ownerOf(v) === winner) cls += ' win';
      if (v) inner = `<i class="dmp p${ownerOf(v)}${isKing(v) ? ' k' : ''}${dmPromo === i ? ' pop' : ''}">${ownerOf(v) === 1 ? '🐱' : '🐭'}</i>`;
      h += `<div class="${cls}"${dark ? ` data-s="${i}"` : ''}>${inner}</div>`;
    }
    $('dmBoard').innerHTML = h;
    if (dmAnim) mountFlyer();
    $('dmScore').innerHTML = `<span class="s1">🐱 ${count(g.b, 1)}</span><span class="s2">🐭 ${count(g.b, 2)}</span>`;
    $('dmInfo').textContent = t('wlLeft', { n: Math.min(3, left()), m: 3 });
    const next = `<button id="dmAgain" class="go">▶ ${t('wlAgain')}</button>`, exit = `<button id="dmExit">${t('wlExit')}</button>`;
    let msg = '', act = '';
    if (!g.done) {
      const thinking = `🐭 ${t('ttThinking')}<i class="dots"></i>`, ask = canAskDraw(g);
      if (dmAsking) msg = `🤝 ${t('dmDrawThink')}<i class="dots"></i>`;
      else if (dmBusy) msg = dmAnim && dmAnim.who === 2 ? thinking : '';
      else if (g.turn === 1) msg = must ? `⚠️ ${t('dmMust')}` : dmSel >= 0 ? t('dmWhere') : t('ttYour') + ((g.n1 || 0) < 2 ? `<small class="dmhint">${t('dmHint')}</small>` : ask ? `<small class="dmhint">${t('dmStallHint')}</small>` : '');
      else msg = thinking;
      const off = dmBusy || dmAsking || g.turn !== 1 ? ' disabled' : '';
      act = (ask ? `<button id="dmDraw" class="${off ? '' : 'pulse'}"${off}>🤝 ${t('dmDrawBtn')}</button>` : '') + `<button id="dmGive">🏳 ${t('wlGive')}</button>`;   // "Pedir tablas" solo aparece cuando el juego está estancado
    } else if (wait) { msg = ''; act = ''; }
    else {
      msg = g.done === 1 ? `😸 ${t('ttWin')}` : g.done === 2 ? `😿 ${t('ttLose')}` : `😺 ${t('ttDraw')}`;
      if (g.done === 3 && g.why) msg += `<small class="dmhint">${t('dmWhy_' + g.why)}</small>`;
      act = g.reward ? `<button id="dmClaim" class="go">${t('claim')} 💎${g.reward}</button><button id="dmX2" class="ad">🎬 ${t('claimX2')} 💎${g.reward * 2}</button>` : g.done === 2 && !g.gaveUp ? exit + `<button id="dmRematch" class="ad">🎬 ${t('ttRematch')}</button>` : exit + next;
    }
    $('dmMsg').innerHTML = msg; $('dmAct').innerHTML = act;
  }

  // ---------- Ficha que se desliza
  function mountFlyer() {
    const a = dmAnim, c0 = a.path[0] & 7, r0 = a.path[0] >> 3, ck = a.path[a.k] & 7, rk = a.path[a.k] >> 3, o = ownerOf(a.v);
    const el = document.createElement('i'); el.id = 'dmFly'; el.className = 'dmfly';
    el.style.left = (c0 * 12.5) + '%'; el.style.top = (r0 * 12.5) + '%';
    el.style.transform = `translate(${(ck - c0) * 100}%,${(rk - r0) * 100}%)`;
    el.innerHTML = `<i class="dmp p${o}${isKing(a.v) ? ' k' : ''}">${o === 1 ? '🐱' : '🐭'}</i>`;
    $('dmBoard').appendChild(el);
  }
  function slide(a) {
    const fly = $('dmFly'); if (!fly) return;
    const c0 = a.path[0] & 7, r0 = a.path[0] >> 3, ck = a.path[a.k] & 7, rk = a.path[a.k] >> 3;
    void fly.offsetWidth; // (se dibuja la casilla de salida antes de empezar a moverla)
    fly.style.transition = REDUCE ? 'none' : `transform ${STEP_MS}ms cubic-bezier(.45,.05,.25,1)`;
    fly.style.transform = `translate(${(ck - c0) * 100}%,${(rk - r0) * 100}%)`;
  }

  // ---------- Jugar una jugada (la ficha se desliza; en cada salto, la ficha saltada desaparece al pasar)
  function commit(m, who) {
    const g = S.dm; if (!g) return; const before = g.b.slice(), v = before[m.from];
    clearTimeout(dmTimer); dmBotFrom = -1;
    g.b = apply(g.b, m); g.last = [m.from, m.to]; dmSel = -1; dmMoves = null;
    if (who === 1) g.n1 = (g.n1 || 0) + 1;
    const irrev = m.n > 0 || !isKing(v);                                   // captura o avance de peón: ya no se puede volver atrás
    g.quiet = irrev ? 0 : (g.quiet || 0) + 1;                              // jugadas "tranquilas": solo damas moviéndose, sin capturar
    g.ply = (g.ply || 0) + 1;
    if (irrev || !g.hs) g.hs = [];                                         // memoria de posiciones (solo desde la última captura / avance de peón)
    g.hs.push(hashPos(g.b, 3 - who));
    if (!legal(g.b, 3 - who).length) { g.done = who === 1 ? 1 : 2; g.reward = who === 1 ? DM_WIN : 0; }
    else if (repNow(g) >= 3) { g.done = 3; g.reward = DM_DRAW; g.why = 'rep'; }
    else if (g.quiet >= QUIET_MAX) { g.done = 3; g.reward = DM_DRAW; g.why = 'quiet'; }
    else if (g.ply >= 300) { g.done = 3; g.reward = DM_DRAW; g.why = 'cap'; }
    else g.turn = 3 - who;
    const full = [m.from].concat(m.path);
    dmPromo = (!isKing(v) && isKing(g.b[m.to])) ? m.to : -1;
    dmAnim = { before, v, path: full, caps: m.caps, k: 0, who, to: m.to, gone: new Set() }; dmBusy = true;
    dmShowAt = g.done ? Date.now() + full.length * (STEP_MS + 30) + 700 : 0;
    save(true); render();
    const hop = () => {
      const a = dmAnim;
      if (S.dm !== g || !a) { dmBusy = false; dmAnim = null; return; }
      if (a.k >= full.length - 1) {                                        // llegó: se termina la jugada
        dmBusy = false; dmAnim = null;
        if (g.done === 1) { Snd.fanfare(); confetti(); } else if (g.done === 2) Snd.fx('derrota'); else if (g.done === 3) Snd.fx('empate'); else if (dmPromo >= 0) Snd.fx('acierto');   // victoria / derrota / empate / coronación
        render(); const pm = dmPromo; if (pm >= 0) setTimeout(() => { if (dmPromo === pm) dmPromo = -1; }, 900);
        if (!g.done && g.turn === 2) bot(); return;
      }
      a.k++; Snd.pop(1 + a.k * 0.05); slide(a);
      const cap = a.caps[a.k - 1];                                         // la ficha saltada desaparece a mitad del salto
      if (cap !== undefined) setTimeout(() => { if (dmAnim !== a) return; a.gone.add(cap); const el = document.querySelector(`#dmBoard [data-s="${cap}"] .dmp`); if (el) el.classList.add('dmgone'); }, REDUCE ? 0 : STEP_MS * 0.55);
      dmStepT = setTimeout(hop, REDUCE ? 120 : STEP_MS + 30);
    };
    dmStepT = setTimeout(hop, 60);
  }
  function bot() { // el ratón "piensa" un momento, marca la ficha que va a mover y luego la mueve
    const g = S.dm; if (!g || g.done || g.turn !== 2 || dmBusy) return; clearTimeout(dmTimer); render();
    dmTimer = setTimeout(() => {
      if (S.dm !== g || g.done || g.turn !== 2 || dmBusy) return;
      const m = pick(g); if (!m) return;
      dmBotFrom = m.from; render();
      dmTimer = setTimeout(() => { dmBotFrom = -1; if (S.dm !== g || g.done || g.turn !== 2 || dmBusy) return; commit(m, 2); }, 420);
    }, 700 + Math.random() * 600);
  }
  function tap(i) {
    const g = S.dm; if (!g || g.done || g.turn !== 1 || dmBusy || dmAsking) return; Snd.init();
    const all = legal(g.b, 1);
    if (ownerOf(g.b[i]) === 1) {                                           // elegir una ficha (solo las que pueden moverse)
      const own = all.filter(m => m.from === i);
      if (!own.length) { if (all.length && all[0].n > 0) toast(t('dmMust')); dmSel = -1; dmMoves = null; render(); return; }
      dmSel = dmSel === i ? -1 : i; dmMoves = dmSel >= 0 ? own : null; Snd.pop(1.2); render(); return;
    }
    if (dmSel >= 0 && dmMoves) { const m = dmMoves.find(x => x.to === i); if (m) return commit(m, 1); }
    if (dmSel >= 0) { dmSel = -1; dmMoves = null; render(); }
  }

  // ---------- Pedir tablas
  function askDraw() {
    const g = S.dm; if (!g || g.done || g.turn !== 1 || dmBusy || dmAsking) return;
    if ((g.ply || 0) < DRAW_MIN_PLY) return toast(t('dmDrawEarly'));
    if (!stalled(g)) return toast(t('dmDrawNotStalled'));
    if ((g.drawAt || 0) > (g.ply || 0)) return toast(t('dmDrawWait'));
    dmSel = -1; dmMoves = null; dmAsking = true; render();
    clearTimeout(dmAskT);
    dmAskT = setTimeout(() => {                                            // el ratón se toma un momento para decidir
      dmAsking = false; if (S.dm !== g || g.done) return;
      if (botAccepts(g)) { g.done = 3; g.reward = DM_DRAW; g.why = 'agree'; dmShowAt = 0; toast(t('dmDrawYes')); Snd.fx('empate'); }
      else { g.drawAt = (g.ply || 0) + DRAW_WAIT; toast(t('dmDrawNo')); }
      save(true); render();
    }, 1000 + Math.random() * 500);
  }

  const openDM = () => { $('dmBg').innerHTML = $('bg').innerHTML; $('dmTitle').textContent = t('dmTitle'); dmg.hidden = false; render(); };
  function closeDM() { dmSel = -1; dmMoves = null; dmAsking = false; clearTimeout(dmAskT); if (S.dm && S.dm.done && S.dm.reward) claim(1); dmg.hidden = true; renderMinigames(); save(); }

  function start(free) {            // free = revancha ganada con un anuncio: no gasta una de las partidas del día
    sanity();
    if (S.dm && !S.dm.done) { dmSel = -1; dmMoves = null; dmAsking = false; openDM(); return bot(); }       // continuar la partida donde quedó
    if (!free && left() <= 0) return askNoGames({ more: moreGames, start: start, exit: dmg.hidden ? null : closeDM });
    if (!free) { S.daily.dmgames++; mirror(); }                                                          // la partida cuenta desde que empieza
    S.dm = { b: startBoard(), turn: 1, done: 0, reward: 0, last: [-1, -1], quiet: 0, ply: 0, n1: 0, hs: [], drawAt: 0 };
    dmSel = -1; dmMoves = null; dmBusy = false; dmAnim = null; dmBotFrom = -1; dmPromo = -1; dmAsking = false;
    clearTimeout(dmStepT); clearTimeout(dmTimer); clearTimeout(dmAskT); save(true); Snd.init(); openDM();
  }

  function claim(x) {
    const g = S.dm; if (!g || !g.reward) return; const v = g.reward * x; g.reward = 0; S.diamonds += v; Snd.cash(); confetti(); save(true);
    toast(t(x > 1 ? 'wlDoubled' : 'wlGot', { v })); if (!dmg.hidden) render();
  }
  function giveUp() { const g = S.dm; if (!g || g.done) return; askConfirm(t('wlGiveAsk'), ok => { if (!ok || S.dm !== g || g.done) return; g.done = 2; g.gaveUp = 1; g.reward = 0; dmShowAt = 0; dmSel = -1; dmMoves = null; dmAsking = false; clearTimeout(dmAskT); save(true); render(); }); }
  async function moreGames() {
    if (left() > 0) return true;
    if (await AdGate.show('dmmore')) { S.daily.dmextra += DM_MORE; mirror(); save(true); toast(t('wlMoreOk', { n: DM_MORE })); renderMinigames(); if (!dmg.hidden) render(); return true; }
    return false;
  }

  dmg.addEventListener('click', async e => {
    const cell = e.target.closest('[data-s]'); if (cell) return tap(+cell.dataset.s);
    const b = e.target.closest('button'); if (!b) return;
    switch (b.id) {
      case 'dmClose': case 'dmExit': closeDM(); break; case 'dmGive': giveUp(); break; case 'dmDraw': askDraw(); break; case 'dmClaim': claim(1); break;
      case 'dmX2': if (await AdGate.show('dmdbl')) claim(2); break; case 'dmAgain': start(); break; case 'dmRematch': if (await AdGate.show('rematch')) start(true); break; case 'dmMore': moreGames(); break;
    }
  });

  // ---------- Tarjeta en el menú de Minijuegos
  const _renderMinigames = renderMinigames;
  renderMinigames = function () {
    sanity(); _renderMinigames();
    const g = S.dm, l = left();
    const btn = g && !g.done ? `<button class="buy can" id="dmPlay">${t('wlResume')}</button>`
      : `<button class="buy can" id="dmPlay">${t('wlPlay')}</button>`;   // sin partidas también dice Jugar: al tocarlo sale el aviso con el anuncio
    $('minigames-root').insertAdjacentHTML('beforeend', `<div class="card wlcard"><span class="ico big">👑</span><div class="info"><b>${t('dmTitle')}</b><small>${t('dmDesc')}</small></div>${btn}</div>`);
  };
  $('minigames-root').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'dmPlay') start(); else if (b.id === 'dmMore') moreGames();
  });

  // La patita de la suerte no aparece mientras juegas
  const _luckyTick = luckyTick;
  luckyTick = function () { if (!dmg.hidden) return; _luckyTick(); };

  // Solo para pruebas (no se usa en el juego)
  window.Damas = { legal, apply, pick, search, evalB, startBoard, captures, ownerOf, count, BOT, hashPos, botAccepts };

  renderAll(); // muestra la tarjeta nueva
})();
