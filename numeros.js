/* =====================================================================
   PURR TYCOON - Números más fáciles de entender (solo visual, NO cambia la economía)
   1) Ajustes: elegir notación de números  ->  Abreviada (1.5M)  o  Científica (1.5e6)
   2) Letreros de hito en palabras completas al superar 1 millón, mil millones, 1 billón...
      (una sola vez por hito, estilo urbano)
   3) Tocar las monedas arriba (HUD) muestra el número escrito con palabras.
   Este archivo se carga DESPUÉS de app.js. No toques nada aquí.
   ===================================================================== */
(function () {
  const fmtAbbr = fmt; // formato original del juego (K, M, B, T, Qa...)

  // ---------- Preferencia de notación (se guarda aparte: no se borra al reiniciar progreso)
  const NKEY = 'purr_notation';
  let notation = 'abbr';
  try { if (localStorage.getItem(NKEY) === 'sci') notation = 'sci'; } catch (e) {}

  function sci(n) {
    if (!isFinite(n) || n < 1000) return fmtAbbr(n);
    let e = Math.floor(Math.log10(n)), r = +(n / Math.pow(10, e)).toFixed(2);
    if (r >= 10) { r = 1; e++; }
    return r + 'e' + e;
  }
  fmt = function (n) { return notation === 'sci' ? sci(n) : fmtAbbr(n); };

  // ---------- Números en palabras (español: escala larga correcta; inglés: escala corta)
  const EN = ['million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion', 'undecillion', 'duodecillion', 'tredecillion', 'quattuordecillion', 'quindecillion', 'sexdecillion', 'septendecillion', 'octodecillion', 'novemdecillion', 'vigintillion'];
  const ES = ['millón', 'billón', 'trillón', 'cuatrillón', 'quintillón', 'sextillón', 'septillón', 'octillón', 'nonillón', 'decillón'];
  const plural = s => s.replace(/ón$/, 'ones');

  // e = grupos de 3 ceros (1 = mil, 2 = millón, 3 = mil millones...). one = mantisa exactamente 1
  function groupName(e, one) {
    if (lang === 'es') {
      if (e === 1) return 'mil';
      if (e % 2 === 0) { const b = ES[e / 2 - 1]; return one ? b : plural(b); }
      return 'mil ' + plural(ES[(e - 3) / 2]);
    }
    return e === 1 ? 'thousand' : EN[e - 2];
  }
  function words(n) {
    if (!isFinite(n) || n < 1000) return fmtAbbr(n);
    const e = Math.floor(Math.log10(n) / 3);
    if (e > 21) return sci(n);
    const m = n / Math.pow(1000, e), mv = m < 10 ? +m.toFixed(2) : m < 100 ? +m.toFixed(1) : Math.floor(m), one = mv === 1;
    const name = groupName(e, one);
    if (lang === 'es') {
      if (one && e % 2 === 1) return name;                 // "mil", "mil millones"
      return (one && e % 2 === 0 ? 'un' : mv) + ' ' + name; // "un millón", "4.52 billones"
    }
    return mv + ' ' + name;
  }

  // ---------- Estilos
  const st = document.createElement('style');
  st.textContent = `
.hud-left{cursor:pointer}
#hitoBox{position:fixed;left:0;right:0;top:13dvh;z-index:135;display:flex;justify-content:center;padding:0 4vw;pointer-events:none}
#hitoBox .hb{--r:-2deg;display:flex;flex-direction:column;align-items:center;text-align:center;width:min(68vw,280px);background:#ffe600;color:#111;border:3px solid #111;padding:0 0 6px;box-shadow:4px 4px 0 #111,4px 4px 0 2px #ff2e93;overflow:hidden;text-transform:uppercase;font-family:Impact,Haettenschweiler,"Arial Black","Arial Narrow Bold",sans-serif;line-height:.98;transform:rotate(var(--r));animation:hbin .3s cubic-bezier(.2,1.5,.4,1) both,hbout .45s ease-in 2.8s forwards}
#hitoBox .tape{display:block;align-self:stretch;height:8px;background:repeating-linear-gradient(-45deg,#111 0 8px,#ff2e93 8px 16px)}
#hitoBox .tape:last-child{margin-top:6px;margin-bottom:-6px}
#hitoBox .h0{font-size:min(4vw,15px);background:#111;color:#ffe600;padding:2px 10px;margin-top:6px;letter-spacing:.08em}
#hitoBox .h1{font-size:min(7.2vw,30px);margin-top:5px;letter-spacing:.02em;text-shadow:2px 2px 0 #ff2e93;padding:0 8px}
#hitoBox .h2{font-family:"Arial Black",Impact,sans-serif;font-size:9.5px;letter-spacing:.08em;margin-top:5px;padding:0 8px}
@keyframes hbin{from{opacity:0;transform:scale(1.5) rotate(var(--r))}to{opacity:1;transform:scale(1) rotate(var(--r))}}
@keyframes hbout{to{opacity:0;transform:scale(.85) rotate(var(--r));filter:blur(5px)}}
`;
  document.head.appendChild(st);

  // ---------- Ajustes: selector de notación
  $('sndChk').closest('label').insertAdjacentHTML('afterend',
    '<label class="row-l"><span id="notLab"></span><select id="notSel" style="width:55%"></select></label><small class="adnote" id="notHint" style="margin-top:0;font-size:11px"></small>');
  let shownLang = '';
  function labels() {
    shownLang = lang; const es = lang === 'es';
    $('notLab').textContent = es ? 'Notación de números' : 'Number notation';
    $('notSel').innerHTML = `<option value="abbr">${es ? 'Abreviada (1.5M)' : 'Short (1.5M)'}</option><option value="sci">${es ? 'Científica (1.5e6)' : 'Scientific (1.5e6)'}</option>`;
    $('notSel').value = notation;
    $('notHint').textContent = es ? 'Toca tus monedas, arriba, para ver el número escrito con palabras.' : 'Tap your coins at the top to see the number written out in words.';
  }
  labels();
  $('notSel').addEventListener('change', e => {
    notation = e.target.value === 'sci' ? 'sci' : 'abbr';
    try { localStorage.setItem(NKEY, notation); } catch (x) {}
    renderAll();
  });

  // ---------- Tocar las monedas -> número en palabras
  document.querySelector('.hud-left').addEventListener('click', () => {
    const es = lang === 'es', prod = base * mult();
    toast(`${es ? 'Monedas' : 'Coins'}: ${words(S.coins)} · ${es ? 'Producción' : 'Production'}: ${words(prod)}/s`);
  });

  // ---------- Letreros de hito (1 millón, 1,000 millones, 1 billón...)
  const hitoIdx = all => all >= 1e6 ? Math.min(19, Math.floor((Math.log10(all) - 6) / 3 + 1e-9)) : -1; // 0 = 1e6 ... 19 = 1e63
  function hitoWord(k) {
    const e = 2 + k; // grupos de 3 ceros
    if (lang === 'es') return (e % 2 === 0 ? 'un ' : '') + groupName(e, true);
    return 'one ' + groupName(e, true);
  }
  const hbox = document.createElement('div'); hbox.id = 'hitoBox'; hbox.hidden = true; document.body.appendChild(hbox);
  let hitoT = 0;
  function showHito(k) {
    const es = lang === 'es';
    hbox.innerHTML = `<div class="hb"><i class="tape"></i><div class="h0">${es ? '¡Nuevo hito!' : 'New milestone!'}</div><div class="h1">${hitoWord(k)}</div><div class="h2">${es ? 'de monedas ganadas en total' : 'coins earned in total'}</div><i class="tape"></i></div>`;
    hbox.hidden = false; clearTimeout(hitoT); hitoT = setTimeout(() => { hbox.hidden = true; hbox.innerHTML = ''; }, 3300);
    try { Snd.fanfare(); confetti(); } catch (e) {}
  }
  const busy = () => document.body.classList.contains('nipwait') || (document.getElementById('nipCount') && !document.getElementById('nipCount').hidden) || !$('asc').hidden || !hbox.hidden;

  setInterval(() => {
    if (lang !== shownLang) labels();
    if (typeof S.hitos !== 'number') { S.hitos = hitoIdx(S.all); return; } // partida nueva o antigua: se marcan en silencio los hitos ya superados
    const k = hitoIdx(S.all);
    if (k > S.hitos && !busy()) { S.hitos = k; save(); showHito(k); }
  }, 500);
})();
