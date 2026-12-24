// EL OÍDO. Todo se genera en el momento: no hay grabaciones ni melodías ajenas.
// Oir.seguir({...}) dice qué se oye ahora; cada valor va de 0 a 1 y se desliza hasta el nuevo.
//   lluvia, tejado (gotas cercanas), sala (voces, tazas y trío), cristal (0 cerrado, 1 dentro),
//   violin, campana, trafico, pasos, pulso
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
  const C = {}; for (const k of ['lluvia', 'tejado', 'violin', 'campana', 'trafico', 'pasos', 'pulso', 'sala']) C[k] = gan(0);
  const cristal = fil('lowpass', 420, .4, todo), afuera = fil('lowpass', 9000, .3, todo);
  const mas = (k, v, ...d) => { const m = gan(v); C[k].connect(m); d.forEach(x => m.connect(x)); }; // equilibrio, medido
  mas('sala', 2.6, cristal); for (const k of ['lluvia', 'tejado', 'trafico']) mas(k, { lluvia: 1, tejado: 2.2, trafico: 2 }[k], afuera);
  mas('violin', 3.2, todo, eco); mas('campana', 1.1, todo); mas('campana', 2.2, eco); mas('pasos', 3.4, todo, gan(.4, eco)); mas('pulso', .75, todo); C.tejado.connect(gan(.25, eco));

  // Lluvia: un velo agudo y un fondo grave que respiran por separado
  viento(fil('bandpass', 1500, .35, fil('lowpass', 5200, .3, gan(.075, C.lluvia)))); const grave = gan(.13, C.lluvia); viento(fil('lowpass', 420, .3, grave), .7);
  const ola = ctx.createOscillator(), h = gan(.045, grave.gain); ola.frequency.value = .07; ola.connect(h); ola.start();
  viento(fil('bandpass', 5200, .8, gan(.02, C.tejado)), 1.2);
  const rueda = gan(0, C.trafico), rf = fil('bandpass', 700, .5, rueda); viento(rf, .8); viento(fil('lowpass', 110, .5, gan(.12, C.trafico)), .4);

  const env = (g, t, sube, v, baja) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.exponentialRampToValueAtTime(.0001, t + sube + baja); };
  const tono = (a, t, f, v, sube, baja, tipo = 'sine') => { const o = ctx.createOscillator(), g = gan(0, a); o.type = tipo; o.frequency.setValueAtTime(f, t); env(g, t, sube, v, baja); o.connect(g); o.start(t); o.stop(t + sube + baja + .05); return o; };
  const soplo = (a, t, f, q, v, sube, baja) => { const s = ctx.createBufferSource(), g = gan(0); s.buffer = ruido; s.connect(fil('bandpass', f, q, g)); g.connect(a); env(g, t, sube, v, baja); s.start(t, Math.random() * 3); s.stop(t + sube + baja + .05); };
  const lado = (a, x) => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(a); return p; };

  // El trío: contrabajo, piano y escobillas. Improvisa sobre cuatro acordes y recuerda su última frase
  const ACORDES = [[38, 53, 57, 60, 64], [43, 53, 57, 59, 64], [36, 52, 55, 59, 62], [45, 52, 55, 60, 64]], ESCALA = [62, 64, 65, 67, 69, 72, 74, 76];
  const trio = gan(.8, C.sala), piano = fil('lowpass', 1900, .3, trio); let pulsoN = 0, frase = [];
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
  // Voces: sílabas sin palabras, a varias distancias
  const GENTE = [[108, -.6, .5], [132, .5, .45], [196, .15, .4], [172, -.2, .3], [118, .75, .3]].map(([f, x, v]) => ({ f, v, a: lado(C.sala, x) }));
  function silaba(p, t) {
    const d = az(.09, .24), f = p.f * az(.88, 1.2), o = ctx.createOscillator(), g = gan(0, p.a); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * az(.86, 1.05), t + d);
    o.connect(fil('bandpass', az(320, 720), 4, g)); o.connect(fil('bandpass', az(1000, 2000), 6, gan(.35, g))); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p.v * .11, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); o.start(t); o.stop(t + d + .02);
    return Math.random() < .12 ? az(.8, 3.6) : d + az(.01, .07);
  }
  const taza = t => { const p = lado(C.sala, az(-.7, .7)), f = az(2100, 3400); [1, 1.52, 2.31].forEach((k, i) => tono(p, t, f * k, .03 / (i + 1), .002, .35 / (i + 1))); return az(3, 9); };
  // El violín: frases largas, con aire entre ellas. Nunca repite
  let grado = 4; const ARCO = [50, 55, 57, 58, 62, 64, 65, 67, 69, 70, 74, 76, 77];
  const caja = gan(.5, C.violin), cuerpo = [[290, 2, .5], [480, 3, .5], [1150, 2, .38], [2700, 2.5, .2]].map(([f, q, v]) => fil('bandpass', f, q, gan(v, caja)));
  // Quien lee puede hacer temblar la cuerda
  const mano = ctx.createOscillator(), pulso9 = gan(0); mano.frequency.value = 6.4; mano.connect(pulso9); mano.start();
  let grupo = null; const cuerda = (t, d, f, v, r = 0) => { const o = ctx.createOscillator(), g = gan(0), vib = ctx.createOscillator(), vg = gan(0, o.frequency); o.type = 'sawtooth'; pulso9.connect(o.detune);
    o.frequency.setValueAtTime(f * .985, t); o.frequency.exponentialRampToValueAtTime(f, t + Math.min(.09, d * .4)); vib.frequency.value = az(5, 5.8); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .0075, t + Math.min(.7, d * .6)); vib.connect(vg);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .6, t + Math.min(.11, d * .3)); g.gain.linearRampToValueAtTime(v, t + d * .55); if (r) for (let k = .4; k < .95; k += az(.03, .09)) { g.gain.linearRampToValueAtTime(v * az(.25, 1) * (1.15 - k), t + d * k); o.detune.setTargetAtTime(az(-24, 12) * r, t + d * k, .03); } g.gain.linearRampToValueAtTime(0, t + d + .14); // rota: el arco pierde la cuerda
    o.connect(g); g.connect(grupo); soplo(grupo, t, 3200, .8, v * (.08 + r * .5), Math.min(.1, d * .3), d * .8); [o, vib].forEach(x => { x.start(t); x.stop(t + d + .2); }); o.onended = () => pulso9.disconnect(o.detune); };
  // Una frase ya escrita: [{ en, d, m, v }], en segundos desde ahora
  const tocar = notas => { const t = ctx.currentTime + .05; if (grupo) grupo.gain.setTargetAtTime(0, t, .07); grupo = gan(1); cuerpo.forEach(b => grupo.connect(b)); // la frase anterior calla
    notas.forEach(n => cuerda(t + n.en, n.d, hz(n.m), n.v, n.r)); };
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
  let pie = 0; const zancada = t => { const p = lado(C.pasos, (pie ^= 1) ? .15 : -.15); soplo(p, t, 260, 1.2, .5, .005, .09); soplo(p, t + .02, 2400, .7, .11, .012, .13); return az(.6, .68); };
  let calma = 0; const latidos = []; const latido = t => { latidos.push(t); if (latidos.length > 12) latidos.shift(); [[0, .5], [.17, .34]].forEach(([s, v]) => { const o = tono(C.pulso, t + s, 74, v, .01, .17); o.frequency.exponentialRampToValueAtTime(42, t + s + .15); }); return .56 + .5 * calma; };

  // El reloj de cada voz: se escribe un poco por delante de lo que suena
  const voces = [['sala', compas], ...GENTE.map(p => ['sala', t => silaba(p, t)]), ['sala', taza], ['violin', arco], ['campana', bronce], ['tejado', gota], ['trafico', coche], ['pasos', zancada], ['pulso', latido]].map(([k, f]) => ({ k, f, t: -1 }));
  const nivel = {};
  function escribir(desde, hasta) { for (const v of voces) { if (!(nivel[v.k] > .01) || (v.f === arco && nivel.solo)) { v.t = -1; continue; } if (v.t < desde) v.t = desde + (v.f === coche || v.f === taza ? az(.2, 2) : .05); while (v.t < hasta) v.t += v.f(v.t); } }
  function seguir(e, suave = 1.1) {
    const t = ctx.currentTime; calma = e.calma || 0; nivel.solo = !!e.solo;
    for (const k in C) { const v = e[k] || 0; if (nivel[k] === undefined || Math.abs(nivel[k] - v) > .004) { nivel[k] = v; C[k].gain.setTargetAtTime(v, t, suave); } }
    const a = e.cristal || 0; if (nivel.a === undefined || Math.abs(nivel.a - a) > .004) { nivel.a = a; cristal.frequency.setTargetAtTime(380 * 26 ** a, t, suave); afuera.frequency.setTargetAtTime(a > .9 ? 620 : 9000, t, suave); }
  }
  const latio = () => { const t = ctx.currentTime, l = latidos.filter(x => x <= t).at(-1); return l === undefined ? Infinity : t - l; }; // segundos desde el último latido
  const unaGota = () => { const t = ctx.currentTime + .02; for (const a of [todo, eco]) { const o = tono(a, t, 980, .16, .003, .16); o.frequency.exponentialRampToValueAtTime(2100, t + .06); } };
  // Una vez, el corazón late con otro ritmo: [segundos desde ahora]
  const golpes = l => { const t = ctx.currentTime + .1, v = voces.find(x => x.k === 'pulso'); l.forEach(x => { latidos.push(t + x); const o = tono(C.pulso, t + x, 74, .5, .01, .2); o.frequency.exponentialRampToValueAtTime(42, t + x + .15); }); while (latidos.length > 12) latidos.shift(); v.t = t + l.at(-1) + 1.1; };
  return { seguir, escribir, todo, tocar, temblor, latio, unaGota, golpes };
};

// El navegador solo deja sonar después de un gesto: un botón pequeño, y también la tecla S
const Oir = (() => {
  let ctx, s, activo = false, ultimo = {}; const b = document.createElement('button');
  b.type = 'button'; b.id = 'oir'; b.textContent = 'escuchar'; b.setAttribute('aria-pressed', 'false');
  b.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));min-width:44px;min-height:44px;padding:0 14px;border:0;background:none;color:#f3dcb0;font:italic 17px Georgia,serif;text-shadow:0 1px 6px #0b1420,0 0 2px #0b1420;cursor:pointer;opacity:.9;transition:opacity 1.5s';
  const alternar = () => {
    activo = !activo; if (activo && !ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); s = crearSonido(ctx); s.todo.gain.value = 0; }
    if (activo) { ctx.resume(); s.seguir(ultimo, .05); } s.todo.gain.setTargetAtTime(activo ? 1.3 : 0, ctx.currentTime, activo ? 1 : .25);
    b.textContent = activo ? 'silencio' : 'escuchar'; b.setAttribute('aria-pressed', activo); b.style.opacity = activo ? .35 : .9; };
  b.addEventListener('click', alternar); addEventListener('keydown', e => { if (e.key.toLowerCase() === 's' && !e.metaKey && !e.ctrlKey && !e.altKey) alternar(); });
  document.body.append(b);
  setInterval(() => { if (activo && ctx.state === 'running') s.escribir(ctx.currentTime, ctx.currentTime + (document.hidden ? 1.6 : .5)); }, 120);
  return { seguir(e) { ultimo = e; if (activo) s.seguir(e, e.suave); }, gota() { if (activo) s.unaGota(); }, golpes(l) { if (activo) s.golpes(l); }, tocar(n) { if (activo) s.tocar(n); }, temblor(v) { if (activo) s.temblor(v); }, latio: () => activo && ctx.state === 'running' ? s.latio() : null, estado: () => ({ activo, audio: ctx?.state, ...ultimo }) };
})();
