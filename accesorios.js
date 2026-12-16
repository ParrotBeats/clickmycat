/* Click My Cat - accesorios, siluetas, corona pendiente y lluvia de monedas del Catnip. Cargar al final. */
(function () {
  const PRICE = 30, P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const L = (d, c, w) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
  // [español, inglés, dibujo] : primero cabeza, después cuerpo. Ningún diseño se repite.
  const A = [
    [['Diadema estrella', 'Star headband', L('M58 62Q100 26 142 62', '#8b5cf6', 6) + P('M100 22l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z', '#ffd34d')], ['Pañoleta de lunares', 'Dotted bandana', P('M62 140q38 14 76 0l-38 38z', '#e8505b') + C(86, 148, 3, '#fff') + C(100, 162, 3, '#fff') + C(114, 148, 3, '#fff')]],
    [['Gorro con pompón', 'Pompom beanie', P('M58 58Q62 18 100 18t42 40Z', '#3aa7a0') + P('M56 52h88v12H56z', '#e9f7f5') + C(100, 14, 10, '#fff')], ['Collar con placa', 'Name tag collar', L('M64 141q36 20 72 0', '#2f6fdd', 7) + P('M90 154h20v10l-10 9-10-9z', '#ffd34d')]],
    [['Sombrero de paja', 'Straw hat', '<ellipse cx="100" cy="52" rx="62" ry="12" fill="#e8c46a"/>' + P('M70 50q2-32 30-32t30 32z', '#f2d58a') + L('M72 44h56', '#b5523b', 7)], ['Bufanda a rayas', 'Striped scarf', L('M62 142q38 20 76 0', '#f08a24', 14) + L('M122 152v28', '#f08a24', 15) + L('M118 164h9M118 174h9M82 148l-3 7M104 153v7', '#fff', 4)]],
    [['Audífonos', 'Headphones', L('M46 92Q46 34 100 34t54 58', '#30343f', 8) + P('M34 80h18v36H34zM148 80h18v36h-18z', '#22c1c3', 'rx="8"')], ['Corbatín dorado', 'Golden bow tie', P('M100 154l-22-12v26zM100 154l22-12v26z', '#f5b301') + C(100, 154, 6, '#8a5a00')]],
    [['Corona de flores', 'Flower crown', L('M60 58Q100 34 140 58', '#4f9d4a', 5) + [[64, 55, '#ff8fb1'], [82, 46, '#fff'], [100, 43, '#ffd34d'], [118, 46, '#b08cff'], [136, 55, '#ff8a5c']].map(a => C(a[0], a[1], 9, a[2]) + C(a[0], a[1], 3, '#7a4a00')).join('')], ['Camiseta con corazón', 'Heart T-shirt', P('M66 144q34 16 68 0l16 20-14 8-4-6v22H68v-22l-4 6-14-8z', '#6c5ce7') + P('M100 182l-11-11q-4-9 5-9 4 0 6 4 2-4 6-4 9 0 5 9z', '#ff9ec4')]],
    [['Sombrero de copa', 'Top hat', P('M76 6h48v42H76z', '#23202b') + P('M60 46h80v9H60z', '#23202b') + P('M76 34h48v9H76z', '#c0392b')], ['Corbata', 'Necktie', P('M92 142h16l-4 10 8 28-12 12-12-12 8-28z', '#14845c') + L('M94 164l12-6M93 176l14-7', '#bdf5dc', 3)]],
    [['Gorro de chef', 'Chef hat', C(80, 26, 17, '#fff') + C(120, 26, 17, '#fff') + C(100, 16, 20, '#fff') + P('M74 28h52v26H74z', '#fff', 'stroke="#ddd"')], ['Collar de perlas', 'Pearl necklace', [66, 77, 88, 100, 112, 123, 134].map((x, k) => C(x, [142, 148, 152, 154, 152, 148, 142][k], 6, '#f7c6e0" stroke="#8e5aa8')).join('')]],
    [['Gorra deportiva', 'Sports cap', P('M62 56q0-34 38-34t38 34z', '#d63c3c') + P('M118 50q40-4 46 10-26 6-48-1z', '#8f2222') + C(100, 23, 5, '#fff')], ['Capa de héroe', 'Hero cape', P('M68 142q-32 22-34 54l30-10 6-30zM132 142q32 22 34 54l-30-10-6-30z', '#c81d4e') + L('M68 143q32 14 64 0', '#8d1236', 6) + C(100, 151, 7, '#ffd34d')]],
    [['Boina', 'Beret', '<ellipse cx="92" cy="44" rx="42" ry="17" fill="#7b2d43" transform="rotate(-10 92 44)"/>' + L('M90 28l-3-10', '#7b2d43', 5)], ['Babero de pececito', 'Fish bib', P('M70 142q30 12 60 0 4 44-30 44t-30-44z', '#bfe6ff') + P('M84 164q14-14 28 0-14 14-28 0zM112 164l10-8v16z', '#2a7fc0')]],
    [['Moño de lunares', 'Polka bow', P('M100 46L68 28q-8 18 0 36zM100 46l32-18q8 18 0 36z', '#ff5c9a') + C(76, 40, 3, '#fff') + C(78, 54, 3, '#fff') + C(124, 40, 3, '#fff') + C(122, 54, 3, '#fff') + C(100, 46, 9, '#d92c70')], ['Medalla', 'Medal', L('M74 142l26 26 26-26', '#3566d6', 8) + C(100, 176, 13, '#ffd34d') + C(100, 176, 6, '#e5a400')]]
  ];
  const st = document.createElement('style');
  st.textContent = `.sil{opacity:.5}.sil *{fill:#1a1330!important;stroke:#ffd45e!important;stroke-width:2!important;stroke-dasharray:4 3}
.pi.gh{filter:grayscale(1) brightness(2)!important;opacity:.22;animation:none}
.chip .crown.pend,[data-cat] .crown.pend{filter:grayscale(1) brightness(1.6);opacity:.55}
[data-cat]{position:relative}
#crain{position:absolute;inset:0;pointer-events:none;overflow:hidden}#crain span{position:absolute;top:-40px}#crain svg{width:100%;height:100%}
body.catnip #bg{visibility:hidden}
.accrow{animation:accin .35s ease-out}@keyframes accin{from{opacity:0;transform:translateY(8px)}}`;
  document.head.appendChild(st);

  // Partidas avanzadas: los gatos que ya tenían reciben sus accesorios gratis
  const accs = () => { if (!S.accs) { S.accs = {}; if (S.all > 200) S.cats.forEach((on, i) => { if (on && i < A.length) S.accs[i] = 3; }); } return S.accs; };
  const has = (i, k) => (accs()[i] || 0) >> k & 1;
  window.accDone = i => i >= A.length || accs()[i] === 3;
  A.forEach((_, i) => { if (CATS[i].o.custom !== 'tiberio') CATS[i].o.acc = null; });
  const _cat = catSVG;
  catSVG = function (i) {
    let s = _cat(i); if (!A[i]) return s;
    const g = [1, 0].map(k => `<g class="${has(i, k) ? '' : 'sil'}">${A[i][k][2]}</g>`).join('');
    return s.replace(/<\/svg>\s*$/, g + '</svg>');
  };

  // Accesorios en Mejoras; las mejoras de toque al máximo quedan debajo de todo
  const _upg = renderUpg;
  renderUpg = function () {
    _upg(); const i = S.cur; if (isPv() || !A[i]) return;
    const es = S.lang === 'es';
    const h = [0, 1].map(k => `<div class="row accrow"><span class="ico">${k ? '🎀' : '🎩'}</span><div class="info"><b>${A[i][k][es ? 0 : 1]}</b><small>${es ? '+10% de producción de este gato' : '+10% production for this cat'}</small></div><button class="buy ${!has(i, k) && S.diamonds >= PRICE ? 'can' : ''}" data-acc="${k}">${has(i, k) ? '✓' : '💎 ' + PRICE}</button></div>`).join('');
    const max = [...$('tab-upg').querySelectorAll('.row')].find(r => r.textContent.includes('MAX'));
    max ? max.insertAdjacentHTML('beforebegin', h) : $('tab-upg').insertAdjacentHTML('beforeend', h);
  };
  $('tab-upg').addEventListener('click', e => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    const i = S.cur, k = +b.dataset.acc; if (has(i, k)) return;
    if (S.diamonds < PRICE) return toast(S.lang === 'es' ? 'Te faltan diamantes 💎' : 'Not enough diamonds 💎');
    S.diamonds -= PRICE; accs()[i] = (accs()[i] || 0) | 1 << k; Snd.cash(); recalc(); renderAll(); save(true);
    $('catBtn').animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 500);
  });
  const _rc = renderCat;
  renderCat = function () { _rc(); renderUpg(); };
  document.querySelector('[data-tab="upg"]').addEventListener('click', () => renderUpg());

  // Pirámides: lo que falta se ve como silueta
  renderPile = function () {
    const done = [];
    $('pile').innerHTML = isPv() ? '' : BUILDINGS.map((b, j) => {
      const n = Math.min(S.own[S.cur][j], 10), rows = [0, 1, 2, 3].map(r => `<div class="prow">${SLOTS.map((q, k) => q.r === r ? `<span class="pi ${k < n ? '' : 'gh'}" style="--x:${q.x};--r:${r}">${b.e}</span>` : '').join('')}</div>`).join('');
      return `<div class="pyr${n >= 10 ? ' full' : ''}" data-pg="${j}" style="left:${PILE_X[j]}%">${rows}${n >= 10 ? '<span class="pstar">⭐</span>' : ''}</div>`;
    }).join('');
  };

  // Corona gris = todavía falta conseguirla (tira y menú de gatos)
  setInterval(() => document.querySelectorAll('[data-cat]').forEach(c => {
    if (S.cats[+c.dataset.cat] && !c.querySelector('.crown')) c.insertAdjacentHTML('beforeend', '<i class="crown pend">👑</i>');
  }), 500);

  // Catnip: se oculta el fondo que sube y llueven monedas
  const rain = document.createElement('div'); rain.id = 'crain'; $('bg').after(rain);
  setInterval(() => {
    const on = Date.now() < S.nip.until; document.body.classList.toggle('catnip', on);
    if (!on) { if (rain.firstChild) rain.textContent = ''; return; }
    if (document.hidden || rain.childElementCount > 70) return;
    const c = document.createElement('span'), z = 16 + Math.random() * 22; c.innerHTML = PC;
    c.style.cssText = `left:${Math.random() * 96}%;width:${z}px;height:${z}px`; rain.appendChild(c);
    c.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${innerHeight + 90}px) rotate(${Math.random() * 360}deg)` }], 1300 + Math.random() * 1200).onfinish = () => c.remove();
  }, 70);

  recalc(); renderAll();
})();
