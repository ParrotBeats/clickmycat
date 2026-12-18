/* =====================================================================
   PURR TYCOON - SONIDOS Y MÚSICA (reemplaza a sonidos-off.js)
   El juego reproduce tus archivos de la carpeta "audio" (al lado de index.html).
   Si un archivo no existe, ese sonido simplemente no suena (no pasa nada).

   EFECTOS DE SONIDO (.mp3, nombre exacto, minúsculas y con guiones):
     toque · critico · critico2 · critico3 · critico4 · critico5 (los 5 maullidos rotan en cada crítico)
     moneda · lluvia · compra · mejora · gato-nuevo · gato-cambio · logro · ascension
     suerte · suerte-aparece · error · boton · pestana
     ruleta-tick · cofre · reclamar
     victoria · derrota · empate · jugada · jugada-raton · tecla · borrar · revelar
     acierto · completo · seleccion · ficha-mueve · pista · lapiz · lapiz-raton
     enojada (OPCIONAL, aún no existe: la gata glotona Cleo enojada al tocarla)
     (la coronación de Damas usa acierto; el premio de la ruleta usa victoria)
   MÚSICA (m4a, mp3, ogg o wav):
     catnip-glotona y combo-glotona (OPCIONALES): versiones para Cleo; si faltan suenan catnip y combo normales
     idle   = música de fondo normal (en bucle). Sigue sonando durante el combo x50.
     combo  = canción del combo x50 (en bucle, suena ENCIMA de idle; se apaga al perder el combo y continúa donde iba)
     catnip = canción completa del Catnip (27 compases y un tiempo a 96 bpm): empieza junto con el primer letrero,
              suena UNA sola vez, nunca se corta antes de terminar y mientras suena se silencia todo lo demás
   NO hay: aplausos, caja registradora ni sonido que sube de tono con el combo.
   Mientras suena el combo x50 se silencian los críticos (maullidos).

   Este archivo se carga justo DESPUÉS de app.js. Solo se toca el recuadro de AJUSTES.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const SONIDOS_ACTIVOS = true;   // false = todo en silencio (como antes) y se esconden los controles de sonido en Ajustes
  const MUSICA_CATNIP = true;     // true = suena audio/catnip.* durante el Catnip. false = durante el Catnip no suena música
  const EXTENSIONES = ['mp3'];    // formato de los efectos de sonido
  const VARIACION_TOQUE = 0;      // 0 = el toque al gato suena siempre igual. 0.03 = cambia un poquito al azar (nunca sube con el combo)
  const PAUSA_MIN = 25;           // ms mínimos entre dos veces el mismo sonido (el toque y los críticos no tienen pausa: suenan todos)
  const COMBO_FADE_S = 0.25;      // al perder el combo x50, la canción del combo se apaga en este tiempo (segundos)
  const CATNIP_SILENCIA_EFECTOS = true;       // true = mientras suena la canción del Catnip no suena ningún efecto (ni toques). false = los efectos siguen sonando encima
  const CRITICOS_SILENCIO_EN_COMBO = true;    // true = mientras suena la canción del combo x50 no suenan los maullidos de los críticos
  const DIAGNOSTICO = true;       // true = al probar en tu red local (localhost o 192.168.x.x) sale una franja azul abajo con los archivos que cargaron y los que faltan. En internet nunca aparece
  // Volumen de cada efecto (1 = tal como está el archivo; 0.5 = a la mitad). Solo pon los que quieras bajar o subir.
  const VOLUMEN = { toque: 1, critico: 1, boton: 1, pestana: 1, tecla: 1, 'ruleta-tick': 1 };
  // Volumen de cada canción (0 a 1)
  const MUSICA_VOL = { idle: 0.45, combo: 0.5, catnip: 0.6 };
  // -----------------------------------------------------------------

  const el = id => document.getElementById(id);
  const noop = function () {};

  if (!SONIDOS_ACTIVOS) {
    for (const k in Snd) if (typeof Snd[k] === 'function') Snd[k] = noop;
    Bgm.want = noop; Bgm.fade = noop;
    ['musChk', 'volRng', 'sndChk'].forEach(id => { const e = el(id), l = e && e.closest('label'); if (l) l.hidden = true; });
    return;
  }
  ['musChk', 'volRng', 'sndChk'].forEach(id => { const e = el(id), l = e && e.closest('label'); if (l) l.hidden = false; });

  const CRIT = ['critico', 'critico2', 'critico3', 'critico4', 'critico5'];
  const NOMBRES = CRIT.concat(['toque', 'moneda', 'lluvia', 'compra', 'mejora', 'gato-nuevo', 'gato-cambio', 'logro', 'ascension', 'suerte', 'suerte-aparece', 'error', 'boton', 'pestana',
    'ruleta-tick', 'cofre', 'reclamar',
    'victoria', 'derrota', 'empate', 'jugada', 'jugada-raton', 'tecla', 'borrar', 'revelar', 'acierto', 'completo', 'seleccion', 'ficha-mueve', 'pista', 'lapiz', 'lapiz-raton', 'enojada']);
  const SIN_PAUSA = new Set(['toque'].concat(CRIT));          // estos suenan SIEMPRE, aunque lleguen muchos seguidos
  const SUSTITUTO = { 'lapiz-raton': 'lapiz' };               // si falta un archivo, suena este en su lugar
  const MUSICAS = ['idle', 'combo', 'catnip'];

  // ---------- Carga de los archivos
  const bufs = {}, last = {}, motivo = {}, extra = []; let loading = false;
  async function fetchBuf(name) {
    for (const ext of EXTENSIONES) {
      try {
        const r = await fetch('audio/' + name + '.' + ext);
        if (!r.ok) { motivo[name] = 'falta'; continue; }
        const data = await r.arrayBuffer();
        try { const b = await Snd.ctx.decodeAudioData(data); delete motivo[name]; return b; } catch (e) { motivo[name] = 'formato'; }
      } catch (e) { motivo[name] = motivo[name] || 'red'; }
    }
    return null;
  }
  async function preload() {
    if (loading || !Snd.ctx) return; loading = true;
    MUSICAS.forEach(musLoad);                                  // las canciones se cargan desde el inicio (así el Catnip arranca justo a tiempo)
    for (let i = 0; i < NOMBRES.length; i += 4) await Promise.all(NOMBRES.slice(i, i + 4).map(async n => { bufs[n] = await fetchBuf(n); }));
    await Promise.all(MUSICAS.map(musLoad));
    ['catnip-glotona', 'combo-glotona'].forEach(musLoad);        // opcionales: audio/catnip-glotona.mp3 y audio/combo-glotona.mp3
    informe();
  }

  // ---------- Franja de diagnóstico (solo en tu red local, como la franja roja de errores)
  const LOCAL = typeof location !== 'undefined' && /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  function informe() {
    try {
      if (!DIAGNOSTICO || !LOCAL || !document.body) return;
      const ok = NOMBRES.filter(n => bufs[n]), falta = NOMBRES.filter(n => !bufs[n] && motivo[n] === 'falta'), mal = NOMBRES.filter(n => !bufs[n] && motivo[n] === 'formato'), red = NOMBRES.filter(n => !bufs[n] && motivo[n] === 'red');
      const L = ['SONIDOS: ' + ok.length + ' de ' + NOMBRES.length + ' efectos cargados. (toca esta franja para cerrarla)'];
      L.push('MÚSICA: ' + MUSICAS.map(k => k + (mus.bufs[k] ? ' ✓' : ' ✗ (falta)')).join(' · '));
      if (falta.length) L.push('Efectos que no están en la carpeta audio (o el nombre no coincide): ' + falta.join(', '));
      if (mal.length) L.push('Están, pero el navegador no pudo leerlos: ' + mal.join(', '));
      if (red.length) L.push('Error al pedirlos al servidor: ' + red.join(', '));
      extra.forEach(x => L.push(x));
      let b = el('sndDiag');
      if (!b) { b = document.createElement('div'); b.id = 'sndDiag'; b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99998;background:#0b3d91;color:#fff;font:12px/1.35 monospace;padding:6px 8px;max-height:34vh;overflow:auto'; b.onclick = function () { b.remove(); }; document.body.appendChild(b); }
      b.textContent = ''; L.forEach(l => { const d = document.createElement('div'); d.textContent = l; b.appendChild(d); });
    } catch (e) {}
  }
  let revisado = false;
  function revisarAudio() {                                   // 1.5 s después del primer toque: ¿el navegador dejó sonar el audio?
    if (revisado) return; revisado = true;
    setTimeout(() => {
      try {
        if (Snd.ctx && Snd.ctx.state !== 'running') extra.push('El navegador tiene el audio bloqueado o en pausa (estado: ' + Snd.ctx.state + ').');
        if (!S.sound) extra.push('El Sonido está apagado en Ajustes.');
        if (!Snd.ctx) extra.push('Este navegador no permite audio (no se pudo crear el sistema de sonido).');
        informe();
      } catch (e) {}
    }, 1500);
  }

  // ---------- Reproducir un efecto
  let critI = -1;
  function critName() {                                       // los maullidos rotan en orden: critico, critico2, critico3...
    const ok = CRIT.filter(n => bufs[n]); if (!ok.length) return 'critico';
    critI = (critI + 1) % ok.length; return ok[critI];
  }
  function play(name, rate) {
    try {
      if (!name || !S.sound || !Snd.ctx || !Snd.out) return;
      if (CATNIP_SILENCIA_EFECTOS && lay.catnip) return;                                      // suena la canción del Catnip: todo lo demás en silencio
      if (CRITICOS_SILENCIO_EN_COMBO && lay.combo && CRIT.includes(name)) return;             // suena la canción del combo: sin maullidos
      let b = bufs[name]; if (!b && SUSTITUTO[name]) { name = SUSTITUTO[name]; b = bufs[name]; } if (!b) return;
      if (!SIN_PAUSA.has(name)) { const t = performance.now(); if (last[name] && t - last[name] < PAUSA_MIN) return; last[name] = t; }
      const c = Snd.ctx, src = c.createBufferSource(), g = c.createGain();
      src.buffer = b; if (rate) src.playbackRate.value = rate;
      g.gain.value = VOLUMEN[name] === undefined ? 1 : VOLUMEN[name];
      src.connect(g); g.connect(Snd.out); src.start();
    } catch (e) {}
  }

  // ---------- Se apagan los sonidos sintéticos viejos: maullidos, "riser" del combo, música sintética del Catnip, aplausos y caja registradora
  Snd.ml = 1; // evita que se busquen archivos de maullidos
  Object.assign(Snd, { noise: noop, meow: noop, riser: noop, riserStop: noop, musicStart: noop, musicStop: noop, loadMeows: noop });
  const _init = Snd.init.bind(Snd);
  Snd.init = function () { _init(); preload(); };

  // ---------- MÚSICA: idle (fondo) · combo (x50, suena ENCIMA del idle) · catnip (canción completa: silencia todo lo demás)
  const mus = { bufs: {}, pos: {}, k: undefined, last: null }, musP = {}, lay = {}, busy = {};
  function musLoad(k) {
    if (!musP[k]) musP[k] = loadAudio(AUDIO[k] || k).then(b => { mus.bufs[k] = b || null; return mus.bufs[k]; }).catch(() => null);
    return musP[k];
  }
  const quiere = n => mus.k === 'catnip' ? n === 'catnip' : mus.k === 'combo' ? (n === 'idle' || n === 'combo') : mus.k === 'idle' ? n === 'idle' : false;
  async function layStart(n) {
    const c = Snd.ctx; if (!c || lay[n] || busy[n]) return; busy[n] = true; const t0 = performance.now();
    let b = await musLoad(n);
    if ((n === 'catnip' || n === 'combo') && window.esGlotona && window.esGlotona()) { const v = await musLoad(n + '-glotona'); if (v) b = v; }   // Cleo (gata glotona): su propia canción de Catnip y de combo; si el archivo no existe suena la normal
    busy[n] = false; if (!b || lay[n] || !quiere(n)) return;
    const loop = n !== 'catnip'; let off = 0;
    if (loop) off = (mus.pos[n] || 0) % b.duration;                                          // idle y combo continúan donde iban
    else {                                                                                  // el Catnip: empieza en 0 junto con el primer letrero
      const mid = Date.now() < S.nip.until && !document.body.classList.contains('nipwait'); // si recargas el juego con el Catnip a medias, la canción entra donde toca
      off = (mid ? 5 + NIP_SECONDS - (S.nip.until - Date.now()) / 1000 : 0) + (performance.now() - t0) / 1000;
      if (off >= b.duration) return;
    }
    const sp = c.createBufferSource(), g = c.createGain(), vol = MUSICA_VOL[n] === undefined ? 0.5 : MUSICA_VOL[n], x = { sp, g, n, loop, off, t0: c.currentTime, dur: b.duration, stopped: false };
    sp.buffer = b; sp.loop = loop; sp.connect(g); g.connect(Snd.out);
    if (n === 'catnip') g.gain.value = vol; else { g.gain.value = 0; g.gain.linearRampToValueAtTime(vol, c.currentTime + (n === 'combo' ? 0.3 : 0.6)); }
    sp.onended = () => {                                                                    // la canción del Catnip terminó sola: vuelve la música normal
      if (x.stopped || lay[n] !== x) return; lay[n] = null;
      if (n === 'catnip') { mus.k = mus.last === 'catnip' ? 'idle' : mus.last; sync(); }
    };
    sp.start(0, off); lay[n] = x;
  }
  function layStop(n, fade) {
    const x = lay[n]; if (!x) return; lay[n] = null; x.stopped = true; const c = Snd.ctx;
    try {
      if (x.loop) mus.pos[n] = (x.off + (c.currentTime - x.t0)) % x.dur;
      x.g.gain.cancelScheduledValues(c.currentTime); x.g.gain.setValueAtTime(x.g.gain.value, c.currentTime);
      x.g.gain.linearRampToValueAtTime(0, c.currentTime + fade); x.sp.stop(c.currentTime + fade + 0.05);
    } catch (e) {}
  }
  function sync() { for (const n of MUSICAS) { if (quiere(n)) layStart(n); else layStop(n, n === 'combo' ? COMBO_FADE_S : mus.k === 'catnip' ? 0.15 : n === 'catnip' ? 0.3 : 0.6); } }
  Bgm.want = function (k) {                                   // el juego pide: 'catnip' (hay Catnip), 'combo' (x50), 'idle' (normal) o null (música apagada)
    if (k === 'catnip' && (!MUSICA_CATNIP || mus.bufs.catnip === null)) k = (typeof combo !== 'undefined' && typeof COMBO_MAX !== 'undefined' && combo >= COMBO_MAX) ? 'combo' : 'idle';
    mus.last = k;
    if (lay.catnip && k !== 'catnip' && k !== null) return;  // la canción del Catnip termina sola: nada la corta
    if (k === mus.k) return; mus.k = k; sync();
  };
  Bgm.fade = noop;
  // Reloj de la canción del Catnip (lo usa catnip-show.js para sincronizar el gato con la música)
  window.PurrMusic = { catnipPos() { const x = lay.catnip; return x && Snd.ctx ? x.off + (Snd.ctx.currentTime - x.t0) : null; } };

  // ---------- El juego avisa "pasó algo" con las funciones viejas (pop, cash, fanfare...). Aquí se decide qué archivo suena
  const GAMES = [['wlg', 'wl'], ['ttg', 'tt'], ['c4g', 'c4'], ['wsg', 'ws'], ['dpg', 'dp'], ['dmg', 'dm'], ['sdg', 'sd']];
  const game = () => { for (const [id, k] of GAMES) { const e = el(id); if (e && !e.hidden) return k; } return ''; };
  const owned = () => { try { return S.cats.filter(Boolean).length; } catch (e) { return 0; } };
  const near = (a, b) => Math.abs(a - b) < 0.011;
  let q = [], qt = 0, prevOwned = owned(), lastClick = null;
  const push = e => { q.push(e); if (!qt) qt = setTimeout(flush, 0); };

  function popKind(p, g) {
    if (!g) return 'toque';
    if (g === 'tt' || g === 'c4') return p >= 1 ? 'jugada' : 'jugada-raton';
    if (g === 'dp') return p >= 1 ? 'lapiz' : 'lapiz-raton';                                // Puntos y cajas: lápiz dibujando
    if (g === 'dm') return near(p, 1.2) ? 'seleccion' : 'ficha-mueve';
    if (g === 'sd') return near(p, 1.3) ? 'acierto' : near(p, 1.4) ? 'pista' : 'seleccion';
    return null;
  }
  function cashKind(g, modal) {
    if (modal) return (typeof wMode !== 'undefined' && wMode === 'wheel' && S.pendPrize) ? 'victoria' : 'reclamar';
    if (g) return 'reclamar';
    const c = lastClick && performance.now() - lastClick.t < 600 ? lastClick.el : null;
    if (c) return c.closest('#tab-upg') ? 'mejora' : 'compra';
    return (typeof curTab !== 'undefined' && curTab === 'upg') ? 'mejora' : 'compra';
  }
  function fanKind(g, modal) {
    if (modal) return (typeof wMode !== 'undefined' && wMode === 'wheel' && S.pendPrize) ? 'victoria' : 'cofre';
    return g ? 'victoria' : 'logro';
  }
  function toneKind(e) {
    if (e.type === 'sine' && e.f0 === 300 && e.f1 === 1800) return 'ascension';
    if (e.type === 'triangle' && e.f0 === 330 && e.f1 === 150) return 'derrota';
    if (e.type === 'triangle' && e.f0 === 300 && e.f1 === 200) return 'error';
    return null;
  }

  function flush() {
    qt = 0; const ev = q; q = [];
    try {
      const g = game(), has = k => ev.some(e => e.k === k), n0 = owned(), newCat = n0 > prevOwned || Date.now() - (window.newCatAt || 0) < 800; prevOwned = n0;
      const modal = !el('modal').hidden, asc = !el('asc').hidden, hasCash = has('cash'), hasFan = has('fan'), hasCrit = has('crit');
      // Al comprar Catnip suena solo su canción (sin "compra" ni "botón" encima)
      const nipBuy = document.body.classList.contains('nipwait') && lastClick && performance.now() - lastClick.t < 900 && lastClick.el.closest && lastClick.el.closest('#nipMain,#buyNip');
      const out = [];
      for (const e of ev) {
        let n = null;
        if (nipBuy && (e.k === 'cash' || e.k === 'ui' || e.k === 'err')) continue;
        switch (e.k) {
          case 'pop': n = popKind(e.p, g); break;
          case 'coin': n = (g === 'dp' || g === 'ws') ? 'acierto' : g ? null : 'moneda'; break;
          case 'tick': n = (typeof spinning !== 'undefined' && spinning) ? 'ruleta-tick' : g === 'wl' ? 'tecla' : null; break;
          case 'alert': n = 'lluvia'; break;
          case 'crit': n = (hasCash && !g) ? 'suerte' : critName(); break;                    // pata dorada: "cash + crit" a la vez
          case 'cash': n = (hasCrit && !g) ? null : newCat ? 'gato-nuevo' : (hasFan && !modal && !g) ? null : cashKind(g, modal); break;
          case 'fan': n = (asc || newCat) ? null : fanKind(g, modal); break;                  // durante la ascensión ya suena "ascension"
          case 'tone': n = toneKind(e); break;
          case 'err': n = 'error'; break;
          case 'named': n = e.n; break;
        }
        if (n) out.push(n);
      }
      if (!out.length) for (const e of ev) if (e.k === 'ui' && e.n) out.push(e.n);               // el sonido de botón solo suena si no pasó nada más
      const vistos = new Set();
      if (out.includes('victoria') && out.includes('completo')) out.splice(out.indexOf('completo'), 1);     // Sudoku: al ganar suena solo la victoria
      if (out.includes('completo')) for (let i = out.length - 1; i >= 0; i--) if (out[i] === 'acierto') out.splice(i, 1); // fila/columna/cuadro completos: suena "completo", no "acierto"
      out.forEach(n => {
        if (SIN_PAUSA.has(n)) return play(n, n === 'toque' && VARIACION_TOQUE ? 1 + (Math.random() * 2 - 1) * VARIACION_TOQUE : 0);   // cada toque suena, aunque lleguen varios a la vez
        if (!vistos.has(n)) { vistos.add(n); play(n); }
      });
    } catch (e) {}
  }

  Object.assign(Snd, {
    pop(p = 1) { push({ k: 'pop', p }); }, crit() { push({ k: 'crit' }); }, coin() { push({ k: 'coin' }); }, cash() { push({ k: 'cash' }); },
    alert() { push({ k: 'alert' }); }, fanfare() { push({ k: 'fan' }); }, tick() { push({ k: 'tick' }); },
    tone(type, f0, f1, dur) { push({ k: 'tone', type, f0, f1, dur }); },
    fx(name) { push({ k: 'named', n: name }); }                                              // los minijuegos piden un sonido por su nombre: Snd.fx('completo')
  });

  // ---------- Botones y menús
  document.addEventListener('pointerdown', () => { try { Snd.init(); revisarAudio(); } catch (e) {} }, true);
  document.addEventListener('click', e => {
    try {
      const x = e.target; if (!x || !x.closest) return; lastClick = { t: performance.now(), el: x };
      const key = x.closest('.key'); let n = null;
      if (key) n = key.dataset.k === 'BACK' ? 'borrar' : null;                                   // las letras suenan con su "tick"
      else if (x.closest('.tabs button')) n = 'pestana';
      else if (x.closest('#catPrev,#catNext,#strip .chip')) n = 'gato-cambio';
      else if (x.closest('#catBtn')) n = null;                                                   // el gato suena al tocarlo, no al soltar
      else if (x.closest('button,.chip,select,input[type=checkbox],[data-tab]')) n = 'boton';
      const buy = x.closest('#tab-shop [data-b],#tab-upg [data-k],#tab-upg [data-u]');
      if (buy && !buy.classList.contains('can')) push({ k: 'err' });                             // no alcanzan las monedas
      else if (n) push({ k: 'ui', n });
    } catch (er) {}
  }, true);

  // ---------- Mensajes de error / pista (se reconocen por su texto, en cualquier idioma)
  const ERR_KEYS = ['needCoins', 'needDia', 'needDiaSpin', 'needPrev', 'lockedCat', 'invalid', 'noHalos', 'wlShort', 'wlNoHints', 'sdNoHints', 'sdFull', 'sdErrToast', 'dmMust', 'dmDrawNo', 'dmDrawEarly', 'dmDrawWait', 'dmDrawNotStalled', 'adWait', 'adLimit', 'wlNoGames'];
  const HINT_KEYS = ['wlHintOk', 'wsHintOk'];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), rx = {};
  function matches(key, s) {
    const id = lang + '|' + key; if (rx[id] === undefined) {
      const tpl = (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]);
      rx[id] = tpl ? new RegExp('^' + tpl.split(/\{[a-zA-Z]+\}/).map(esc).join('.*') + '$') : null;
    }
    return !!rx[id] && rx[id].test(s);
  }
  const _toast = toast;
  toast = function (m) {
    try { const s = String(m); if (ERR_KEYS.some(k => matches(k, s))) push({ k: 'err' }); else if (HINT_KEYS.some(k => matches(k, s))) push({ k: 'named', n: 'pista' }); } catch (e) {}
    return _toast.apply(this, arguments);
  };

  // ---------- Cosas que ocurren solas (se vigilan cada 0.15 s)
  const seen = new WeakMap(); let wlRef = null, wlLen = 0;
  function poll() {
    try {
      for (const k of ['wg', 'tt', 'c4', 'dm', 'dp', 'sd', 'ws']) {                              // rendirse = derrota (en Sopa de letras, terminar en derrota)
        const g = S[k]; if (!g || typeof g !== 'object') continue; const now = k === 'ws' ? g.done === 2 : !!g.gaveUp, p = seen.get(g);
        if (p === undefined) { seen.set(g, now); continue; }
        if (!p && now) { seen.set(g, now); play('derrota'); }
      }
      const w = S.wg;                                                                            // Palabra secreta: al enviar una palabra se revelan las casillas
      if (w && Array.isArray(w.g)) { if (wlRef !== w) { wlRef = w; wlLen = w.g.length; } else if (w.g.length > wlLen) { wlLen = w.g.length; play('revelar'); } }
      prevOwned = owned();
    } catch (e) {}
  }
  setInterval(poll, 150);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('lucky')) play('suerte-aparece'); }).observe(document.body, { childList: true }); // aparece el gato dorado

  // ---------- Sin sonido en segundo plano: al cerrar / minimizar el navegador o apagar la pantalla, todo el audio se pausa.
  // (Antes el sonido podía quedar activo y volver a sonar solo, por ejemplo al conectar unos audífonos o un parlante bluetooth)
  const _init2 = Snd.init.bind(Snd);
  Snd.init = function () { if (document.hidden) return; _init2(); };                         // en segundo plano nada reactiva el audio
  function pausarAudio() {
    try {
      if (lay.catnip) layStop('catnip', 0.05);                                               // la canción del Catnip no se pausa a medias: al volver entra donde toca
      const c = Snd.ctx; if (c && c.state === 'running') c.suspend();
    } catch (e) {}
  }
  function reanudarAudio() {
    try {
      const c = Snd.ctx; if (!c || document.hidden) return;
      const volver = () => { try { if (mus.k === 'catnip' && !lay.catnip && Date.now() < S.nip.until) layStart('catnip'); else sync(); } catch (e) {} };
      if (c.state !== 'running') c.resume().then(volver, volver); else volver();
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { document.hidden ? pausarAudio() : reanudarAudio(); });
  window.addEventListener('pagehide', pausarAudio);
  window.addEventListener('pageshow', () => { if (!document.hidden) reanudarAudio(); });
  try { if (Snd.ctx) Snd.ctx.onstatechange = () => { if (document.hidden && Snd.ctx.state === 'running') pausarAudio(); }; } catch (e) {}   // si el sistema reactiva el audio con el juego en segundo plano, se vuelve a pausar
  const _init3 = Snd.init;
  Snd.init = function () { _init3(); try { if (Snd.ctx && !Snd.ctx.onstatechange) Snd.ctx.onstatechange = () => { if (document.hidden && Snd.ctx.state === 'running') pausarAudio(); }; } catch (e) {} };

  try { Snd.init(); } catch (e) {}   // empieza a cargar los archivos desde el principio
})();
