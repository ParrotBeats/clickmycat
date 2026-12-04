/* =====================================================================
   PURR TYCOON - Cuenta atrás del Catnip (96 BPM, compás 4/4, estilo urbano)
   Los diamantes se cobran al instante. Luego, 2 compases (8 negras, 5 segundos):
     COMPÁS 1 (tiempos 1-4): "DOSIS DE CATNIP POR 1 MINUTO" + "La producción se multiplica x7"
     COMPÁS 2:  tiempo 1 = "CATNIP EN 3"   tiempo 2 = "CATNIP EN 2"
                tiempo 3 = "CATNIP EN 1"   tiempo 4 = "¡INICIA CATNIP! PRODUCCIÓN x7"
   Durante la cuenta atrás el juego se pone en escala de grises; al iniciar
   el Catnip (tiempo 4 del compás 2) vuelve el color y empieza el x7.
   MIENTRAS HAY UN CATNIP ACTIVO (sus 60 segundos) NO SE PUEDE COMPRAR NI USAR OTRO: sale un aviso y el
   botón muestra "ACTIVO". Así nunca se acumulan Catnips (la música no está pensada para eso).
   LA CANCIÓN DEL CATNIP (audio/catnip.mp3) es un solo sonido completo: empieza junto con el primer letrero
   y no se le agrega ningún otro sonido por partes.
   Compás 3 (tiempo 1) = inicia el x7. Dura 60 s = 24 compases, hasta el inicio del compás 27.
   Este archivo se carga DESPUÉS de app.js. No toques nada aquí.
   ===================================================================== */
(function () {
  const BPM = 96;
  const BEAT_MS = 60000 / BPM;          // una negra a 96 BPM = 625 ms
  const MUSICA_CON_ANUNCIO = true;      // true = la música del Catnip empieza junto con el primer letrero. false = empieza cuando arranca el x7

  // ---- Estilos (se agregan solos)
  const st = document.createElement('style');
  st.textContent = `
body>*:not(#nipCount){transition:filter .35s}
body.nipwait>*:not(#nipCount){filter:grayscale(1) contrast(1.05)}
/* Mientras el Catnip está activo, el precio del botón grande se cambia por "ACTIVO" */
.nip-fab.on #nipMainPrice{font-size:0!important}
.nip-fab.on #nipMainPrice::after{content:attr(data-lk);font-size:12px}
#nipCount{position:fixed;inset:0;z-index:140;pointer-events:none;overflow:hidden}
#nipCount .ncs{position:absolute;left:0;right:0;top:var(--nipTop,13dvh);display:flex;justify-content:center;padding:0 4vw}
#nipCount .ncb{--r:-3deg;display:flex;flex-direction:column;align-items:center;text-align:center;max-width:80vw;text-transform:uppercase;font-family:Impact,Haettenschweiler,"Arial Black","Arial Narrow Bold",sans-serif;line-height:.98;transform:rotate(var(--r));animation:ncin .22s cubic-bezier(.2,1.5,.4,1) both,ncbeat var(--beat,625ms) ease-out var(--beat,625ms) infinite}
#nipCount .ncs.out .ncb{animation:ncout .28s ease-in forwards}
@keyframes ncin{from{opacity:0;transform:scale(1.5) rotate(var(--r))}to{opacity:1;transform:scale(1) rotate(var(--r))}}
@keyframes ncbeat{0%{transform:scale(1.05) rotate(var(--r))}100%{transform:scale(1) rotate(var(--r))}}
@keyframes ncout{to{opacity:0;transform:scale(.85) rotate(var(--r));filter:blur(5px)}}
/* Letrero 1: dosis (amarillo, cinta de precaución, sombra rosa) - tamaño compacto */
.ncb.s1{background:#ffe600;color:#111;border:3px solid #111;padding:0 0 6px;box-shadow:4px 4px 0 #111,4px 4px 0 2px #ff2e93;overflow:hidden;width:min(68vw,280px)}
.ncb .tape{display:block;align-self:stretch;height:8px;background:repeating-linear-gradient(-45deg,#111 0 8px,#ff2e93 8px 16px)}
.ncb.s1 .l1{font-size:min(6.4vw,27px);margin-top:6px;letter-spacing:.02em;text-shadow:2px 2px 0 #ff2e93}
.ncb.s1 .l2{font-size:min(4.8vw,20px);background:#111;color:#ffe600;padding:2px 10px;margin:4px 0 5px;letter-spacing:.04em}
.ncb.s1 .l3{font-family:"Arial Black",Impact,sans-serif;font-size:9.5px;letter-spacing:.08em;padding:0 8px;color:#111}
.ncb.s1 .tape:first-child{margin-bottom:0}.ncb.s1 .tape:last-child{margin-top:6px;margin-bottom:-6px}
/* Letreros 2-4: cuenta (etiqueta negra + número grande graffiti) */
.ncb.cd{--r:-4deg}
.ncb.cd .lab{font-size:min(5.4vw,21px);background:#111;color:#ffe600;border:3px solid #ffe600;padding:1px 10px;letter-spacing:.06em;box-shadow:3px 3px 0 #ff2e93}
.ncb.cd .num{font-size:min(21vw,96px);color:#fff;-webkit-text-stroke:3px #111;paint-order:stroke fill;text-shadow:4px 4px 0 #ff2e93,8px 8px 0 #00e5ff;margin-top:2px;padding:0 .1em}
/* Letrero 4: inicia (verde neón) */
.ncb.go{--r:2deg;background:#00ff9d;color:#111;border:4px solid #111;padding:6px 12px 8px;box-shadow:5px 5px 0 #111,5px 5px 0 2px #ffe600,0 0 24px #00ff9dcc;width:min(72vw,300px)}
.ncb.go .l1{font-size:min(7.6vw,32px);text-shadow:2px 2px 0 #fff}
.ncb.go .l2{font-size:min(5.4vw,22px);background:#111;color:#00ff9d;padding:2px 10px;margin-top:5px;letter-spacing:.04em}
`;
  document.head.appendChild(st);

  const box = document.createElement('div'); box.id = 'nipCount'; box.hidden = true; box.style.setProperty('--beat', BEAT_MS + 'ms'); document.body.appendChild(box);

  let counting = false, timers = [], pending = null;

  // ---- Catnip activo: no se puede comprar ni usar otro hasta que terminen sus 60 segundos
  const nipActive = () => Date.now() < S.nip.until;
  function nipBusyMsg() {
    const left = Math.max(1, Math.ceil((S.nip.until - Date.now()) / 1000));
    toast(lang === 'es' ? `Ya tienes un Catnip activo. Espera ${left}s para usar otro.` : `Catnip is already active. Wait ${left}s to use another.`);
  }

  // ---- Textos de cada letrero
  function sign(kind, n) {
    const E = lang === 'es', mins = Math.max(1, Math.round(NIP_SECONDS / 60)), x = 'x' + NIP_MULT;
    if (kind === 'dose') return `<div class="ncb s1"><i class="tape"></i><div class="l1">${E ? 'Dosis de Catnip' : 'Catnip dose'}</div><div class="l2">${E ? (mins === 1 ? 'por 1 minuto' : `por ${mins} minutos`) : (mins === 1 ? 'for 1 minute' : `for ${mins} minutes`)}</div><div class="l3">${E ? `La producción se multiplica ${x}` : `Production multiplies ${x}`}</div><i class="tape"></i></div>`;
    if (kind === 'num') return `<div class="ncb cd"><div class="lab">${E ? 'Catnip en' : 'Catnip in'}</div><div class="num">${n}</div></div>`;
    return `<div class="ncb go"><div class="l1">${E ? '¡Inicia Catnip!' : 'Catnip starts!'}</div><div class="l2">${E ? 'Producción' : 'Production'} ${x}</div></div>`;
  }

  // ---- Muestra un letrero: el anterior se desvanece y entra el nuevo
  function show(kind, n) {
    box.querySelectorAll('.ncs:not(.out)').forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 320); });
    const d = document.createElement('div'); d.className = 'ncs'; d.innerHTML = sign(kind, n); box.appendChild(d); box.hidden = false;
  }

  // ---- Activa el Catnip: vuelve el color y empieza el x7
  function release() {
    document.body.classList.remove('nipwait');
    const f = pending; pending = null;
    if (f) { f(); try { confetti(); } catch (e) {} }
  }
  function end() {
    timers.forEach(clearTimeout); timers = []; counting = false; document.body.classList.remove('nipwait');
    box.querySelectorAll('.ncs').forEach(o => { o.classList.add('out'); setTimeout(() => o.remove(), 320); });
    setTimeout(() => { if (!counting) box.hidden = true; }, 340);
  }
  function finish() { if (!counting) return; release(); end(); } // si el jugador sale del juego, el Catnip pagado se activa igual

  function countdown(done) {
    counting = true; pending = done; timers = []; document.body.classList.add('nipwait');
    try { Bgm.want('catnip'); } catch (e) {}          // la canción completa del Catnip empieza justo con el primer letrero
    try { window.NipShow && NipShow.start(); } catch (e) {}   // el gato, los menús y el micrófono siguen el ritmo de la canción (catnip-show.js)
    const at = (beat, f) => timers.push(setTimeout(f, beat * BEAT_MS));
    at(0, () => show('dose'));                       // compás 1, tiempo 1 (dura los 4 tiempos)
    at(4, () => show('num', 3));                     // compás 2, tiempo 1
    at(5, () => show('num', 2));                     // tiempo 2
    at(6, () => show('num', 1));                     // tiempo 3
    at(7, () => show('go'));                         // compás 2, tiempo 4: letrero "¡Inicia Catnip!"
    at(8, release);                                  // compás 3, tiempo 1: ¡inicia el Catnip! Vuelve el color y empieza el x7 (60 s = 24 compases: termina justo al inicio del compás 27)
    at(9, end);                                      // el letrero se desvanece un tiempo después
  }

  const start = () => { S.nip.until = Math.max(Date.now(), S.nip.until) + NIP_SECONDS * 1000; save(true); };

  // ---- Comprar Catnip con diamantes: se cobra ya, el x7 empieza tras los 2 compases
  buyNip = function () {
    if (counting) return;
    if (nipActive()) return nipBusyMsg();
    Snd.init(); dailyReset(); const p = nipPrice(); if (S.diamonds < p) return;
    S.diamonds -= p; S.nip.bought++; Snd.cash(); save(); countdown(start);
  };
  // ---- Catnip gratis (premios)
  useFreeNip = function () {
    if (counting || S.freeNip < 1) return;
    if (nipActive()) return nipBusyMsg();
    S.freeNip--; Snd.init(); Snd.cash(); save(true); countdown(start);
  };

  // El botón de la pestaña Minijuegos estaba conectado a la función original: se reconecta
  const b = $('buyNip'), nb = b.cloneNode(true); b.replaceWith(nb); nb.addEventListener('click', () => buyNip());
  // Mientras corre la cuenta atrás, el botón grande del Catnip no hace nada
  // Tampoco hace nada si ya hay un Catnip activo (solo avisa)
  $('nipMain').addEventListener('click', e => { if (counting) e.stopImmediatePropagation(); else if (nipActive()) { e.stopImmediatePropagation(); nipBusyMsg(); } }, true);
  setInterval(() => { const m = $('nipMainPrice'); if (m) m.dataset.lk = lang === 'es' ? 'ACTIVO' : 'ACTIVE'; }, 500);

  // Música del Catnip: empieza junto con el primer letrero (así tu canción cae sincronizada)
  if (MUSICA_CON_ANUNCIO) { const w = Bgm.want.bind(Bgm); Bgm.want = k => w(counting && S.music ? 'catnip' : k); }

  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
  window.addEventListener('pagehide', finish);
})();
