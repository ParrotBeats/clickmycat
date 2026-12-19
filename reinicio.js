/* =====================================================================
   PURR TYCOON - REINICIO DIARIO (la única cuenta atrás del juego) y texto de la ruleta
   - Arriba, entre tus monedas y tus diamantes, se ve una cuenta atrás pequeña (sin recuadro) hasta
     las 00:00 de TU hora local (la de tu zona horaria).
     No ocupa lugar en la pantalla: flota en el hueco que dejan las monedas y los diamantes, y se
     acomoda sola (se centra en ese hueco y se achica si hace falta) para no tapar nada.
     Al tocar la "i" se explica todo lo que se reinicia.
   - A las 00:00 se reinician: la RULETA (giro gratis y giros extra), el precio del CATNIP
     (vuelve a su precio inicial), las PARTIDAS de todos los minijuegos (3 gratis cada uno y las
     extra ganadas con anuncios), el día de la racha de PREMIOS DIARIOS y las pausas entre anuncios.
   - La ruleta ya NO se reinicia 24 horas después de usar el giro gratis: ahora también
     se reinicia a las 00:00, como todo lo demás.
   - Se quitan las demás cuentas atrás: la de la ruleta (el botón de la ruleta ahora muestra
     ¡GRATIS! o el precio del giro con diamantes), la de "próximo giro gratis" dentro de la ruleta
     y la de "próximo premio" en Premios diarios.
   - La hora se confirma con el servidor (mover el reloj del celular no sirve para hacer trampa),
     pero el cambio de día es a medianoche de tu zona horaria.
   Este archivo se carga al FINAL (después de tutorial.js). No toques nada aquí.
   ===================================================================== */
(function () {
  // ---------- Textos
  Object.assign(I18N.en, {
    rsLab: 'Reset', rsTitle: 'Daily reset', rsOk: 'Got it', rsNew: '🌅 New day! Wheel, games and Catnip price are back.',
    rsInfo: `A new game day starts at 00:00 your local time. This countdown shows how long is left.|🎡 Wheel: your free spin is back and the extra spins (from ads) start over.|🌿 Catnip: the price goes back to 💎 {c} (it doubles every time you buy one during the day).|🎮 Mini-games: you get your 3 free games back in Secret Word, Tic-Tac-Toe, Line Up 4, Word Search, Dots & Boxes, Checkers and Sudoku, and the extra games from ads start over.|🎁 Daily rewards: the day of your streak changes. If you skip a whole day, the streak goes back to day 1.|📺 Ads: the pauses between ads are short again.|What does NOT reset: your coins, diamonds, cats, buildings, upgrades and Heaven.`
  });
  Object.assign(I18N.es, {
    rsLab: 'Reinicio', rsTitle: 'Reinicio diario', rsOk: 'Entendido', rsNew: '🌅 ¡Nuevo día! Ruleta, partidas y precio del Catnip reiniciados.',
    rsInfo: `A las 00:00 de tu hora local empieza un nuevo día en el juego. Esta cuenta atrás muestra cuánto falta.|🎡 Ruleta: vuelve tu giro gratis y los giros extra (con anuncio) empiezan de cero.|🌿 Catnip: el precio vuelve a 💎 {c} (se duplica cada vez que compras uno en el día).|🎮 Minijuegos: vuelven tus 3 partidas gratis en Palabra secreta, Triki, Alinea 4, Sopa de letras, Puntos y cajas, Damas y Sudoku, y las partidas extra ganadas con anuncios empiezan de cero.|🎁 Premios diarios: cambia el día de tu racha. Si pasas un día entero sin entrar, la racha vuelve al día 1.|📺 Anuncios: las pausas entre anuncios vuelven a ser cortas.|Lo que NO se reinicia: tus monedas, diamantes, gatos, edificios, mejoras y el Cielo.`
  });

  // ---------- Medianoche local
  const dayNum = k => { const p = String(k || '').split('-').map(Number); return p.length === 3 && p.every(isFinite) ? Date.UTC(p[0], p[1] - 1, p[2]) : 0; }; // '2026-12-5' -> número comparable
  const midnightAfter = ms => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); }; // las 00:00 del día siguiente, en la zona horaria del jugador
  const secsLeft = () => { const n = now(); return Math.max(0, Math.floor((midnightAfter(n) - n) / 1000)); };

  // ---------- La ruleta se reinicia a las 00:00 (antes: 24 h después del giro gratis)
  // Truco: el juego calcula "falta = wheelAt + 24 h - ahora", así que se guarda wheelAt = medianoche - 24 h.
  wheelReset = function () {
    const d = S.daily, td = today();
    const stale = S.wheelDay ? dayNum(td) > dayNum(S.wheelDay) : !!(S.wheelAt && dayKey(S.wheelAt) !== td); // partidas guardadas con la regla vieja: si el giro fue de otro día, se reinicia
    if (stale) { d.free = 0; d.adSpins = 0; d.dSpins = 0; d.dbl = 0; }
    if (!S.wheelDay || dayNum(td) > dayNum(S.wheelDay)) S.wheelDay = td; // el día de la ruleta solo avanza, nunca retrocede
    S.wheelAt = d.free >= 1 ? midnightAfter(now()) - WHEEL_MS : 0;
  };

  // ---------- Ruleta diaria: el texto de cada casilla SIEMPRE cabe dentro de su casilla
  // (los premios en monedas pueden ser números muy largos, ej. 1.57Qid: la letra se achica según el largo)
  wheelHTML = function () {
    const n = WSEGS.length, a = 360 / n, W = Math.min(innerWidth * 0.66, 250), R = W / 2 - 6, rr = R * 0.78, arc = 2 * Math.PI * rr / n * 0.74; // ancho útil de una casilla donde va el texto
    const grad = WSEGS.map((_, i) => `${WCOL[i]} ${i * a}deg ${(i + 1) * a}deg`).join(',');
    const labels = WSEGS.map((id, i) => {
      const p = WPRIZES.find(q => q.id === id);
      const num = p.k === 'coins' ? fmt(wAmt[p.id] = prizeCoins(p.m)) : p.k === 'dia' ? String(p.v) : t('free'), ico = p.k === 'coins' ? PC : p.k === 'dia' ? '💎' : '🌿';
      const fs = Math.max(7.5, Math.min(13, arc / (0.66 * num.length)));
      return `<div class="wl" style="--a:${i * a + a / 2}deg"><span style="font-size:${fs.toFixed(1)}px;white-space:nowrap">${ico}<br>${num}</span></div>`;
    }).join('');
    return `<div class="wheel-wrap"><div class="wptr">▼</div><div class="wheel" id="wheel" style="background:conic-gradient(${grad});transform:rotate(${wheelRot}deg)">${labels}</div><div class="whub">🐱</div></div>`;
  };

  // ---------- Estilos (se agregan solos)
  const st = document.createElement('style');
  st.textContent = `
.rswrap{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:3;display:flex;flex-direction:column;align-items:center;gap:0;pointer-events:none;line-height:1.1;text-align:center;text-shadow:0 1px 3px #000,0 0 7px #000a;white-space:nowrap;transform-origin:50% 0}
.rswrap .rst{display:flex;align-items:center;gap:3px;font-size:10px;font-weight:800;color:#ffd45e;letter-spacing:.02em}
.rswrap .rsi{position:relative;pointer-events:auto;width:15px;height:15px;border-radius:50%;background:#ffffff22;color:#ffd45e;font:900 11px Georgia,"Times New Roman",serif;font-style:italic;line-height:1;display:grid;place-items:center;padding:0;text-shadow:none}
.rswrap .rsi::after{content:"";position:absolute;inset:-9px}
.rswrap b{font-size:13px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.02em;color:#fff}
.rswrap.warn b{color:#ffb52e}
.rswrap.hot b{color:#ff8fb0;animation:rspulse 1s ease-in-out infinite}
@keyframes rspulse{50%{opacity:.6}}
@media (prefers-reduced-motion:reduce){.rswrap.hot b{animation:none}}
/* Las demás cuentas atrás se quitan: esta es la única */
#wNext{display:none!important}
.dnext{display:none!important}
#nipReset{display:none!important}
#rsOv{position:fixed;inset:0;z-index:150;display:grid;place-items:center;padding:14px;background:#000c}
#rsOv[hidden]{display:none}
#rsOv .ib{position:relative;width:min(92vw,380px);max-height:92dvh;overflow:auto;background:linear-gradient(#2a1f4a,#1a1330);border-radius:24px;padding:18px 16px 16px;text-align:center;box-shadow:0 0 40px #7c5cff88;border:2px solid #ffffff22}
#rsOv .ii{font-size:48px;line-height:1.1}
#rsOv h3{margin:6px 0 8px;font-size:21px;color:#ffd45e}
#rsOv .tm{display:inline-block;margin:2px 0 6px;padding:4px 14px;border-radius:99px;background:#2b2147;box-shadow:0 0 0 2px #7c5cff77;font-size:22px;font-weight:900;font-variant-numeric:tabular-nums;color:#fff}
#rsOv p{margin:8px 4px;font-size:14px;line-height:1.35;font-weight:600;color:#ece6ff;text-align:left}
#rsOv p:first-of-type{text-align:center}
#rsOv .rsw svg{width:22px;height:22px;display:inline-block;vertical-align:-5px;margin-right:6px;overflow:visible}
#rsOv .ia{display:flex;margin-top:14px}
#rsOv .ia button{flex:1;padding:12px 10px;border-radius:14px;font-weight:900;font-size:15px;background:linear-gradient(90deg,#35d6a0,#7cf0c9);color:#05261c;box-shadow:0 3px 0 #1a8a66}
`;
  document.head.appendChild(st);

  // ---------- La cuenta atrás, entre las monedas y los diamantes (flota: no empuja ni achica nada)
  const wrap = document.createElement('div'); wrap.className = 'rswrap'; wrap.id = 'rsWrap';
  wrap.innerHTML = '<span class="rst"><span id="rsLab"></span><button class="rsi" id="rsI" aria-label="Info">i</button></span><b id="rsTime">00:00:00</b>';
  document.querySelector('.hud').appendChild(wrap);

  // Se coloca en el centro del hueco entre el número de monedas y el botón de diamantes; si el hueco es chico, se achica un poco
  let placeKey = '';
  function place() {
    const hud = document.querySelector('.hud'), hr = hud.getBoundingClientRect(), c = $('coins').getBoundingClientRect(), d = $('diaBtn').getBoundingClientRect();
    const key = [Math.round(c.right), Math.round(d.left), Math.round(hr.left), lang].join('|'); if (key === placeKey) return; placeKey = key;
    const l = c.right + 6, r = d.left - 6, w = wrap.offsetWidth || 70, avail = r - l;
    let k = Math.max(0.7, Math.min(1, avail / w)); if (!isFinite(k)) k = 1;
    wrap.style.left = ((l + r) / 2 - hr.left) + 'px'; wrap.style.transform = `translateX(-50%) scale(${k.toFixed(2)})`;
  }

  const p2 = v => String(v).padStart(2, '0');
  let lastDay = today(), lastTxt = '', lastLang = '';
  function tick() {
    const rs = secsLeft(), txt = `${p2(Math.floor(rs / 3600))}:${p2(Math.floor(rs % 3600 / 60))}:${p2(rs % 60)}`;
    if (lang !== lastLang) { lastLang = lang; $('rsLab').textContent = t('rsLab'); placeKey = ''; }
    if (txt !== lastTxt) {                                                   // solo se escribe cuando cambia el segundo (menos trabajo para el celular)
      lastTxt = txt; $('rsTime').textContent = txt;
      wrap.classList.toggle('warn', rs < 3600 && rs >= 600); wrap.classList.toggle('hot', rs < 600);
      const ov = $('rsOv'); if (ov && !ov.hidden) { const m = ov.querySelector('.tm'); if (m) m.textContent = txt; }
    }
    place();
    const td = today();
    if (td !== lastDay) {
      const fwd = dayNum(td) > dayNum(lastDay); lastDay = td;                // solo avisa si el día AVANZÓ (pasó la medianoche con el juego abierto); si la hora del servidor hizo un salto hacia atrás, no hace nada
      if (fwd) { try { dailyReset(); renderAll(); toast(t('rsNew')); confetti(); } catch (e) {} }
    }
  }
  tick(); setInterval(tick, 500);
  window.addEventListener('resize', () => { placeKey = ''; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { placeKey = ''; tick(); } });

  // ---------- Ventana de información
  const ov = document.createElement('div'); ov.id = 'rsOv'; ov.hidden = true; document.body.appendChild(ov);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const close = () => { ov.hidden = true; ov.innerHTML = ''; };
  // La ruleta SIEMPRE con el dibujo del juego (el del botón de la ruleta), nunca con el emoji de rueda de feria
  const wheelSvg = () => { const w = document.querySelector('#wheelBtn .wi'); return w ? w.innerHTML : ''; };
  function openInfo() {
    ov.innerHTML = `<div class="ib" role="dialog" aria-modal="true"><div class="ii">⏳</div><h3>${esc(t('rsTitle'))}</h3><div class="tm">${esc($('rsTime').textContent)}</div>${t('rsInfo', { c: NIP_BASE_PRICE }).split('|').map(l => l.indexOf('🎡') === 0 ? `<p><span class="rsw">${wheelSvg()}</span>${esc(l.slice(2).trim())}</p>` : `<p>${esc(l)}</p>`).join('')}<div class="ia"><button data-rc="1">${esc(t('rsOk'))}</button></div></div>`;
    ov.hidden = false;
  }
  $('rsI').addEventListener('click', e => { e.stopPropagation(); openInfo(); });
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-rc]')) close(); });
  document.addEventListener('keydown', e => { if (!ov.hidden && (e.key === 'Escape' || e.key === 'Enter')) { e.stopPropagation(); close(); } }, true);

  renderAll();
})();
