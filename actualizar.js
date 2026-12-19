/* Click My Cat - ACTUALIZACIÓN AUTOMÁTICA.
   Al entrar al juego compara su versión con la que hay publicada (mira los números ?v= de index.html).
   - Si es distinta al ENTRAR: guarda la partida y recarga sola (una vez por visita).
   - Si el jugador lleva rato jugando y sale una versión nueva: aparece un aviso "Hay una versión nueva" con botón Actualizar.
   IMPORTANTE: cada vez que cambies un archivo, sube el número de su ?v= en index.html (accesorios.js?v=7 -> ?v=8), si no el aviso no se entera. */
(function () {
  const firma = t => (t.match(/(?:src|href)="[^"]+\?v=[^"]+"/g) || []).join('|');
  const norm = f => f.replace(/(?:src|href)="/g, 'x="');
  if (/^\?u=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
  const st = document.createElement('style');
  st.textContent = '#updBar{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:170;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 22px;border-radius:24px;background:#2a1f4a;color:#fff;font:800 14px/1.3 system-ui,sans-serif;width:max-content;box-shadow:0 0 0 2px #ffd45e,0 8px 24px #000a;animation:updIn .5s cubic-bezier(.2,1.4,.4,1) both;max-width:94vw}#updBar[hidden]{display:none}#updBar button{border-radius:99px;font-weight:900}#updBar span{flex:1 1 auto;min-width:0}#updBar .go{padding:10px 16px;white-space:nowrap;background:linear-gradient(#ffd45e,#f5b301);color:#3b2600}#updBar .x{width:30px;height:30px;background:#ffffff26;color:#fff}@keyframes updIn{from{opacity:0;transform:translate(-50%,40px) scale(.8)}to{opacity:1;transform:translateX(-50%)}}';
  document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'updBar'; bar.hidden = true; document.body.appendChild(bar);
  const es = () => typeof S !== 'undefined' && S.lang === 'es';
  const recargar = () => { try { save(true); } catch (e) {} location.replace(location.pathname + '?u=' + Date.now()); };
  function aviso() {
    if (!bar.hidden) return;
    bar.innerHTML = `<span>✨ ${es() ? '¡Hay una versión nueva!' : 'A new version is out!'}</span><button class="go" type="button">${es() ? 'Actualizar' : 'Update'}</button><button class="x" type="button" aria-label="Close">✕</button>`;
    bar.hidden = false; bar.querySelector('.go').onclick = recargar; bar.querySelector('.x').onclick = () => { bar.hidden = true; };
  }
  async function revisar(alEntrar) {
    try {
      const r = await fetch(location.pathname + '?chk=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      const otra = norm(firma(await r.text())), igual = norm(firma(document.documentElement.outerHTML)); if (!otra || otra === igual) return;
      if (alEntrar && typeof nipOnNow === 'function' && nipOnNow()) return aviso();   // nunca interrumpir el Catnip
      if (alEntrar && !sessionStorage.getItem('updHecho')) { sessionStorage.setItem('updHecho', '1'); recargar(); } else aviso();
    } catch (e) {}
  }
  setTimeout(() => revisar(true), 1500);
  setInterval(() => revisar(false), 5 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revisar(false); });
})();
