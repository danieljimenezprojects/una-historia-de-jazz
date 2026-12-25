// EL OÍDO. Todo se genera en el momento: no hay grabaciones ni melodías ajenas.
// Oir.seguir({...}) dice qué se oye ahora; cada valor va de 0 a 1 y se desliza hasta el nuevo.
//   lluvia, tejado (gotas cercanas), sala (la gente y las tazas), banda (el trío), cristal (0 cerrado, 1 dentro),
//   violin, campana, trafico, pasos, pulso, tension (cuerdas que suben y no resuelven)
const crearSonido = (ctx, salida = ctx.destination) => {
  const az = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.random() * l.length | 0], hz = m => 440 * 2 ** ((m - 69) / 12);
  const gan = (v, a) => { const g = ctx.createGain(); g.gain.value = v; if (a) g.connect(a); return g; };
  const fil = (tipo, f, q, a) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; if (a) b.connect(a); return b; };
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.connect(salida);
  const todo = gan(1.3, lim);

  // El eco de una plaza de piedra
  const eco = ctx.createConvolver(), n = ctx.sampleRate * 2.4 | 0, imp = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let p = 0; for (let i = 0; i < n; i++) { p += ((Math.random() * 2 - 1) - p) * .35; d[i] = p * (1 - i / n) ** 3.2; } }
  eco.buffer = imp; eco.connect(gan(.55, todo));

  const ruido = ctx.createBuffer(2, ctx.sampleRate * 5, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ruido.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const viento = (nodo, v = 1) => { const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true; s.playbackRate.value = v; s.connect(nodo); s.start(0, Math.random() * 4); return s; };

  // Canales. La sala se oye a través de un cristal, que se abre al entrar
  const C = {}; for (const k of ['lluvia', 'tejado', 'violin', 'campana', 'trafico', 'pasos', 'pulso', 'sala', 'banda', 'pajaros', 'viento', 'tension']) C[k] = gan(0);
  const cristal = fil('lowpass', 420, .4, todo), afuera = fil('lowpass', 9000, .3, todo);
  const mas = (k, v, ...d) => { const m = gan(v); C[k].connect(m); d.forEach(x => m.connect(x)); }; // equilibrio, medido
  mas('sala', 2.6, cristal); mas('banda', 2.6, cristal); mas('pajaros', 1.6, todo, gan(.5, eco)); mas('viento', 1.5, todo); mas('tension', 1, todo, gan(.5, eco)); for (const k of ['lluvia', 'tejado', 'trafico']) mas(k, { lluvia: 1, tejado: 2.2, trafico: 2 }[k], afuera);
  mas('violin', 2.5, todo, eco); mas('campana', 1.1, todo); mas('campana', 2.2, eco); mas('pasos', 3.4, todo, gan(.4, eco)); mas('pulso', .75, todo); C.tejado.connect(gan(.25, eco));

  // Lluvia: un velo agudo y un fondo grave que respiran por separado
  viento(fil('bandpass', 1500, .35, fil('lowpass', 5200, .3, gan(.075, C.lluvia)))); const grave = gan(.13, C.lluvia); viento(fil('lowpass', 420, .3, grave), .7);
  viento(fil('bandpass', 520, .5, gan(.09, C.viento)), .6);
  const ola = ctx.createOscillator(), h = gan(.045, grave.gain); ola.frequency.value = .07; ola.connect(h); ola.start();
  viento(fil('bandpass', 5200, .8, gan(.02, C.tejado)), 1.2);
  const rueda = gan(0, C.trafico), rf = fil('bandpass', 700, .5, rueda); viento(rf, .8); viento(fil('lowpass', 110, .5, gan(.12, C.trafico)), .4);

  const env = (g, t, sube, v, baja) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.exponentialRampToValueAtTime(.0001, t + sube + baja); };
  const tono = (a, t, f, v, sube, baja, tipo = 'sine') => { const o = ctx.createOscillator(), g = gan(0, a); o.type = tipo; o.frequency.setValueAtTime(f, t); env(g, t, sube, v, baja); o.connect(g); o.start(t); o.stop(t + sube + baja + .05); return o; };
  const soplo = (a, t, f, q, v, sube, baja) => { const s = ctx.createBufferSource(), g = gan(0); s.buffer = ruido; s.connect(fil('bandpass', f, q, g)); g.connect(a); env(g, t, sube, v, baja); s.start(t, Math.random() * 3); s.stop(t + sube + baja + .05); };
  const lado = (a, x) => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(a); return p; };

  // El trío: contrabajo, piano y escobillas. Improvisa sobre cuatro acordes y recuerda su última frase
  const ACORDES = [[38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [36, 52, 55, 59, 62], [45, 52, 55, 60, 64]], ESCALA = [62, 64, 65, 67, 69, 72, 74, 76];
  const trio = gan(.8, C.banda), piano = fil('lowpass', 1900, .3, trio); let pulsoN = 0, frase = [];
  const tecla = (t, m, v, d) => { tono(piano, t, hz(m), v, .006, d); tono(piano, t, hz(m) * 2.001, v * .28, .004, d * .5); tono(piano, t, hz(m) * 3.004, v * .08, .003, d * .25); };
  function compas(t) {
    const b = 60 / 63, i = pulsoN++, ac = ACORDES[(i >> 2) % 4], sig = ACORDES[((i >> 2) + 1) % 4], q = i % 4;
    const bajo = q === 0 ? ac[0] : q === 3 ? sig[0] + uno([-1, 1]) : ac[0] + uno([7, 12, 3 + (ac === ACORDES[1] || ac === ACORDES[2] ? 1 : 0)]);
    tono(trio, t, hz(bajo), .22, .012, .75, 'triangle'); soplo(trio, t, 5200, .6, q % 2 ? .035 : .016, .05, .22); soplo(trio, t + b * .66, 6500, .7, .014, .02, .1);
    if (q === 0 || (q === 2 && Math.random() < .35)) { const r = q ? b * .66 : az(0, .03); ac.slice(1).forEach((m, k) => tecla(t + r + k * .012, m, .036, 2)); }
    if (i % 8 === 0) { const nueva = Array.from({ length: 6 }, () => Math.random() < .42 ? null : uno(ESCALA)); frase = frase.length && Math.random() < .45 ? frase.map(x => x && Math.random() < .3 ? uno(ESCALA) : x) : nueva; }
    if (i % 8 < 5) [0, .66].forEach((s, k) => { const m = frase[(i % 8 * 2 + k) % 6]; if (m && Math.random() < .8) tecla(t + s * b + az(-.012, .02), m + (Math.random() < .12 ? 12 : 0), az(.05, .085), az(.5, 1.5)); });
    return b;
  }
  // Las voces: once personas que hablan a la vez, al fondo de una sala. Se calculan una vez, muestra a muestra, y dan vueltas.
  // Cada una tiene su garganta, su boca que pasa de una vocal a otra sin saltos, su aire y sus silencios. Ninguna está cerca: solo se oye que hay gente
  const HZ = 22050, VUELTA = 15, corro = ctx.createBuffer(2, HZ * VUELTA, HZ), VOCALES = [[730, 1250, 2500], [470, 1850, 2550], [310, 2150, 2850], [480, 900, 2450], [340, 780, 2350], [560, 1500, 2500]];
  function hablar(quien) {
    const N = HZ * VUELTA, grave = quien % 2 === 0, base = grave ? az(92, 128) : az(165, 215), boca = grave ? 1 : 1.15, x = az(.12, .88), izq = Math.cos(x * 1.5708), der = Math.sin(x * 1.5708), cerca = az(.45, 1), I = corro.getChannelData(0), D = corro.getChannelData(1);
    const y1 = [0, 0, 0], y2 = [0, 0, 0], F = [500, 1400, 2500], A = [0, 0, 0], B = [0, 0, 0], G = [.8, .75, .32]; let fase = 0, s1 = 0, s2 = 0, fuerza = 0, i = az(0, 2.5) * HZ | 0, tono = base; const fin = i + N - HZ * 3; let deriva = 0, soplo = 0;
    while (i < fin) {
      const silabas = 4 + Math.random() * 13 | 0, animo = az(.92, 1.14), pregunta = Math.random() < .2;
      for (let s = 0; s < silabas && i < fin; s++) {
        const ultima = s === silabas - 1, largo = (ultima ? az(.24, .38) : az(.13, .23)) * HZ | 0, v = uno(VOCALES), acento = Math.random() < .3 ? 1.35 : az(.6, 1), sorda = Math.random() < .3, k = s / silabas;
        const meta = base * animo * (1.14 - .26 * k + (acento > 1 ? .08 : 0) + (pregunta && ultima ? .28 : 0));
        for (let j = 0; j < largo; j++, i++) {
          const u = j / largo, golpe = acento * (ultima ? 1 - u : 1) * (.22 + .78 * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** .8);
          fuerza += (golpe - fuerza) * .0022; tono += (meta - tono) * .00045; deriva += (Math.random() - .5) * .02 - deriva * .0004;
          if (!(j & 31)) for (let q = 0; q < 3; q++) { F[q] += (v[q] * boca - F[q]) * .022; const R = Math.exp(-Math.PI * (90 + q * 55) / HZ); A[q] = 2 * R * Math.cos(6.2832 * F[q] / HZ); B[q] = -R * R; }
          fase += tono * (1 + deriva * .02) / HZ; if (fase >= 1) fase -= 1;
          // la cuerda vocal se abre despacio y se cierra deprisa; lo demás es aire
          const pliegue = fase < .62 ? Math.sin(Math.PI * fase / .62) ** 2 * fase * 1.6 : 0, aire = Math.random() * 2 - 1; soplo += ((sorda && u < .3 ? .5 : .07) - soplo) * .004;
          const fuente = (pliegue - .24) * (sorda && u < .22 ? .15 : 1) + aire * soplo; let suma = 0;
          for (let q = 0; q < 3; q++) { const y = fuente * (1 - Math.sqrt(-B[q])) * 6 + A[q] * y1[q] + B[q] * y2[q]; y2[q] = y1[q]; y1[q] = y; suma += y * G[q]; }
          s1 += (suma * fuerza - s1) * .42; s2 += (s1 - s2) * (.2 + .3 * cerca); const m = s2 * cerca, n = i % N; I[n] += m * izq; D[n] += m * der;
        }
      }
      // un silencio: escucha, o bebe. La voz se apaga, no se corta
      const calla = (Math.random() < .3 ? az(1.6, 3.6) : az(.3, .9)) * HZ | 0, cola = Math.min(calla, HZ * .12 | 0); for (let j = 0; j < cola; j++) { let suma = 0; for (let q = 0; q < 3; q++) { const y = A[q] * y1[q] + B[q] * y2[q]; y2[q] = y1[q]; y1[q] = y; suma += y * G[q]; } fuerza *= .999; s1 += (suma * fuerza - s1) * .42; s2 += (s1 - s2) * (.2 + .3 * cerca); const m = s2 * cerca * (1 - j / cola), n = (i + j) % N; I[n] += m * izq; D[n] += m * der; }
      i += calla;
    }
  }
  const VOCES = .08; // cuánto se oye a la gente: siempre por debajo del trío
  // La sala: paredes cercanas y mucha ropa. Junta las voces hasta que dejan de ser de nadie
  const paredes = ctx.createConvolver(), np = ctx.sampleRate * .7 | 0, ip = ctx.createBuffer(2, np, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ip.getChannelData(c); let p = 0; for (let i = 0; i < np; i++) { p += ((Math.random() * 2 - 1) - p) * .3; d[i] = p * Math.exp(-i / np * 6.5); } } paredes.buffer = ip;
  const gente = gan(0, C.sala), tibio = fil('highpass', 300, .5, fil('lowpass', 2300, .3, gente)); paredes.connect(gan(.5, tibio));
  // De una en una, para no detener la pintura mientras se calculan
  const listo = (async () => { for (let q = 0; q < 11; q++) { hablar(q); await new Promise(ya => setTimeout(ya, 30)); }
    let e = 0; for (let c = 0; c < 2; c++) for (const v of corro.getChannelData(c)) e += v * v; const vivo = .1 / Math.sqrt(e / corro.length / 2);
    const f = ctx.createBufferSource(); f.buffer = corro; f.loop = true; f.connect(gan(.4, tibio)); f.connect(paredes); f.start(0, Math.random() * VUELTA); gente.gain.setTargetAtTime(vivo * VOCES, ctx.currentTime, 1); })();
  const taza = t => { const p = lado(C.sala, az(-.7, .7)), f = az(2100, 3400); [1, 1.52, 2.31].forEach((k, i) => tono(p, t, f * k, .016 / (i + 1), .002, .35 / (i + 1))); return az(3, 9); };
  // El violín: frases largas, con aire entre ellas. Nunca repite
  let grado = 4; const ARCO = [50, 55, 57, 58, 62, 64, 65, 67, 69, 70, 74, 76, 77];
  // La caja de madera: una resonancia hecha de muchas pequeñas, que el vibrato va despertando
  const caja = gan(.5, C.violin), madera = ctx.createConvolver(), nm = ctx.sampleRate * .16 | 0, im = ctx.createBuffer(1, nm, ctx.sampleRate), dm = im.getChannelData(0);
  [[276, 1, 14], [462, 1.1, 20], [546, 1.2, 22], ...Array.from({ length: 34 }, (_, i) => { const f = 700 * 1.066 ** i * (1 + Math.sin(i * 12.9) * .025); return [f, (f > 2100 && f < 3300 ? .75 : .42) * (Math.sin(i * 78.2) > 0 ? 1 : -1) * (f > 3600 ? (3600 / f) ** 2 : 1), 26]; })]
    .forEach(([f, v, q]) => { const k = Math.PI * f / q; for (let i = 0; i < nm; i++) { const t = i / ctx.sampleRate; dm[i] += v * Math.sin(6.2832 * f * t) * Math.exp(-k * t); } });
  madera.buffer = im; madera.connect(gan(1, caja)); const cuerpo = [madera, gan(.16, caja)];
  // Quien lee puede hacer temblar la cuerda
  const mano = ctx.createOscillator(), pulso9 = gan(0); mano.frequency.value = 6.4; mano.connect(pulso9); mano.start();
  let grupo = null, bajos = null;
  // Una nota de arco. de: la nota de la que viene, si va ligada; r: rota, el arco pierde la cuerda
  const cuerda = (t, d, m, v, r = 0, de = 0) => { const f = hz(m), o = ctx.createOscillator(), g = gan(0), brillo = fil('lowpass', 1500, .5, g), vib = ctx.createOscillator(), vg = gan(0, o.frequency); o.type = 'sawtooth'; pulso9.connect(o.detune);
    o.frequency.setValueAtTime(de ? hz(de + (m - de) * .35) : f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + (de ? Math.min(.1, d * .3) : Math.min(.09, d * .4)));
    vib.frequency.setValueAtTime(4.9, t); vib.frequency.linearRampToValueAtTime(5.9, t + d); vg.gain.setValueAtTime(0, t); if (d > .3) { vg.gain.setValueAtTime(0, t + Math.min(.22, d * .3)); vg.gain.linearRampToValueAtTime(f * .009, t + Math.min(1, d * .65)); } vib.connect(vg);
    const sube = Math.min(de ? .06 : .13, d * .3), claro = 1100 + v * 13000; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .62, t + sube); g.gain.linearRampToValueAtTime(v, t + d * .55); brillo.frequency.setValueAtTime(claro * .6, t); brillo.frequency.linearRampToValueAtTime(claro * 1.25, t + d * .5); brillo.frequency.linearRampToValueAtTime(claro * .7, t + d + .1);
    if (r) for (let k = .4; k < .95; k += az(.03, .09)) { g.gain.linearRampToValueAtTime(v * az(.25, 1) * (1.15 - k), t + d * k); o.detune.setTargetAtTime(az(-24, 12) * r, t + d * k, .03); } else g.gain.linearRampToValueAtTime(v * .72, t + d * .96);
    g.gain.linearRampToValueAtTime(0, t + d + .13); o.connect(brillo); g.connect(grupo); soplo(grupo, t, 3200, .8, v * (.07 + r * .5), Math.min(.1, d * .3), d * .8); [o, vib].forEach(x => { x.start(t); x.stop(t + d + .2); }); o.onended = () => pulso9.disconnect(o.detune); };
  // Debajo, cuerdas graves: no están en la plaza, son lo que le pasa a quien escucha
  const lecho = (t, d, m, v) => { const g = gan(0, bajos), b = fil('lowpass', 520 + v * 5000, .4, g); [-5, 5].forEach(c => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = c + az(-2, 2); o.connect(b); o.start(t); o.stop(t + d + 1); }); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.9, d * .5)); g.gain.setValueAtTime(v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d + .7); };
  // Una frase ya escrita: [{ en, d, m, v, r, de, b }], en segundos desde ahora
  const tocar = notas => { const t = ctx.currentTime + .05; for (const x of [grupo, bajos]) if (x) x.gain.setTargetAtTime(0, t, .07); grupo = gan(1); bajos = gan(1, C.violin); cuerpo.forEach(b => grupo.connect(b)); // la frase anterior calla
    notas.forEach(n => n.b ? lecho(t + n.en, n.d, n.m, n.v) : cuerda(t + n.en, n.d, n.m, n.v, n.r, n.de)); };
  const temblor = v => pulso9.gain.setTargetAtTime(v * 60, ctx.currentTime, .12);
  function arco(t) {
    const final = Math.random() < .2; grado = Math.max(2, Math.min(12, grado + uno([-2, -1, -1, 1, 1, 2, 3])));
    if (final) grado = uno([4, 8]); const d = final ? az(2.6, 4) : az(.55, 1.9), f = hz(ARCO[grado]), o = ctx.createOscillator(), g = gan(0), vib = ctx.createOscillator(), vg = gan(0, o.frequency);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + .09); vib.frequency.value = az(5, 5.8); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .0075, t + Math.min(.7, d * .6)); vib.connect(vg);
    const v = az(.13, .24); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .6, t + .11); g.gain.linearRampToValueAtTime(v, t + d * .55); g.gain.linearRampToValueAtTime(0, t + d + .16);
    o.connect(g); cuerpo.forEach(b => g.connect(b)); soplo(caja, t, 3200, .8, .012, .1, d * .8); [o, vib].forEach(x => { x.start(t); x.stop(t + d + .2); }); return final ? d + az(1.4, 3.4) : d;
  }
  const bronce = t => { [[.5, .3, 9], [1, .26, 7], [1.19, .2, 5], [1.5, .12, 4], [2, .16, 3.4], [2.74, .07, 2], [4.1, .035, 1.2]].forEach(([k, v, d]) => tono(C.campana, t, 164 * k, v, .006, d)); return az(11, 17); };
  const gota = t => { const o = tono(lado(C.tejado, az(-.8, .8)), t, az(700, 1300), az(.03, .1), .003, az(.05, .12)); o.frequency.exponentialRampToValueAtTime(az(1500, 2600), t + .06); return az(.06, .5); };
  const coche = t => { const d = az(4, 7); rueda.gain.setValueAtTime(.0001, t); rueda.gain.exponentialRampToValueAtTime(.3, t + d * .5); rueda.gain.exponentialRampToValueAtTime(.0001, t + d); rf.frequency.setValueAtTime(500, t); rf.frequency.linearRampToValueAtTime(1500, t + d * .5); rf.frequency.linearRampToValueAtTime(420, t + d); return d + az(3, 11); };
  const trino = t => { const f = az(2600, 4300), p = lado(C.pajaros, az(-.8, .8)); let x = t; for (let i = 0, m = 2 + Math.random() * 5 | 0; i < m; i++) { const o = tono(p, x, f * az(.92, 1.1), .05, .012, az(.05, .11)); o.frequency.exponentialRampToValueAtTime(f * az(.75, 1.35), x + .08); x += az(.08, .17); } return az(.9, 4.5); };
  let pie = 0; const zancada = t => { const p = lado(C.pasos, (pie ^= 1) ? .15 : -.15); soplo(p, t, 260, 1.2, .5, .005, .09); soplo(p, t + .02, 2400, .7, .11, .012, .13); return az(.6, .68); };
  let calma = 0; const latidos = []; const latido = t => { latidos.push(t); if (latidos.length > 12) latidos.shift(); [[0, .5], [.17, .34]].forEach(([s, v]) => { const o = tono(C.pulso, t + s, 74, v, .01, .17); o.frequency.exponentialRampToValueAtTime(42, t + s + .15); }); return .56 + .5 * calma; };

  // LA TENSIÓN: un racimo de cuerdas que tiembla y sube medio tono a medio tono, sin llegar nunca
  const tf = fil('lowpass', 260, .7, null), tt = gan(.7, C.tension), tl = ctx.createOscillator(), tg = gan(.3, tt.gain); tf.connect(tt); tl.frequency.value = 7.5; tl.connect(tg); tl.start();
  const suben = [[38, .16, 0], [45, .09, 0], [51, .07, .5], [57, .06, 1], [58, .06, 1], [64, .035, 1]].map(([m, v, k]) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.connect(gan(v, tf)); o.start(); return [o, k]; });
  // Una voz tarareada, y una cajita de música
  const aliento = (a, t, m, d, v, sube = .25) => { const g = gan(0, a), o = ctx.createOscillator(), p = ctx.createOscillator(), b = fil('lowpass', 1300, .4, g), vib = ctx.createOscillator(), vg = gan(0); o.type = 'triangle'; o.frequency.value = p.frequency.value = hz(m); p.detune.value = 6; vib.frequency.value = az(4.6, 5.4); vg.gain.setValueAtTime(0, t + .3); vg.gain.linearRampToValueAtTime(9, t + Math.max(.8, d * .6)); vib.connect(vg); for (const x of [o, p]) { vg.connect(x.detune); x.connect(b); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .52, t + sube); g.gain.setTargetAtTime(0, t + d * .6, d * .28); [o, p, vib].forEach(x => { x.start(t); x.stop(t + d * 2.2); }); };
  const cajita = (l, v = .08, x = 0) => { const t = ctx.currentTime + .04, a = lado(todo, x); a.connect(gan(.7, eco)); l.forEach(([en, m]) => { const f = hz(m), y = t + en; tono(a, y, f, v * 1.5, .003, 1.5); tono(a, y, f * 2.76, v * .16, .002, .4); tono(a, y, f * 5.4, v * .06, .002, .12); }); };
  // EL BESO: dos voces se acercan, una desde arriba y otra desde abajo, hasta ser la misma nota
  const beso = () => { const t = ctx.currentTime + .15, i = lado(todo, -.5), d = lado(todo, .5); for (const x of [i, d]) x.connect(gan(.8, eco)); const p = .62;
    [67, 64, 69].forEach((m, k) => aliento(i, t + k * p, m + 12, p * 1.3, .055, .12)); [60, 62, 64].forEach((m, k) => aliento(d, t + k * p, m, p * 1.3, .075, .12)); const u = t + p * 3 + .25; // un instante de aire, y se tocan
    aliento(i, u, 67, 4.2, .08, .5); aliento(d, u, 67, 4.2, .08, .5); [[41, .15], [48, .09], [57, .055], [64, .05]].forEach(([m, v]) => aliento(todo, u, m, 3, v, .7)); [[36, .15], [48, .08], [55, .06], [64, .05], [71, .035], [74, .03]].forEach(([m, v]) => aliento(todo, u + 2.7, m, 5, v, 1)); };
  // EL CHARCO: el golpe de agua, y las gotas que levanta caen afinadas
  const salpica = () => { const t = ctx.currentTime + .05; for (const a of [todo, eco]) { soplo(a, t, 850, .5, .55, .006, .5); soplo(a, t + .02, 3600, .6, .3, .01, .75); } tono(todo, t, 120, .3, .005, .28).frequency.exponentialRampToValueAtTime(48, t + .2);
    let x = t + .42; [72, 76, 79, 81, 84, 88, 86, 91].forEach((m, i) => { const a = lado(todo, (i % 2 ? 1 : -1) * (.2 + i * .08)); a.connect(gan(.8, eco)); const o = tono(a, x, hz(m) * .7, .17, .004, .75); o.frequency.exponentialRampToValueAtTime(hz(m), x + .05); tono(a, x + .03, hz(m) * 2.76, .012, .002, .2); x += .17 - i * .012; }); };
  // EL ALIVIO: el acorde que la tensión no encontraba
  const alivio = () => { const t = ctx.currentTime + .5; [[38, .16], [45, .1], [54, .07], [57, .06], [64, .045], [69, .03]].forEach(([m, v], i) => { aliento(todo, t + i * .13, m, 6.5, v, 1.3); aliento(eco, t + i * .13, m, 6, v * .5, 1.3); }); };

  // El reloj de cada voz: se escribe un poco por delante de lo que suena
  const voces = [['banda', compas], ['pajaros', trino], ['sala', taza], ['violin', arco], ['campana', bronce], ['tejado', gota], ['trafico', coche], ['pasos', zancada], ['pulso', latido]].map(([k, f]) => ({ k, f, t: -1 }));
  const nivel = {};
  function escribir(desde, hasta) { for (const v of voces) { if (!(nivel[v.k] > .01) || (v.f === arco && nivel.solo)) { v.t = -1; continue; } if (v.t < desde) v.t = desde + (v.f === coche || v.f === taza ? az(.2, 2) : .05); while (v.t < hasta) v.t += v.f(v.t); } }
  function seguir(e, suave = 1.1) {
    const t = ctx.currentTime; calma = e.calma || 0; nivel.solo = !!e.solo;
    for (const k in C) { const v = e[k] || 0; if (nivel[k] === undefined || Math.abs(nivel[k] - v) > .004) { nivel[k] = v; C[k].gain.setTargetAtTime(v, t, suave); } }
    const z = e.tension || 0; if (nivel.z === undefined || Math.abs(nivel.z - z) > .004) { nivel.z = z; tf.frequency.setTargetAtTime(240 + 1900 * z * z, t, .5); suben.forEach(([o, k]) => o.detune.setTargetAtTime(k * z * 300, t, .8)); tl.frequency.setTargetAtTime(5 + z * 6, t, .5); }
    const a = e.cristal || 0; if (nivel.a === undefined || Math.abs(nivel.a - a) > .004) { nivel.a = a; cristal.frequency.setTargetAtTime(380 * 26 ** a, t, suave); afuera.frequency.setTargetAtTime(a > .9 ? 620 : 9000, t, suave); }
  }
  const latio = () => { const t = ctx.currentTime, l = latidos.filter(x => x <= t).at(-1); return l === undefined ? Infinity : t - l; }; // segundos desde el último latido
  const unaGota = () => { const t = ctx.currentTime + .02; for (const a of [todo, eco]) { const o = tono(a, t, 980, .16, .003, .16); o.frequency.exponentialRampToValueAtTime(2100, t + .06); } };
  // Una vez, el corazón late con otro ritmo: [segundos desde ahora]
  const golpes = l => { const t = ctx.currentTime + .1, v = voces.find(x => x.k === 'pulso'); l.forEach(x => { latidos.push(t + x); const o = tono(C.pulso, t + x, 74, .5, .01, .2); o.frequency.exponentialRampToValueAtTime(42, t + x + .15); }); while (latidos.length > 12) latidos.shift(); v.t = t + l.at(-1) + 1.1; };
  const nota = (m, v = .12) => { const t = ctx.currentTime + .02; for (const a of [todo, eco]) { tono(a, t, hz(m), v, .006, 2.2); tono(a, t, hz(m) * 2.001, v * .25, .004, 1); } };
  // La coctelera: hielo contra metal, a compás
  const coctelera = (n = 9) => { const t = ctx.currentTime + .1; for (let i = 0; i < n; i++) { const x = t + i * .19 + az(-.01, .01); soplo(todo, x, i % 2 ? 3800 : 2900, 1.6, .2, .012, .09); soplo(eco, x, 5200, 2, .08, .01, .06); for (let k = 0; k < 2; k++) tono(todo, x + az(0, .05), az(2400, 5200), .02, .002, .06); } };
  return { seguir, escribir, todo, tocar, temblor, latio, unaGota, golpes, nota, coctelera, cajita, beso, salpica, alivio, listo };
};

// El navegador solo deja sonar después de un gesto: un botón pequeño, y también la tecla S
const Oir = (() => {
  let ctx, s, activo = false, parado = false, ultimo = {}; const b = document.createElement('button');
  b.type = 'button'; b.id = 'oir'; b.textContent = 'escuchar'; b.setAttribute('aria-pressed', 'false');
  b.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));min-width:44px;min-height:44px;padding:0 14px;border:0;background:none;color:#f3dcb0;font:italic 17px Georgia,serif;text-shadow:0 1px 6px #0b1420,0 0 2px #0b1420;cursor:pointer;opacity:.9;transition:opacity 1.5s';
  const alternar = () => {
    activo = !activo; if (activo && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); s = crearSonido(ctx); s.todo.gain.value = 0; }
    if (activo) { if (!parado) ctx.resume(); s.seguir(ultimo, .05); } s.todo.gain.setTargetAtTime(activo ? 1.3 : 0, ctx.currentTime, activo ? 1 : .25);
    b.textContent = activo ? 'silencio' : 'escuchar'; b.setAttribute('aria-pressed', activo); b.style.opacity = activo ? .35 : .9; };
  b.addEventListener('click', alternar); addEventListener('keydown', e => { if (e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey && !e.altKey) alternar(); });
  document.body.append(b);
  addEventListener('visibilitychange', () => { if (ctx && activo && !parado) document.hidden ? ctx.suspend() : ctx.resume(); });
  setInterval(() => { if (activo && ctx.state === 'running') s.escribir(ctx.currentTime, ctx.currentTime + (document.hidden ? 1.6 : .5)); }, 120);
  // La pausa: el sonido se apaga y se queda donde estaba, a mitad de nota
  let dormir; const pausa = si => { if (parado === si) return; parado = si; clearTimeout(dormir); if (!ctx || !activo) return; s.todo.gain.cancelScheduledValues(ctx.currentTime); if (si) { s.todo.gain.setTargetAtTime(0, ctx.currentTime, .06); dormir = setTimeout(() => ctx.suspend(), 320); } else { ctx.resume(); s.todo.gain.setTargetAtTime(1.3, ctx.currentTime, .25); } };
  const suelto = Object.fromEntries(['cajita', 'beso', 'salpica', 'alivio'].map(k => [k, (...a) => { if (activo) s[k](...a); }]));
  return { ...suelto, pausa, alternar, sonar() { if (!activo) alternar(); }, nota(m, v) { if (activo) s.nota(m, v); }, coctelera(n) { if (activo) s.coctelera(n); }, seguir(e) { ultimo = e; if (activo) s.seguir(e, e.suave); }, gota() { if (activo) s.unaGota(); }, golpes(l) { if (activo) s.golpes(l); }, tocar(n) { if (activo) s.tocar(n); }, temblor(v) { if (activo) s.temblor(v); }, latio: () => activo && ctx.state === 'running' ? s.latio() : null, estado: () => ({ activo, audio: ctx?.state, ...ultimo }) };
})();
