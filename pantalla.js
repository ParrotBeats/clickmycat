/* =====================================================================
   PURR TYCOON - PANTALLA COMPLETA Y PANTALLA ENCENDIDA
   Algunos jugadores tienen el celular configurado para apagar la pantalla a los pocos segundos.
   Este archivo hace dos cosas, juntas, en un solo "modo pantalla completa":
   - Pone el juego en pantalla completa (en el celular, con tu primer toque en el juego).
   - Pide al celular que NO apague la pantalla mientras juegas (función "Wake Lock").
   Abajo, junto a "Privacidad" y "Contacto", hay un botoncito para salir del modo (y para volver a entrar).
   Si el jugador sale a propósito, el juego se acuerda y no vuelve a activarlo solo.
   Notas:
   - En computador NO se activa solo (para no molestar): el jugador usa el botón si quiere.
   - En iPhone no existe pantalla completa para páginas web: ahí el botón solo mantiene la pantalla encendida.
   - Mantener la pantalla encendida solo funciona en páginas seguras (https://). En tu red local por IP no funciona; en tu dominio sí.
   Se puede cambiar lo que está dentro del recuadro de AJUSTES (justo debajo).
   Este archivo se carga DESPUÉS de app.js. No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const AUTO_EN_CELULAR = true;   // true = en celulares y tablets se activa solo con el primer toque; false = solo con el botón
  const INTENTOS = 3;             // cuántos toques se intenta activar solo antes de rendirse (algunos navegadores lo rechazan)
  // -----------------------------------------------------------------

  const btn = document.getElementById('fsBtn');
  if (!btn) return;

  Object.assign(I18N.en, {
    fsEnter: '⛶ Full screen', fsExit: '✕ Exit full screen',
    fsEnterW: '☀️ Keep screen on', fsExitW: '✕ Let screen sleep',
    fsOn: 'Full screen on. Your screen will stay awake.', fsOnNoWake: 'Full screen on.', fsOnW: 'Your screen will stay awake.',
    fsOff: 'Back to normal screen.'
  });
  Object.assign(I18N.es, {
    fsEnter: '⛶ Pantalla completa', fsExit: '✕ Salir de pantalla completa',
    fsEnterW: '☀️ Mantener pantalla encendida', fsExitW: '✕ Dejar que se apague',
    fsOn: 'Pantalla completa activada. La pantalla no se apagará.', fsOnNoWake: 'Pantalla completa activada.', fsOnW: 'La pantalla no se apagará.',
    fsOff: 'Pantalla normal.'
  });

  const KEY = 'purr_fs';                       // '0' guardado = el jugador salió a propósito
  const doc = document, root = doc.documentElement;
  const tgW = window.Telegram && window.Telegram.WebApp;
  const enTelegram = !!(tgW && tgW.initData && tgW.requestFullscreen && tgW.isVersionAtLeast && tgW.isVersionAtLeast('8.0'));
  const reqFS = root.requestFullscreen || root.webkitRequestFullscreen;
  const exitFS = doc.exitFullscreen || doc.webkitExitFullscreen;
  const fsEl = () => doc.fullscreenElement || doc.webkitFullscreenElement || null;
  const hayFS = enTelegram || (!!reqFS && !!exitFS && doc.fullscreenEnabled !== false && doc.webkitFullscreenEnabled !== false);
  const hayWake = 'wakeLock' in navigator;
  if (!hayFS && !hayWake) return;               // este navegador no puede ninguna de las dos cosas: el botón no aparece
  const soloWake = !hayFS;                      // iPhone: sin pantalla completa, solo pantalla encendida

  let on = false, usandoFS = false, lock = null, ocupado = false, fallos = 0;
  const pref = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const guardar = v => { try { v === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch (e) {} };
  const decir = k => { try { if (typeof toast === 'function') toast(t(k)); } catch (e) {} };

  function pintar() {
    btn.hidden = false;
    btn.dataset.i18n = on ? (soloWake ? 'fsExitW' : 'fsExit') : (soloWake ? 'fsEnterW' : 'fsEnter');
    btn.textContent = t(btn.dataset.i18n);       // (si cambias de idioma, applyI18n lo vuelve a escribir solo)
  }

  // ---------- Pantalla encendida
  async function mantenerDespierta() {
    if (!hayWake || lock || doc.visibilityState !== 'visible') return !!lock;
    try {
      const l = await navigator.wakeLock.request('screen');
      if (!on) { l.release(); return false; }    // el jugador ya salió del modo mientras se pedía
      lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; });
      return true;
    } catch (e) { lock = null; return false; }
  }
  function dejarDormir() { const l = lock; lock = null; if (l) { try { l.release(); } catch (e) {} } }

  // ---------- Entrar al modo (se llama dentro de un toque del jugador: el navegador lo exige para la pantalla completa)
  function entrar(manual) {
    if (on) return Promise.resolve(true);
    let pidioFS = false;
    try {                                         // OJO: esta línea debe ejecutarse YA, antes de cualquier espera
      if (enTelegram) { tgW.requestFullscreen(); pidioFS = true; }
      else if (hayFS && !fsEl()) { const r = reqFS.call(root, { navigationUI: 'hide' }); pidioFS = true; if (r && r.catch) r.catch(() => { pidioFS = false; fallos++; }); }
    } catch (e) { pidioFS = false; }
    on = true; guardar(null); pintar();           // se marca activo desde ya; si nada funciona, se desmarca más abajo
    return mantenerDespierta().then(wake => {
      if (!pidioFS && !wake) { on = false; pintar(); return false; }
      if (manual) decir(soloWake ? 'fsOnW' : wake ? 'fsOn' : 'fsOnNoWake');
      return true;
    });
  }

  // ---------- Salir del modo (botón, o el jugador salió de la pantalla completa por su cuenta)
  function salir(avisar) {
    on = false; usandoFS = false; guardar('0'); dejarDormir();
    try { if (enTelegram) { if (tgW.isFullscreen) tgW.exitFullscreen(); } else if (fsEl()) exitFS.call(doc); } catch (e) {}
    pintar(); if (avisar) decir('fsOff');
  }

  btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); on ? salir(true) : entrar(true); });

  // El jugador sale de la pantalla completa con el gesto del celular o la tecla Esc: también cuenta como salir (y la pantalla vuelve a poder apagarse)
  function cambioFS() {
    if (fsEl()) { usandoFS = true; return; }
    if (usandoFS) { usandoFS = false; if (on) salir(false); }
  }
  doc.addEventListener('fullscreenchange', cambioFS);
  doc.addEventListener('webkitfullscreenchange', cambioFS);
  if (enTelegram && tgW.onEvent) tgW.onEvent('fullscreenChanged', () => { if (tgW.isFullscreen) { usandoFS = true; return; } if (usandoFS) { usandoFS = false; if (on) salir(false); } });

  // Al volver a la app (después de bloquear el celular o cambiar de pestaña) hay que pedir la pantalla encendida otra vez
  doc.addEventListener('visibilitychange', () => { if (on && doc.visibilityState === 'visible') mantenerDespierta(); });

  // ---------- Activarse solo con el primer toque (solo en celular/tablet, y solo si el jugador no salió a propósito antes)
  const tactil = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 0;
  function primerToque() {
    if (on || ocupado) return;
    if (pref() === '0') return quitar();
    ocupado = true;
    entrar(false).then(ok => { ocupado = false; if (ok || ++fallos >= INTENTOS) quitar(); });
  }
  const EVT = ['pointerup', 'touchend', 'click'];
  function quitar() { EVT.forEach(n => doc.removeEventListener(n, primerToque, true)); }
  if (AUTO_EN_CELULAR && tactil && pref() !== '0') EVT.forEach(n => doc.addEventListener(n, primerToque, true));

  pintar();
})();
