// CAPÍTULO 12. «Ella puso la mano»
// La plaza se cierra sobre quien lee. Lo que aprieta son dos manos: si deja la suya quieta en la pantalla, la luz sale de ahí y las descubre.
// Si no la deja, ocurre igual. El texto se lee de js/historia.js: aquí no se copia ni se cambia nada.
// Para estudiarlo:  ?frase=9 empieza en esa frase   estudio.paso(10) adelanta diez segundos
window.DIRECTOR = (() => {
  const P = new URLSearchParams(location.search), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texto = HISTORIA.find(c => c.n === 12).texto.trim(), parrafos = texto.split('\n').filter(p => p.trim());
  const partir = p => p.match(/.+?(?:[.?!]+(?=\s|$)|$)/g).map(f => f.trim()).filter(Boolean), FRASES = parrafos.flatMap(partir);
  const donde = s => FRASES.findIndex(f => f.includes(s));
  // Los momentos se buscan por sus palabras, así el texto puede cambiar alrededor
  const AHOGO = donde('claustrofobia'), MANO = donde('Ella puso la mano'), INSTANTES = donde('por unos instantes'), NUNCA = donde('nunca más'), MUSICA = donde('como la música');
  // Cuánto aprieta la plaza en cada frase: sube hasta el ahogo, se suelta con la mano y al final vuelve un poco
  const aprieta = k => k <= AHOGO ? (k / AHOGO) ** 1.35 : k < INSTANTES ? 0 : k < NUNCA ? .16 : k === NUNCA ? .3 : .1;
  const caja = document.getElementById('frase'), hoja = document.getElementById('texto'), boton = document.getElementById('leer'), cv = document.getElementById('cuadro');
  const az = (a, b) => a + Math.random() * (b - a), mez = (a, b, k) => a + (b - a) * k, lim = v => Math.max(0, Math.min(1, v));

  // LEER, igual que en el capítulo 9
  let salto = null, tocado = -9999; const enlaces = [];
  parrafos.forEach(p => { const e = document.createElement('p'); partir(p).forEach((f, i) => { const a = document.createElement('a'), k = enlaces.length; a.href = '#' + k; a.textContent = f;
    a.onclick = ev => { ev.preventDefault(); salto = k; tocado = -9999; }; if (i) e.append(' '); e.append(a); enlaces.push(a); }); hoja.append(e); });
  const senalar = () => { enlaces.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const a = enlaces[n]; if (!a || hoja.hidden || performance.now() - tocado < 6000) return;
    hoja.scrollTo({ top: a.offsetTop - hoja.clientHeight * .3, behavior: quieto ? 'auto' : 'smooth' }); };
  const abrir = si => { hoja.hidden = !si; document.body.classList.toggle('leyendo', si); boton.textContent = si ? 'cerrar' : 'leer'; boton.setAttribute('aria-expanded', si); m = sitio(); if (si) { tocado = -9999; senalar(); } }; // las manos se apartan del texto
  boton.onclick = () => abrir(hoja.hidden); for (const e of ['wheel', 'touchmove']) hoja.addEventListener(e, () => { tocado = performance.now(); }, { passive: true });

  let n = Math.max(0, Math.min(FRASES.length - 1, +P.get('frase') || 0)) - 1, falta = P.has('frase') ? .3 : 9, espera = 0, reloj = 0, palabras = [];
  // cerco: lo que aprieta. luz: hasta dónde ha llegado la claridad desde la mano. mia y suya: cuánto se ven las manos
  let cerco = 0, meta = 0, luz = 0, mia = 0, suya = 0, dada = false, aguarda = 0, resto = 0, inquieto = 0;
  const sitio = () => ({ x: Number.isFinite(Escena.persona()?.x) ? Escena.persona().x : .5, y: innerWidth > innerHeight || hoja.hidden ? .84 : .52 });
  let m = sitio();
  const yo = { lugar: n >= 1 ? 9 : 8, animo: 0, origen: { x: .5, y: .5 } };

  // LA MANO DE QUIEN LEE: el dedo apoyado, el ratón parado o una tecla mantenida
  let punt = null, tecla = false;
  const apoyo = () => tecla ? { ...m, firme: true } : punt && (punt.abajo ? performance.now() - punt.t > 350 : punt.raton && performance.now() - punt.t > 1100) ? { x: punt.x, y: punt.y, firme: true } : null;

  function siguiente(api, forzar) {
    if (n + 1 >= FRASES.length) { falta = Infinity; return; }
    if (n + 1 === MANO && !dada && !forzar) { // aquí se espera a quien lee, pero nunca más de siete segundos
      const a = apoyo(); aguarda += .05; if (!a && aguarda < 7) { falta = .05; return; }
      dar(a); }
    n++; if (n === 1 && Escena.donde() !== 9) api.llegar(9);
    const f = FRASES[n], dura = Math.max(4.6, 2 + f.length * .066); falta = espera = dura + (n === MANO ? 2.5 : n === INSTANTES ? 1.5 : 0); meta = aprieta(n);
    caja.className = ''; caja.replaceChildren(...f.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s]; }));
    const l = [...caja.querySelectorAll('span')]; palabras = l.map((s, i) => ({ s, en: reloj + i / l.length * dura * .5 })); senalar();
  }
  function dar(a) { dada = true; aguarda = 0; if (a) m = { x: Math.max(.16, Math.min(.84, a.x)), y: Math.max(.4, Math.min(.88, a.y)) }; }
  // Ir a una frase: la plaza y las manos se ponen donde estaban en ese momento
  function ir(k, api) {
    const l = k > 0 ? 9 : 8; if (Escena.donde() !== l) api.llegar(l, true); aguarda = 0; dada = k >= MANO; m = sitio(); recordo = k > MUSICA; serie = null; gasto = .985; calor = k > MANO ? Math.min(.9, (k - MANO) * .2) : 0; if (k <= MANO) huella.fill(0);
    cerco = k === MANO ? 1 : aprieta(k); luz = k > MANO ? 1.8 : 0; suya = k > MANO && k <= INSTANTES ? 1 : 0; mia = k === AHOGO || k >= MANO && k <= INSTANTES ? 1 : 0;
    n = k - 1; siguiente(api, true);
  }

  // EL LATIDO: el del sonido si está encendido; si no, el mismo ritmo en silencio
  let fase = 0, vibro = false; const calma = () => 1 - Math.min(1, cerco * 1.1) * 1.24;
  const golpe = e => Math.exp(-(((e - .06) / .05) ** 2)) + .6 * Math.exp(-(((e - .24) / .06) ** 2));
  function latir(dt) {
    const pasa = .56 + .5 * calma(); fase += dt; if (fase > pasa) fase = 0; const o = Oir.latio?.(), v = serie && reloj - serie0, u = serie && v < serie.at(-1) + 1 ? v - serie.filter(x => x <= v).at(-1) : null, e = u ?? o ?? fase, g = golpe(e), fuerza = Math.max(cerco, suya * .5);
    if (!quieto) { cv.style.transform = `scale(${(1 + g * fuerza * .013).toFixed(4)})`; cv.style.filter = fuerza > .04 ? `brightness(${(1 + (dada ? .1 : -.13) * g * fuerza).toFixed(3)})` : '';
      if (e > .3) vibro = false; else if (!vibro && punt?.abajo && !punt.raton && (mia > .3 || cerco > .5)) { vibro = true; navigator.vibrate?.(cerco > .5 ? [26, 90, 18] : [14]); } }
    return g;
  }

  if (n >= 0) salto = n + 1;
  yo.paso = (dt, api) => {
    reloj += dt; falta -= dt; inquieto *= Math.exp(-dt * 1.5); if (n >= NUNCA) gasto = Math.max(.6, gasto - dt * .016);
    palabras.forEach(p => { if (reloj >= p.en) p.s.classList.add('ya'); });
    const aqui = n === AHOGO && !dada; if (falta < 1.1 && n < FRASES.length - 1 && !aqui) caja.classList.add('cae');
    if (salto !== null) { const k = salto; salto = null; ir(k, api); } else if (falta <= 0) siguiente(api);
    // moverse aprieta; quedarse quieto con la mano puesta suelta antes
    const firme = dada && apoyo(), prisa = dada && luz < 1.8 ? (firme ? .9 : .5) : .42;
    cerco += (lim(meta + (dada ? 0 : inquieto * .12 * cerco)) - cerco) * (1 - Math.exp(-dt * prisa)); yo.animo = cerco * .5 < .02 ? 0 : cerco * .5;
    if (dada && suya > .35) luz = Math.min(1.8, luz + dt * (firme ? .3 : .17));
    const fin = n > INSTANTES; mia += ((n === AHOGO || dada && !fin ? 1 : 0) - mia) * (1 - Math.exp(-dt * 1.4)); suya += ((dada && !fin ? 1 : 0) - suya) * (1 - Math.exp(-dt * (fin ? .8 : 1.6)));
    yo.origen = Escena.persona() || yo.origen; yo.atiende = suya > .1 ? { x: yo.origen.x, y: yo.origen.y - .14, r: .3 } : null; const g = latir(dt); acariciar(dt, api);
    calor = suya > .8 && n <= INSTANTES ? Math.min(.92, calor + dt * .035) : dada ? calor : 0;
    // «Su mano era como la música»: una vez, el corazón late con el ritmo que sonó en el 9
    if (n === MUSICA && !recordo) { recordo = true; try { const l = JSON.parse(localStorage.getItem('jazz-ritmo')); if (l?.length === 4) { let t = 0; serie = [0, ...l.map(x => t += x * .42)]; serie0 = reloj; Oir.golpes(serie); } } catch {} }
    // al soltarse, lo que late es la punta de su cigarro
    if (n > INSTANTES && g > .5 && (ascua += dt) > .05) { ascua = 0; const q = Escena.punto(96, -113); api.trazo(q.x + az(-.002, .002), q.y + az(-.002, .002), .007 + g * .005, .0045 + g * .002, az(-.5, .5), 0, [1, .3 + az(0, .2), .08]); }
    // la luz sale de la mano, y el corazón late en dirección a ella
    const frente = luz > .01 && luz < 1.7, hacia = suya > .5 && !frente; if (!frente && !hacia) return;
    resto += dt * (frente ? 420 : 130 * g) * (quieto ? .4 : 1); const ar = api.H / api.W, dx = (yo.origen.x - m.x) / ar, dy = yo.origen.y - m.y;
    while (resto >= 1) { resto--; let x, y, an, c;
      if (frente) { const q = az(0, 6.283), r = luz * az(.72, 1.02); x = m.x + Math.cos(q) * r * ar; y = m.y + Math.sin(q) * r; an = q + 1.57 + az(-.4, .4); c = tomar(x, y); if (!c) continue; }
      else { const k = az(.12, .95); x = m.x + dx * k * ar + az(-.02, .02); y = m.y + dy * k - Math.sin(k * 3.14) * .05 + az(-.02, .02); an = Math.atan2(dy, dx) + az(-.3, .3); c = Math.random() < .5 ? [.95, .5, .16] : [.86, .26, .16]; }
      if (x < 0 || x > 1 || y < 0 || y > 1) continue;
      api.trazo(x, y, frente ? az(.014, .036) : az(.006, .018), frente ? az(.005, .012) : az(.0015, .004), an, az(-.5, .5), c); }
  };

  // EL MOTIVO. Tres telas pequeñas: la plaza limpia, la plaza cerrada y la claridad que las separa
  const tela = () => document.createElement('canvas'), limpia = tela(), copia = tela(), mini = tela(); let muestra = null;
  const tomar = (x, y) => { if (!muestra) return null; const i = (Math.max(0, Math.min(179, y * 180 | 0)) * 320 + Math.max(0, Math.min(319, x * 320 | 0))) * 4, d = muestra; return [d[i] / 255 * 1.08, d[i + 1] / 255 * 1.02, d[i + 2] / 255 * .94]; };
  yo.motivo = (l, t) => {
    const g = l.getContext('2d'), W = l.width, H = l.height, a = cerco, o = Escena.persona() || { x: .5, y: .5 }, ox = o.x * W, oy = o.y * H; g.setTransform(1, 0, 0, 1, 0, 0);
    if (a > .02) {
      for (const c of [limpia, copia]) { c.width = W; c.height = H; c.getContext('2d', { willReadFrequently: true }).drawImage(l, 0, 0); }
      cerrar(g, W, H, a, ox, oy, t);
      if (luz > .01) { // la claridad: la plaza de antes, más cálida, hasta donde ha llegado
        const c = limpia.getContext('2d'), R = luz * H, d = c.createRadialGradient(m.x * W, m.y * H, 0, m.x * W, m.y * H, R);
        c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,170,70,.5)'; c.fillRect(0, 0, W, H);
        d.addColorStop(0, '#000'); d.addColorStop(.72, '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = d; c.fillRect(0, 0, W, H); g.drawImage(limpia, 0, 0); }
    }
    manos(g, W, H, a, ox, oy, t); if (mia > .03) brasa(g, W, H);
    mini.width = 320; mini.height = 180; const c = mini.getContext('2d', { willReadFrequently: true }); c.drawImage(l, 0, 0, 320, 180); muestra = c.getImageData(0, 0, 320, 180).data;
  };
  function cerrar(g, W, H, a, ox, oy, t) {
    // todo se estrecha hacia ella y se estira hacia arriba
    const ex = 1 - a * .42, ey = 1 + a * .24; g.fillStyle = '#0a1520'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 3) { const s = Math.sin(y * 7 / H + t * .5) * H * .022 * a * a; g.drawImage(copia, 0, y, W, 3, ox - ox * ex + s, oy + (y - oy) * ey, W * ex, 3 * ey + 1); }
    g.globalCompositeOperation = 'color'; g.fillStyle = `rgba(52,78,92,${a * .96})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    // las columnas entran por los lados y se inclinan sobre quien mira
    const hueco = Math.max(W * .1, H * .17), total = Math.max(ox, W - ox) + H * .3;
    for (let i = 3; i >= 1; i--) for (const s of [-1, 1]) { const x = ox + s * mez(total + i * H * .2, hueco + i * H * .235, a ** .8), w = H * (.115 + i * .022), v = s * -H * .1 * a * a;
      const d = g.createLinearGradient(x - w, 0, x + w, 0), luzca = s < 0 ? [1, 0] : [0, 1]; d.addColorStop(luzca[0], '#2f4a54'); d.addColorStop(.5, '#1c323e'); d.addColorStop(luzca[1], '#0b1722');
      g.fillStyle = d; g.beginPath(); g.moveTo(x + v - w * .8, 0); g.lineTo(x + v + w * .8, 0); g.quadraticCurveTo(x + w * .55, H * .5, x + w * .85, H); g.lineTo(x - w * .85, H); g.quadraticCurveTo(x - w * .55, H * .5, x + v - w * .8, 0); g.fill(); }
    // el techo baja
    const y = mez(-H * .1, Math.min(H * .34, oy - H * .16), a); g.fillStyle = '#0e1a26'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, y + H * .22 * a); g.quadraticCurveTo(ox, y - H * .1, 0, y + H * .22 * a); g.fill();
    // y no queda más luz que la de su cigarro
    const d = g.createRadialGradient(ox, oy, H * .05, ox, oy, H * mez(1.5, .5, a)); d.addColorStop(0, 'rgba(6,12,22,0)'); d.addColorStop(1, `rgba(6,12,22,${a * .82})`); g.fillStyle = d; g.fillRect(0, 0, W, H);
  }
  // LAS MANOS. Lo que apretaba eran ellas: suben por los lados como nervios de una bóveda y casi se rozan encima de Candela.
  // Frías son columnas; cuando ella toca, la luz enseña lo que eran. Medidas en unidades de u, con ella en el origen
  const DEDOS = [ // nacimiento, dos puntos de paso, yema, grosor: del meñique, detrás, al índice, delante
    [-.665, .08, -.655, -.14, -.47, -.31, -.19, -.4, .044], [-.62, .08, -.61, -.17, -.4, -.36, -.075, -.45, .052],
    [-.565, .11, -.555, -.12, -.35, -.3, -.018, -.41, .056], [-.505, .17, -.49, -.05, -.31, -.22, -.03, -.325, .057]];
  const PULGAR = [-.52, .56, -.4, .44, -.375, .26, -.3, .1, .066];
  const PALMA = [[-.79, 1.4], [-.77, 1], [-.75, .78], [-.765, .55], [-.755, .3], [-.725, .1], [-.68, .0], [-.6, .0], [-.5, .06], [-.44, .16], [-.425, .3], [-.44, .46], [-.5, .62], [-.55, .78], [-.56, 1], [-.56, 1.4]];
  const tinte = (f, c, k) => { const n = i => Math.round(mez(parseInt(f.slice(i, i + 2), 16), parseInt(c.slice(i, i + 2), 16), k)); return `rgb(${n(1)},${n(3)},${n(5)})`; };
  // un dedo: se afina hacia la yema y se ensancha un poco en cada nudillo
  function dedo(g, [ax, ay, bx, by, cx, cy, dx, dy, w], k0, k1, ancho, corre) {
    const iz = [], de = []; for (let i = 0; i <= 18; i++) { const k = mez(k0, k1, i / 18), q = 1 - k, x = q * q * q * ax + 3 * q * q * k * bx + 3 * q * k * k * cx + k * k * k * dx, y = q * q * q * ay + 3 * q * q * k * by + 3 * q * k * k * cy + k * k * k * dy;
      const tx = q * q * (bx - ax) + 2 * q * k * (cx - bx) + k * k * (dx - cx), ty = q * q * (by - ay) + 2 * q * k * (cy - by) + k * k * (dy - cy), n = Math.hypot(tx, ty) || 1;
      const nudo = 1 + .13 * Math.exp(-(((k - .42) / .07) ** 2)) + .1 * Math.exp(-(((k - .74) / .06) ** 2)), punta = i === 18 && k1 === 1 ? .45 : 1, h = w * mez(1, .56, k) * nudo * punta * ancho, s = corre * w * mez(1, .56, k);
      const nx = -ty / n, ny = tx / n; iz.push([x + nx * (s + h), y + ny * (s + h)]); de.push([x + nx * (s - h), y + ny * (s - h)]); }
    g.beginPath(); [...iz, ...de.reverse()].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  }
  function curva(g, l) { g.beginPath(); g.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) g.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); g.lineTo(...l.at(-1)); g.closePath(); }
  function manos(g, W, H, a, ox, oy, t) {
    const v = suya, llega = Math.max(a ** 1.3, v); if (llega < .04) return; const u = Math.min(H * .98, W * 1.12), cy = oy + u * .15, ax = Math.max(.6, Math.min(1, W / 2 / u / .76));
    if (v > .02) { // fuera de la bóveda sigue la noche; dentro, la luz de un farol
      const d = g.createRadialGradient(ox, cy, u * .2, ox, cy, u * .95); d.addColorStop(0, 'rgba(16,20,52,0)'); d.addColorStop(.45, `rgba(16,22,56,${.5 * v})`); d.addColorStop(1, `rgba(8,12,34,${.86 * v})`); g.fillStyle = d; g.fillRect(0, 0, W, H);
      const l = g.createRadialGradient(ox, cy - u * .1, 0, ox, cy - u * .1, u * .5); l.addColorStop(0, `rgba(255,190,96,${.5 * v})`); l.addColorStop(1, 'rgba(255,150,70,0)'); g.globalCompositeOperation = 'soft-light'; g.fillStyle = l; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    // la de la izquierda es la de quien lee, fría; la otra, la de ella. El calor pasa de una a otra por las yemas
    const tonos = k => ({ medio: tinte('#1d3644', '#ad6644', k), clara: tinte('#3a5964', '#dd9a60', k), honda: tinte('#0a1620', '#5d2f42', k) }), suyos = tonos(v), propios = { medio: tinte('#1d3644', '#41687c', v), clara: tinte('#3a5964', '#86a9b4', v), honda: tinte('#0a1620', '#1b3148', v) };
    for (const s of [1, -1]) { const { medio, clara, honda } = s === 1 ? propios : suyos; g.save(); g.translate(ox, cy); g.scale(s * u * ax, u); g.translate(-(1 - llega) * .75, Math.sin(t * .6 + s) * .006 * v); g.rotate(-(1 - llega) * .22 + Math.sin(t * .45) * .008 * v);
      const lado = g.createLinearGradient(-.78, 0, -.44, 0); lado.addColorStop(0, honda); lado.addColorStop(.55, medio); lado.addColorStop(1, clara);
      const pinta = f => { g.fillStyle = honda; dedo(g, f, 0, 1, 1.06, -.04); g.fillStyle = medio; dedo(g, f, 0, .99, .92, .06); g.globalAlpha = .5; g.fillStyle = clara; dedo(g, f, .06, .97, .5, .34); g.globalAlpha = 1;
        if (s === 1 && calor > .03 && f !== PULGAR) for (const [k, q] of [[1, .35], [.72, .45], [.42, .6]]) { g.globalAlpha = q; g.fillStyle = suyos.medio; dedo(g, f, 1 - calor * k, .99, .9, .06); g.globalAlpha = 1; } };
      DEDOS.forEach(pinta); g.fillStyle = lado; curva(g, PALMA); g.fill();
      // tendones y muñeca: piedra que recuerda haber sido una mano
      g.lineCap = 'round'; g.strokeStyle = honda; g.globalAlpha = .4; g.lineWidth = .012; for (const [x, y, z] of [[-.64, .1, -.67], [-.585, .14, -.64], [-.525, .2, -.6]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - .01, .35, z, .62); g.stroke(); } g.globalAlpha = 1;
      pinta(PULGAR); g.restore(); }
  }
  // La pintura recorre cada dedo de la muñeca a la yema, con el color que tiene el dibujo en ese punto
  const CARNE = [...DEDOS, PULGAR, [-.6, .08, -.6, .4, -.66, .7, -.66, 1.2, .13]];
  function acariciar(dt, api) {
    if (suya < .2 || n > INSTANTES) return; const { W, H } = api, u = Math.min(H * .98, W * 1.12), ax = Math.max(.6, Math.min(1, W / 2 / u / .76)), ox = yo.origen.x * W, cy = yo.origen.y * H + u * .15;
    roce += dt * 330 * suya * (quieto ? .5 : 1);
    while (roce >= 1) { roce--; const f = CARNE[Math.random() * CARNE.length | 0], palma = f === CARNE.at(-1), k = Math.random() * .97, q = 1 - k, s = Math.random() < .5 ? 1 : -1, w = f[8] * (palma ? 1 : mez(1, .56, k));
      const tx = q * q * (f[2] - f[0]) + 2 * q * k * (f[4] - f[2]) + k * k * (f[6] - f[4]), ty = q * q * (f[3] - f[1]) + 2 * q * k * (f[5] - f[3]) + k * k * (f[7] - f[5]), l = Math.hypot(tx, ty) || 1, d = az(-.92, .92) * w;
      const X = q * q * q * f[0] + 3 * q * q * k * f[2] + 3 * q * k * k * f[4] + k * k * k * f[6] - ty / l * d, Y = q * q * q * f[1] + 3 * q * q * k * f[3] + 3 * q * k * k * f[5] + k * k * k * f[7] + tx / l * d;
      const x = (ox + s * u * ax * X) / W, y = (cy + u * Y) / H, c = x > 0 && x < 1 && y > 0 && y < 1 && tomar(x, y); if (!c) continue; const j = az(-.045, .045);
      if (!palma && k > .22) huella[(y * 60 | 0) * 96 + (x * 96 | 0)] = 1;
      api.trazo(x, y, u / H * (palma ? az(.03, .06) : az(.018, .042)), u / H * (palma ? az(.008, .016) : az(.004, .0095)), Math.atan2(ty, s * ax * tx) + az(-.1, .1), az(-.25, .25), [c[0] + j, c[1] + j * .6, c[2] - j * .5].map(v => Math.max(0, v))); }
  }
  let roce = 0, calor = 0, recordo = false, serie = null, serie0 = 0, ascua = 0; const huella = new Uint8Array(96 * 60);
  // La brasa: el corazón de quien lee, donde estaría su pecho
  function brasa(g, W, H) { const R = H * (.1 - .03 * suya), d = g.createRadialGradient(m.x * W, m.y * H, 0, m.x * W, m.y * H, R); d.addColorStop(0, `rgba(255,150,60,${.95 * mia})`); d.addColorStop(.3, `rgba(${206 + 30 * suya | 0},${48 + 82 * suya | 0},40,${(.7 - .3 * suya) * mia})`); d.addColorStop(1, 'rgba(120,20,40,0)'); g.fillStyle = d; g.fillRect(m.x * W - R, m.y * H - R, R * 2, R * 2); }

  // Cuando se suelta, queda su huella: la pintura de alrededor se renueva y la de los dedos no
  yo.salta = (x, y) => n > INSTANTES && dada && x >= 0 && x < 1 && y >= 0 && y < 1 && huella[(y * 60 | 0) * 96 + (x * 96 | 0)] === 1 && Math.random() < (n < NUNCA ? .985 : gasto);
  let gasto = .985; // la lluvia la va gastando
  yo.suena = ausente => ({ lluvia: mez(.62, .1, cerco), tejado: mez(.9, .22, cerco), pulso: ausente ? .3 : mez(.35, 1, Math.max(cerco, suya * .55)), calma: calma() });

  const poner = (e, abajo) => { punt = { x: e.clientX / innerWidth, y: e.clientY / innerHeight, t: performance.now(), abajo, raton: e.pointerType === 'mouse' }; };
  const avanzar = () => { if (n === AHOGO && !dada && espera - falta > 1.2) aguarda = 9; if (falta < Infinity && (espera - falta > .8 || n < 0)) falta = Math.min(falta, .9); };
  let ini = null;
  cv.addEventListener('pointerdown', e => { ini = { x: e.clientX, y: e.clientY, t: performance.now() }; poner(e, true); });
  addEventListener('pointerup', e => { if (ini && e.target === cv && performance.now() - ini.t < 350 && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 10) avanzar(); ini = null; if (e.pointerType === 'mouse' && e.target === cv) poner(e, false); else punt = null; });
  addEventListener('pointercancel', () => { punt = ini = null; });
  addEventListener('pointermove', e => { const d = punt ? Math.hypot(e.clientX - punt.x * innerWidth, e.clientY - punt.y * innerHeight) : 99; inquieto = Math.min(1, inquieto + Math.min(d, 60) / 900);
    if (e.target !== cv) { punt = null; return; } if (d > 7) { if (punt?.abajo) poner(e, true); else if (e.pointerType === 'mouse') poner(e, false); } });
  document.documentElement.addEventListener('pointerleave', () => { if (!punt?.abajo) punt = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => { tecla = false; punt = null; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !hoja.hidden) { abrir(false); boton.focus(); } if ([' ', 'Enter'].includes(e.key) && e.target.closest?.('button,a')) return;
    if ([' ', 'ArrowRight', 'Enter'].includes(e.key)) { e.preventDefault(); if (e.repeat) { tecla = true; return; } avanzar(); } else if (e.key === 'ArrowLeft' && !hoja.hidden && n > 0) salto = n - 1; });
  addEventListener('keyup', () => { tecla = false; });
  yo.estado = () => ({ n, de: FRASES.length, cerco: +cerco.toFixed(2), luz: +luz.toFixed(2), mia: +mia.toFixed(2), suya: +suya.toFixed(2), dada, m, falta: +falta.toFixed(1), frase: caja.textContent, momentos: [AHOGO, MANO, INSTANTES, NUNCA], integro: FRASES.join('').replace(/\s/g, '') === texto.replace(/\s/g, '') });
  return yo;
})();
