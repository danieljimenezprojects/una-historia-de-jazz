// LA OBRA. Pasa las frases, cambia de lugar y recuerda lo que se retuvo. La pintura está en pintura.js y el guion, en guion.js.
// Un toque adelanta. Mantener pulsada una frase (o la tecla C) la retiene: es ceniza, y la próxima vez ya no se pinta ni suena.
// Para estudiarla:  ?c=7&frase=4 empieza ahí   estudio.paso(10) adelanta diez segundos
const Obra = (() => {
  const P = new URLSearchParams(location.search), $ = id => document.getElementById(id), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = $('cuadro'), caja = $('frase'), restos = $('restos'), hoja = $('texto'), bLeer = $('leer'), bCalle = $('calle'), bPausa = $('pausa'), ventanas = $('ventanas'), voz = $('voz'), titulo = $('titulo');
  const az = (a, b) => a + Math.random() * (b - a), E = Escena.E, lugar = l => typeof l === 'number' ? l : Escena.LUZ[l];

  // LA MEMORIA vive en este navegador; si no hay, todo funciona como la primera vez
  const VACIA = { c: 1, n: 0, leidos: [], cenizas: [], vueltas: 0, visita: 0 };
  let mem; try { mem = { ...VACIA, ...JSON.parse(localStorage.getItem('jazz-obra') || '{}') }; } catch { mem = { ...VACIA }; }
  const guardar = () => { try { localStorage.setItem('jazz-obra', JSON.stringify(mem)); } catch {} };
  const pasada = {}; // cuántas veces se ha entrado en cada capítulo durante esta visita

  // EL TEXTO, en frases. Cada réplica entra entera; en la narración, las frases muy cortas van juntas
  const parrafos = c => HISTORIA.find(h => h.n === (c > 16 ? 1 : c)).texto.trim().split('\n').filter(p => p.trim()).slice(0, c > 16 ? 1 : undefined);
  const suelto = p => (p.match(/.+?(?:[.!?…]+["”»)\-–—]*(?=\s(?!—\p{Ll}))|$)\s*/gu) || [p]).map(f => f.trim()).filter(Boolean);
  const junto = p => { const r = []; for (const f of suelto(p)) { const a = r.at(-1); if (a && (a + f).length < (p.startsWith('—') ? 150 : 84) && !/^¡Hasta|^Allí no|^Me salió|^Aun así, tuve|^Ambos la vimos/.test(f)) r[r.length - 1] += ' ' + f; else r.push(f); } return r; };
  const partir = c => c === 9 ? p => p.match(/[^.]+\.+/g).map(f => f.trim()) : c === 12 ? p => p.match(/.+?(?:[.?!]+(?=\s|$)|$)/g).map(f => f.trim()).filter(Boolean) : junto;

  let c = 0, n = -1, FR = [], G = null, dir = null, corta = null, falta = Infinity, espera = 0, reloj = 0, palabras = [], ruta = 'titulo', antes = null, enCalle = false, quietud = 0, dichos = new Set(), secaAhora = false;
  let metas = {}, prisa = .7, son = {}, seco = false, cielo = -1, para = 0, pecas = false, secando = false, mece = false, manoPuesta = false, toco = false, luego = null;

  // Decir una frase: 'entera', a 'trozo's o 'palabra' a palabra
  const cuerpo = document.createElement('span');
  function decir(f, dura, grano) {
    grano ||= f.startsWith('—') ? 'entera' : c === 6 || c === 13 ? 'palabra' : 'trozo';
    const l = grano === 'entera' ? [f] : grano === 'trozo' ? f.match(/[^,;:?!]+[,;:?!]*["”»)]*\s*/g) || [f] : f.split(' '); secaAhora = esCeniza(f)?.v < pasada[c] || esCeniza(f)?.visita !== undefined && esCeniza(f).visita < mem.visita;
    caja.className = secaAhora ? 'seca' : esCeniza(f) ? 'ceniza' : ''; caja.style.setProperty('--h', 0);
    caja.replaceChildren(...l.flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w.trim(); return i ? [' ', s] : [s]; }));
    palabras = [...caja.children].map((s, i) => ({ s, en: secaAhora ? 0 : reloj + (grano === 'entera' ? .1 : i / l.length * dura * (grano === 'trozo' ? .42 : .5)) })); voz.textContent = f; if (dir) dichos.add(n); return f;
  }
  const cae = () => { if (!caja.classList.contains('cae') && palabras.every(p => reloj > p.en)) caja.classList.add('cae'); };

  // LA CENIZA
  const texto = () => dir?.n ? FR[Math.max(0, Math.min(FR.length - 1, dir.n()))] : FR[n], esCeniza = f => mem.cenizas.find(x => x.c === (c > 16 ? 1 : c) && x.t === f);
  function retener() { const f = texto(); if (!f || enCalle || ruta !== 'obra' || c > 16) return; const ya = esCeniza(f);
    if (ya) mem.cenizas = mem.cenizas.filter(x => x !== ya); else mem.cenizas.push({ c, t: f, v: pasada[c], visita: mem.visita }); guardar(); caja.classList.toggle('ceniza', !ya); caja.classList.remove('seca'); if (!ya) Oir.nota(45, .16); posos(); marcar(); }
  const posos = () => { restos.replaceChildren(...(c > 16 ? [] : mem.cenizas.filter(x => x.c === c)).slice(-4).map(x => { const p = document.createElement('p'); p.textContent = x.t; return p; })); };
  const marcar = () => hoja.querySelectorAll('a').forEach((a, i) => a.classList.toggle('ceniza', !!esCeniza(FR[i])));

  // LEER: el texto entero al lado; al tocar una frase, la escena va a ella
  let tocado = -9999;
  function llenar() { hoja.replaceChildren(); let k = 0; parrafos(c).forEach(p => { const e = document.createElement('p'); partir(c)(p).forEach((f, i) => { const a = document.createElement('a'), j = k++; a.href = '#'; a.textContent = f; a.onclick = ev => { ev.preventDefault(); tocado = -9999; ir(j); }; if (i) e.append(' '); e.append(a); }); hoja.append(e); });
    const pie = document.createElement('p'); pie.className = 'pie'; pie.textContent = 'Un toque en el cuadro o → adelanta. Si mantienes pulsada una frase, o pulsas C, se queda. Tendrá un precio. Con P o Escape, todo espera.'; hoja.append(pie); marcar(); }
  function senalar(k) { const l = [...hoja.querySelectorAll('a')]; l.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); if (c < 17) { mem.c = c; mem.n = k; guardar(); }
    const a = l[k]; if (a && !hoja.hidden && performance.now() - tocado > 6000) hoja.scrollTo({ top: a.offsetTop - hoja.clientHeight * .3, behavior: quieto ? 'auto' : 'smooth' }); }
  function abrir(si) { hoja.hidden = !si; document.body.classList.toggle('leyendo', si); bLeer.textContent = si ? 'cerrar' : 'leer'; bLeer.setAttribute('aria-expanded', si); if (si) { tocado = -9999; senalar(dir?.n ? dir.n() : n); } }
  for (const e of ['wheel', 'touchmove']) hoja.addEventListener(e, () => { tocado = performance.now(); }, { passive: true });

  // EL GUION: qué toca en cada frase. Se suma desde el principio, así se puede ir a cualquiera
  const momento = k => { const r = { lugar: G.lugar, e: { ...G.e }, s: G.s || {}, cielo: -1, seco: 0 };
    for (const [w, m] of G.m || []) { const j = FR.findIndex(f => f.includes(w)); if (j < 0 || j > k) continue; if (m.lugar !== undefined) { r.lugar = m.lugar; r.seco = m.seco; } Object.assign(r.e, m.e); if (m.s) r.s = m.s; if (m.cielo !== undefined) r.cielo = m.cielo; if (j === k) Object.assign(r, { ahora: { ...r.ahora, ...m, hace: m.hace || r.ahora?.hace } }); }
    return r; };
  function aplicar(k, salto) {
    const r = momento(k), a = r.ahora || {}; metas = r.e; prisa = a.lento || .7; son = r.s; seco = r.seco; cielo = r.cielo; pecas = a.pecas; secando = a.seca; mece = r.e.baila; luego = a.luego; para = a.para || (a.quieto ? .4 : 0); quietud = 0;
    if (salto) for (const x of new Set([...Object.keys(E), ...Object.keys(metas)])) E[x] = metas[x] || 0;
    if (Escena.donde() !== lugar(r.lugar) && api) { api.llegar(lugar(r.lugar), salto || a.entra === 'corte' ? 2 : 1); } // dentro de un capítulo los lugares llegan pronto
    if (a.hace && !salto && !secaAhora) a.hace(); return a;
  }
  const LARGO = f => f.startsWith('—') ? Math.max(2.7, 1.3 + f.length * .054) : Math.max(4, 1.7 + f.length * .061);
  function siguiente(salto) {
    if (n + 1 >= FR.length) { falta = Infinity; fin(); return; } n++; const f = FR[n], dura = LARGO(f); decir(f, dura); const a = aplicar(n, salto); falta = espera = dura + (a.pausa || 0); if (a.espera) { falta = espera = dura + a.espera; manoPuesta = true; toco = false; }
    if (a.queda) caja.classList.add('queda'), falta += 2.5; senalar(n);
  }
  function ir(k) { pausar(false); if (dir) return dir.ir(k); n = k - 1; siguiente(true); }

  // ENTRAR EN UN CAPÍTULO
  let api = null;
  function entrar(k, desde = 0, salto) {
    pausar(false); pendiente = null; // si se salta justo al acabar un capítulo, el siguiente ya no espera
    corta?.abort(); corta = new AbortController(); dir?.sale?.(); dir = null; const sigue = c === 17 && k === 1 && desde > 0; manoPuesta = toco = false; c = k; G = GUION[k]; FR = parrafos(k).flatMap(partir(k)); n = desde - 1; pasada[k] = (pasada[k] || 0) + 1; ruta = 'obra'; dichos.clear(); document.body.classList.remove('titulo', 'calle'); enCalle = false; ventanas.hidden = true; titulo.hidden = true; bCalle.textContent = 'otro capítulo'; bCalle.hidden = true;
    llenar(); posos(); if (!sigue && (k === 1 || k === 17)) Escena.GOTAS.forEach(g => { g.viva = 1; }); if (k === 3) Escena.PECAS.forEach(p => { p.vista = 0; });
    const l = lugar(k === 12 && desde ? 9 : G.lugar), modo = salto ? 2 : G.entra === 'corte' ? 2 : 0; for (const x of Object.keys(E)) delete E[x]; E.vuelta = mem.vueltas ? 1 : 0; E.rastro = mem.vueltas && k === 1 ? 1 : 0;
    if (Escena.donde() !== l || G.entra === 'corte' && !sigue) api.llegar(l, modo); cv.style.transform = '';
    const F = window.CAPITULOS[k]; if (F) { seco = false; cielo = -1; para = 0; caja.replaceChildren(); dir = F({ quieto, frases: FR, caja, cuadro: cv, desde, decir, cae, senalar, fin, leyendo: () => !hoja.hidden, oye: (x, e, f) => x.addEventListener(e, f, { signal: corta.signal }) }); }
    else { n = desde - 1; if (desde) siguiente(true); else { Object.assign(E, G.e); aplicar(-1); caja.className = 'cae'; falta = G.entra === 'corte' ? 1 : 2.6; } }
  }
  function fin() { if (c < 17 && !mem.leidos.includes(c)) { mem.leidos.push(c); } if (c === 16) mem.vueltas++; guardar(); if (c >= 17) { mem.c = 1; mem.n = 0; guardar(); pendiente = { k: 1, desde: FR.length, en: 4 }; caja.classList.add('cae'); return; } /* la vuelta es el primer párrafo: el relato sigue desde ahí, sin corte */ const k = c + 1; pendiente = { k, en: k === 17 ? 2.5 : GUION[k].entra === 'corte' ? .9 : .5 }; caja.classList.add('cae'); }
  let pendiente = null;

  // LA PAUSA: todo se queda como está, hasta la lluvia. Desde aquí se sale a la calle
  let parado = false;
  function pausar(si) { if (si === parado || si && (ruta !== 'obra' || enCalle)) return; parado = si; apretada = null; Oir.pausa(si); document.body.classList.toggle('pausa', si); bPausa.textContent = si ? 'seguir' : 'pausa'; bCalle.hidden = !si && !enCalle; }

  // LA CALLE: una fachada con dieciséis ventanas. Se llega cuando se quiere y se entra por cualquiera
  function calle(si) { pausar(false); pendiente = null;
    if (!si) { if (antes) entrar(antes.c, antes.n, true); return; }
    antes = { c: Math.max(1, c), n: Math.max(0, dir?.n ? dir.n() : n) }; pendiente = null; corta?.abort(); dir?.sale?.(); dir = null; falta = Infinity; enCalle = true; abrir(false); cv.style.transform = ''; restos.replaceChildren(); caja.className = 'cae'; ruta = 'calle'; document.body.classList.add('calle');
    for (const x of Object.keys(E)) delete E[x]; for (let i = 0; i < 16; i++) E['v' + i] = mem.leidos.includes(i + 1) ? 1 : 0; metas = { ...E }; E.aqui = metas.aqui = Math.min(16, antes.c); seco = 0; cielo = -1; para = 0; pecas = secando = mece = false; son = { lluvia: .7, tejado: .5, banda: .2, cristal: .12, trafico: .25 }; api.llegar(Escena.LUZ.fachada, 1); bCalle.textContent = 'volver'; bCalle.hidden = false; ventanas.hidden = false; colocar(); ventanas.children[E.aqui - 1].focus({ preventScroll: true });
  }
  const primeras = k => { const f = suelto(parrafos(k).find(p => !p.startsWith('“')))[0]; return f.length > 64 ? f.slice(0, 64).replace(/\s\S*$/, '…') : f; };
  const colocar = () => { const l = Escena.ventanas(); [...ventanas.children].slice(0, 16).forEach((b, i) => { const { a, b: z } = l[i]; b.style.cssText = `left:${a.x * 100}%;top:${a.y * 100}%;width:${(z.x - a.x) * 100}%;height:${(z.y - a.y) * 100}%`; b.setAttribute('aria-label', `${i + 1} de 16${mem.leidos.includes(i + 1) ? ', con luz' : ''}: ${primeras(i + 1)}`); }); };
  for (let i = 1; i <= 16; i++) { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => entrar(i); b.onfocus = b.onpointerenter = () => { caja.className = ''; caja.replaceChildren(primeras(i)); }; ventanas.append(b); }
  { const b = document.createElement('button'); b.type = 'button'; b.id = 'olvidar'; b.textContent = 'que la lluvia lo borre'; let si = false; b.onblur = () => { si = false; b.textContent = 'que la lluvia lo borre'; };
    b.onclick = () => { if (!si) { si = true; b.textContent = '¿seguro? se borra lo leído y lo retenido'; return; } mem = { ...VACIA, leidos: [], cenizas: [] }; try { localStorage.removeItem('jazz-obra'); localStorage.removeItem('jazz-ritmo'); } catch {} b.blur(); antes = { c: 1, n: 0 }; calle(true); }; ventanas.append(b); }
  addEventListener('resize', () => setTimeout(() => enCalle && colocar(), 260));

  // LO QUE MUEVE AL PINTOR
  const D = { get parado() { return parado; }, get animo() { return dir ? dir.animo : (E.animo || 0) * .8; }, get origen() { return dir ? dir.origen : { x: .5, y: .5 }; }, get atiende() { return dir ? dir.atiende : E.violin > .05 && Escena.donde() === Escena.LUZ.secos ? { ...Escena.punto(64, -40), r: .13 } : borra > 0 ? { ...Escena.punto(Escena.vertical() ? -130 : -190, -36), r: .26 } : null; }, get seco() { return dir ? dir.seco : seco; }, get cielo() { return cielo; }, get vivo() { return dir ? 0 : .55; }, get quieto() { return secaAhora || para > 0 && quietud > para; }, lugar: Escena.LUZ.barra,
    salta: (x, y) => !!dir?.salta?.(x, y), suena: a => secaAhora ? { suave: .3 } : dir ? dir.suena(a) : son,
    motivo(l, t) { if (dir) return dir.motivo(l, t); const h = E.hielo || 0, a = E.animo || 0; if (h < .02 && a < .02) return; const g = l.getContext('2d'), W = l.width, H = l.height; g.setTransform(1, 0, 0, 1, 0, 0);
      if (a > .02) { copia.width = W; copia.height = H; copia.getContext('2d').drawImage(l, 0, 0); const F = H * .05 * a; for (let y = 0; y < H; y += 3) g.drawImage(copia, 0, y, W, 3, Math.sin(y * 9 / H + t * .8) * F + (y / H - .6) * F, y, W, 3); }
      if (h > .02) { g.globalCompositeOperation = 'color'; g.fillStyle = `rgba(150,164,176,${h})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } },
    paso(dt, a) { api = a; if (!arrancada) { arrancada = true; if (P.has('c')) { mem.visita++; entrar(+P.get('c'), +P.get('frase') || 0, true); } }
      reloj += dt; for (const p of palabras) if (reloj >= p.en) p.s.classList.add('ya');
      if (apretada && !apretada.hecho) { const h = (performance.now() - apretada.t) / 900; caja.style.setProperty('--h', Math.min(1, h)); if (h >= 1) { apretada.hecho = true; retener(); } }
      if (pendiente && (pendiente.en -= dt) <= 0) { const { k, desde } = pendiente; pendiente = null; entrar(k, desde); return; }
      document.body.classList.toggle('clara', !dir && !enCalle && CLARAS.has(Escena.donde()) && !(E.tarde > .45)); // de día se escribe con tinta
      if (dir) return dir.paso(dt, a); quietud += dt;
      for (const k of new Set([...Object.keys(E), ...Object.keys(metas)])) if (!/^(aqui|vuelta|rastro)$/.test(k)) { const v = E[k] || 0, m = metas[k] || 0; if (v !== m) E[k] = Math.abs(m - v) < .004 ? m : ['rueda', 'campo', 'tarde', 'piel'].includes(k) ? v + Math.sign(m - v) * Math.min(Math.abs(m - v), dt * prisa * .55) : v + (m - v) * (1 - Math.exp(-dt * prisa * 2.2)); }
      // la cámara es la cabeza de quien narra: se inclina, se cae, baila
      const gi = (E.giro || 0) + (mece && !quieto ? Math.sin(reloj * 3.4) * 2.6 * E.baila : 0); if (!enCalle) cv.style.transform = Math.abs(gi) > .05 ? `rotate(${(quieto ? 0 : gi).toFixed(2)}deg) scale(${(1 + Math.abs(gi) * .024).toFixed(3)})` : '';
      if (luego && espera - falta > espera * luego.en) { if (luego.e) { Object.assign(metas, luego.e); if (luego.ya) Object.assign(E, luego.e); } if (luego.s) son = luego.s; luego = null; }
      if (secando) Escena.GOTAS.forEach((q, i) => { if (falta < (manoPuesta && !toco ? 6 : espera - 2.5) - i * .12) q.viva = Math.max(0, q.viva - dt * 2.5); });
      if (pecas) for (const [i, p] of Escena.PECAS.entries()) if (!p.vista && reloj > sig) { sig = reloj + az(.3, .5); p.vista = .1; Oir.nota([62, 65, 67, 69, 72, 74, 77][i * 3 % 7], .05); break; } for (const p of Escena.PECAS) if (p.vista) p.vista = Math.min(1, p.vista + dt * .8);
      // las pecas se pintan una a una, con la punta del pincel
      if (Escena.donde() === Escena.LUZ.pecas && a.W && (pinta += dt) > .03) { pinta = 0; const l = Escena.PECAS.filter(p => p.vista || !pecas && n > 0), p = E.demas > .3 && Math.random() < .3 ? { x: 104, y: -184, r: 5, vista: 1 } : l[Math.random() * l.length | 0]; if (p) { const q = Escena.punto(p.x, p.y), z = .0042 + p.r * .0008; a.trazo(q.x, q.y, z * az(.9, 1.3), z * az(.7, .9), az(0, 3), 0, p.vista > .05 && p.vista < .95 ? [1, .86, .5] : [.33 + az(0, .08), .13, .1]); } }
      if (E.luz > .5) borra = 5; else borra = Math.max(0, borra - dt); // al apagarse, la noche vuelve a cubrir ese sitio
      // la luz blanca es la tela sin pintar, con forma de alguien
      if (E.luz > .08 && Escena.donde() === Escena.LUZ.carrera && a.W) for (blanca += dt * 900 * E.luz; blanca > 1; blanca--) { const w = Math.random(), x = -190 + az(-1, 1) * (w < .2 ? 11 : w < .7 ? 19 : 9), y = 44 - (w < .2 ? az(128, 156) : w < .7 ? az(54, 124) : az(2, 60)), q = Escena.punto(Escena.vertical() ? x + 60 : x, y), v = az(.9, 1); a.trazo(q.x, q.y, az(.008, .024), az(.004, .009), 1.57 + az(-.35, .35), az(-.3, .3), [v, v * .985, v * .94]); }
      falta -= dt; if (falta < .8 && n >= 0 && (n < FR.length - 1 || c < 17)) cae(); if (falta <= 0 && !pendiente) siguiente(); } };
  const CLARAS = new Set(['buhardilla', 'pecas', 'escalera', 'laderas', 'secos', 'portal'].map(k => Escena.LUZ[k])); D.estado = () => ({ n: `${c}.${dir?.n ? dir.n() : n}` });
  let arrancada = false, sig = 0, pinta = 0, blanca = 0, borra = 0; const copia = document.createElement('canvas'); window.DIRECTOR = D;

  // LAS MANOS
  let apretada = null, ini = null;
  const avanzar = () => { if (ruta === 'titulo') return empezar(true); if (enCalle) return; if (parado) return pausar(false); if (dir) return dir.avanzar(); if (pendiente) { pendiente.en = 0; return; } if (falta < Infinity && espera - falta > .5 || n < 0) falta = Math.min(falta, .35); };
  addEventListener('pointerdown', e => { if (e.target !== cv && !caja.contains(e.target)) return; ini = { x: e.clientX, y: e.clientY, t: performance.now() }; if (caja.contains(e.target) && !enCalle && !parado) apretada = { t: performance.now() }; });
  addEventListener('pointerup', e => { const h = apretada?.hecho; apretada = null; caja.style.setProperty('--h', 0); if (ini && !h && performance.now() - ini.t < 380 && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 10) { if (!parado) charco(e); avanzar(); } ini = null; });
  addEventListener('pointercancel', () => { apretada = ini = null; }); caja.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('contextmenu', e => e.preventDefault());
  // un toque en el suelo mojado salpica
  function charco(e) { const x = e.clientX / innerWidth, y = e.clientY / innerHeight; if (!api || dir || y < Escena.suelo() + .03 || Escena.seca() || seco) return; Oir.gota(); const r = api.H / api.W; for (let i = 0; i < 46; i++) { const q = az(0, 6.28), k = i % 2 ? .05 : .09; api.trazo(x + Math.cos(q) * k * r, y + Math.sin(q) * k * .3, az(.008, .02), az(.0015, .004), Math.atan2(Math.cos(q) * .3, -Math.sin(q)), 0, i % 3 ? [.62, .74, .78] : [.98, .74, .36]); } }
  addEventListener('pointermove', e => { if (Escena.donde() !== Escena.LUZ.barra || ruta !== 'obra') return; const l = cv.getBoundingClientRect(), x = (e.clientX - l.left) / l.width, y = (e.clientY - l.top) / l.height;
    for (const g of Escena.GOTAS) { const q = Escena.punto(g.x, g.y); if (g.viva > .3 && Math.hypot((q.x - x) * innerWidth / innerHeight, q.y - y) < .075) { g.viva = 0; if (manoPuesta && !toco) { toco = true; falta = Math.min(falta, 9); } } } });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape') { if (!hoja.hidden) { abrir(false); bLeer.focus(); } else if (enCalle) calle(false); else pausar(!parado); return; }
    if (enCalle) { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: Escena.vertical() ? 4 : 8, ArrowUp: Escena.vertical() ? -4 : -8 }[e.key], i = [...ventanas.children].indexOf(document.activeElement); if (d && i >= 0) { e.preventDefault(); ventanas.children[Math.max(0, Math.min(16, i + d))].focus(); } return; }
    if (e.key.toLowerCase() === 'p' && !e.repeat) return pausar(!parado); if (e.key.toLowerCase() === 'c' && !e.repeat) return parado || retener(); if ([' ', 'Enter'].includes(e.key) && e.target.closest?.('button,a')) return;
    if ([' ', 'ArrowRight', 'Enter'].includes(e.key)) { e.preventDefault(); if (e.repeat) return dir?.tecla?.(true); avanzar(); } else if (e.key === 'ArrowLeft') { const k = dir?.n ? dir.n() : n; if (k > 0 && (c !== 9 || !hoja.hidden)) ir(k - 1); } });
  addEventListener('keyup', () => dir?.tecla?.(false));
  bLeer.onclick = () => abrir(hoja.hidden); bCalle.onclick = () => calle(!enCalle); bPausa.onclick = () => pausar(!parado);

  function empezar(suena) { if (suena) Oir.sonar(); mem.visita++; guardar(); entrar(Math.min(16, mem.c), mem.n, mem.n > 0); cv.focus({ preventScroll: true }); }
  if (P.has('c')) { titulo.hidden = true; document.body.classList.remove('titulo'); } else { $('entrar').onclick = () => empezar(true); $('callado').onclick = () => empezar(false); if (mem.n || mem.c > 1) $('entrar').textContent = 'seguir'; }
  return { ir, entrar, calle, pausar, retener, avanzar, estado: () => ({ c, n: dir?.n ? dir.n() : n, de: FR.length, lugar: Escena.donde(), frase: caja.textContent, falta, ruta, E: { ...E } }), FR: k => parrafos(k).flatMap(partir(k)), integro: k => FRs(k), mem: () => mem };
  function FRs(k) { const q = s => s.replace(/\s/g, ''); return q(parrafos(k).flatMap(partir(k)).join('')) === q(parrafos(k).join('')); }
})();
