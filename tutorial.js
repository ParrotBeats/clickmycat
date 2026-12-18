/* =====================================================================
   PURR TYCOON - Tutorial e información de los minijuegos
   1) TUTORIAL (4 pasos): tocar al gato -> comprar en la Tienda -> Catnip x7 -> diamantes.
      Sale solo la primera vez que alguien empieza una partida nueva, y siempre se
      puede volver a ver en Ajustes con el botón "Cómo jugar".
   2) BOTÓN DE INFORMACIÓN (la "i" arriba a la derecha) en cada minijuego: Palabra secreta,
      Triki, Alinea 4, Sopa de letras, Puntos y cajas, Damas, Sudoku y la Ruleta. Explica
      en pocas palabras en qué consiste cada uno.
   La ruleta SIEMPRE se muestra con el dibujo de la ruleta del propio juego (la que está en el botón de la izquierda).
   Los textos de abajo se pueden cambiar. Los números (intentos, diamantes, Catnip)
   se leen del propio juego, así que si cambias la economía el texto se actualiza solo.
   Este archivo se carga al FINAL (después de movil.js). No toques nada más aquí.
   ===================================================================== */
(function () {
  // ---------- Textos (español e inglés)
  Object.assign(I18N.es, {
    tutBtn: '❓ Cómo jugar', tutSkip: 'Saltar', tutNext: 'Siguiente', tutStart: '¡A jugar!', infoOk: 'Entendido',
    tut1T: '¡Toca al gato!', tut1: 'Es lo más importante: da clic al gato. Cada toque te da monedas para comprar mejoras cada vez mejores. Toca rápido para hacer combos y ganar más.',
    tut2T: 'Compra en la Tienda', tut2: 'Con tus monedas compra edificios: comida, premios, juguetes… Cada uno produce monedas solo, ¡incluso cuando no estás jugando! En Mejoras potencias tus toques y, con diamantes 💎, compras accesorios que aumentan la producción de tu gato.',
    tut3T: 'Catnip x{x}', tut3: 'El Catnip multiplica x{x} tu producción y tus toques durante {m}. Se compra con diamantes 💎: úsalo cuando quieras crecer rápido.',
    tut4T: 'Gana diamantes 💎', tut4: 'Juega los minijuegos y gira la ruleta para ganar diamantes (¡y hasta un Catnip gratis!). Con monedas también compras gatos nuevos que producen mucho más.',
    infoWl: 'Adivina la palabra secreta de 6 letras en {n} intentos.|🟩 Verde: la letra está en su lugar.|🟨 Amarilla: está en la palabra, pero en otro lugar.|⬛ Gris: la letra no está en la palabra.|Cuantos menos intentos uses, más 💎 ganas. El botón 💡 Ayuda (con anuncio) revela una letra, y arriba puedes ver las letras que ya descubriste.',
    infoTt: 'Eres el gato 🐱 y juegas contra el ratón 🐭. Se turnan para poner su figura en el tablero.|Gana quien consiga 3 en línea: horizontal, vertical o diagonal.|Ganar da 💎{w}; empatar, 💎{d}.',
    infoC4: 'Toca una columna y una patita deja caer tu ficha 🐱: cae hasta el fondo, o hasta quedar encima de otra ficha (¡la gravedad la baja!). Después juega el ratón 🐭.|Gana quien junte primero 4 fichas en línea: horizontal, vertical o diagonal.|Ganar da 💎{w}; empatar, 💎{d}.',
    infoWs: 'Encuentra las {n} palabras escondidas en el tablero; están en la lista de abajo.|Pueden estar en horizontal, vertical o diagonal, y también al revés.|Arrastra el dedo sobre las letras, de la primera a la última. Al encontrarlas todas ganas 💎{r}.',
    infoDp: 'Eres el gato 🐱 (rosa) y el ratón 🐭 es azul. Une dos puntos vecinos: arrastra de uno a otro, o toca uno y luego el otro.|Si cierras una caja, es tuya y juegas otra vez.|Gana quien cierre más cajas de las 20. Ganar da diamantes 💎; empatar da menos.',
    infoDm: 'Eres el gato 🐱 (abajo) y juegas contra el ratón 🐭. Mueve tus fichas en diagonal, hacia adelante, una casilla.|¡Si puedes saltar sobre una ficha del ratón, tienes que hacerlo! Si tienes varias capturas posibles, tú eliges cuál hacer, pero una vez que empiezas a saltar con una ficha tienes que seguir saltando hasta que ya no pueda.|Al llegar al otro extremo tu ficha se corona 👑: se mueve en diagonal todas las casillas que quiera, también hacia atrás.|Gana quien deja al ratón sin fichas o sin jugadas.|Si el juego se vuelve repetitivo (varias jugadas seguidas sin capturas) puedes pedir tablas 🤝 (el botón aparece solo en ese momento): el ratón acepta si no va ganando. Si la misma posición se repite 3 veces, también es empate.|Ganar da 💎{w}; empatar, 💎{d}.',
    infoSd: 'Rellena la cuadrícula para que cada fila, cada columna y cada cuadro de 3×3 tenga los números del 1 al 9, sin repetir.|Toca una casilla y luego un número. Al tocar un número se marcan todos los iguales del tablero, y los cuadritos de abajo muestran cuántos te faltan de cada uno.|✏️ Notas para anotar posibilidades pequeñas, ⌫ para borrar y ↩ para deshacer.|Tienes derecho a {x} errores: al siguiente pierdes (con un anuncio puedes tener una última oportunidad).|💡 Ayuda (con anuncio, una cada 1 minuto) revela una casilla.|Ganar da 💎{w}, más 💎{e} si terminas sin errores y 💎{h} si no usas ayudas.',
    infoWheel: 'Gira la ruleta gratis una vez al día (se reinicia a las 00:00, mira la cuenta atrás de Reinicio) y gana monedas, 💎 diamantes o incluso un Catnip gratis.|Si quieres girar más veces, puedes ver un anuncio (hasta 3 giros extra al día).',
    infoNameWl: 'Palabra secreta', infoNameTt: 'Triki', infoNameC4: 'Alinea 4', infoNameWs: 'Sopa de letras', infoNameDp: 'Puntos y cajas', infoNameDm: 'Damas', infoNameSd: 'Sudoku', infoNameWheel: 'Ruleta diaria',
    tutMin1: '1 minuto', tutMinN: '{n} minutos'
  });
  Object.assign(I18N.en, {
    tutBtn: '❓ How to play', tutSkip: 'Skip', tutNext: 'Next', tutStart: "Let's play!", infoOk: 'Got it',
    tut1T: 'Tap the cat!', tut1: 'The most important thing: click the cat. Every tap gives you coins to buy better and better things. Tap fast to build combos and earn more.',
    tut2T: 'Buy in the Shop', tut2: 'Spend your coins on buildings: food, treats, toys… Each one makes coins on its own, even while you are away! In Upgrades you boost your taps and, with diamonds 💎, buy accessories that raise your cat\'s production.',
    tut3T: 'Catnip x{x}', tut3: 'Catnip multiplies your production and taps by x{x} for {m}. You buy it with diamonds 💎: use it when you want to grow fast.',
    tut4T: 'Win diamonds 💎', tut4: 'Play the mini-games and spin the wheel to win diamonds (even a free Catnip!). With coins you can also buy new cats that produce much more.',
    infoWl: 'Guess the secret 6-letter word in {n} tries.|🟩 Green: the letter is in the right place.|🟨 Yellow: it is in the word, but somewhere else.|⬛ Grey: the letter is not in the word.|The fewer tries you use, the more 💎 you win. The 💡 Hint button (with an ad) reveals a letter, and at the top you can see the letters you already found.',
    infoTt: 'You are the cat 🐱 and you play against the mouse 🐭. You take turns placing your piece on the board.|Whoever gets 3 in a row wins: horizontal, vertical or diagonal.|Winning gives 💎{w}; a draw gives 💎{d}.',
    infoC4: 'Tap a column and a little paw drops your piece 🐱: it falls to the bottom, or until it lands on top of another piece (gravity pulls it down!). Then the mouse 🐭 plays.|Whoever connects 4 in a row first wins: horizontal, vertical or diagonal.|Winning gives 💎{w}; a draw gives 💎{d}.',
    infoWs: 'Find the {n} hidden words on the board; they are in the list below.|They can be horizontal, vertical or diagonal, and also backwards.|Drag your finger over the letters, from the first to the last. Find them all to win 💎{r}.',
    infoDp: 'You are the cat 🐱 (pink) and the mouse 🐭 is blue. Join two neighbouring dots: drag from one to the other, or tap one and then the other.|If you close a box, it is yours and you play again.|Whoever closes more of the 20 boxes wins. Winning gives diamonds 💎; a draw gives less.',
    infoDm: 'You are the cat 🐱 (bottom) and you play against the mouse 🐭. Move your pieces diagonally forward, one square.|If you can jump over one of the mouse\'s pieces, you must do it! If you have several captures available you choose which one to make, but once a piece starts jumping it must keep jumping until it cannot.|When a piece reaches the far side it is crowned 👑: it can move diagonally as far as it likes, even backwards.|Whoever leaves the mouse with no pieces or no moves wins.|If the game gets repetitive (several moves in a row with no captures) you can offer a draw 🤝 (the button only appears then): the mouse accepts if it is not winning. If the same position appears 3 times, it is also a draw.|Winning gives 💎{w}; a draw gives 💎{d}.',
    infoSd: 'Fill the grid so every row, every column and every 3×3 box has the numbers 1 to 9, with no repeats.|Tap a square and then a number. Tapping a number highlights all the same numbers on the board, and the little squares below show how many you still need of each.|✏️ Notes to jot down small possibilities, ⌫ to erase and ↩ to undo.|You can make {x} mistakes: the next one loses the game (with an ad you can get one last chance).|💡 Hint (with an ad, one every 1 minute) reveals a square.|Winning gives 💎{w}, plus 💎{e} if you finish with no mistakes and 💎{h} if you use no hints.',
    infoWheel: 'Spin the wheel for free once a day (it resets at 00:00, see the Reset countdown) and win coins, 💎 diamonds or even a free Catnip.|If you want more spins, you can watch an ad (up to 3 extra spins a day).',
    infoNameWl: 'Secret Word', infoNameTt: 'Tic-Tac-Toe', infoNameC4: 'Line Up 4', infoNameWs: 'Word Search', infoNameDp: 'Dots & Boxes', infoNameDm: 'Checkers', infoNameSd: 'Sudoku', infoNameWheel: 'Daily Wheel',
    tutMin1: '1 minute', tutMinN: '{n} minutes'
  });

  // ---------- Estilos (se agregan solos)
  const st = document.createElement('style');
  st.textContent = `
#infoOv{position:fixed;inset:0;z-index:150;display:grid;place-items:center;padding:14px;background:#000c}
#infoOv[hidden]{display:none}
#infoOv .ib{position:relative;width:min(92vw,380px);max-height:92dvh;overflow:auto;background:linear-gradient(#2a1f4a,#1a1330);border-radius:24px;padding:18px 16px 16px;text-align:center;box-shadow:0 0 40px #7c5cff88;border:2px solid #ffffff22}
#infoOv .ii{font-size:54px;line-height:1.1}
#infoOv .ii svg{width:72px;height:72px;display:block;margin:0 auto;overflow:visible;filter:drop-shadow(0 3px 0 #0006)}
#infoOv h3{margin:6px 0 8px;font-size:21px;color:#ffd45e}
#infoOv p{margin:8px 4px;font-size:14.5px;line-height:1.35;font-weight:600;color:#ece6ff}
#infoOv .tdots{display:flex;justify-content:center;gap:7px;margin:14px 0 4px}
#infoOv .tdots i{width:9px;height:9px;border-radius:50%;background:#ffffff33}
#infoOv .tdots i.on{background:#ffd45e;box-shadow:0 0 8px #ffd45e}
#infoOv .ia{display:flex;gap:8px;margin-top:14px}
#infoOv .ia button{flex:1;padding:12px 10px;border-radius:14px;font-weight:900;font-size:15px;background:#3a2d55;color:#fff}
#infoOv .ia button.go{background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;box-shadow:0 3px 0 #1a8a66}
.wlbar{gap:8px}.wlbar .wlt{font-size:18px;white-space:nowrap;min-width:0}.wlbar .wlt span{font-size:22px}
.infob{flex:0 0 auto;font:900 18px Georgia,"Times New Roman",serif;font-style:italic;color:#ffd45e;line-height:1}
.infob.inl{width:26px;height:26px;border-radius:50%;background:#ffffff26;margin-left:6px;vertical-align:middle;font-size:16px}
`;
  document.head.appendChild(st);

  // ---------- Ventana de información (propia, queda por encima de todo)
  const ov = document.createElement('div'); ov.id = 'infoOv'; ov.hidden = true; document.body.appendChild(ov);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let tutI = -1;
  const close = () => { tutI = -1; ov.hidden = true; ov.innerHTML = ''; };

  const KEYS = { wl: 'Wl', tt: 'Tt', c4: 'C4', ws: 'Ws', dp: 'Dp', dm: 'Dm', sd: 'Sd', wheel: 'Wheel' };
  // La ruleta siempre se dibuja con el diseño del propio juego (el del botón de la izquierda), nunca con un emoji
  const wheelIcon = () => { const w = document.querySelector('#wheelBtn .wi'); return w ? w.innerHTML : ''; };   // (nunca el emoji de rueda de feria)
  function infoText(key) {
    const L = WS_LEVELS[0] || {};
    const SD = window.SD_CFG || {};
    const v = { n: key === 'wl' ? WL_MAX : L.words, w: key === 'c4' ? C4_WINR : key === 'dm' ? (window.DM_CFG || {}).win : key === 'sd' ? SD.win : TT_WIN, d: key === 'c4' ? C4_DRAWR : key === 'dm' ? (window.DM_CFG || {}).draw : TT_DRAW, r: L.reward, x: SD.errs, e: SD.perfect, h: SD.nohelp };
    return t('info' + KEYS[key], v);
  }
  function showInfo(key) {
    tutI = -1;
    const icon = key === 'wheel' ? wheelIcon() : { wl: '🐱', tt: '🐭', c4: '🔴', ws: '🔍', dp: '🔲', dm: '👑', sd: '🔢' }[key], name = t('infoName' + KEYS[key]);
    ov.innerHTML = `<div class="ib" role="dialog" aria-modal="true"><div class="ii">${icon}</div><h3>${esc(name)}</h3>${infoText(key).split('|').map(l => `<p>${esc(l)}</p>`).join('')}<div class="ia"><button class="go" data-ic="1">${t('infoOk')}</button></div></div>`;
    ov.hidden = false;
  }

  // ---------- Tutorial
  const STEPS = [['🐱', 'tut1'], ['🛒', 'tut2'], ['🌿', 'tut3'], ['wheel', 'tut4']];
  function showTut(i) {
    let trk = ov.querySelector('.trk');
    if (!trk || ov.hidden) {
      const m = Math.max(1, Math.round(NIP_SECONDS / 60)), p = { x: NIP_MULT, m: m === 1 ? t('tutMin1') : t('tutMinN', { n: m }) };
      ov.innerHTML = `<div class="ib tut" role="dialog" aria-modal="true"><div class="trk">${STEPS.map(st => `<div class="tc"><div class="tcin"><div class="ii">${st[0] === 'wheel' ? wheelIcon() : st[0]}</div><h3>${esc(t(st[1] + 'T', p))}</h3><p>${esc(t(st[1], p))}</p></div></div>`).join('')}</div><button class="ar l">‹</button><button class="ar r">›</button><div class="tdots">${STEPS.map(() => '<i></i>').join('')}</div><div class="ia"><button data-ts="1">${t('tutSkip')}</button><button class="go"></button></div></div>`;
      ov.hidden = false; S.tut = 1; save();
      trk = ov.querySelector('.trk');
      trk.addEventListener('scroll', () => paintTut(Math.round(trk.scrollLeft / trk.clientWidth)), { passive: true });
      trk.animate([{ transform: 'translateX(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 450);
    }
    trk.scrollTo({ left: i * trk.clientWidth, behavior: 'smooth' });
    paintTut(i);
  }
  function paintTut(i) {
    tutI = i; const last = i === STEPS.length - 1;
    ov.querySelectorAll('.tdots i').forEach((d, k) => d.classList.toggle('on', k === i));
    const go = ov.querySelector('.go'); go.dataset.tn = i + 1; go.textContent = last ? t('tutStart') : t('tutNext'); go.style.cssText = last ? 'flex:0 0 70%;margin:0 auto' : '';
    ov.querySelector('[data-ts]').style.display = last ? 'none' : 'block';
    const l = ov.querySelector('.ar.l'), r = ov.querySelector('.ar.r');
    l.dataset.tn = i - 1; r.dataset.tn = i + 1; l.style.visibility = i ? 'visible' : 'hidden'; r.style.visibility = last ? 'hidden' : 'visible';
  }

  ov.addEventListener('click', e => {
    if (e.target === ov) return close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ic) return close();
    if (b.dataset.ts) return close();
    if (b.dataset.tn !== undefined) { const n = +b.dataset.tn; if (n < STEPS.length) return showTut(n); close(); coachStart(); }
  });
  document.addEventListener('keydown', e => { if (ov.hidden) return; e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') close(); }, true); // con la ventana abierta no se escribe en el juego

  // ---------- Deslizar entre los pasos del tutorial
  st.textContent += '#infoOv .ib{user-select:none}#infoOv .ib.tut{display:flex;flex-direction:column;height:min(440px,90dvh);overflow:hidden}#infoOv .tcw{flex:1;min-height:0;position:relative;overflow:hidden}#infoOv .tc{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;overflow:auto}#infoOv .ib.tut{position:relative}#infoOv .trk{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;touch-action:pan-x pan-y}#infoOv .trk .tc{position:static;flex:0 0 100%;scroll-snap-align:start;overflow-y:auto;display:flex;flex-direction:column}#infoOv .tcin{margin:auto 0;padding:0 26px}#infoOv .ar{position:absolute;top:40%;width:34px;height:52px;border-radius:12px;background:#ffffff1c;color:#fff;font-size:28px;font-weight:900}#infoOv .ar.l{left:6px}#infoOv .ar.r{right:6px}#coach{position:fixed;inset:0;z-index:140;pointer-events:none}#coach .h{position:fixed;font-size:52px;line-height:1;filter:drop-shadow(0 3px 4px #000a);animation:tapH .8s infinite}@keyframes tapH{50%{transform:translateY(12px) scale(.88)}}#coach .m{position:fixed;left:8%;right:8%;top:34%;padding:10px 12px;border-radius:16px;background:#1a1330ee;border:2px solid #ffd45e;color:#fff;font-weight:800;font-size:14px;text-align:center}#coach button{pointer-events:auto;display:block;margin:6px auto 0;color:#bbaedd;background:none;font-size:12px}';

  // ---------- Manito guía: espera a que el jugador haga cada acción
  Object.assign(I18N.es, { coSkip: 'Cerrar guía',
    co0: '👆 ¡Lo más importante: toca el gato! Cada toque te da monedas. ({n}/10)', co1: 'Con esas monedas compra Comida en la Tienda: produce monedas sola.', co2: 'En Mejoras compra Patitas fuertes: cada toque te dará más.', co3: 'Sigue tocando el gato y, cuando te alcance, compra el Premio. Cada compra produce más.', 'co3.5': 'En Mejoras compra un accesorio con 💎: ¡cada accesorio aumenta +10% la producción de este gato!', co4: 'El Catnip multiplica x{x} tus monedas. ¡Úsalo ahora!', co5: '🎉 ¡Listo! Toca el gato, compra y mejora para conseguir gatos nuevos.', coMore: 'Te faltan monedas: ¡toca el gato!' });
  Object.assign(I18N.en, { coSkip: 'Close guide',
    co0: '👆 Most important: tap the cat! Every tap gives you coins. ({n}/10)', co1: 'Use those coins to buy Food in the Shop: it earns coins on its own.', co2: 'In Upgrades buy Strong Paws: every tap gives you more.', co3: 'Keep tapping the cat and buy the Treat when you can. Each purchase earns more.', 'co3.5': 'In Upgrades buy an accessory with 💎: each accessory raises this cat\'s production by +10%!', co4: 'Catnip multiplies your coins x{x}. Use it now!', co5: '🎉 Done! Tap the cat, buy and upgrade to get new cats.', coMore: 'Not enough coins yet: tap the cat!' });
  const co = document.createElement('div'); co.id = 'coach'; co.hidden = true; document.body.appendChild(co);
  co.innerHTML = '<div class="m"><span></span><button></button></div><div class="h">👆</div>';
  const stl = document.createElement('style'); stl.textContent = '#coach[hidden]{display:none}'; document.head.appendChild(stl);
  let base = null, nipUsed = false, taps = 0, endAt = 0;
  function coachStart() { S.coach = 0; base = null; nipUsed = false; taps = 0; endAt = 0; save(); }
  const stopCoach = () => { S.coach = -1; co.hidden = true; save(); };
  co.querySelector('button').addEventListener('click', stopCoach);
  const nipEl = () => document.querySelector('#nipMain');
  document.addEventListener('pointerdown', e => { if (S.coach === 0 && $('catBtn').contains(e.target)) taps++; }, true);
  document.addEventListener('click', e => { const n = nipEl(); if (S.coach === 4 && n && n.contains(e.target)) nipUsed = true; }, true);
  const seen = el => { if (!el) return false; const r = el.getBoundingClientRect(); if (!r.width) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && el.contains(h); };
  setInterval(() => {
    if (!(S.coach >= 0) || busy()) { co.hidden = true; return; }
    const own = S.own[S.cur];
    if (!base) base = { a: own[0], b: own[1], paw: S.paw };
    const cat = $('catBtn'); let el = cat, key = 'co' + S.coach;
    const buy = (tab, sel) => { const b = document.querySelector(sel); if (!seen(b)) el = document.querySelector('[data-tab="' + tab + '"]'); else if (b.classList.contains('can')) el = b; else { el = cat; if (S.coach !== 3) key = 'coMore'; } };
    if (S.coach === 0 && taps >= 10) S.coach = 1;
    if (S.coach === 1 && own[0] > base.a) S.coach = 2;
    if (S.coach === 2 && (S.paw > base.paw || S.paw >= PAW_MAX)) S.coach = 3;
    const accN = () => Object.values(S.accs || {}).reduce((n, v) => n + (v & 1) + (v >> 1 & 1), 0);
    if (S.coach === 3 && own[1] > base.b) { S.coach = 3.5; base.acc = accN(); }
    if (S.coach === 3.5 && (accN() > base.acc || S.diamonds < 30)) S.coach = 4;
    if (S.coach === 4 && (nipUsed || Date.now() < S.nip.until)) { S.coach = 5; endAt = Date.now() + 6000; }
    if (S.coach > 0 || taps) key = key === 'coMore' ? key : 'co' + S.coach;
    if (S.coach === 1) buy('shop', '[data-b="0"]');
    else if (S.coach === 2) buy('upg', '[data-k="paw"]');
    else if (S.coach === 3) buy('shop', '[data-b="1"]');
    else if (S.coach === 3.5) buy('upg', '[data-acc="0"]');
    else if (S.coach === 4) el = nipEl();
    else if (S.coach === 5 && Date.now() > endAt) return stopCoach();
    const r = el && el.getBoundingClientRect(); if (!r || !r.width) { co.hidden = true; return; }
    co.hidden = false; co.querySelector('span').textContent = t(key, { x: NIP_MULT, n: taps }); co.querySelector('button').textContent = t('coSkip');
    const h = co.querySelector('.h'); h.style.left = Math.min(innerWidth - 55, r.left + r.width / 2 - 18) + 'px'; h.style.top = Math.min(innerHeight - 65, r.top + r.height / 2) + 'px';
  }, 300);

  // ---------- Botones "i" (información) en cada minijuego y en la ruleta
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-info]'); if (b) { e.stopPropagation(); showInfo(b.dataset.info); } }, true);
  [['#wlg', 'wl'], ['#ttg', 'tt'], ['#c4g', 'c4'], ['#wsg', 'ws'], ['#dpg', 'dp'], ['#dmg', 'dm'], ['#sdg', 'sd']].forEach(([sel, key]) => {
    const bar = document.querySelector(sel + ' .wlbar'); if (!bar || bar.querySelector('.infob')) return;
    const b = document.createElement('button'); b.className = 'infob'; b.dataset.info = key; b.setAttribute('aria-label', 'Info'); b.textContent = 'i'; bar.appendChild(b);
  });
  const _renderWheel = renderWheel;
  renderWheel = function () { _renderWheel(); const h = $('mbox').querySelector('h3'); if (h && !h.querySelector('.infob')) h.insertAdjacentHTML('beforeend', '<button class="infob inl" data-info="wheel" aria-label="Info">i</button>'); };

  // ---------- Botón "Cómo jugar" en Ajustes
  $('tab-set').insertAdjacentHTML('afterbegin', '<div class="card"><button class="buy can" id="tutOpen" style="width:100%" data-i18n="tutBtn"></button></div>');
  $('tutOpen').addEventListener('click', () => showTut(0));
  applyI18n();

  // ---------- Primera vez: el tutorial sale solo (esperando a que no haya otra ventana abierta)
  const busy = () => !$('modal').hidden || !ov.hidden || ['wlg', 'ttg', 'c4g', 'wsg', 'dpg', 'dmg', 'sdg'].some(id => { const el = $(id); return el && !el.hidden; }) || document.body.classList.contains('nipwait');
  const timer = setInterval(() => {
    if (typeof S.tut === 'number') return clearInterval(timer);
    if (S.all > 200) { S.tut = 1; save(); return clearInterval(timer); } // partidas ya avanzadas: no se les obliga; pueden verlo en Ajustes
    if (!busy()) { showTut(0); clearInterval(timer); }
  }, 1000);
})();
