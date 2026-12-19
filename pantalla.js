/* =====================================================================
   PURR TYCOON - PANTALLA COMPLETA, PANTALLA ENCENDIDA Y POLÍTICA SIN SALIR DE PANTALLA COMPLETA
   Hace tres cosas (cada una por separado):
   1) PANTALLA COMPLETA: en celulares y tablets se activa sola con el primer toque. El botón está en la
      barra de arriba (lo crea barra.js). Si el jugador sale (con el botón o con el gesto del celular), no se
      la vuelve a poner sola durante esa visita, pero al recargar vuelve a activarse con el primer toque.
      Quien no la quiera automática la apaga con la casilla de AJUSTES (eso sí se recuerda).
   2) PANTALLA ENCENDIDA: mientras el juego está abierto, la pantalla no se apaga aunque el jugador
      no toque nada (por ejemplo, pensando una jugada de Sudoku). Se puede quitar en Ajustes.
      Usa la función "Wake Lock" del navegador (solo en páginas https://). Si el navegador no la tiene
      o la rechaza, usa el truco de un videito invisible (el mismo de la librería NoSleep.js, licencia MIT,
      © Rich Tibbett), que también funciona en http:// y en iPhone viejos.
      Los dos necesitan un toque del jugador para arrancar (el navegador lo exige).
   3) PRIVACIDAD Y CONTACTO: se abren en una ventana dentro del juego (no cambian de página), así no se
      sale de la pantalla completa. Si algo falla, abre la página normal.
   Se puede cambiar lo que está dentro del recuadro de AJUSTES. Se carga DESPUÉS de barra.js.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const AUTO_EN_CELULAR = true;   // true = en celulares y tablets la pantalla completa se activa sola con el primer toque
  const INTENTOS = 4;             // cuántos toques se intenta antes de rendirse (algunos navegadores la rechazan)
  // -----------------------------------------------------------------

  Object.assign(I18N.en, {
    fsEnter: 'Full screen', fsExit: 'Exit full screen', fsAuto: 'Full screen automatically', keepAwake: 'Keep screen on',
    awOk: 'Active.', awOkV: 'Active (compatibility mode).', awTap: 'Tap the screen once to turn it on.',
    awFail: 'This device blocked it. Check battery saver or power saving mode.', legClose: 'Close'
  });
  Object.assign(I18N.es, {
    fsEnter: 'Pantalla completa', fsExit: 'Salir de pantalla completa', fsAuto: 'Pantalla completa automática', keepAwake: 'Mantener pantalla encendida',
    awOk: 'Activo.', awOkV: 'Activo (modo compatibilidad).', awTap: 'Toca la pantalla una vez para activarlo.',
    awFail: 'Este dispositivo lo bloqueó. Revisa el ahorro de batería.', legClose: 'Cerrar'
  });

  const doc = document, root = doc.documentElement;
  const pref = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const tactil = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 0;

  // =================================================================
  // 1) PANTALLA COMPLETA
  // =================================================================
  const btn = doc.getElementById('fsBtn');
  const tgW = window.Telegram && window.Telegram.WebApp;
  const enTelegram = !!(tgW && tgW.initData && tgW.requestFullscreen && tgW.isVersionAtLeast && tgW.isVersionAtLeast('8.0'));
  const reqFS = root.requestFullscreen || root.webkitRequestFullscreen;
  const exitFS = doc.exitFullscreen || doc.webkitExitFullscreen;
  const fsEl = () => doc.fullscreenElement || doc.webkitFullscreenElement || null;
  const hayFS = enTelegram || (!!reqFS && !!exitFS && doc.fullscreenEnabled !== false && doc.webkitFullscreenEnabled !== false);
  const IC_ENTRAR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const IC_SALIR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';

  guardar('purr_fs', null);                      // ajuste viejo: salir con el botón la apagaba para siempre; ya no se usa
  let fsOn = false, fsFallos = 0, fsSesionOff = false, auto = pref('purr_fsauto') !== '0';
  const fsActivo = () => enTelegram ? !!tgW.isFullscreen : !!fsEl();

  function pintarFS() {
    if (!btn) return;
    btn.hidden = !hayFS;
    const k = fsOn ? 'fsExit' : 'fsEnter';
    btn.innerHTML = fsOn ? IC_SALIR : IC_ENTRAR; btn.setAttribute('aria-label', t(k)); btn.title = t(k);
  }
  function entrarFS() {                           // se llama DENTRO de un toque del jugador (el navegador lo exige)
    if (!hayFS || fsActivo()) return Promise.resolve(fsActivo());
    try {
      if (enTelegram) { tgW.requestFullscreen(); return Promise.resolve(true); }
      const r = reqFS.call(root, { navigationUI: 'hide' });
      return Promise.resolve(r).then(() => true, () => false);
    } catch (e) { return Promise.resolve(false); }
  }
  function salirFS() {
    try { if (enTelegram) { if (tgW.isFullscreen) tgW.exitFullscreen(); } else if (fsEl()) exitFS.call(doc); } catch (e) {}
  }
  function cambioFS() {                           // el estado real de la pantalla completa manda (botón, gesto del celular o tecla Esc)
    const era = fsOn; fsOn = fsActivo(); pintarFS();
    if (era && !fsOn) fsSesionOff = true;         // salió por su cuenta: no se la vuelve a poner sola en esta visita
  }
  doc.addEventListener('fullscreenchange', cambioFS);
  doc.addEventListener('webkitfullscreenchange', cambioFS);
  if (enTelegram && tgW.onEvent) tgW.onEvent('fullscreenChanged', cambioFS);

  if (btn) btn.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    if (fsActivo()) { fsSesionOff = true; salirFS(); }                            // salió con el botón: no se la pone sola en esta visita
    else { fsSesionOff = false; entrarFS().then(cambioFS); }
  });
  const rowAuto = doc.getElementById('fsAutoRow'), chkAuto = doc.getElementById('fsAutoChk');
  if (rowAuto) rowAuto.style.display = hayFS ? '' : 'none';
  if (chkAuto) {
    chkAuto.checked = auto;
    chkAuto.addEventListener('change', () => {
      auto = chkAuto.checked; guardar('purr_fsauto', auto ? null : '0');
      if (auto && !fsActivo()) { fsSesionOff = false; entrarFS().then(cambioFS); }   // esta casilla ya es un toque del jugador
    });
  }

  // =================================================================
  // 2) PANTALLA ENCENDIDA
  // =================================================================
  const WEBM = "data:video/webm;base64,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";
  const MP4 = "data:video/mp4;base64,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";
  let quiere = pref('purr_awake') !== '0', lock = null, video = null, metodo = '', fallo = false, pidiendo = false;
  const hayLock = 'wakeLock' in navigator;

  function crearVideo() {
    const v = doc.createElement('video');
    v.setAttribute('title', 'No Sleep'); v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.muted = true;
    [['webm', WEBM], ['mp4', MP4]].forEach(([tipo, src]) => { const s = doc.createElement('source'); s.src = src; s.type = 'video/' + tipo; v.appendChild(s); });
    v.addEventListener('loadedmetadata', () => {
      if (v.duration <= 1) v.setAttribute('loop', '');
      else v.addEventListener('timeupdate', () => { if (v.currentTime > 0.5) v.currentTime = Math.random(); });
    });
    return v;
  }
  async function encender() {
    if (!quiere || metodo || pidiendo || doc.visibilityState !== 'visible') return;
    pidiendo = true;
    try {
      if (hayLock) {
        try {
          const l = await navigator.wakeLock.request('screen');
          if (!quiere) { l.release(); }
          else { lock = l; metodo = 'api'; l.addEventListener('release', () => { if (lock === l) { lock = null; metodo = ''; estado(); } }); }
        } catch (e) { /* se prueba el videito */ }
      }
      if (quiere && !metodo) {
        try { video = video || crearVideo(); await video.play(); metodo = 'video'; } catch (e) { video = null; }
      }
      fallo = quiere && !metodo;
    } finally { pidiendo = false; estado(); }
  }
  function apagar() {
    const l = lock; lock = null; if (l) { try { l.release(); } catch (e) {} }
    if (video) { try { video.pause(); } catch (e) {} }
    metodo = ''; fallo = false; estado();
  }
  const chk = doc.getElementById('awakeChk'), stat = doc.getElementById('awakeStat');
  function estado() {
    if (chk) chk.checked = quiere;
    if (!stat) return;
    stat.textContent = !quiere ? '' : metodo === 'api' ? t('awOk') : metodo === 'video' ? t('awOkV') : fallo ? t('awFail') : t('awTap');
  }
  if (chk) chk.addEventListener('change', () => { quiere = chk.checked; guardar('purr_awake', quiere ? null : '0'); quiere ? encender() : apagar(); });
  doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'visible') { if (quiere && metodo === 'video' && video) video.play().catch(() => { metodo = ''; encender(); }); else encender(); } });

  // =================================================================
  // Primer toque (y los siguientes, si hace falta): arranca la pantalla encendida y la pantalla completa
  // =================================================================
  function gesto() {
    if (quiere && !metodo) encender();
    if (AUTO_EN_CELULAR && auto && tactil && hayFS && !fsActivo() && !fsSesionOff && fsFallos < INTENTOS)
      entrarFS().then(ok => { if (!ok) fsFallos++; cambioFS(); });
  }
  ['pointerup', 'touchend', 'click'].forEach(n => doc.addEventListener(n, gesto, true));

  // =================================================================
  // 3) PRIVACIDAD Y CONTACTO dentro del juego
  // =================================================================
  const st = doc.createElement('style');
  st.textContent = `
#legOv{position:fixed;inset:0;z-index:160;display:grid;place-items:center;padding:14px;background:#000c}
#legOv[hidden]{display:none}
#legOv .lb{position:relative;width:min(94vw,560px);max-height:88dvh;overflow:auto;box-sizing:border-box;background:linear-gradient(#2a1f4a,#1a1330);border-radius:20px;padding:18px 18px 20px;border:2px solid #ffffff22;box-shadow:0 0 40px #7c5cff55;color:#ece6ff;font:15px/1.55 system-ui,sans-serif}
#legOv h1{margin:0 0 6px;font-size:22px;color:#ffd45e}
#legOv h2{margin:18px 0 4px;font-size:16px;color:#cbbfff}
#legOv p{margin:6px 0}
#legOv a{color:#ffd45e}
#legOv .lx{position:sticky;top:0;float:right;margin:-8px -8px 4px 8px;width:42px;height:42px;border-radius:50%;background:#3a2d66;color:#fff;border:2px solid #ffd45e;font:900 20px/1 system-ui,sans-serif;padding:0;z-index:5;box-shadow:0 2px 8px #0008;animation:lxIn .35s .1s cubic-bezier(.2,1.4,.4,1) both}@keyframes lxIn{from{opacity:0;transform:scale(.3) rotate(-90deg)}to{opacity:1;transform:none}}\n#legOv .lcl{display:block;width:100%;margin-top:16px;padding:11px;border-radius:14px;font:900 15px system-ui,sans-serif;background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;box-shadow:0 3px 0 #1a8a66}
`;
  doc.head.appendChild(st);
  const ov = doc.createElement('div'); ov.id = 'legOv'; ov.hidden = true; doc.body.appendChild(ov);
  const cerrar = () => { ov.hidden = true; ov.innerHTML = ''; };
  function abrirLegal(href) {
    const id = (href.split('#')[1] || '');
    fetch(href.split('#')[0]).then(r => { if (!r.ok) throw 0; return r.text(); }).then(h => {
      const main = new DOMParser().parseFromString(h, 'text/html').querySelector('main'); if (!main) throw 0;
      main.querySelectorAll('.back,.lang').forEach(e => e.remove());
      ov.innerHTML = '<div class="lb" role="dialog" aria-modal="true"><button class="lx" type="button" aria-label="X">✕</button>' + main.innerHTML + '<button class="lcl" type="button">' + t('legClose') + '</button></div>';
      ov.hidden = false;
      const el = id && ov.querySelector('#' + id); if (el) el.scrollIntoView();
    }).catch(() => { location.href = href; });                           // si no se pudo abrir aquí, abre la página normal
  }
  doc.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('#lnkPriv,#lnkCont');
    if (a) { e.preventDefault(); abrirLegal(a.getAttribute('href')); return; }
    if (!ov.hidden && (e.target === ov || (e.target.closest && e.target.closest('.lcl,.lx')))) cerrar();
  }, true);
  doc.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) cerrar(); });

  // El idioma cambia los textos: se vuelven a pintar el botón y el estado
  const _ai = applyI18n;
  applyI18n = function () { _ai.apply(this, arguments); try { pintarFS(); estado(); } catch (e) {} };
  fsOn = fsActivo(); pintarFS(); estado(); applyI18n();
})();
