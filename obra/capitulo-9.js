// CAPÍTULO 9. «me estaba tocando a mí»
// Una pieza que se inventa al empezar, suena una vez y termina. Cada nota deja su color.
(window.CAPITULOS ||= {})[9] = O => {
  const quieto = O.quieto, FRASES = O.frases, caja = O.caja;
  // Cuánto puede la música con quien escucha, frase a frase. Termina, en lo más alto, cuando el texto dice «Entonces terminó»
  const ANIMO = [.04, .14, .28, .45, .5, .68, .94, 1, .16], QUIEBRE = FRASES.findIndex(f => f.includes('me estaba tocando a mí')), FIN = FRASES.findIndex(f => f.startsWith('Entonces terminó'));
  const az = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.random() * l.length | 0], mez = (a, b, k) => a + (b - a) * k;

  let salto = null;
  // LA PIEZA. Está escrita, en re menor: un salto de sexta que quiere llegar y siempre cae. Cada frase del texto tiene la suya.
  // Lo que cambia en cada visita es cómo se toca: el ritmo del tema, los adornos y el aire.
  const ritmo = uno([[1, 3, 1, 1], [1.5, 2.5, .7, 1.3], [.7, 2.8, 1.5, 1]]); // el capítulo 12 lo recuerda en un latido
  try { localStorage.setItem('jazz-ritmo', JSON.stringify(ritmo)); } catch {}
  const tema = l => l.map((m, i) => [m, ritmo[i]]), arpegio = (l, alto) => [...l.map(m => [m, .25]), [alto, 1]];
  // n: [nota, pulsos, segunda cuerda]   b: [acorde grave, pulsos]
  const PIEZA = [
    { n: [[62, 3], [69, 3], [67, 1], [65, 1], [64, 3]], b: [] },
    { n: [...tema([69, 77, 76, 74]), [73, 2], [76, 1], [69, 1], [70, 1], [79, 3], [77, 1], [76, 1], [74, 2], [77, 1], [76, 2.5]], b: [[[38, 50, 57], 6], [[45, 52, 55], 4], [[43, 50, 58], 6], [[45, 52, 57], 5.5]] },
    { n: [[72, 1], [81, 2.5], [79, 1], [77, 1], [76, 2.5]], b: [[[41, 53, 57], 5.5], [[36, 52, 55], 2.5]] },
    { n: [[82, 1.5, 65], [81, 1, 65], [79, 1.5, 62], [77, 1, 62], [72, 1.5, 62], [70, 1, 62], [74, 1.5, 64], [73, 2.5, 64]], b: [[[38, 50, 57], 2.5], [[46, 53, 58], 2.5], [[43, 50, 58], 2.5], [[45, 52, 55], 4]] },
    { n: [...tema([74, 82, 81, 79]), [78, 2], [81, 1], [74, 2]], b: [[[43, 50, 58], 6], [[38, 54, 60], 5]] },
    { n: [...arpegio([55, 62, 67, 70], 74), ...arpegio([60, 64, 67, 70], 76), ...arpegio([60, 65, 69, 72], 77), ...arpegio([62, 65, 70, 74], 79), ...arpegio([64, 67, 70, 76], 82), ...arpegio([61, 64, 69, 73], 81)], b: [[[43, 50], 2], [[36, 52], 2], [[41, 53], 2], [[46, 53], 2], [[40, 55], 2], [[45, 52], 2]] },
    { n: [[81, ritmo[0]], [89, ritmo[1], 81], [88, ritmo[2]], [86, ritmo[3]], [85, 2, 76], [88, 1], [81, 1], ...[79, 81, 82, 85, 86, 88, 89, 91].map(m => [m, .5]), [93, 4, 85]], b: [[[38, 50, 57, 65], 6], [[45, 52, 55, 61], 4], [[46, 53, 58, 62], 2], [[43, 52, 58, 61], 2], [[45, 52, 57, 61], 4]] },
    { n: [[93, 2, 86], ...[91, 89, 88, 86].map(m => [m, .5]), [94, 2, 86], ...[93, 91, 89, 88].map(m => [m, .5])], b: [[[43, 50, 58, 62], 4], [[45, 52, 55, 61], 4]] }];
  function componer(k, dura) {
    const { n, b } = PIEZA[k], a = ANIMO[k], u = dura * .94 / n.reduce((s, x) => s + x[1], 0), notas = []; let t = .12, de = 0;
    n.forEach(([m, p, dos], i) => { const d = p * u * (p < .4 ? az(.94, 1.06) : 1), v = mez(.155, .225, a) * (p >= 2 ? 1.12 : p < .6 ? .86 : 1) * az(.94, 1.05); let en = t, largo = d;
      if (p >= 2 && i && Math.random() < .35) { notas.push({ en, d: .075, m: m + (Math.random() < .5 ? 1 : 2), v: v * .7, de }); en += .075; largo -= .075; }
      notas.push({ en, d: largo, m, v, de }); if (dos) notas.push({ en, d: largo, m: dos, v: v * .5 }); de = m; t += d; });
    t = .12; for (const [l, p] of b) { l.forEach((m, i) => notas.push({ en: t, d: p * u, m, v: mez(.014, .05, a) * (i ? .8 : 1.15), b: 1 })); t += p * u; }
    return notas;
  }

  // De grave a agudo: ultramar, verde azulado, verde, amarillo, naranja, rojo
  const TONOS = [[.07, .12, .62], [.03, .36, .56], [.1, .5, .3], [.96, .76, .16], [.98, .46, .08], [.88, .1, .14]];
  const tono = m => { const k = Math.max(0, Math.min(4.99, (m - 50) / 39 * 5)), i = k | 0; return TONOS[i].map((v, j) => mez(v, TONOS[i + 1][j], k - i)); };

  let n = O.desde - 1, falta = .4, reloj = 0, meta = 0, notas = [], acabo = O.desde >= FIN, resto = 0, mano = 0, espera = 0, corte = Infinity, roto = 0, callo = -99, goteo = false;
  const yo = { lugar: 1, animo: 0, origen: { x: .6, y: .5 } };

  const decir = (f, dura) => O.decir(f, dura, 'palabra');
  function siguiente(api) {
    n++; if (n >= FRASES.length) { n--; falta = Infinity; O.fin(); return; }
    if (n === FIN && !acabo) { // el violín calla antes de que el texto lo diga
      acabo = true; n--; falta = 5; meta = 0; notas = []; Oir.tocar([]); callo = reloj; goteo = false; api.llegar(6); return; }
    if (n === 1 && Escena.donde() !== 1) api.llegar(1); // empieza donde el 5 lo dejó y luego se abre la plaza
    if (n === FRASES.length - 1) api.llegar(7, true); // «decidí acercarme»
    const f = FRASES[n], dura = Math.max(5, 2 + f.length * .068); falta = dura + (n < FIN ? 0 : 1.6); espera = falta;
    if (n < FIN) { meta = ANIMO[n]; let p; corte = Infinity;
      if (n === QUIEBRE) { // en lo más alto se rompe hacia dentro: una sola nota grave que viene hacia quien lee
        const c = dura * .36; corte = reloj + c; p = componer(n, c).map(x => ({ ...x, d: Math.min(x.d, c - x.en) })); p.push({ en: c + .45, d: dura - c - .2, m: 55, v: .24, r: 1 }); }
      else if (n === QUIEBRE + 1) p = [{ en: .1, d: dura * .5, m: 55, v: .1, r: 1 }, { en: dura * .56, d: dura * .12, m: 69, v: .045 }, { en: dura * .68, d: dura * .24, m: 77, v: .05, de: 69 }]; // y el tema, casi sin arco, que ya no cae
      else p = componer(n, dura);
      notas = p.filter(x => !x.b).map(x => ({ ...x, t0: reloj + x.en, lado: az(-.45, .45) })); Oir.tocar(p); }
    decir(f, dura); O.senalar(n);
  }
  // Ir a una frase: la plaza, la luz y el violín se ponen donde estaban en ese momento
  function ir(k, api) {
    const fin = k >= FIN; Oir.tocar([]); notas = []; meta = 0;
    if (fin ? k < FRASES.length - 1 && Escena.donde() !== 6 : acabo || Escena.donde() !== (k ? 1 : Escena.LUZ.toca)) api.llegar(fin ? 6 : k ? 1 : Escena.LUZ.toca, 2);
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
    if (falta < 1.1) O.cae();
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
  yo.suena = ausente => yo.seco ? { lluvia: 0, tejado: 0, violin: 1, solo: true, suave: .1 } : ({ lluvia: n < 1 && !acabo ? .16 : acabo ? .62 : mez(.6, .16, yo.animo), tejado: acabo ? .7 : mez(.45, .1, yo.animo), violin: ausente ? .25 : 1, solo: true });

  // Un toque o una tecla adelantan la frase; mover la mano hace temblar la cuerda
  let ant = null; yo.avanzar = () => { if (falta < Infinity && (espera - falta > .8 || n < 0)) falta = Math.min(falta, .9); };
  O.oye(window, 'pointermove', e => { if (ant) mano = Math.min(1, mano + Math.hypot(e.clientX - ant.x, e.clientY - ant.y) / 1400); ant = { x: e.clientX, y: e.clientY }; });
  yo.ir = k => { salto = k; }; yo.n = () => n; if (O.desde > 0) salto = O.desde;
  return yo;
};
