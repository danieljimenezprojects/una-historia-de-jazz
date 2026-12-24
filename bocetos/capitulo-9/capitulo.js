// CAPÍTULO 9. «me estaba tocando a mí»
// Una pieza que se inventa al empezar, suena una vez y termina. Cada frase del texto llega con una frase del violín
// y cada nota deja su color. El texto se lee de js/historia.js: aquí no se copia ni se cambia nada.
// Para estudiarlo:  ?frase=7 empieza en esa frase   estudio.paso(10) adelanta diez segundos
window.DIRECTOR = (() => {
  const P = new URLSearchParams(location.search), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const texto = HISTORIA.find(c => c.n === 9).texto.trim(), parrafos = texto.split('\n').filter(p => p.trim());
  const FRASES = parrafos.flatMap(p => p.match(/[^.]+\.+/g).map(f => f.trim()));
  // Cuánto puede la música con quien escucha, frase a frase. Termina, en lo más alto, cuando el texto dice «Entonces terminó»
  const ANIMO = [.04, .14, .28, .45, .5, .68, .94, 1, .16], QUIEBRE = FRASES.findIndex(f => f.includes('me estaba tocando a mí')), FIN = FRASES.findIndex(f => f.startsWith('Entonces terminó'));
  const caja = document.getElementById('frase'), hoja = document.getElementById('texto'), boton = document.getElementById('leer');
  const az = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.random() * l.length | 0], mez = (a, b, k) => a + (b - a) * k;

  // LEER. El texto entero al lado de la escena: se ilumina la frase que está pasando y, al tocar otra, la escena va a ella
  let salto = null, tocado = -9999; const enlaces = [];
  parrafos.forEach(p => { const e = document.createElement('p'); p.match(/[^.]+\.+/g).forEach((f, i) => { const a = document.createElement('a'), k = enlaces.length; a.href = '#' + k; a.textContent = f.trim();
    a.onclick = ev => { ev.preventDefault(); salto = k; tocado = -9999; }; if (i) e.append(' '); e.append(a); enlaces.push(a); }); hoja.append(e); });
  const senalar = () => { enlaces.forEach((a, i) => i === Math.min(n, FRASES.length - 1) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const a = enlaces[Math.min(n, FRASES.length - 1)]; if (!a || hoja.hidden || performance.now() - tocado < 6000) return; // si está leyendo por su cuenta, no se le mueve la hoja
    hoja.scrollTo({ top: a.offsetTop - hoja.clientHeight * .3, behavior: quieto ? 'auto' : 'smooth' }); };
  const abrir = si => { hoja.hidden = !si; document.body.classList.toggle('leyendo', si); boton.textContent = si ? 'cerrar' : 'leer'; boton.setAttribute('aria-expanded', si); if (si) { tocado = -9999; senalar(); } };
  boton.onclick = () => abrir(hoja.hidden); for (const e of ['wheel', 'touchmove']) hoja.addEventListener(e, () => { tocado = performance.now(); }, { passive: true });

  // LA PIEZA. Un motivo de cinco notas nace con la visita; cada frase lo dice de otra manera
  const ESCALA = [50, 52, 53, 55, 57, 58, 62, 64, 65, 67, 69, 70, 74, 76, 77, 79, 81, 82, 86, 88, 89];
  let motivo; do { motivo = [0]; while (motivo.length < 5) motivo.push(motivo.at(-1) + uno([-2, -1, 1, 1, 2, 3])); } while (Math.max(...motivo) - Math.min(...motivo) < 3 || new Set(motivo).size < 4);
  // Cada visita tiene también su ritmo: el capítulo 12 lo recuerda en un latido
  const ritmo = Array.from({ length: 4 }, () => uno([.6, .8, 1, 1.5])); if (new Set(ritmo).size < 2) ritmo[1] = 1.5; try { localStorage.setItem('jazz-ritmo', JSON.stringify(ritmo)); } catch {}
  function componer(dura, a) {
    const notas = [], base = Math.round(mez(4, 12, a)); let t = .15, i = 0, giro = uno([0, 0, 1, -1]);
    const util = dura * mez(.8, .93, a);
    while (t < util) {
      if (i % 5 === 0) giro += uno([-1, 0, 1, 2]) * (a > .4 ? 1 : 0); if (giro > 5) giro = 0;
      const vuelta = a > .7 && i % 10 > 4 ? -1 : 1, g = Math.max(0, Math.min(20, base + giro + motivo[i % 5] * vuelta)), cierre = i % 5 === 4;
      let d = mez(1.75, .27, a ** .8) * az(.93, 1.08) * (cierre ? 2.1 : ritmo[i % 5]); if (t + d > util) d = Math.max(.6, util - t + .3);
      const v = mez(.12, .23, a) * az(.85, 1.1); notas.push({ en: t, d, m: ESCALA[g], v });
      if (a > .8 && (cierre || Math.random() < .2)) notas.push({ en: t, d, m: ESCALA[Math.max(0, g - uno([2, 4, 5]))], v: v * .6 });
      t += d; i++; if (cierre && a < .5) t += az(.25, .7);
    }
    return notas;
  }

  // De grave a agudo: ultramar, verde azulado, verde, amarillo, naranja, rojo
  const TONOS = [[.07, .12, .62], [.03, .36, .56], [.1, .5, .3], [.96, .76, .16], [.98, .46, .08], [.88, .1, .14]];
  const tono = m => { const k = Math.max(0, Math.min(4.99, (m - 50) / 39 * 5)), i = k | 0; return TONOS[i].map((v, j) => mez(v, TONOS[i + 1][j], k - i)); };

  let n = Math.max(-1, Math.min(FRASES.length, P.has('frase') ? +P.get('frase') : 0) - 1), falta = P.has('frase') ? .5 : 12, reloj = 0, meta = 0, notas = [], palabras = [], acabo = n >= FIN, resto = 0, mano = 0, espera = 0, corte = Infinity, roto = 0, callo = -99, goteo = false;
  const yo = { lugar: 1, animo: 0, origen: { x: .6, y: .5 } };

  function decir(f, dura) {
    const poner = () => { caja.className = ''; caja.replaceChildren(...f.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.textContent = w; return i ? [' ', s] : [s]; }));
      const l = [...caja.querySelectorAll('span')]; palabras = l.map((s, i) => ({ s, en: reloj + i / l.length * dura * .5 })); };
    poner();
  }
  function siguiente(api) {
    n++; if (n >= FRASES.length) { falta = Infinity; return; }
    if (n === FIN && !acabo) { // el violín calla antes de que el texto lo diga
      acabo = true; n--; falta = 5; meta = 0; notas = []; Oir.tocar([]); callo = reloj; goteo = false; api.llegar(6); return; }
    if (n === FRASES.length - 1) api.llegar(7, true); // «decidí acercarme»
    const f = FRASES[n], dura = Math.max(5, 2 + f.length * .068); falta = dura + (n < FIN ? 0 : 1.6); espera = falta;
    if (n < FIN) { meta = ANIMO[n]; let p; corte = Infinity;
      if (n === QUIEBRE) { // en lo más alto se rompe hacia dentro: una sola nota grave que viene hacia quien lee
        const c = dura * .36; corte = reloj + c; p = componer(c, 1).filter(x => x.en < c - .1).map(x => ({ ...x, d: Math.min(x.d, c - x.en) })); p.push({ en: c + .45, d: dura - c - .2, m: 55, v: .24, r: 1 }); }
      else if (n === QUIEBRE + 1) p = [{ en: .1, d: dura * .8, m: 55, v: .1, r: 1 }];
      else p = componer(dura, meta);
      notas = p.map(x => ({ ...x, t0: reloj + x.en, lado: az(-.45, .45) })); Oir.tocar(p); }
    decir(f, dura); senalar();
  }
  // Ir a una frase: la plaza, la luz y el violín se ponen donde estaban en ese momento
  function ir(k, api) {
    const fin = k >= FIN; Oir.tocar([]); notas = []; meta = 0;
    if (fin ? k < FRASES.length - 1 && Escena.donde() !== 6 : acabo) api.llegar(fin ? 6 : 1, true);
    acabo = fin; roto = k === QUIEBRE + 1 ? 1 : 0; callo = -99; yo.animo = fin ? 0 : ANIMO[k] * .75; n = k - 1; siguiente(api);
  }

  let gotaRoja = 0, hilo = 0;
  yo.paso = (dt, api) => {
    reloj += dt; falta -= dt; mano *= Math.exp(-dt * 1.6); Oir.temblor(mano);
    // sube despacio y se corta de golpe
    yo.animo += (meta - yo.animo) * (1 - Math.exp(-dt * (acabo ? 2.4 : roto > .02 ? 1.5 : .55))); if (yo.animo < .004) yo.animo = 0;
    if (reloj >= corte) { corte = Infinity; meta = .2; roto = Math.max(roto, .03); }
    roto += ((!acabo && (roto > .02 || n === QUIEBRE + 1) ? 1 : 0) - roto) * (1 - Math.exp(-dt * 1.1));
    // después del violín calla también la lluvia; cae una gota y vuelve el agua
    const hueco = reloj - callo; yo.seco = hueco < 2.4; if (yo.seco && hueco > 1.7 && !goteo) { goteo = true; Oir.gota(); }
    if (n >= FRASES.length - 1 && (gotaRoja += dt) > .35) { gotaRoja = 0; for (const [x, y, w] of [[.494, .925, .026], [.507, .938, .017], [.499, .953, .01]]) api.trazo(x + az(-.002, .002), y, w * az(.85, 1.1), .0052, az(-.05, .05), az(-.3, .3), [.6 + az(0, .16), .06, .08]); } // lo que queda de la música, en un charco entre los dos
    if (!acabo) { const q = Escena.punto(118, -104); yo.origen = q; }
    palabras.forEach(p => { if (reloj >= p.en) p.s.classList.add('ya'); });
    if (falta < 1.1 && n < FRASES.length - 1) caja.classList.add('cae');
    if (salto !== null) { const k = salto; salto = null; ir(k, api); } else if (falta <= 0) siguiente(api);
    // cada nota sale del violín y se queda en la tela
    const a = yo.animo, bajo = caja.getBoundingClientRect().bottom / innerHeight + .02;
    for (const x of notas) { const e = reloj - x.t0; if (e < 0 || e > x.d) continue;
      if (x.r) { // la nota rota no estalla: baja del violín hasta quien mira
        hilo += dt * 46 * (quieto ? .5 : 1); while (hilo >= 1) { hilo--; const k = Math.min(1, e / x.d * 1.5) * az(.05, 1), tx = .5 + Math.sin(k * 5) * .02, an = Math.atan2((1.04 - yo.origen.y) * api.H, (tx - yo.origen.x) * api.W);
          api.trazo(mez(yo.origen.x, tx, k), mez(yo.origen.y, 1.04, k) + az(-.01, .01), mez(.012, .06, k), mez(.0016, .011, k * k) * az(.6, 1.3), an + mano * az(-.8, .8), az(-.3, .3), Math.random() < .8 ? [.78, .08, .1] : [.96, .42, .12]); } continue; }
      resto += dt * mez(14, 150, a) * (quieto ? .3 : 1);
      while (resto >= 1) { resto--; const lejos = (.04 + e / x.d * mez(.12, .95, a)) * az(.6, 1.15), alto = (x.m - 50) / 39, an = mez(2.9, -1.1, alto) * -1 + x.lado + az(-.22, .22) * (1 + mano * 5) + (Math.random() < a * .45 ? az(-2.6, 2.6) : 0);
        const px = yo.origen.x + Math.cos(an) * lejos * api.H / api.W, py = yo.origen.y + Math.sin(an) * lejos; if (px < -.05 || px > 1.05 || py < -.05 || py > 1.05) continue;
        const c = tono(x.m), sombra = py < bajo ? .34 : 1, r = az(-.05, .05); // donde se lee, el color baja la voz
        api.trazo(px, py, mez(.012, .062, a) * az(.6, 1.5), mez(.0025, .0125, a) * az(.6, 1.4), an + mano * az(-1, 1), az(-.6, .6) + mano * az(-2, 2), c.map(v => Math.max(0, (v + r) * sombra))); } }
  };

  // EL MOTIVO se deforma con quien escucha: el cielo se enciende y la plaza se inclina
  const copia = document.createElement('canvas'), CIELO = ['#0b1230', '#3a0f2c', '#101c4e', '#6d1a22', '#0c3a48', '#8e2f17', '#1a1650', '#a8431a', '#5a1030'];
  yo.motivo = (l, t) => { const a = yo.animo; if (roto > .03) { const g = l.getContext('2d'), o = yo.origen, W = l.width, H = l.height, d = g.createRadialGradient(o.x * W, o.y * H, 0, o.x * W, o.y * H, H * mez(1.3, .62, roto)); g.setTransform(1, 0, 0, 1, 0, 0); d.addColorStop(0, 'rgba(6,9,24,0)'); d.addColorStop(.22, `rgba(6,9,24,${roto * .3})`); d.addColorStop(1, `rgba(5,7,20,${roto * .93})`); g.fillStyle = d; g.fillRect(0, 0, W, H); if (roto > .5) return; }
    if (a < .03) return; const g = l.getContext('2d'), W = l.width, H = l.height, y1 = Escena.punto(0, -236).y * H, y2 = Escena.punto(0, -280).y * H, x1 = Escena.punto(76, 0).x * W, o = yo.origen;
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, y2); g.lineTo(x1, y2); g.lineTo(x1, y1); g.lineTo(0, y1); g.clip(); g.globalAlpha = Math.min(1, a * 1.15);
    CIELO.forEach((c, i) => { const y = i / CIELO.length * y1; g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + Math.sin(x * .011 + i * 1.3 + t * .22) * y1 * .07 - (x / W) * y1 * .12); g.lineTo(W, H); g.fill(); }); g.restore();
    const d = g.createRadialGradient(o.x * W, o.y * H, 0, o.x * W, o.y * H, Math.max(W, H) * .62); d.addColorStop(0, `rgba(255,120,20,${a * .5})`); d.addColorStop(.4, `rgba(214,30,40,${a * .52})`); d.addColorStop(1, `rgba(14,30,170,${a * .62})`);
    g.globalCompositeOperation = 'overlay'; g.fillStyle = d; g.fillRect(0, y1, W, H - y1); g.globalCompositeOperation = 'source-over';
    copia.width = W; copia.height = H; const c = copia.getContext('2d', { willReadFrequently: true }), F = H * .055 * a * a; c.drawImage(l, 0, 0);
    for (let y = 0; y < H; y += 3) g.drawImage(copia, 0, y, W, 3, Math.sin(y * 9 / H + t * .8) * F + (y / H - .6) * F * 1.4, y, W, 3);
    c.drawImage(l, 0, 0); for (let x = 0; x < W; x += 3) g.drawImage(copia, x, 0, 3, H, x, Math.sin(x * 11 / H - t * .6) * F * .8 + Math.abs(x / W - o.x) * F * 1.8 - F * .5, 3, H); };

  // Al terminar, la plaza vuelve a su sitio, pero en el agua queda lo que sonó
  yo.salta = (x, y) => acabo && Escena.donde() === 6 && y > Escena.suelo() + .035 && Math.random() < .965;
  yo.suena = ausente => yo.seco ? { lluvia: 0, tejado: 0, violin: 1, solo: true, suave: .1 } : ({ lluvia: acabo ? .62 : mez(.6, .16, yo.animo), tejado: acabo ? .7 : mez(.45, .1, yo.animo), violin: ausente ? .25 : 1, solo: true });

  // Un toque o una tecla adelantan la frase; mover la mano hace temblar la cuerda
  let px = 0, py = 0, t0 = 0, ant = null;
  const cv = document.getElementById('cuadro'), avanzar = () => { if (falta < Infinity && (espera - falta > .8 || n < 0)) falta = Math.min(falta, .9); };
  cv.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; t0 = performance.now(); });
  cv.addEventListener('pointerup', e => { if (performance.now() - t0 < 350 && Math.hypot(e.clientX - px, e.clientY - py) < 10) avanzar(); });
  addEventListener('pointermove', e => { if (ant) mano = Math.min(1, mano + Math.hypot(e.clientX - ant.x, e.clientY - ant.y) / 1400); ant = { x: e.clientX, y: e.clientY }; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !hoja.hidden) { abrir(false); boton.focus(); } if ([' ', 'Enter'].includes(e.key) && e.target.closest?.('button,a')) return;
    if ([' ', 'ArrowRight', 'Enter'].includes(e.key)) { e.preventDefault(); avanzar(); } else if (e.key === 'ArrowLeft' && !hoja.hidden && n > 0) salto = Math.min(n, FRASES.length) - 1; });
  yo.componer = componer; yo.estado = () => ({ n, de: FRASES.length, animo: +yo.animo.toFixed(2), falta, acabo, notas: notas.length, frase: caja.textContent, visibles: caja.querySelectorAll('.ya').length, integro: FRASES.join('').replace(/\s/g, '') === texto.replace(/\s/g, '') });
  return yo;
})();
