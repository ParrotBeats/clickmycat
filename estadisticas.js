/* =====================================================================
   PURR TYCOON - ESTADÍSTICAS (Google Analytics 4)
   Anota, sin datos personales, lo que pasa en el juego: cuántas personas entran, cuántas vuelven,
   qué minijuegos se juegan y cómo terminan, cuántos anuncios se ven, qué gatos se desbloquean, etc.
   NO cambia nada del juego ni de la economía. Solo observa.

   CÓMO ACTIVARLO (una sola vez):
     1) Crea tu cuenta gratis en Google Analytics y una "propiedad" web (los pasos están en la conversación).
     2) Google te da un ID de medición que empieza por G- (por ejemplo G-ABC123XYZ9). Se ve en Google Analytics:
        Administrar (engranaje) > Flujos de datos > tu flujo web > "ID de medición".
        OJO: el código que empieza por GTM- es de Google Tag Manager y NO sirve aquí; hace falta el que empieza por G-.
     3) Pégalo aquí abajo, entre las comillas, en la línea ID_MEDICION. Guarda el archivo y súbelo.
     Mientras la línea esté vacía, este archivo NO hace nada.

   Para que NO se cuenten tus propias pruebas en tu celular o PC, abre el juego una vez con  ?nostats=1  al final
   de la dirección (ej. https://tudominio.com/?nostats=1). Para volver a contarte: ?nostats=0
   (Las pruebas en tu red local, localhost o 192.168.x.x, nunca se cuentan.)

   Este archivo se carga al FINAL, después de pantalla.js.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const ID_MEDICION = 'G-MC57EYN52V';        // <- pega aquí tu ID de Google Analytics, entre las comillas (empieza por G-)
  const CONTAR_EN_LOCAL = false; // true = también contar las pruebas en tu red local (solo para probar que funciona)
  // -----------------------------------------------------------------

  if (!/^G-[A-Z0-9]{6,}$/i.test(ID_MEDICION)) return;   // vacío o con un ID que no sea G-: no hace nada

  const local = /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
  if (local && !CONTAR_EN_LOCAL) return;
  try {                                                                  // ?nostats=1 apaga las estadísticas en este dispositivo
    const q = new URLSearchParams(location.search).get('nostats');
    if (q === '1') localStorage.setItem('purr_nostats', '1');
    if (q === '0') localStorage.removeItem('purr_nostats');
    if (localStorage.getItem('purr_nostats') === '1') return;
  } catch (e) {}

  // ---------- Google Analytics (sin personalización de anuncios)
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID_MEDICION, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const sc = document.createElement('script'); sc.async = true;
  sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID_MEDICION);
  document.head.appendChild(sc);

  const ev = (nombre, datos) => { try { gtag('event', nombre, datos || {}); } catch (e) {} };
  const cuenta = () => S.cats.filter(Boolean).length;

  // ---------- Datos del jugador (para separar grupos en los informes)
  const telegram = !!(window.Telegram && Telegram.WebApp && Telegram.WebApp.initData);
  let ultProps = '';
  function props() {
    const p = { idioma: lang, plataforma: telegram ? 'telegram' : 'web', gatos: cuenta(), halos: S.halos || 0 };
    const k = JSON.stringify(p); if (k === ultProps) return; ultProps = k;
    try { gtag('set', 'user_properties', p); } catch (e) {}
  }

  // ---------- Anuncios (todos pasan por aquí): pedidos, vistos completos y no completados
  const A = window.CatGame && CatGame.Ads;
  if (A && A.showRewarded) {
    const orig = A.showRewarded.bind(A);
    A.showRewarded = async function (lugar) {
      const modo = (typeof DEV_ADS !== 'undefined' && DEV_ADS) ? 'prueba' : 'real';
      ev('anuncio_pedido', { lugar: String(lugar), modo });
      let ok = false;
      try { ok = await orig(lugar); } catch (e) { ev('anuncio_error', { lugar: String(lugar), modo }); throw e; }
      ev(ok ? 'anuncio_visto' : 'anuncio_no_completado', { lugar: String(lugar), modo });
      return ok;
    };
  }

  // ---------- Ruleta y pestañas del menú
  try { if (typeof spinWheel === 'function') { const o = spinWheel; spinWheel = function (tipo) { ev('ruleta_giro', { tipo: String(tipo) }); return o.apply(this, arguments); }; } } catch (e) {}
  try { if (typeof openTab === 'function') { const o = openTab; openTab = function (n) { ev('pestana', { nombre: String(n) }); return o.apply(this, arguments); }; } } catch (e) {}

  // ---------- Observador: mira el estado del juego cada medio segundo y anota los cambios
  const JUEGOS = { wg: ['palabra_secreta', 'wgames'], tt: ['triki', 'ttgames'], c4: ['cuatro_en_linea', 'c4games'], ws: ['sopa_de_letras', 'wsgames'],
    dp: ['puntos_y_cajas', 'dpgames'], dm: ['damas', 'dmgames'], sd: ['sudoku', 'sdgames'] };
  const RES = { 1: 'victoria', 2: 'derrota', 3: 'empate' };
  const mem = {}; let primera = true, gatosAntes = 0, halosAntes = 0, nipAntes = false, regaloAntes = false, casaAntes = 0;

  function mirar() {
    if (typeof S === 'undefined' || !S || !S.daily) return;
    const d = S.daily;

    for (const k in JUEGOS) {                                            // minijuegos: inicio y fin de cada partida
      const [nombre, cont] = JUEGOS[k], g = S[k], n = +d[cont] || 0;
      const m = mem[k] || (mem[k] = { n, obj: g || null, done: g ? g.done : 0 });
      if (!primera && n > m.n) ev('minijuego_inicio', { juego: nombre });
      m.n = n;
      if (g) {
        if (g !== m.obj) { m.obj = g; m.done = g.done; }                 // partida nueva (o recién cargada): punto de partida
        else if (g.done !== m.done) {
          if (!m.done && g.done) {
            const p = { juego: nombre, resultado: RES[g.done] || 'otro', diamantes: +g.reward || 0 };
            if (typeof g.sec === 'number') p.segundos = Math.round(g.sec);
            if (typeof g.err === 'number') p.errores = g.err;
            if (g.g && g.g.length) p.intentos = g.g.length;
            ev('minijuego_fin', p);
          } else if (m.done && !g.done) ev('minijuego_ultima_oportunidad', { juego: nombre });
          m.done = g.done;
        }
      } else { m.obj = null; m.done = 0; }
    }

    const gatos = cuenta();                                              // gatos desbloqueados
    if (!primera && gatos > gatosAntes) ev('gato_desbloqueado', { numero: gatos, halos: S.halos || 0 });
    gatosAntes = gatos;

    const h = S.halos || 0;                                              // ascensiones
    if (!primera && h > halosAntes) ev('ascension', { halos: h, ganados: h - halosAntes });
    halosAntes = h;

    const nip = Date.now() < S.nip.until;                                // Catnip
    if (!primera && nip && !nipAntes) ev('catnip_inicio', {});
    nipAntes = nip;

    const reg = !!(S.streak && S.streak.claimed);                        // regalo diario
    if (!primera && reg && !regaloAntes) ev('regalo_diario', { dia: S.streak.n });
    regaloAntes = reg;

    const casa = +d.house || 0;                                          // anuncio propio (cuando la red no tiene anuncio)
    if (!primera && casa > casaAntes) ev('anuncio_propio', {});
    casaAntes = casa;

    props();
    primera = false;
  }

  // ---------- Tiempo de juego: cada 5 minutos de juego ACTIVO (pantalla visible y con toques en los últimos 3 minutos)
  let ultToque = Date.now(), activos = 0, totalAct = 0;
  ['pointerdown', 'keydown', 'touchstart'].forEach(n => document.addEventListener(n, () => { ultToque = Date.now(); }, true));
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - ultToque > 180000) return;
    activos += 15;
    if (activos >= 300) { totalAct += activos; activos = 0; ev('tiempo_juego', { minutos: 5, minutos_visita: Math.round(totalAct / 60) }); }
  }, 15000);

  setTimeout(() => { mirar(); ev('juego_abierto', { gatos: cuenta(), halos: S.halos || 0 }); setInterval(mirar, 500); }, 1500);
})();
