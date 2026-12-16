/* Click My Cat - accesorios, siluetas, corona pendiente y lluvia de monedas del Catnip. Cargar al final. */
(function () {
  const PRICE = 30, P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const L = (d, c, w) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
  // [español, inglés, dibujo] : primero cabeza, después cuerpo. Ningún diseño se repite.
  const A = [
    [['Diadema estrella', 'Star headband', L('M58 62Q100 26 142 62', '#8b5cf6', 6) + P('M100 22l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z', '#ffd34d')], ['Pañoleta de lunares', 'Dotted bandana', P('M62 140q38 14 76 0l-38 38z', '#e8505b') + C(86, 153, 3, '#fff') + C(100, 165, 3, '#fff') + C(114, 153, 3, '#fff')]],
    [['Gorro con pompón', 'Pompom beanie', P('M58 58Q62 18 100 18t42 40Z', '#3aa7a0') + P('M56 52h88v12H56z', '#e9f7f5') + C(100, 14, 10, '#fff')], ['Collar con placa', 'Name tag collar', L('M64 141q36 20 72 0', '#2f6fdd', 7) + P('M90 154h20v10l-10 9-10-9z', '#ffd34d')]],
    [['Sombrero de paja', 'Straw hat', '<ellipse cx="100" cy="52" rx="62" ry="12" fill="#e8c46a"/>' + P('M70 50q2-32 30-32t30 32z', '#f2d58a') + L('M72 44h56', '#b5523b', 7)], ['Bufanda a rayas', 'Striped scarf', L('M62 142q38 20 76 0', '#f08a24', 14) + L('M122 152v28', '#f08a24', 15) + L('M117 165h10M117 174h10M82 147l-1 6M100 149v6', '#fff', 4)]],
    [['Audífonos', 'Headphones', L('M46 92Q46 34 100 34t54 58', '#30343f', 8) + P('M34 80h18v36H34zM148 80h18v36h-18z', '#22c1c3', 'rx="8"')], ['Corbatín dorado', 'Golden bow tie', P('M100 154l-22-12v26zM100 154l22-12v26z', '#f5b301') + C(100, 154, 6, '#8a5a00')]],
    [['Corona de flores', 'Flower crown', L('M60 58Q100 34 140 58', '#4f9d4a', 5) + [[64, 55, '#ff8fb1'], [82, 46, '#fff'], [100, 43, '#ffd34d'], [118, 46, '#b08cff'], [136, 55, '#ff8a5c']].map(a => C(a[0], a[1], 9, a[2]) + C(a[0], a[1], 3, '#7a4a00')).join('')], ['Camiseta con corazón', 'Heart T-shirt', P('M58 137Q100 166 142 137C152 144 156 152 156 161C155 173 149 181 141 187Q100 207 59 187C51 181 45 173 44 161C44 152 48 144 58 137Z', '#6c5ce7') + L('M58 137Q100 166 142 137', '#b7adff', 5) + L('M59 186Q100 205 141 186', '#4b3bbf', 4) + P('M100 174C86 165 87 155 94 155Q98 155 100 159Q102 155 106 155C113 155 114 165 100 174Z', '#ff9ec4')]],
    [['Sombrero de copa', 'Top hat', P('M76 6h48v42H76z', '#23202b') + P('M60 46h80v9H60z', '#23202b') + P('M76 34h48v9H76z', '#c0392b')], ['Corbata', 'Necktie', P('M92 142h16l-4 10 8 28-12 12-12-12 8-28z', '#14845c') + L('M94 164l12-6M93 176l14-7', '#bdf5dc', 3)]],
    [['Gorro de chef', 'Chef hat', [[78, 28, 18], [122, 28, 18], [100, 16, 21]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="#fff" stroke="#b9b3cc" stroke-width="3"/>`).join('') + P('M72 30h56v26q-28 8-56 0z', '#fff', 'stroke="#b9b3cc" stroke-width="3"') + L('M73 45q27 8 54 0M88 31v9M112 31v9', '#b9b3cc', 3)], ['Collar de perlas', 'Pearl necklace', [66, 77, 88, 100, 112, 123, 134].map((x, k) => C(x, [142, 148, 152, 154, 152, 148, 142][k], 6, '#f7c6e0" stroke="#8e5aa8')).join('')]],
    [['Gorra deportiva', 'Sports cap', P('M62 56q0-34 38-34t38 34z', '#d63c3c') + P('M118 50q40-4 46 10-26 6-48-1z', '#8f2222') + C(100, 23, 5, '#fff')], ['Capa de héroe', 'Hero cape', L('M68 143q32 18 64 0', '#8d1236', 9) + C(100, 153, 9, '#ffd34d') + C(100, 153, 4, '#c81d4e'), P('M68 132Q28 148 10 196Q28 186 40 199Q58 188 74 200Q100 190 126 200Q142 188 160 199Q172 186 190 196Q172 148 132 132Z', '#d61f52', 'stroke="#8d1236" stroke-width="4" stroke-linejoin="round"')]],
    [['Boina', 'Beret', '<ellipse cx="92" cy="44" rx="42" ry="17" fill="#7b2d43" transform="rotate(-10 92 44)"/>' + L('M90 28l-3-10', '#7b2d43', 5)], ['Babero de pececito', 'Fish bib', P('M68 144Q100 164 132 144Q150 190 100 195Q50 190 68 144Z', '#fff', 'stroke="#ff5c8a" stroke-width="6"') + P('M68 144l-18-8 4 18zM132 144l18-8-4 18z', '#ff5c8a') + C(68, 144, 6, '#d92c70') + C(132, 144, 6, '#d92c70') + P('M80 174q16-18 34 0-18 18-34 0zM112 174l13-11v22z', '#2a9fd6') + C(89, 172, 2.5, '#fff')]],
    [['Moño de lunares', 'Polka bow', P('M100 46L68 28q-8 18 0 36zM100 46l32-18q8 18 0 36z', '#ff5c9a') + C(76, 40, 3, '#fff') + C(78, 54, 3, '#fff') + C(124, 40, 3, '#fff') + C(122, 54, 3, '#fff') + C(100, 46, 9, '#d92c70')], ['Medalla', 'Medal', L('M72 144L100 162', '#3566d6', 9) + L('M128 144L100 162', '#e5484d', 9) + C(100, 167, 13, '#ffd34d') + C(100, 167, 9, '#e5a400') + P('M100 159l2 6h6l-5 4 2 6-5-4-5 4 2-6-5-4h6z', '#fff3b0')]]
  ];
  const st = document.createElement('style');
  st.textContent = `.sil{opacity:.5}.sil *{fill:#1a1330!important;stroke:#ffd45e!important;stroke-width:2!important;stroke-dasharray:4 3}
.pi.gh{filter:grayscale(1) brightness(2)!important;opacity:.22;animation:none}
.hc{position:relative;display:inline-block;font-style:normal;animation:accin .4s ease-out}.hc b{display:block;font-weight:400}.hc b:first-child{filter:grayscale(1);opacity:.4}
.hc .l,.hc .r{position:absolute;inset:0;filter:drop-shadow(0 0 4px #ffd45e)}.hc .l{clip-path:inset(-4px 50% -4px -4px)}.hc .r{clip-path:inset(-4px -4px -4px 50%)}
#catName .crown{margin-right:5px;display:inline-block;vertical-align:middle}
[data-cat]{position:relative}
#crain{position:absolute;inset:0;pointer-events:none;overflow:hidden}#crain span{position:absolute;top:-40px}#crain .pc{font-size:44px}
body.catnip #bg{visibility:hidden}
.accrow{animation:accin .35s ease-out}@keyframes accin{from{opacity:0;transform:translateY(8px)}}`;
  document.head.appendChild(st);

  // Partidas avanzadas: los gatos que ya tenían reciben sus accesorios gratis
  const accs = () => { if (!S.accs) { S.accs = {}; if (S.all > 200) S.cats.forEach((on, i) => { if (on && i < A.length) S.accs[i] = 3; }); } return S.accs; };
  const has = (i, k) => (accs()[i] || 0) >> k & 1;
  window.accDone = i => i >= A.length || accs()[i] === 3;
  const tag = (i, k, d) => `<g class="${has(i, k) ? '' : 'sil'}">${d}</g>`;
  A.forEach((_, i) => { if (CATS[i].o.custom !== 'tiberio') CATS[i].o.acc = null; });
  const _cat = catSVG;
  catSVG = function (i) {
    let s = _cat(i); if (!A[i]) return s;
    const [head, body] = A[i];
    if (body[3]) s = s.replace(/(<svg[^>]*>)/, (m) => m + tag(i, 1, body[3]));   // lo que va detrás del gato (la capa)
    let g = tag(i, 1, body[2]);
    if (body[1] === 'Heart T-shirt') { const c = CATS[i].o; g += pawsFor(CATS[i].fur, c.mc || '#3d2547', c.mark); } // las patas van delante de la camisa
    return s.replace(/<\/svg>\s*$/, g + tag(i, 0, head[2]) + '</svg>');
  };
  // Ícono de Mejoras: el mismo accesorio que se va a poner el gato
  const icon = (i, k) => `<svg viewBox="${k ? '10 130 180 72' : '30 -6 140 100'}" style="width:46px;height:40px">${(A[i][k][3] || '') + A[i][k][2]}</svg>`;

  // Accesorios en Mejoras; las mejoras de toque al máximo quedan debajo de todo
  const _upg = renderUpg;
  renderUpg = function () {
    _upg(); const i = S.cur; if (isPv() || !A[i]) return;
    const es = S.lang === 'es';
    const h = [0, 1].map(k => `<div class="row accrow"><span class="ico">${icon(i, k)}</span><div class="info"><b>${A[i][k][es ? 0 : 1]}</b><small>${es ? '+10% de producción de este gato' : '+10% production for this cat'}</small></div><button class="buy ${!has(i, k) && S.diamonds >= PRICE ? 'can' : ''}" data-acc="${k}">${has(i, k) ? '✓' : '💎 ' + PRICE}</button></div>`).join('');
    const max = [...$('tab-upg').querySelectorAll('.row')].find(r => r.textContent.includes('MAX'));
    max ? max.insertAdjacentHTML('beforebegin', h) : $('tab-upg').insertAdjacentHTML('beforeend', h);
  };
  $('tab-upg').addEventListener('click', e => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    const i = S.cur, k = +b.dataset.acc; if (has(i, k)) return;
    if (S.diamonds < PRICE) return toast(S.lang === 'es' ? 'Te faltan diamantes 💎' : 'Not enough diamonds 💎');
    S.diamonds -= PRICE; accs()[i] = (accs()[i] || 0) | 1 << k; Snd.cash(); Snd.fanfare(); confetti(); toast('✨ ' + A[i][k][S.lang === 'es' ? 0 : 1] + (S.lang === 'es' ? ' puesto en ' : ' on ') + CATS[i].name); recalc(); renderAll(); save(true);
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

  // Corona en dos mitades: izquierda = accesorios, derecha = pirámides
  const pyrDone = i => BUILDINGS.every((_, j) => S.own[i][j] >= 10);
  function crown(box, i, where) {
    let c = box.querySelector('.crown');
    if (!c) { c = document.createElement('i'); c.className = 'crown'; box[where](c); }
    const r = pyrDone(i), l = A[i] ? accs()[i] === 3 : r, key = i + '' + +l + +r;
    if (c.dataset.k === key) return;
    c.dataset.k = key; c.innerHTML = `<span class="hc"><b>👑</b>${l ? '<b class="l">👑</b>' : ''}${r ? '<b class="r">👑</b>' : ''}</span>`;
  }
  setInterval(() => {
    document.querySelectorAll('[data-cat]').forEach(c => { if (S.cats[+c.dataset.cat]) crown(c, +c.dataset.cat, 'append'); });
    if (!isPv()) crown($('catName'), S.cur, 'prepend');
  }, 250);

  // Catnip: se oculta el fondo que sube y llueven monedas
  const rain = document.createElement('div'); rain.id = 'crain'; $('bg').after(rain);
  setInterval(() => {
    const on = Date.now() < S.nip.until; document.body.classList.toggle('catnip', on);
    if (!on) { if (rain.firstChild) rain.textContent = ''; return; }
    if (document.hidden || rain.childElementCount > 55) return;
    const c = document.createElement('span'); c.innerHTML = PC;
    c.style.left = Math.random() * 88 + '%'; rain.appendChild(c);
    c.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${innerHeight + 90}px) rotate(${Math.random() * 360}deg)` }], 1300 + Math.random() * 1200).onfinish = () => c.remove();
  }, 90);

  recalc(); renderAll();
})();
