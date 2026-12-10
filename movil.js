/* =====================================================================
   PURR TYCOON - Versión para celular
   1) Pantalla principal ordenada para pantallas pequeñas: nada se encima.
      El menú de gatos pasa a un desplegable (botón 🐱▾ o tocar el nombre del gato).
      Tocar la pestaña activa oculta/muestra el panel de abajo para ver más escenario.
   2) Deslizar el dedo sobre el gato (izquierda/derecha) cambia de gato.
      Las flechas ya no tapan el Catnip ni la Ruleta.
   3) Rendimiento: toques más ligeros, menos cosas flotando de fondo, menos efectos pesados.
   4) Ruleta: se quita el dibujo repetido del título.
   5) Worldly: 6 filas, tablero lo más grande posible (se mide la pantalla) y teclado como el del celular.
   6) Durante la lluvia de monedas, deslizar no cambia de gato.
   7) Con el panel plegado (tocar la pestaña activa): el gato crece y vuelve la tira con todos los gatos.
   8) Worldly: la ayuda va en una ventana (botón 💡 junto a Partidas) y el tablero siempre muestra 6 filas.
   9) Lluvia de monedas: al aplastar una moneda, el toque ya no "atraviesa" y aprieta el botón que está detrás.
   10) Margen abajo en las listas (justo, sin dejar un hueco enorme) para que lo último (ej. Accesorio) se vea completo.
   12) El desplegable de gatos se desliza con el dedo hacia abajo y arriba, así se llega al primer y al último gato.
   11) Botones largos ("+3 partidas, ver anuncio") de las tarjetas de Minijuegos: ahora se parten en dos líneas y no deforman la tarjeta.
   13) Al abrir el juego el panel de abajo empieza plegado (más escenario). Las burbujas de aviso de Tienda y Mejoras funcionan igual con el panel plegado.
   14) Patita dorada: al atraparla, el toque ya no "atraviesa" y aprieta el botón que está detrás (igual que con las monedas).
   15) Combo x50: el letrero dice "¡Gato feliz!".
   16) Debajo de la última opción de Tienda, Mejoras, etc. queda el mismo espacio que entre una opción y otra.
   17) Más espacio para tocar al gato: ruleta, Catnip, flechas, nombre y textos de arriba un poco más pequeños; panel de abajo y tira de gatos más bajos.
   18) Tienda: la cantidad de cada edificio va debajo de su dibujo y el texto en tres renglones.
   19) Al entrar al juego, las burbujas de Tienda y Mejoras avisan lo que ya se puede comprar.
   Este archivo se carga al FINAL. No toques nada aquí.
   ===================================================================== */
(function () {
  const BG_CAP = 16;        // máximo de iconos flotando en el fondo (menos = más rápido en celulares sencillos)
  const REFRESH_MS = 200;   // cada cuánto se actualizan los números del juego en pantalla

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
:root{--fab:clamp(54px,16vw,68px);--sh:200px}
#app{height:100vh;height:100dvh}

/* --- Parte de arriba (monedas y diamantes, más compactos) --- */
.hud{padding:3px 10px 0;gap:6px}
.hud .lab{display:none}
.hud .bigline{font-size:clamp(22px,6.6vw,28px)}
.hud .line{font-size:11px}
.hud .line.wave{font-size:10.5px}
.hud-dia{padding:4px 12px}
.hud-dia .bigline{font-size:clamp(20px,6vw,25px)}

/* --- Escenario: el gato se ajusta al espacio que hay --- */
.stage{--s:min(4.6vw,24px);--cat:clamp(96px,calc(var(--sh) - 30px - var(--s)*2.2),min(54vw,240px));flex:1 1 0;min-height:150px;height:auto;padding:0;justify-content:flex-start;touch-action:none}
.cat-name{max-width:calc(100% - 2*(var(--fab) + 14px));font-size:12px;padding:1px 8px;margin-bottom:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.cat-btn{width:var(--cat)}
.combo{left:0;right:0;text-align:center;top:34px;font-size:22px}
.x7{left:calc(50% + var(--cat)/2 - 34px);top:30px;font-size:28px}
#pile{inset:auto 0 2px 0}

/* --- Ruleta y Catnip: tamaño según la pantalla --- */
.wheel-fab,.nip-fab{width:var(--fab);height:var(--fab);top:2px}
.wheel-fab{left:6px}.nip-fab{right:6px}
.wheel-fab .wi,.nip-fab .ni{height:calc(var(--fab)*.46)}
.wheel-fab .wi svg{width:calc(var(--fab)*.46);height:calc(var(--fab)*.46)}
.nip-fab .ni{font-size:calc(var(--fab)*.36)}
.wheel-fab b.fab-lab,.nip-fab b.fab-lab{font-size:calc(var(--fab)*.145)}
.fab-lab span{font-size:calc(var(--fab)*.19)}
.wheel-fab em.wt,.nip-fab em{min-width:calc(var(--fab)*.95);font-size:calc(var(--fab)*.165);padding:3px 6px;bottom:-12px}

/* --- Flechas: debajo de la Ruleta y del Catnip, sin taparlos --- */
.cat-arrow{top:calc(var(--fab) + 16px);transform:none;width:30px;height:40px;font-size:24px;border-radius:12px;background:#3a2f63}
.cat-arrow:active{transform:scale(.92)}
.cat-arrow.left{left:4px}.cat-arrow.right{right:4px}

/* --- Barra del siguiente gato + botón del desplegable de gatos --- */
.next-cat{padding:4px 10px;gap:6px}
.catpick-btn{position:relative;flex:0 0 auto;height:26px;padding:0 9px;border-radius:99px;background:#3a2f63;color:#fff;font-weight:900;font-size:14px;box-shadow:0 2px 0 #1b1230;display:flex;align-items:center;gap:3px}
.catpick-btn small{font-size:11px}
.catpick-btn .badge{top:-7px;right:-5px}
#catpickBg{position:fixed;inset:0;z-index:65;background:#0009;display:none}
body.catpick #catpickBg{display:block}

/* --- Menú de gatos: ahora es un desplegable --- */
#strip{display:none;position:fixed;left:10px;right:10px;bottom:70px;z-index:70;max-height:46dvh;overflow:auto;margin:0;padding:12px 10px;background:#1e1636;border:2px solid #7c5cff99;border-radius:18px;box-shadow:0 0 30px #000b;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:8px;scroll-snap-type:none;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
body.catpick #strip{display:grid}
#strip .chip{width:auto;height:78px}

/* --- Pestañas y panel de abajo --- */
.tabs{margin:0 10px 4px}
.tabs button span{font-size:17px}
.panels{flex:0 1 auto;height:clamp(130px,32dvh,320px);min-height:110px;padding:0 10px 8px}
.panel{padding-top:4px}
/* La barra x1 / x10 / x100 / Max queda pegada arriba y SOLIDA: antes se veían (y se podían tocar) botones de compra en la franja de arriba y en su transparencia */
.modes{margin-top:-4px;padding-top:4px;background:#120d1f}
body.pcol .panels{display:none}
/* Con el panel plegado: el gato crece para llenar el espacio y vuelve la tira con TODOS los gatos (se desliza de lado) */
body.pcol .stage{--cat:clamp(96px,calc(var(--sh) - 30px - var(--s)*2.2),min(86vw,360px))}
body.pcol .catpick-btn{display:none}
body.pcol #catpickBg{display:none}
body.pcol #strip{display:flex;position:relative;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;z-index:2;max-height:none;overflow-x:auto;overflow-y:hidden;margin:0 10px 2px;padding:4px 6px;border:0;box-shadow:none;border-radius:16px;gap:8px;scroll-snap-type:x proximity;touch-action:pan-x}
body.pcol #strip .chip{flex:0 0 auto;width:60px;height:68px}
.row,.card{padding:8px 10px;gap:8px;margin-bottom:6px}
.row .info b,.card .info b{font-size:14px;line-height:1.15}
.row .ico,.card .ico{font-size:24px}
.ico.big{font-size:30px}
.shoprow .ico2{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-width:36px}
.shoprow .ico2 .ico{font-size:25px;line-height:1}
.shoprow .ico2 .cnt{font-style:normal;font-weight:900;font-size:13px;line-height:1;color:#ffd45e;text-shadow:0 1px 2px #000a}
.shoprow .info small{display:block;font-size:11.5px;line-height:1.25;opacity:.9}
.shoprow .info small.l3{font-size:11px;opacity:.85}
.buy{min-width:84px;padding:7px 8px;font-size:13px}

/* --- Rendimiento: menos efectos pesados --- */
.cat-btn{filter:none}
.cat-btn::before{content:"";position:absolute;left:14%;right:14%;bottom:1%;height:11%;background:radial-gradient(ellipse,#0008,transparent 70%);z-index:-1;pointer-events:none}
.pi,.pyr.full .pi{filter:none}
.pyr.full::before{content:"";position:absolute;left:0;right:0;bottom:0;height:70%;background:radial-gradient(ellipse at 50% 80%,#ffd45e66,transparent 70%);pointer-events:none}
.cat-svg .tail{animation-timing-function:steps(12)}
.tw,.halo{animation-timing-function:steps(8)}
.bar.hot{filter:none;animation:none}
#bg span.bp svg,#wlBg span.bp svg,.mgbg span.bp svg{animation:none;filter:drop-shadow(0 0 4px #ffe9a8)}
#app.nip #bg span{filter:none}
#app.nip .tabs,#app.nip .row,#app.nip .card,#app.nip .strip{animation:none;box-shadow:0 0 10px #35d6a088}
@keyframes fabpulse{50%{transform:scale(1.1)}}
body.nipwait #app *,body.nipwait #app *::before,body.nipwait #app *::after{animation-play-state:paused!important}

/* --- Worldly: tablero lo más grande posible (el tamaño final lo calcula fitWL abajo) + teclado de celular --- */
.wlbox{--wt:min(64px,calc((min(100vw,440px) - 20px - 25px)/6));--tile:min(var(--wt),calc((100dvh - 330px)/6));padding:6px 10px calc(8px + env(safe-area-inset-bottom));gap:6px}
/* --- Ventana de ayuda de Worldly (no le quita espacio al tablero) --- */
.wlhb{position:relative;flex:0 0 auto;font-size:16px;line-height:1}
.wlhb .badge{top:-5px;right:-5px}
.wlhelp{position:fixed;inset:0;z-index:6;display:flex;align-items:flex-start;justify-content:center;padding:calc(56px + env(safe-area-inset-top)) 14px 0;background:#000a}
.wlhelp[hidden]{display:none}
.whbox{width:min(100%,380px);background:#2b2147;border:2px solid #7c5cff99;border-radius:18px;box-shadow:0 10px 40px #000c;overflow:hidden;text-align:center;padding-bottom:16px}
.whh{display:flex;align-items:center;justify-content:center;position:relative;padding:12px 44px;background:#3a2f63;font-size:17px}
.whh b{font-weight:900;color:#ffd45e;letter-spacing:.05em;text-transform:uppercase}
.whh button{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:30px;height:30px;border-radius:50%;background:#ffffff1f;color:#fff;font-weight:900}
.whbox p{margin:14px 16px 12px;font-size:14px;font-weight:700;color:#e9e2ff}
.whslots{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:0 16px;margin-bottom:16px}
.whslots i{aspect-ratio:1;border-radius:12px;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:clamp(18px,6vw,26px);background:#34295a;border:2px dashed #ffffff33;color:#ffffff77}
.whslots i.on{background:#2fbf71;border:2px solid #2fbf71;color:#fff;box-shadow:0 0 14px #2fbf71aa}
.whgo{display:inline-flex;align-items:center;gap:6px;padding:11px 20px;border-radius:12px;background:linear-gradient(90deg,#ff9f1c,#ff6f9c);color:#2b1a3a;font-weight:900;font-size:15px;box-shadow:0 3px 0 #a14d2e}
.whgo small{font-weight:800;font-size:13px}
.whgo.cool{filter:saturate(.55) brightness(.85)}
.whgo:disabled{opacity:.55;filter:grayscale(.6)}
.wlact button{padding:8px 6px;font-size:13px}
.wlkb{gap:5px;margin-top:4px;margin-bottom:0}
.wlkb.off{display:none}
/* Teclado de celular: 3 filas de letras (borrar a la derecha) y ENTER abajo */
.wlkb .kr{gap:4px;justify-content:center;align-items:stretch}
.wlkb .key{flex:0 0 calc((100% - 36px)/10);max-width:none;height:38px;border-radius:9px;font-size:16px}
.wlkb .key.wide{flex:0 0 calc((100% - 36px)/10*1.5 + 2px);font-size:18px}
.wlkb .ksp{flex:0 0 calc((100% - 36px)/10*1.5 + 2px);visibility:hidden}
.wlkb .kre{margin-top:1px}
.wlkb .key.enter{flex:1 1 auto;height:34px;font-size:14px;letter-spacing:.1em;background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;box-shadow:0 2px 0 #1a8a66}

/* --- Listas (Tienda, Mejoras...): margen abajo para que el último elemento no quede tapado por la barra del navegador --- */
.panel::after{content:"";display:block;height:0}   /* debajo de la última opción queda solo el espacio normal entre opciones (6 px) */
.panels{padding-bottom:env(safe-area-inset-bottom,0px)}
/* La barra x1 / x10 / x100 / Max tapa por completo la lista que pasa por detrás (también la franjita de arriba) */
.modes{position:sticky;z-index:6;box-shadow:0 -8px 0 #120d1f}
/* --- Tarjetas de Minijuegos: el botón largo ("+3 partidas (ver anuncio)") se parte en líneas y deja espacio al título --- */
#minigames-root .card .info{flex:1 1 0;min-width:0}
#minigames-root .card .buy{flex:0 0 auto;max-width:42%;white-space:normal;text-align:center;line-height:1.15;font-size:12.5px;padding:7px 8px}
#minigames-root .card .buy small{display:block;font-size:10.5px}
`;
  document.head.appendChild(st);

  // ---------- Altura del escenario (para que el gato nunca se salga de su espacio)
  const stage = $('stage');
  const setSh = () => document.documentElement.style.setProperty('--sh', stage.clientHeight + 'px');
  if (window.ResizeObserver) new ResizeObserver(setSh).observe(stage);
  window.addEventListener('resize', setSh); setSh();

  // ---------- Desplegable de gatos
  document.querySelector('.next-cat').insertAdjacentHTML('afterbegin', '<button class="catpick-btn" id="catPick" aria-label="Cats">🐱<small>▾</small><i class="badge" id="bPick" hidden>1</i></button>');
  const pickBg = document.createElement('div'); pickBg.id = 'catpickBg'; $('app').appendChild(pickBg);
  function togglePicker(force) {
    if (document.body.classList.contains('pcol')) { document.body.classList.remove('catpick'); return; } // con el panel plegado el menú de gatos ya está a la vista
    const open = force !== undefined ? force : !document.body.classList.contains('catpick');
    if (open) {
      const r = $('tabs').getBoundingClientRect(); $('strip').style.bottom = Math.max(8, innerHeight - r.top + 8) + 'px';
      const sel = $('strip').querySelector('.chip.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    }
    document.body.classList.toggle('catpick', open);
  }
  $('catPick').addEventListener('click', () => togglePicker());
  pickBg.addEventListener('click', () => togglePicker(false));
  $('strip').addEventListener('click', e => { if (e.target.closest('[data-cat]')) setTimeout(() => togglePicker(false), 0); });
  setInterval(() => { const n = nextIdx(); $('bPick').hidden = !(n >= 0 && S.coins >= CATS[n].price); }, 300); // aviso: ya puedes comprar el siguiente gato

  // ---------- Tira de gatos (panel plegado): se centra en el gato actual solo cuando cambia
  let chipShown = -1;
  function centerChip() {
    const st = $('strip'), c = st.querySelector('.chip.sel'); if (!c || !document.body.classList.contains('pcol')) return;
    const sr = st.getBoundingClientRect(), cr = c.getBoundingClientRect(); st.scrollLeft += cr.left - sr.left - (sr.width - cr.width) / 2; chipShown = +c.dataset.cat;
  }
  const _renderStrip = renderStrip;
  renderStrip = function () { _renderStrip(); const c = $('strip').querySelector('.chip.sel'); if (c && +c.dataset.cat !== chipShown) setTimeout(centerChip, 0); };

  // ---------- Panel de abajo: tocar la pestaña activa lo oculta / muestra
  let fromTabs = false;
  $('tabs').addEventListener('click', () => { fromTabs = true; setTimeout(() => { fromTabs = false; }, 0); }, true);
  const _openTab = openTab;
  openTab = function (n) {
    const cl = document.body.classList, same = n === curTab;
    if (fromTabs && same) cl.toggle('pcol'); else cl.remove('pcol');
    cl.remove('catpick'); _openTab(n); if (cl.contains('pcol')) setTimeout(centerChip, 60);
  };

  // ---------- Al abrir el juego el panel de abajo empieza plegado (tocar la pestaña activa lo muestra)
  document.body.classList.add('pcol'); setTimeout(centerChip, 150);
  Object.keys(wasAff).forEach(k => { delete wasAff[k]; }); unseen.shop.clear(); unseen.upg.clear(); // así las burbujas muestran de entrada lo que ya se puede comprar

  // ---------- Toques más ligeros + deslizar para cambiar de gato
  let sw = null, nFloat = 0, lastFl = 0, rafC = false;
  function fl(x, y, txt, cls) { // texto flotante (con límite, para no saturar el celular)
    const n = performance.now(); if (nFloat >= 8 || (n - lastFl < 60 && cls !== 'big')) return; lastFl = n;
    const e = document.createElement('div'); e.className = 'float ' + (cls || ''); e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px';
    e.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); document.body.appendChild(e); nFloat++;
    let gone = false; const rm = () => { if (gone) return; gone = true; e.remove(); nFloat--; };
    e.addEventListener('animationend', rm); setTimeout(rm, 1600);
  }
  function paintCoins() { if (rafC) return; rafC = true; requestAnimationFrame(() => { rafC = false; $('coins').textContent = fmt(S.coins); }); } // las monedas se ven al instante

  function tap(e) {
    if (isPv()) return lockShake();
    Snd.init();
    const n = Date.now(); combo = n - lastTap < 700 ? Math.min(combo + 1, COMBO_MAX) : 1; lastTap = n;
    const crit = Math.random() < CRIT_CHANCE, v = clickVal() * (1 + combo * 0.01) * (crit ? CRIT_MULT : 1);
    gain(v); S.clicks++; Snd.pop(1 + combo * 0.012); haptic(); paintCoins(); Snd.riser(combo);
    if (Math.random() < 0.06) Snd.meow();
    const c = $('combo'), bw = $('nextBar').parentElement; bw.classList.add('hot');
    if (combo >= 3) { c.textContent = combo >= COMBO_MAX ? t('happyCat') : 'x' + combo + ' ' + t('combo'); c.classList.add('on'); if (c.animate) c.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 160 }); }
    clearTimeout(comboT); comboT = setTimeout(() => { c.classList.remove('on'); combo = 0; bw.classList.remove('hot'); Snd.riserStop(); }, 900);
    if (crit) { stage.classList.add('crit'); setTimeout(() => stage.classList.remove('crit'), 350); Snd.crit(); try { tg.HapticFeedback.impactOccurred('heavy'); } catch (x) {} }
    stage.classList.add('happy'); clearTimeout(happyT); happyT = setTimeout(() => stage.classList.remove('happy'), 700);
    const svg = $('catBtn').firstElementChild;
    if (svg && svg.animate) svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08,.9) rotate(-3deg)' }, { transform: 'scale(.97,1.05) rotate(3deg)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
    fl(e.clientX, e.clientY - 20, (crit ? t('crit') + ' ' : '') + '+' + fmt(v) + ' ' + t(Math.abs(v - 1) < 1e-9 ? 'coin' : 'coins'), crit ? 'big' : '');
    if (Math.random() < 0.25) fl(e.clientX + (Math.random() * 80 - 40), e.clientY - 40, ['❤️', '✨', '💖'][Math.floor(Math.random() * 3)], 'heart');
    if (combo % 10 === 0) for (let k = 0; k < 2; k++) fl(innerWidth * (0.3 + Math.random() * 0.4), innerHeight * 0.3, '💖', 'heart');
  }
  // Este manejador reemplaza al toque original del juego (que era más pesado)
  document.addEventListener('pointerdown', e => {
    if (!stage.contains(e.target)) return;
    if (e.target.closest('#catPrev,#catNext,#buyHere,#nipMain,#wheelBtn')) return; // los botones del escenario siguen igual
    e.stopPropagation(); e.preventDefault();
    if (e.target.closest('#catName')) { togglePicker(); return; }                  // tocar el nombre abre el desplegable de gatos
    sw = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    tap(e);
  }, true);
  document.addEventListener('pointerup', e => {
    if (!sw || e.pointerId !== sw.id) return; const s = sw; sw = null;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!waveBusy && performance.now() - s.t < 600 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) goCat(dx < 0 ? 1 : -1); // deslizar = cambiar de gato
  }, true);
  document.addEventListener('pointercancel', () => { sw = null; }, true);

  // ---------- Lluvia de monedas: al aplastar una moneda, el toque NO debe atravesarla y apretar el botón que hay detrás
  let coinT = 0;
  window.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.fly,.lucky')) coinT = Date.now(); }, true); // monedas y patita dorada
  ['click', 'mousedown', 'mouseup'].forEach(ev => window.addEventListener(ev, e => {
    if (Date.now() - coinT > 600) return;                                                  // solo justo después de tocar una moneda
    const el = e.target; if (el && el.closest && el.closest('.fly,#catBtn,.modal,.wlg,.house,.adsim,.asc,#infoOv,#rsOv,#toast')) return;
    e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault();
  }, true));

  // ---------- Ruleta: sin el dibujo repetido junto al título
  const _renderWheel = renderWheel;
  renderWheel = function () { _renderWheel(); const h = $('mbox').querySelector('h3'); if (h) h.textContent = h.textContent.replace('🎡', '').trim(); };

  // ---------- Los números en pantalla se actualizan menos veces por segundo (el juego sigue calculando igual)
  const _refresh = refresh; let lastR = 0;
  refresh = function () { const n = performance.now(); if (n - lastR < REFRESH_MS) return; lastR = n; _refresh(); };
  const _renderAll = renderAll;
  renderAll = function () { _renderAll(); lastR = performance.now(); try { _refresh(); } catch (e) {} };

  // ---------- Fondo con menos iconos flotando
  syncBg = function () {
    const bg = $('bg'), target = Math.min(BG_CAP, 5 + Math.floor(6 * Math.pow(Math.log10(base + 1), 0.75))), pool = Math.min(BG_EMO.length, 4 + Math.floor(target / 5));
    const fill = (sp, it) => {
      const bp = it === PARROT; sp.className = bp ? 'bp' : ''; sp.innerHTML = it;
      sp.style.cssText = `left:${Math.random() * 100}%;font-size:${bp ? 18 + Math.random() * 10 : 14 + Math.random() * 22}px;animation-duration:${(bp ? 20 : 12) + Math.random() * 16}s;animation-delay:-${Math.random() * 20}s`;
    };
    while (bg.children.length < target) {
      const sp = document.createElement('span'), np = bg.querySelectorAll('.bp').length; let it = BG_EMO[Math.floor(Math.random() * pool)];
      if (np === 0) it = PARROT; else if (it === PARROT && np >= 2) it = MOUSE; fill(sp, it); bg.appendChild(sp);
    }
    while (bg.children.length > target) bg.lastChild.remove();
    if (!bg.querySelector('.bp') && bg.firstChild) fill(bg.firstChild, PARROT);
  };

  // ---------- Worldly: el tablero ocupa TODO el espacio libre (se mide la pantalla, no se adivina)
  const wlg = $('wlg'), wlbox = wlg.querySelector('.wlbox');
  function fitWL() {
    if (wlg.hidden) return;
    const board = $('wlBoard'), rows = board.children.length; if (!rows) return;
    const cs = getComputedStyle(wlbox), bs = getComputedStyle(board), px = v => parseFloat(v) || 0;
    let others = px(cs.paddingTop) + px(cs.paddingBottom), n = 0;
    for (const el of wlbox.children) {
      if (el === board) continue; const st = getComputedStyle(el); if (st.display === 'none') continue;
      others += el.offsetHeight + px(st.marginTop) + px(st.marginBottom); n++;
    }
    const gapY = px(cs.rowGap), gapB = px(bs.rowGap), free = wlg.clientHeight - px(getComputedStyle(wlg).paddingTop) - 2 - others - gapY * (n + 2) - px(bs.marginTop) - px(bs.marginBottom) - gapB * (rows - 1);
    const maxW = (wlbox.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - 5 * gapB) / 6;
    wlbox.style.setProperty('--tile', Math.floor(Math.max(26, Math.min(maxW, 64, free / rows))) + 'px');
  }
  const _renderWL = renderWL;
  renderWL = function () { _renderWL(); fitWL(); };
  if (window.ResizeObserver) new ResizeObserver(fitWL).observe(wlg);
  window.addEventListener('resize', fitWL);

  renderAll(); setSh();
})();
