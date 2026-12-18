/* Click My Cat - GATOS ESPECIALES (uno cada 5 gatos).
   - Fondo dorado con reflejos para los gatos especiales (#1, #5, #10, #15...) en la tira y en el menú desplegable, desde que están bloqueados.
   - Fondo verde (como las casillas ganadoras del Triki) para los gatos completos: accesorios de cabeza y cuerpo + las 5 pirámides.
   - Aureola de angelito solo en los gatos que ascendieron (Tiberio no la tiene hasta su ascenso).
   - Tiberio: sobre con carta al llegar al 50 % y sobre con la carta del ascenso (botón Ayudar -> Cielo + manito guía).
     Mientras Tiberio espera para ascender, en su lugar hay un cartel de madera y ese gato no se puede tocar (no hay ningún gato produciendo toques).
   - Cleo (#5, después del primer ascenso): gata glotona. No se toca: se le da de comer una hamburguesa (equivale a 20 toques). Mesa en el Catnip.
   Este archivo NO cambia la producción, los precios ni la fórmula de los halos: la economía queda igual.
   Cargar al final (después de accesorios.js y catnip-show.js). */
(function () {
  'use strict';
  const es = () => S.lang === 'es';
  const SPECIAL = i => i === 0 || i % 5 === 4;               // #1 (Tiberio), #5, #10, #15, #20...
  const CLEO = 4;                                            // el 5.º gato
  const BITES = [3, 3, 4, 3, 3, 4], BITE_MS = 600;           // una hamburguesa = 20 toques (≈ 4 toques por segundo, un jugador activo promedio), en 6 mordiscos
  const stg = $('stage');

  /* ---------------- Estado guardado (S.esp): n = ascensiones, l1 = carta 1 leída, l2 = 1 si ya tocó "Ayudar", asc = gatos que ascendieron ---------------- */
  const E = () => { const e = S.esp || (S.esp = { n: 0, l1: 0, l2: 0, asc: {} }); if (!e.asc) e.asc = {}; return e; };
  if (!S.esp && S.halos > 0) { const e = E(); e.n = 1; e.asc[0] = 1; e.l1 = 1; e.l2 = 2; } else E();   // partidas que ya ascendieron: Tiberio conserva su aureola

  const pyrDone = i => BUILDINGS.every((_, j) => S.own[i][j] >= 10);
  const complete = i => !!S.cats[i] && pyrDone(i) && (typeof window.accDone === 'function' ? window.accDone(i) : true);
  const prog0 = () => { let n = 0; BUILDINGS.forEach((_, j) => { n += Math.min(10, S.own[0][j] || 0); }); const a = (S.accs && S.accs[0]) || 0; return (n + (a & 1) + (a >> 1 & 1)) / (BUILDINGS.length * 10 + 2); };
  const stage2 = () => E().n === 0 && haloGain() >= 1;                       // ya puede ascender: Tiberio pide ayuda
  const stage1 = () => E().n === 0 && !E().l1 && !stage2() && prog0() >= 0.5; // 50 % del primer gato: primera carta
  const signMode = () => stage2() && viewIdx() === 0 && !isPv() && !nipOnNow(); // Tiberio se fue a esperar: cartel en su lugar
  const glotNow = () => E().n > 0 && S.cats[CLEO] && viewIdx() === CLEO && !isPv();
  window.esGlotona = glotNow; window.esEspecial = SPECIAL;
  const ga = (n, d) => { try { gtag('event', n, d || {}); } catch (e) {} };

  /* ---------------- Estilos ---------------- */
  const st = document.createElement('style');
  st.textContent = `
/* Gato especial: oro con reflejos */
#strip .chip.gold{background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.8) 50%,transparent 62%) 0 0/260% 100% no-repeat,linear-gradient(140deg,#fff0a0,#f4b800 42%,#ffd95e 62%,#c98a00);box-shadow:0 0 12px #ffd45e99,inset 0 0 0 2px #fff2a8;animation:spGold 3.2s linear infinite}
@keyframes spGold{0%{background-position:160% 0,0 0}100%{background-position:-60% 0,0 0}}
#strip .chip.gold small{color:#3b2600}#strip .chip.gold .cp{color:#7a4a00}
#strip .chip.gold::before{content:"★";position:absolute;top:2px;left:5px;font-size:11px;line-height:1;color:#fff;text-shadow:0 0 4px #b8860b,0 1px 0 #b8860b;z-index:1}
#strip .chip.gold.locked::after{filter:drop-shadow(0 0 2px #fff)}
/* Gato completo: verde como las casillas ganadoras del Triki */
#strip .chip.done{background:linear-gradient(#3fd98a66,#2fbf71bb);box-shadow:inset 0 0 0 2px #2fbf71,0 0 12px #2fbf7199;animation:none}
#strip .chip.done small{color:#eafff3}
@media (prefers-reduced-motion:reduce){#strip .chip.gold{animation:none}}
/* Sobre de Tiberio */
#tibEnv{position:absolute;z-index:3;left:calc(50% - min(44vw,26dvh,210px)/2 - 54px);top:34%;width:56px;height:46px;padding:0;background:none;filter:drop-shadow(0 4px 4px #0008);animation:spEnv 1.6s ease-in-out infinite}
@media (max-width:330px){#tibEnv{left:4px}}
#tibEnv[hidden]{display:none}
#tibEnv svg.ev{width:100%;height:100%;overflow:visible}
#tibEnv::after{content:"!";position:absolute;top:-8px;right:-6px;width:20px;height:20px;border-radius:50%;background:#e5484d;color:#fff;font:900 14px/20px system-ui;text-align:center;box-shadow:0 0 0 2px #fff;animation:spBadge 1s ease-in-out infinite}
#tibEnv.peek{width:64px;height:78px;top:30%}
#tibEnv .av{position:absolute;left:0;right:0;bottom:0;height:56px;pointer-events:none}
#tibEnv .av svg{width:100%;height:100%;overflow:visible}
#tibEnv.peek .evw{position:absolute;left:14px;top:0;width:44px;height:34px;z-index:1}
@keyframes spEnv{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-7px) rotate(4deg)}}
@keyframes spBadge{50%{transform:scale(1.25)}}
/* Carta */
#tibLetter{position:fixed;inset:0;z-index:160;display:grid;place-items:center;padding:14px;background:#000c;opacity:0;transition:opacity .25s}
#tibLetter.on{opacity:1}#tibLetter[hidden]{display:none}
#tibLetter .lw{position:relative;width:min(90vw,340px);min-height:210px;display:grid;place-items:center}
#tibLetter .lenv{position:absolute;width:170px;height:118px;left:50%;top:50%;margin:-59px 0 0 -85px;perspective:500px}
#tibLetter .lback{position:absolute;inset:0;border-radius:10px;background:linear-gradient(#f9e7b5,#e8c978);box-shadow:0 8px 24px #000a,inset 0 0 0 3px #c9a35c}
#tibLetter .lflap{position:absolute;left:0;right:0;top:0;height:62%;background:linear-gradient(#f4dc98,#e2bd62);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:50% 0;z-index:2}
#tibLetter .lseal{position:absolute;left:50%;top:48%;width:30px;height:30px;margin:-15px 0 0 -15px;z-index:3;font-size:22px;line-height:30px;text-align:center;filter:drop-shadow(0 2px 2px #0006)}
#tibLetter .lpaper{position:relative;width:100%;background:linear-gradient(#fffaf0,#f6ead0);color:#3b2a14;border-radius:14px;padding:16px 16px 14px;text-align:center;box-shadow:0 10px 36px #000b,inset 0 0 0 3px #e3cc96;opacity:0;visibility:hidden}
#tibLetter .lpaper .lav{width:64px;height:64px;margin:-6px auto 0}#tibLetter .lpaper .lav svg{width:100%;height:100%;overflow:visible}
#tibLetter .lpaper h3{margin:2px 0 8px;font:900 21px Georgia,"Times New Roman",serif;color:#7a4a12}
#tibLetter .lpaper p{margin:7px 2px;font:600 15px/1.4 Georgia,"Times New Roman",serif;font-style:italic}
#tibLetter .lact{display:flex;gap:8px;margin-top:14px}
#tibLetter .lact button{flex:1;padding:12px 8px;border-radius:14px;font-weight:900;font-size:15px;background:#e8d6ac;color:#5a3a10}
#tibLetter .lact button.go{background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;box-shadow:0 3px 0 #1a8a66}
/* Guía del ascenso (manito) */
#tibGuide{position:fixed;inset:0;z-index:145;pointer-events:none}#tibGuide[hidden]{display:none}
#tibGuide .h{position:fixed;font-size:52px;line-height:1;filter:drop-shadow(0 3px 4px #000a);animation:tapH .8s infinite}
#tibGuide .m{position:fixed;left:8%;right:8%;top:30%;padding:10px 12px;border-radius:16px;background:#1a1330ee;border:2px solid #ffd45e;color:#fff;font-weight:800;font-size:14px;text-align:center;line-height:1.35}
#tibGuide button{pointer-events:auto;display:block;margin:6px auto 0;color:#bbaedd;background:none;font-size:12px}
/* Cartel de madera (Tiberio se fue a esperar) */
#catBtn.sp-sign{cursor:default}
.sp-signw{position:relative;width:100%;height:100%;animation:spSignIn .5s cubic-bezier(.2,1.4,.4,1)}
.sp-signw.wig{animation:spWig .4s}
.sp-plank{position:absolute;left:3%;right:3%;top:12%;height:46%;display:grid;place-items:center;padding:6px 10px;border-radius:10px;background:repeating-linear-gradient(0deg,#c98d50 0 9px,#b97d42 9px 11px);border:4px solid #6f4220;box-shadow:0 4px 0 #4a2a12,0 8px 14px #0006;transform:rotate(-3deg)}
.sp-plank span{font:900 clamp(11px,3.3vw,15px)/1.2 Georgia,"Times New Roman",serif;color:#3a200d;text-shadow:0 1px 0 #e9bd86}
.sp-plank::before,.sp-plank::after{content:"";position:absolute;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;background:#3a200d;box-shadow:inset 1px 1px 0 #8b6a4a}
.sp-plank::before{left:6px}.sp-plank::after{right:6px}
.sp-post{position:absolute;left:44%;width:12%;top:56%;height:34%;background:linear-gradient(90deg,#8a5a2b,#a8723a 50%,#6f4220);clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%)}
.sp-grass{position:absolute;left:26%;right:26%;bottom:6%;height:11%;border-radius:50%;background:radial-gradient(#6fbf5a,#3f8f3a);box-shadow:0 3px 0 #2a5f28}
@keyframes spSignIn{from{opacity:0;transform:translateY(40px) scale(.8)}to{opacity:1;transform:none}}
@keyframes spWig{25%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}75%{transform:rotate(-3deg)}}
/* Cleo, la gata glotona */
#catName.sp-has{border-radius:16px;line-height:1.15;padding-top:3px;padding-bottom:3px}
#catName .sp-sub{display:block;font-size:10.5px;font-weight:800;color:#ffd45e;text-align:center}
#feedBurger{position:absolute;z-index:4;left:0;top:0;transform:translate(-50%,-50%) scale(var(--sc,1));touch-action:none;cursor:grab;transition:left .25s ease-out,top .25s ease-out,transform .2s;filter:drop-shadow(0 4px 3px #0008);-webkit-user-select:none;user-select:none}
#feedBurger[hidden],#feedSign[hidden]{display:none}
#feedBurger svg{display:block;width:100%;height:auto;overflow:visible;animation:spBob 1.1s ease-in-out infinite;pointer-events:none}
#feedBurger.drag{transition:none;--sc:1.2;cursor:grabbing}#feedBurger.drag svg,#feedBurger.eat svg{animation:none}
#feedBurger.eat{transition:left .25s,top .25s,transform .45s}
#feedBurger.new{animation:spNew .45s cubic-bezier(.2,1.6,.4,1)}
#feedSign{position:absolute;z-index:4;left:0;top:0;pointer-events:none;white-space:nowrap;padding:3px 9px;border-radius:99px;background:#fff6d8;color:#5a3300;font-weight:900;font-size:11.5px;box-shadow:0 2px 0 #b8860b,0 0 0 2px #ffd45e;animation:spSign 1.3s ease-in-out infinite}
#feedSign b{display:inline-block;margin-left:3px;animation:spArr .7s ease-in-out infinite alternate}
#nipTable{position:absolute;left:0;top:0;width:100%;height:100%;z-index:2;pointer-events:none;display:none;overflow:visible}
body.glot #nipMic{display:none!important}
body.nipshow.glot #nipTable{display:block;animation:nipmicin .45s cubic-bezier(.2,1.4,.4,1) both}
@keyframes spBob{50%{transform:translateY(-4px) rotate(-3deg)}}
@keyframes spNew{from{transform:translate(-50%,-50%) scale(0)}to{transform:translate(-50%,-50%) scale(1)}}
@keyframes spSign{50%{transform:translateY(-3px)}}
@keyframes spArr{to{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){#tibEnv,#feedBurger svg,#feedSign,#feedSign b,#tibEnv::after{animation:none}}
`;
  document.head.appendChild(st);

  /* ---------------- Halos: solo los gatos que ascendieron ---------------- */
  CATS.forEach(c => { if (c.o && c.o.acc === 'halo') c.o.acc = null; });   // los gatos generados ya no nacen con aureola
  const HALO_G = '<g class="halo"><ellipse cx="100" cy="6" rx="30" ry="8" fill="none" stroke="#fff0a8" stroke-opacity=".45" stroke-width="11"/><ellipse cx="100" cy="6" rx="30" ry="8" fill="none" stroke="#ffd45e" stroke-width="5"/></g>';
  const _cat = catSVG;
  catSVG = function (i) {
    let s = _cat(i); const up = E().asc[i];
    if (i === 0 && CATS[0].o.custom === 'tiberio') { if (!up) s = s.replace(/<g class="halo">[\s\S]*?<\/g>/, ''); }
    else if (up) s = s.replace(/<\/svg>\s*$/, HALO_G + '</svg>');
    return s;
  };
  const _aa = ascendAnim;
  ascendAnim = function (apply) {                            // el primer ascenso es el de Tiberio; los siguientes, el gato que estés viendo
    const first = E().n === 0, who = first ? 0 : S.cur;
    _aa(function () { apply(); const e = E(); e.n++; e.asc[who] = 1; e.l2 = 2; renderAll(); save(true); ga('ascension_especial', { gato: who + 1, n: e.n }); });
    if (first) { const c = $('ascCat'); if (c) c.innerHTML = WINGS + catSVG(0) + HRING; }
  };

  /* ---------------- Tira y desplegable: oro (especial) y verde (completo) ---------------- */
  function mark() {
    document.querySelectorAll('#strip [data-cat]').forEach(c => {
      const i = +c.dataset.cat, g = SPECIAL(i), d = complete(i);
      if (c.classList.contains('gold') !== g) c.classList.toggle('gold', g);
      if (c.classList.contains('done') !== d) c.classList.toggle('done', d);
    });
  }
  const _rs = renderStrip;
  renderStrip = function () { _rs(); mark(); };

  /* ---------------- Cartel en lugar de Tiberio, y subtítulo de Cleo ---------------- */
  const SIGN = () => `<div class="sp-signw"><div class="sp-plank"><span>${es() ? 'Tiberio quiere viajar más allá de las estrellas' : 'Tiberio wants to travel beyond the stars'}</span></div><i class="sp-post"></i><i class="sp-grass"></i></div>`;
  let wasSign = false;
  const _rc = renderCat;
  renderCat = function () {
    _rc(); const b = $('catBtn'), sg = signMode(); wasSign = sg;
    b.classList.toggle('sp-sign', sg); if (sg) b.innerHTML = SIGN();
    const nm = $('catName'), g = glotNow(); nm.classList.toggle('sp-has', g);
    if (g) nm.insertAdjacentHTML('beforeend', `<small class="sp-sub">${es() ? 'Gata Glotona' : 'Glutton Cat'} 🍔</small>`);
  };

  /* ---------------- Sobre de Tiberio ---------------- */
  const ENV = '<svg class="ev" viewBox="0 0 64 48"><rect x="3" y="8" width="58" height="36" rx="5" fill="#fbe9b8" stroke="#c9a35c" stroke-width="2.5"/><path d="M4 11L32 31 60 11" fill="#f1d58a" stroke="#c9a35c" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 40c-7-5-10-9-6-12 2.4-1.6 4.8-.4 6 2 1.2-2.4 3.6-3.6 6-2 4 3 1 7-6 12z" fill="#e5484d" stroke="#a82a30" stroke-width="1.2"/></svg>';
  const env = document.createElement('button'); env.id = 'tibEnv'; env.hidden = true; env.type = 'button'; env.setAttribute('aria-label', 'Tiberio'); stg.appendChild(env);
  let envMode = '';
  function paintEnv(m) { return m === 'peek' ? `<span class="evw">${ENV}</span><span class="av">${catSVG(0)}</span>` : ENV; }
  env.addEventListener('click', e => { e.stopPropagation(); openLetter(stage2() ? 2 : 1); });

  /* ---------------- Carta ---------------- */
  const lt = document.createElement('div'); lt.id = 'tibLetter'; lt.hidden = true; document.body.appendChild(lt);
  const TXT = {
    es: { 1: ['¡Hola! Soy Tiberio.', 'Todas las noches, cuando miro al cielo, me pregunto: ¿qué hay más allá de las estrellas?'],
      2: ['¡Hola! Soy Tiberio. ¿Me recuerdas…?', 'He llenado de amor a mi familia, pero no tanto como ellos me han dado su amor a mí.', 'Ya les enseñé todo lo que debían aprender de mí, y ahora necesito ir hasta más allá de las estrellas para saber qué hay allí.', '¿Me ayudas?'],
      ok: 'Cerrar', help: 'Ayudar', no: 'Ahora no' },
    en: { 1: ['Hi! I am Tiberio.', 'Every night, when I look up at the sky, I wonder: what is out there beyond the stars?'],
      2: ['Hi! I am Tiberio. Do you remember me…?', 'I have filled my family with love, but not as much as they have given me theirs.', 'I have taught them everything they needed to learn from me, and now I need to go beyond the stars to find out what is there.', 'Will you help me?'],
      ok: 'Close', help: 'Help', no: 'Not now' }
  };
  let letterBusy = false;
  function openLetter(n) {
    if (letterBusy) return; letterBusy = true; const T = TXT[es() ? 'es' : 'en'], tx = T[n], e = E();
    e.l1 = 1; save(true); ga('carta_tiberio', { carta: n });
    lt.innerHTML = `<div class="lw"><div class="lenv"><div class="lback"></div><div class="lflap"></div><div class="lseal">❤️</div></div><div class="lpaper"><div class="lav">${catSVG(0)}</div><h3>${tx[0]}</h3>${tx.slice(1).map(p => `<p>${p}</p>`).join('')}<div class="lact">${n === 2 ? `<button data-a="no">${T.no}</button><button class="go" data-a="help">${T.help}</button>` : `<button class="go" data-a="ok">${T.ok}</button>`}</div></div></div>`;
    lt.hidden = false; void lt.offsetWidth; lt.classList.add('on'); Snd.init(); Snd.fx('cofre');
    const envEl = lt.querySelector('.lenv'), flap = lt.querySelector('.lflap'), paper = lt.querySelector('.lpaper');
    const A = (el, kf, o) => { try { return el.animate(kf, o); } catch (x) { return null; } };
    A(envEl, [{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(4deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'ease-out', fill: 'both' });
    setTimeout(() => { A(flap, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(180deg)' }], { duration: 420, easing: 'ease-in-out', fill: 'forwards' }); }, 560);
    setTimeout(() => {
      paper.style.visibility = 'visible'; paper.style.opacity = 1;
      A(paper, [{ transform: 'translateY(70px) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.2,1.2,.4,1)' });
      A(envEl, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' }); setTimeout(() => { envEl.style.display = 'none'; }, 400);
      letterBusy = false;
    }, 1050);
  }
  function closeLetter() { lt.classList.remove('on'); setTimeout(() => { lt.hidden = true; lt.innerHTML = ''; }, 250); letterBusy = false; sync(); }
  lt.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b || letterBusy) return;
    if (b.dataset.a === 'help') { E().l2 = 1; save(true); ga('tiberio_ayudar'); closeLetter(); openTab('heaven'); return; }
    closeLetter();
  });

  /* ---------------- Manito guía del ascenso ---------------- */
  const gd = document.createElement('div'); gd.id = 'tibGuide'; gd.hidden = true; gd.innerHTML = '<div class="m"><span></span><button type="button"></button></div><div class="h">👆</div>'; document.body.appendChild(gd);
  let guideOff = false;
  gd.querySelector('button').addEventListener('click', () => { guideOff = true; gd.hidden = true; });
  function guide() {
    const on = E().n === 0 && E().l2 === 1 && stage2() && !guideOff && lt.hidden;
    if (!on) { gd.hidden = true; return; }
    const asc = $('ascend'), vis = asc && asc.getBoundingClientRect().width > 0 && !$('tab-heaven').hidden && !document.body.classList.contains('pcol');
    const el = vis ? asc : document.querySelector('[data-tab="heaven"]'), r = el && el.getBoundingClientRect(); if (!r || !r.width) { gd.hidden = true; return; }
    gd.hidden = false;
    gd.querySelector('span').textContent = es()
      ? `Toca Ascender para ayudar a Tiberio. Empiezas de nuevo con tus gatos y edificios, pero ganas Halos 😇: cada uno da +${HALO_BONUS * 100}% de producción y de toques para siempre. Conservas tus diamantes y accesorios.`
      : `Tap Ascend to help Tiberio. You start over with your cats and buildings, but you earn Halos 😇: each one gives +${HALO_BONUS * 100}% production and taps forever. You keep your diamonds and accessories.`;
    gd.querySelector('button').textContent = es() ? 'Cerrar guía' : 'Close guide';
    const h = gd.querySelector('.h'); h.style.left = Math.min(innerWidth - 55, r.left + r.width / 2 - 18) + 'px'; h.style.top = Math.min(innerHeight - 65, r.top + r.height / 2) + 'px';
  }

  /* ---------------- Cleo: hamburguesa, mesa del Catnip y sonidos ---------------- */
  const BURGER = '<svg viewBox="0 0 64 52"><path d="M8 40h48q0 10-10 10H18Q8 50 8 40z" fill="#e0a252" stroke="#8a5a24" stroke-width="1.6"/><rect x="5" y="31" width="54" height="9" rx="4.5" fill="#6b3a1f" stroke="#3d2010" stroke-width="1.4"/><path d="M8 29h48l-5 9-8-5-6 8-6-8-8 5z" fill="#ffcf3f" stroke="#c99a00" stroke-width="1.2" stroke-linejoin="round"/><rect x="8" y="25" width="48" height="5" rx="2.5" fill="#e5484d"/><path d="M5 25q5 7 9.5 0t9.5 0 9.5 0 9.5 0 9.5 0 6 0v-3H5z" fill="#5cb85c" stroke="#3d8a3d" stroke-width="1.2"/><path d="M5 22Q5 3 32 3t27 19z" fill="#f0b45f" stroke="#8a5a24" stroke-width="1.6"/><g fill="#fff3d6"><ellipse cx="22" cy="11" rx="2.6" ry="1.4" transform="rotate(-20 22 11)"/><ellipse cx="34" cy="8" rx="2.6" ry="1.4"/><ellipse cx="45" cy="12" rx="2.6" ry="1.4" transform="rotate(20 45 12)"/><ellipse cx="29" cy="16" rx="2.6" ry="1.4" transform="rotate(10 29 16)"/><ellipse cx="40" cy="17" rx="2.6" ry="1.4" transform="rotate(-10 40 17)"/></g></svg>';
  const burger = document.createElement('div'); burger.id = 'feedBurger'; burger.hidden = true; burger.innerHTML = BURGER; stg.appendChild(burger);
  const fsign = document.createElement('div'); fsign.id = 'feedSign'; fsign.hidden = true; stg.appendChild(fsign);
  const tbl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); tbl.id = 'nipTable'; stg.appendChild(tbl);
  let eating = false, drag = null, lastHint = 0, tblKey = '', swp = null;

  function geo() {
    const sr = stg.getBoundingClientRect(), cr = $('catBtn').getBoundingClientRect(); if (!cr.width || !sr.width) return null;
    const s = cr.width / 200, L = cr.left - sr.left, T = cr.top - sr.top, show = document.body.classList.contains('nipshow');
    return { s, L, T, sw: sr.width, sh: sr.height, show,
      mouth: { x: L + 100 * s, y: T + 118 * s, r: 40 * s },
      home: show ? { x: L + 100 * s, y: T + 140 * s } : { x: L + 24 * s, y: T + 178 * s } };
  }
  const put = (x, y) => { burger.style.left = x + 'px'; burger.style.top = y + 'px'; };
  function layoutGlot() {
    const on = glotNow(); document.body.classList.toggle('glot', on);
    burger.hidden = !on; fsign.hidden = !on || eating || !!drag || document.body.classList.contains('nipshow');
    if (!on) { tbl.innerHTML = ''; tblKey = ''; return; }
    const g = geo(); if (!g) return;
    burger.style.width = Math.round(56 * g.s) + 'px';
    if (!drag && !eating) put(g.home.x, g.home.y);
    fsign.textContent = ''; fsign.innerHTML = (es() ? 'Alimenta a ' : 'Feed ') + CATS[CLEO].name + ' <b>🍔</b>';
    fsign.style.left = Math.max(4, g.home.x - 28 * g.s) + 'px'; fsign.style.top = Math.max(2, g.home.y - 50 * g.s) + 'px';
    const key = [g.sw, g.sh, g.L, g.T, g.s].map(Math.round).join('|'); if (key === tblKey) return; tblKey = key;
    const s = g.s, cx = g.L + 100 * s, ty = g.T + 160 * s, by = g.T + 203 * s, f = v => v.toFixed(1), k = 12 * s;
    tbl.setAttribute('viewBox', `0 0 ${f(g.sw)} ${f(g.sh)}`);
    tbl.innerHTML = `<defs><pattern id="glchk" width="${f(k)}" height="${f(k)}" patternUnits="userSpaceOnUse"><rect width="${f(k)}" height="${f(k)}" fill="#e63946"/><rect width="${f(k / 2)}" height="${f(k / 2)}" fill="#fff"/><rect x="${f(k / 2)}" y="${f(k / 2)}" width="${f(k / 2)}" height="${f(k / 2)}" fill="#fff"/></pattern></defs>`
      + `<ellipse cx="${f(cx)}" cy="${f(by + 3 * s)}" rx="${f(78 * s)}" ry="${f(8 * s)}" fill="#0d0a14" opacity=".55"/>`
      + `<rect x="${f(cx - 70 * s)}" y="${f(ty + 8 * s)}" width="${f(140 * s)}" height="${f(by - ty - 8 * s)}" fill="url(#glchk)" stroke="#a82a30" stroke-width="${f(1.6 * s)}"/>`
      + `<path d="M${f(cx - 72 * s)} ${f(ty - 8 * s)}H${f(cx + 72 * s)}L${f(cx + 82 * s)} ${f(ty + 2 * s)}H${f(cx - 82 * s)}Z" fill="#e0a868" stroke="#8a5a2b" stroke-width="${f(1.6 * s)}" stroke-linejoin="round"/>`
      + `<rect x="${f(cx - 82 * s)}" y="${f(ty + 2 * s)}" width="${f(164 * s)}" height="${f(8 * s)}" rx="${f(2 * s)}" fill="#a8703a" stroke="#6f4220" stroke-width="${f(1.6 * s)}"/>`
      + `<ellipse cx="${f(cx)}" cy="${f(ty - 3 * s)}" rx="${f(30 * s)}" ry="${f(5.5 * s)}" fill="#fff" stroke="#b9b3cc" stroke-width="${f(1.4 * s)}"/>`
      + `<rect x="${f(cx + 46 * s)}" y="${f(ty - 32 * s)}" width="${f(18 * s)}" height="${f(26 * s)}" rx="${f(3 * s)}" fill="#ff5c8a" stroke="#c43c6a" stroke-width="${f(1.4 * s)}"/><rect x="${f(cx + 46 * s)}" y="${f(ty - 24 * s)}" width="${f(18 * s)}" height="${f(6 * s)}" fill="#fff"/><path d="M${f(cx + 58 * s)} ${f(ty - 32 * s)}l${f(5 * s)} ${f(-12 * s)}" stroke="#fff" stroke-width="${f(2.4 * s)}" stroke-linecap="round"/>`
      + `<path d="M${f(cx - 66 * s)} ${f(ty - 6 * s)}l${f(2 * s)} ${f(-22 * s)}h${f(22 * s)}l${f(2 * s)} ${f(22 * s)}z" fill="#e5484d" stroke="#a82a30" stroke-width="${f(1.4 * s)}"/>`
      + [0, 1, 2, 3].map(q => `<rect x="${f(cx - 62 * s + q * 5 * s)}" y="${f(ty - 40 * s + (q % 2) * 4 * s)}" width="${f(3.4 * s)}" height="${f(14 * s)}" rx="${f(1.4 * s)}" fill="#ffd34d"/>`).join('');
  }

  const mouthOf = () => { const g = geo(); return g && g.mouth; };
  const sRect = () => stg.getBoundingClientRect();
  function angry(e) {
    Snd.fx('enojada'); haptic();
    const svg = $('catBtn').firstElementChild; if (svg && svg.animate) svg.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-9px) rotate(-2deg)' }, { transform: 'translateX(9px) rotate(2deg)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 320 });
    floatText(e.clientX, e.clientY - 20, '💢', 'heart');
    const n = Date.now(); if (n - lastHint > 3500) { lastHint = n; floatText(e.clientX, e.clientY - 56, es() ? '¡Dame de comer!' : 'Feed me!', ''); }
    burger.animate && burger.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.25)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 380 });
  }
  function wiggle() { const w = document.querySelector('.sp-signw'); if (!w) return; w.classList.remove('wig'); void w.offsetWidth; w.classList.add('wig'); Snd.fx('error'); }

  function feedBite(n, x, y) {                                // n toques seguidos, igual que tocar al gato (combo y críticos incluidos)
    let sum = 0, crit = false;
    for (let k = 0; k < n; k++) {
      const t0 = Date.now(); combo = t0 - lastTap < 700 ? Math.min(combo + 1, COMBO_MAX) : 1; lastTap = t0;
      const c = Math.random() < CRIT_CHANCE; crit = crit || c;
      const v = clickVal() * (1 + combo * 0.01) * (c ? CRIT_MULT : 1); gain(v); S.clicks++; sum += v;
    }
    showCombo(false); $('coins').textContent = fmt(S.coins); haptic();
    if (crit) Snd.crit(); else Snd.pop(1 + combo * 0.012);
    floatText(x, y - 30, (crit ? t('crit') + ' ' : '') + '+' + fmt(sum), crit ? 'big' : '');
    stg.classList.add('happy'); clearTimeout(window.__spH); window.__spH = setTimeout(() => stg.classList.remove('happy'), 700);
    const svg = $('catBtn').firstElementChild; if (svg && svg.animate) svg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06,.93)' }, { transform: 'scale(1)' }], { duration: 260 });
  }
  function startEat() {
    eating = true; burger.classList.remove('drag'); burger.classList.add('eat'); ga('cleo_hamburguesa');
    const g = geo(); if (g) put(g.mouth.x, g.mouth.y + 6 * g.s);
    let b = 0;
    const tm = setInterval(() => {
      if (!glotNow() || b >= BITES.length) { clearInterval(tm); return endEat(); }
      const gg = geo(), sr = sRect(); feedBite(BITES[b], sr.left + (gg ? gg.mouth.x : sr.width / 2), sr.top + (gg ? gg.mouth.y : sr.height / 2)); b++;
      burger.style.setProperty('--sc', String(Math.max(0.05, 1 - b / (BITES.length + 0.6))));
      if (b >= BITES.length) { clearInterval(tm); setTimeout(endEat, 350); }
    }, BITE_MS);
  }
  function endEat() {
    burger.style.removeProperty('--sc'); burger.classList.remove('eat'); burger.classList.remove('new'); void burger.offsetWidth; burger.classList.add('new');
    eating = false; save(); layoutGlot(); setTimeout(() => burger.classList.remove('new'), 500);
  }
  function startDrag(e) {
    if (eating) return; const br = burger.getBoundingClientRect();
    drag = { id: e.pointerId, dx: e.clientX - (br.left + br.width / 2), dy: e.clientY - (br.top + br.height / 2) };
    burger.classList.add('drag'); Snd.fx('seleccion'); haptic(); fsign.hidden = true;
  }
  window.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const sr = sRect(); put(e.clientX - drag.dx - sr.left, e.clientY - drag.dy - sr.top); }, true);

  /* Toques sobre el escenario: la gata glotona y el cartel NO dan monedas; el sobre tampoco cuenta como toque al gato */
  window.addEventListener('pointerdown', e => {
    const x = e.target; if (!x || !x.closest || !stg.contains(x)) return;
    if (x.closest('#catPrev,#catNext,#buyHere,#nipMain,#wheelBtn,#catName,#nipNum')) return;
    if (x.closest('#tibEnv')) { Snd.init(); e.stopImmediatePropagation(); return; }
    const g = glotNow(), sg = signMode(); if (!g && !sg) return;       // gato normal: lo maneja movil.js
    e.stopImmediatePropagation(); e.preventDefault(); Snd.init();
    if (g && x.closest('#feedBurger')) return startDrag(e);
    swp = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    if (sg) wiggle(); else angry(e);
  }, true);
  window.addEventListener('pointerup', e => {
    if (drag && e.pointerId === drag.id) {
      drag = null; burger.classList.remove('drag'); const m = mouthOf(), sr = sRect(), bx = e.clientX - sr.left, by = e.clientY - sr.top;
      const br = burger.getBoundingClientRect(), cx = br.left + br.width / 2 - sr.left, cy = br.top + br.height / 2 - sr.top;
      if (m && Math.hypot(cx - m.x, cy - m.y) < m.r * 1.5 && glotNow()) startEat(); else layoutGlot();
      return;
    }
    if (!swp || e.pointerId !== swp.id) return; const s = swp; swp = null;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (performance.now() - s.t < 600 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) goCat(dx < 0 ? 1 : -1);
  }, true);
  window.addEventListener('pointercancel', () => { swp = null; if (drag) { drag = null; burger.classList.remove('drag'); layoutGlot(); } }, true);

  /* ---------------- Vigilante general ---------------- */
  function sync() {
    let m = '';
    if (!isPv() && !nipOnNow() && !document.body.classList.contains('nipshow') && lt.hidden) {
      const v = viewIdx();
      if (stage1() && v === 0) m = 'near'; else if (stage2() && v !== 0 && S.cats[v]) m = 'peek';
    }
    if (m !== envMode) { envMode = m; env.hidden = !m; env.className = m; env.innerHTML = m ? paintEnv(m) : ''; env.id = 'tibEnv'; }
    if (signMode() !== wasSign) renderCat();
    if (glotNow() !== document.body.classList.contains('glot')) { renderCat(); }
    layoutGlot(); guide();
  }
  setInterval(sync, 160);
  setInterval(mark, 400);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  if (typeof Snd !== 'undefined') ga('especiales_cargado');
  renderAll(); sync();
})();
