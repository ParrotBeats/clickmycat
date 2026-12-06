/* =====================================================================
   PURR TYCOON - EL GATO CANTA (animación del Catnip al ritmo de la canción, 4/4 a 96 BPM)
   La canción dura 27 compases y un tiempo (compás = 4 negras de 0.625 s):
     Desde el inicio       los menús SALEN de la pantalla (se deslizan hacia afuera), el gato se centra y crece,
                           y aparece abajo el letrero "Catnip / Producción x7".
     Al empezar el x7      aparece la cuenta atrás de 60 s, arriba del texto "¡Gato feliz!" / combo.
     Compases 1-2          (0 s a 5 s)      cuenta atrás de letreros: el gato no hace nada.
     Compases 3-26         (5 s a 65 s)     el x7: el gato alumbra en una negra y se apaga en la siguiente, en bucle,
                                            con gafas oscuras y un micrófono en su base (tapándole la boca).
                                            Los críticos no alumbran al gato (solo alumbra el ritmo).
     Compás 27             (65 s a 68.1 s)  termina el x7: los menús vuelven, el gato vuelve a su tamaño, se van las
                                            gafas y el micrófono, y sale el aviso "Felicidades, produjiste X".
   El reloj es el de la canción (si no hay canción, usa un reloj propio con los mismos tiempos).
   Este archivo se carga al FINAL (después de reinicio.js). Solo se toca el recuadro de AJUSTES.
   ===================================================================== */
(function () {
  // ---------------------------- AJUSTES ----------------------------
  const BPM = 96;
  const INICIO_COMPAS = 3;         // compás donde empieza el x7 y el gato empieza a cantar
  const FIN_COMPAS = 27;           // compás donde termina el x7 (vuelven los menús y sale el aviso)
  const FIN_CANCION_TIEMPOS = 109; // 27 compases y un tiempo = 109 negras
  const SEG_X7 = 60;               // duración del x7 en segundos (la cuenta atrás)
  const SALIDA_MS = 560;           // cuánto tarda en salir / volver cada menú
  const TAMANO_GATO = 0.46;        // tamaño del gato durante el Catnip (fracción del alto del escenario)
  // -----------------------------------------------------------------
  const BEAT = 60 / BPM, B0 = (INICIO_COMPAS - 1) * 4 * BEAT, B1 = (FIN_COMPAS - 1) * 4 * BEAT, BEND = FIN_CANCION_TIEMPOS * BEAT;
  const EASE_OUT = 'cubic-bezier(.55,0,.75,.35)', EASE_IN = 'cubic-bezier(.25,.65,.4,1)';

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
/* Menús que salen de la pantalla (deslizándose hacia afuera). Los de arriba suben, los de los lados se van a su lado, los de abajo bajan */
body.nipout .rswrap,body.nipout #giftBtn{translate:0 -100px;opacity:0;visibility:hidden;pointer-events:none;transition:translate ${SALIDA_MS}ms ${EASE_OUT},opacity ${SALIDA_MS - 100}ms ease,visibility 0s ${SALIDA_MS}ms}
body.nipout .wheel-fab,body.nipout .cat-arrow.left{translate:-170% 0;opacity:0;visibility:hidden;pointer-events:none;transition:translate ${SALIDA_MS}ms ${EASE_OUT},opacity ${SALIDA_MS - 100}ms ease,visibility 0s ${SALIDA_MS}ms}
body.nipout .nip-fab,body.nipout .cat-arrow.right{translate:170% 0;opacity:0;visibility:hidden;pointer-events:none;transition:translate ${SALIDA_MS}ms ${EASE_OUT},opacity ${SALIDA_MS - 100}ms ease,visibility 0s ${SALIDA_MS}ms}
body.nipout #pile{translate:0 140%;opacity:0;visibility:hidden;pointer-events:none;transition:translate ${SALIDA_MS}ms ${EASE_OUT},opacity ${SALIDA_MS - 100}ms ease,visibility 0s ${SALIDA_MS}ms}
body.nipback .rswrap,body.nipback #giftBtn,body.nipback .wheel-fab,body.nipback .cat-arrow,body.nipback .nip-fab,body.nipback #pile{transition:translate ${SALIDA_MS}ms ${EASE_IN},opacity ${SALIDA_MS}ms ease}
/* El gato se centra y crece (el tamaño se calcula con el alto que le queda al escenario) */
body.nipout .stage,body.nipout.pcol .stage{justify-content:center;padding-top:0;--cat:clamp(110px,min(calc(var(--sh) * ${TAMANO_GATO}),74vw),330px)}
body.nipout .x7{top:calc(50% - var(--cat)/2 - 4px);left:calc(50% + var(--cat)/2 - 52px);font-size:42px}
body.nipout .combo{top:calc(50% - var(--cat)/2 - 34px)}
/* Letrero "Catnip / Producción x7" (abajo, bajo el gato) */
#nipClock{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));translate:-50% 0;z-index:3;display:none;pointer-events:none;text-transform:uppercase;font-family:Impact,Haettenschweiler,"Arial Black","Arial Narrow Bold",sans-serif;line-height:1}
body.nipout #nipClock{display:block}
#nipClock .rws{display:flex;flex-direction:column;align-items:center;gap:3px}
#nipClock .tl{display:block;background:#111;color:#ffe600;border:2px solid #ffe600;padding:2px 10px 3px;box-shadow:2px 2px 0 #ff2e93;letter-spacing:.05em;white-space:nowrap;font-size:min(3.6vw,14px);line-height:1.05;opacity:0;animation:niptin .45s cubic-bezier(.2,1.4,.4,1) both}
#nipClock .tl b{font-weight:400;color:#fff;letter-spacing:.04em}
#nipClock .t2{animation-delay:.35s;color:#00ff9d;border-color:#00ff9d}
#nipClock .t3{animation-delay:.7s;background:#ffe600;color:#111;border-color:#111;box-shadow:2px 2px 0 #ff2e93;font-size:min(4.2vw,16px)}
#nipClock .t3 b{color:#111}
/* Cuenta atrás de 60 s (arriba del texto del combo / "¡Gato feliz!") */
#nipNum{position:absolute;left:50%;bottom:calc(50% + var(--cat)/2 + 40px);translate:-50% 0;z-index:3;display:none;pointer-events:none;font-family:Impact,Haettenschweiler,"Arial Black","Arial Narrow Bold",sans-serif;font-size:52px;line-height:1;color:#fff;-webkit-text-stroke:3px #111;paint-order:stroke fill;text-shadow:3px 3px 0 #ff2e93,6px 6px 0 #00e5ff;padding:0 .1em;font-variant-numeric:tabular-nums}
body.nipout #nipNum.on{display:block;animation:nippop .45s cubic-bezier(.2,1.5,.4,1) both}
#nipNum.hot{color:#ffb3cc}
body.nipout #nipNum.on.hot{animation:niptpulse .625s ease-out infinite}
@keyframes niptin{from{opacity:0;transform:translateY(30px) scale(.9)}to{opacity:1;transform:none}}
@keyframes nippop{from{opacity:0;transform:scale(1.9)}to{opacity:1;transform:none}}
@keyframes niptpulse{0%{transform:scale(1.18)}100%{transform:scale(1)}}
/* Brillo al ritmo: igual que el brillo del crítico, pero siguiendo la música */
body.nipshow .cat-svg{transition:filter .07s linear}
body.nipshow .stage.nipbeat .cat-svg{filter:brightness(1.35) drop-shadow(0 0 22px #ffd45e)}
body.nipshow .stage.crit:not(.nipbeat) .cat-svg,body.nipshow .stage.perfect:not(.nipbeat):not(.crit) .cat-svg{filter:none}
/* Gafas (dentro del dibujo del gato: se mueven con él cuando lo tocas) */
.nipgl{display:none}
body.nipshow .nipgl{display:inline;transform-box:fill-box;transform-origin:50% 50%;animation:nipglin .4s cubic-bezier(.2,1.6,.4,1) both}
@keyframes nipglin{from{opacity:0;transform:translateY(-16px) scale(1.25)}to{opacity:1;transform:none}}
/* Micrófono con base: la cabeza tapa la boca y la base está justo debajo del gato */
#nipMic{position:absolute;left:0;top:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;overflow:visible}
body.nipshow #nipMic{display:block;animation:nipmicin .45s cubic-bezier(.2,1.4,.4,1) both}
@keyframes nipmicin{from{opacity:0;transform:translateY(46px) scale(.92)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){body.nipshow .nipgl,body.nipshow #nipMic,body.nipout #nipClock .tl,body.nipout #nipNum.on{animation:none!important;opacity:1}}
`;
  document.head.appendChild(st);

  // ---------- Gafas oscuras (en las coordenadas del dibujo del gato: 200 x 200)
  const GAFAS = '<g class="nipgl"><path d="M58 91L45 86M142 91L155 86" stroke="#0e0a14" stroke-width="4.5" stroke-linecap="round"/>'
    + '<rect x="56" y="81" width="43" height="29" rx="13" fill="#15101f" stroke="#3b3150" stroke-width="2"/><rect x="101" y="81" width="43" height="29" rx="13" fill="#15101f" stroke="#3b3150" stroke-width="2"/>'
    + '<rect x="96" y="87" width="8" height="5" rx="2" fill="#15101f"/>'
    + '<path d="M64 90l13-1M109 90l13-1" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>';
  const $c = () => $('catBtn');
  function addGlasses() {
    const b = $c(), svg = b && b.firstElementChild;
    if (svg && svg.tagName && svg.tagName.toLowerCase() === 'svg' && !svg.querySelector('.nipgl')) svg.insertAdjacentHTML('beforeend', GAFAS);
  }
  const _renderCat = renderCat;
  renderCat = function () { _renderCat(); addGlasses(); };   // las gafas se vuelven a poner cada vez que se dibuja el gato
  addGlasses();

  // ---------- Micrófono: la cabeza justo sobre la boca del gato y la base apenas debajo de él
  const stage = $('stage'), mic = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); mic.id = 'nipMic'; stage.appendChild(mic);
  let layKey = '';
  function layout() {
    const cb = $c(); if (!cb) return;
    const sr = stage.getBoundingClientRect(), cr = cb.getBoundingClientRect(); if (!cr.width || !sr.width) return;
    const key = [sr.width, sr.height, cr.left, cr.top, cr.width].map(Math.round).join('|'); if (key === layKey) return; layKey = key;
    const s = cr.width / 200, cx = cr.left - sr.left + 100 * s, hy = cr.top - sr.top + 122 * s, rx = 19 * s, ry = 18 * s;   // la boca del gato está en (100, 114) de su dibujo
    const by = cr.top - sr.top + 203 * s, top = hy + ry * 0.9, pw = 5.4 * s, f = v => v.toFixed(1);                          // la base queda justo debajo del gato
    let cl = '';
    for (let x = -rx; x <= rx; x += 4.6 * s) cl += `<line x1="${f(cx + x)}" y1="${f(hy - ry)}" x2="${f(cx + x)}" y2="${f(hy + ry)}"/>`;
    for (let y = -ry; y <= ry; y += 4.6 * s) cl += `<line x1="${f(cx - rx)}" y1="${f(hy + y)}" x2="${f(cx + rx)}" y2="${f(hy + y)}"/>`;
    const g = `<defs><radialGradient id="nipmg" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#eef0f8"/><stop offset=".55" stop-color="#9aa0b4"/><stop offset="1" stop-color="#4a4f63"/></radialGradient>`
      + `<linearGradient id="nipms" x1="0" x2="1"><stop offset="0" stop-color="#2a2433"/><stop offset=".45" stop-color="#78728a"/><stop offset="1" stop-color="#1c1724"/></linearGradient>`
      + `<clipPath id="nipmc"><ellipse cx="${f(cx)}" cy="${f(hy)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath></defs>`
      + `<ellipse cx="${f(cx)}" cy="${f(by + 2 * s)}" rx="${f(38 * s)}" ry="${f(9 * s)}" fill="#0d0a14" opacity=".6"/>`                                                                   // sombra
      + `<ellipse cx="${f(cx)}" cy="${f(by)}" rx="${f(36 * s)}" ry="${f(8 * s)}" fill="#1a1522" stroke="#3b3150" stroke-width="${f(1.6 * s)}"/>`                                          // base
      + `<ellipse cx="${f(cx)}" cy="${f(by - 1.5 * s)}" rx="${f(27 * s)}" ry="${f(4.6 * s)}" fill="url(#nipms)"/>`
      + `<rect x="${f(cx - pw / 2)}" y="${f(top)}" width="${f(pw)}" height="${f(Math.max(2, by - top))}" fill="url(#nipms)" stroke="#1a1522" stroke-width="${f(1.2 * s)}"/>`              // poste
      + `<ellipse cx="${f(cx)}" cy="${f(hy + ry * 0.92)}" rx="${f(ry * 0.6)}" ry="${f(4.2 * s)}" fill="#14101f" stroke="#3b3150" stroke-width="${f(1.2 * s)}"/>`                          // soporte
      + `<ellipse cx="${f(cx)}" cy="${f(hy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#nipmg)" stroke="#2a2433" stroke-width="${f(2 * s)}"/>`                                              // cabeza
      + `<g clip-path="url(#nipmc)" stroke="#2b2f40" stroke-opacity=".5" stroke-width="${f(1.3 * s)}">${cl}<rect x="${f(cx - rx)}" y="${f(hy - ry * 0.08)}" width="${f(rx * 2)}" height="${f(3.6 * s)}" fill="#14101f" stroke="none" opacity=".85"/></g>`
      + `<ellipse cx="${f(cx - rx * 0.36)}" cy="${f(hy - ry * 0.46)}" rx="${f(rx * 0.26)}" ry="${f(ry * 0.15)}" fill="#fff" opacity=".5"/>`;
    mic.setAttribute('viewBox', `0 0 ${f(sr.width)} ${f(sr.height)}`); mic.innerHTML = g;
  }

  // ---------- Letrero "Catnip / Producción x7" (abajo) y cuenta atrás de 60 s (arriba, aparece al empezar el x7)
  const tm = document.createElement('div'); tm.id = 'nipClock'; tm.innerHTML = '<div class="rws"><span class="tl t1"><b></b></span><span class="tl t2"><b></b></span><span class="tl t3"><b></b></span></div>'; stage.appendChild(tm);
  const nm = document.createElement('div'); nm.id = 'nipNum'; nm.textContent = String(SEG_X7); stage.appendChild(nm);
  const rws = tm.querySelectorAll('.tl'); let tShown = -1, pKey = '', nOn = false;
  function prodTexts() {                                      // producción normal · producción que aporta el Catnip · producción total
    const es = lang === 'es', a = base, c = base * (NIP_MULT - 1), tot = base * NIP_MULT;
    const key = lang + '|' + fmt(a) + '|' + fmt(c) + '|' + fmt(tot); if (key === pKey) return; pKey = key;
    rws[0].innerHTML = `${es ? 'Producción' : 'Production'}: <b>${fmt(a)}</b> ${es ? 'monedas/s' : 'coins/s'}`;
    rws[1].innerHTML = `${es ? 'Producción Catnip' : 'Catnip production'}: <b>${fmt(c)}</b>/s`;
    rws[2].innerHTML = `${es ? 'Producción total' : 'Total production'}: <b>${fmt(tot)}</b> ${es ? 'monedas/s' : 'coins/s'}`;
  }
  function timer(p) {
    prodTexts();
    const on = p >= B0, left = Math.max(0, Math.min(SEG_X7, Math.ceil(B1 - p - 1e-6)));
    if (on !== nOn) { nOn = on; nm.classList.toggle('on', on); }
    const n = on ? left : SEG_X7;
    if (n !== tShown) { tShown = n; nm.textContent = n; nm.classList.toggle('hot', on && n <= 10 && n > 0); }
  }
  const resetNum = () => { nOn = false; tShown = -1; nm.classList.remove('on', 'hot'); nm.textContent = String(SEG_X7); };

  // ---------- Menús que se pliegan (los que ocupan lugar en la pantalla). Los demás se deslizan con CSS.
  const FOLD = ['.panels', '.tabs', '.next-cat', '#strip', '#nextWave', '#catName'];
  const folded = [];
  function foldEl(el, instant) {
    if (!el || el._nf || getComputedStyle(el).display === 'none') return;
    const cs = getComputedStyle(el), from = { height: el.offsetHeight + 'px', marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, translate: '0 0' };
    const to = { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, translate: '0 50px' };
    el._nf = { d: el.style.display, o: el.style.overflow }; folded.push(el);
    if (instant || !el.animate) { el.style.display = 'none'; return; }
    el.style.overflow = 'hidden';
    const a = el.animate([from, to], { duration: SALIDA_MS, easing: EASE_OUT, fill: 'forwards' });
    a.onfinish = () => { if (el._nf) { el.style.display = 'none'; el.style.overflow = el._nf.o; } try { a.cancel(); } catch (e) {} };
    el._na = a;
  }
  function unfoldEl(el) {
    const n = el._nf; if (!n) return; el._nf = null; if (el._na) { try { el._na.cancel(); } catch (e) {} el._na = null; }
    el.style.display = n.d; el.style.overflow = n.o;
    if (!el.animate) return;
    const cs = getComputedStyle(el), to = { height: el.offsetHeight + 'px', marginTop: cs.marginTop, marginBottom: cs.marginBottom, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, opacity: 1, translate: '0 0' };
    const from = { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0, translate: '0 50px' };
    el.style.overflow = 'hidden';
    const a = el.animate([from, to], { duration: SALIDA_MS, easing: EASE_IN }); a.onfinish = () => { el.style.overflow = n.o; };
  }
  const foldAll = instant => FOLD.forEach(q => foldEl(document.querySelector(q), instant));
  const unfoldAll = () => { while (folded.length) unfoldEl(folded.pop()); };

  // ---------- Los letreros del Catnip salen justo debajo de la parte de arriba (monedas y diamantes)
  let topPx = -1;
  function signTop() {
    const h = document.querySelector('.hud'); if (!h) return; const v = Math.round(h.getBoundingClientRect().bottom + 8);
    if (v !== topPx) { topPx = v; document.documentElement.style.setProperty('--nipTop', v + 'px'); }
  }

  // ---------- Aviso final: mismo formato (fondo blanco) que el aviso de la patita de la suerte
  function endToast(x) {
    const es = lang === 'es';
    try { toast(x < 1 ? (es ? '🌿 Catnip terminado. ¡Compra edificios para que el x7 rinda más!' : '🌿 Catnip is over. Buy buildings to make the x7 count more!') : es ? `🌿 ¡Felicidades! Produjiste ${fmt(x)} monedas con el Catnip` : `🌿 Congratulations! You produced ${fmt(x)} coins with Catnip`); } catch (e) {}
    try { confetti(); } catch (e) {}
  }

  // ---------- La función: sigue el reloj de la canción
  const cl = document.body.classList;
  let sess = null, raf = 0, out = false, sing = false, beatOn = false, backT = 0;
  const pos = () => { const a = window.PurrMusic && PurrMusic.catnipPos(); return a == null ? (performance.now() - sess.t0) / 1000 : a; };
  function goOut(instant) {                                  // los menús salen, el gato se centra y crece
    if (out) return; out = true; clearTimeout(backT); cl.remove('nipback', 'catpick'); cl.add('nipout'); foldAll(instant); signTop();
  }
  function goIn() {                                          // los menús vuelven
    if (!out) return; out = false; cl.remove('nipout'); cl.add('nipback'); unfoldAll(); clearTimeout(backT); backT = setTimeout(() => cl.remove('nipback'), SALIDA_MS + 150);
  }
  function enter() {                                         // empieza el compás 3: el gato canta
    sing = true; layKey = ''; cl.add('nipshow');
    if (sess.startAll == null && !sess.unknown) sess.startAll = S.all;                // desde aquí se cuentan las monedas producidas con el Catnip
    layout();
  }
  function leave(p) {                                        // empieza el compás 27: termina el x7
    sing = false; beatOn = false; cl.remove('nipshow'); stage.classList.remove('nipbeat'); goIn(); resetNum();
    if (p < BEND + 0.6) finalToast();
  }
  function finalToast() {                                    // el aviso sale UNA sola vez; cuenta lo producido mientras el x7 estuvo realmente activo
    if (!sess || sess.toasted || sess.startAll == null) return; sess.toasted = true;
    endToast(Math.max(0, (sess.lastAll != null ? sess.lastAll : S.all) - sess.startAll));
  }
  function stop() {
    if (sing) { sing = false; cl.remove('nipshow'); }
    beatOn = false; stage.classList.remove('nipbeat'); goIn(); resetNum(); sess = null; raf = 0;
  }
  function frame() {
    raf = 0; if (!sess) return;
    if (Date.now() < S.nip.until) {                                                   // el x7 está activo de verdad (no depende de la música)
      if (sess.startAll == null && !sess.unknown) sess.startAll = S.all;
      sess.lastAll = S.all; sess.seen = true; sess.endAt = 0;
    } else if (sess.seen && !sess.toasted) {                                           // el x7 terminó y la música todavía no avisó: a los 2.5 s sale el aviso igual
      if (!sess.endAt) sess.endAt = performance.now(); else if (performance.now() - sess.endAt > 2500) finalToast();
    }
    const p = pos(); signTop(); timer(p);
    if (p >= B0 && p < B1) {
      if (!sing) enter();
      const on = (Math.floor(p / BEAT) - (INICIO_COMPAS - 1) * 4) % 2 === 0;       // negra 1 alumbra, negra 2 se apaga, negra 3 alumbra...
      if (on !== beatOn) { beatOn = on; stage.classList.toggle('nipbeat', on); }
      layout();
    } else if (p >= B1 && out) leave(p);
    if (p >= BEND) return stop();
    raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
  window.NipShow = {
    start() { if (sess) stop(); sess = { t0: performance.now(), startAll: null, unknown: false }; sing = false; beatOn = false; resetNum(); goOut(false); run(); }   // lo llama catnip-cuenta.js al empezar la cuenta atrás
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && sess) run(); });

  // Si recargas el juego con el Catnip a medias, la animación entra donde toca (sin aviso final: no se sabe cuánto llevabas)
  try {
    const left = (S.nip.until - Date.now()) / 1000;
    if (left > 0) { sess = { t0: performance.now() - (B0 + SEG_X7 - left) * 1000, startAll: null, unknown: true }; resetNum(); goOut(true); run(); }
  } catch (e) {}
})();
