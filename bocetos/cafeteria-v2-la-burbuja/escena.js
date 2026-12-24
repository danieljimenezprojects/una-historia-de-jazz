// EL MOTIVO. Lo que el pintor tiene delante. El lector nunca lo ve: solo ve las pinceladas que lo miran.
// Unidades de mundo: x=0 es el centro del ventanal, y=0 la línea donde la fachada toca el suelo (arriba es negativo).
const Escena = (() => {
  const lienzo = document.createElement('canvas'), alto = document.createElement('canvas');
  const g = lienzo.getContext('2d', { willReadFrequently: true });
  let W, H, esc, ox, oy, horizontal, cerca = 0;
  const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  function medir(ancho, altura) {
    horizontal = ancho > altura;
    H = horizontal ? 480 : 800; W = Math.round(H * ancho / altura);
    lienzo.width = alto.width = W; lienzo.height = alto.height = H; vaho.width = W >> 1; vaho.height = H >> 1; encuadrar(cerca);
  }
  // Tres distancias: la calle, la acera y el cristal. Nunca se entra
  function encuadrar(k) {
    const base = horizontal ? H / 560 : Math.max(W / 430, H / 1150);
    if (k === 0) { esc = base; ox = W * (horizontal ? .47 : .5); oy = H * (horizontal ? .64 : .6); }
    else { const [x, y, z] = k === 1 ? [horizontal ? -70 : -98, -126, horizontal ? 1.75 : 1.6] : [-100, -98, horizontal ? 3 : 2.45]; esc = base * z; ox = W * .5 - x * esc; oy = H * .5 - y * esc; }
    if (k !== cerca) empanar(1); cerca = k;
  }
  // El vaho cubre el cristal y se retira donde se mira
  const vaho = document.createElement('canvas');
  function empanar(k) { const v = vaho.getContext('2d'); v.globalCompositeOperation = 'source-over'; v.fillStyle = `rgba(206,206,190,${k})`; v.fillRect(0, 0, vaho.width, vaho.height); }
  function limpiar(x, y, fuerza) { const v = vaho.getContext('2d'), w = vaho.width, h = vaho.height, q = h * (horizontal ? .2 : .11); v.globalCompositeOperation = 'destination-out';
    const d = v.createRadialGradient(x * w, y * h, 0, x * w, y * h, q); d.addColorStop(0, `rgba(0,0,0,${fuerza})`); d.addColorStop(.6, `rgba(0,0,0,${fuerza * .7})`); d.addColorStop(1, 'rgba(0,0,0,0)');
    v.fillStyle = d; v.fillRect(x * w - q, y * h - q, q * 2, q * 2);
    if (Math.random() < .06) { v.fillStyle = 'rgba(0,0,0,.6)'; v.fillRect(x * w + (Math.random() - .5) * q, y * h, 1.5, q * (1 + Math.random() * 2)); } }

  const lin = (c, x0, y0, x1, y1, ...p) => { const d = c.createLinearGradient(x0, y0, x1, y1); p.forEach(([o, k]) => d.addColorStop(o, k)); return d; };
  const halo = (c, x, y, r, col, a) => { const d = c.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, `rgba(${col},${a})`); d.addColorStop(.35, `rgba(${col},${a * .38})`); d.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = d; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const caja = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const forma = (c, f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  const bola = (c, x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };

  // Una persona de perfil, mirando hacia la derecha. gesto: cuánto adelanta la mano sobre la mesa
  function persona(c, x, dir, k, lean, gesto, habla) {
    c.save(); c.translate(x, -40); c.scale(dir, 1); c.rotate(lean);
    const brazo = (x1, y1, x2, y2, x3, y3, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(x2, y2, x3, y3); c.stroke(); };
    forma(c, k.ropa, 'M-27 4Q-34-46-12-61Q3-67 13-57Q22-38 19 4Z'); forma(c, k.sombra, 'M-27 4Q-34-46-12-61Q-16-30-8 4Z'); forma(c, k.luz, 'M6-61Q15-58 18-42Q21-24 19-6Q12-30 6-61Z');
    forma(c, k.piel, 'M-5-58L-6-76Q-10-95 4-96Q14-96 15-87L15.5-83.5 19.5-78 16.4-76.6 16.6-73.6 15-72.4 15.2-69.6Q13.6-65.4 7-66.6L8-58Z');
    forma(c, k.pielSombra, 'M-5-58L-6-76-1-80Q2-70 8-66.6L7.4-62Q2-62-5-58Z'); forma(c, k.pielLuz, 'M11-90Q15-90 15.4-83.5L19-78.2 15.6-76.6 14.6-72Q11-74 11-80Z');
    forma(c, k.pelo, 'M-5-70Q-16-92-1-99Q14-103 17-88Q9-93 5-87Q4-81 0-79L-1-70Z'); bola(c, .5, -79, 2, 3, k.pielSombra);
    caja(c, 11, -84.5, 3.4, 1.5, '#2a1512'); caja(c, 10.5, -87.4, 4.6, 1.2, k.pelo); caja(c, 12.8, -72.6, 3.2, 1 + habla * 1.7, '#7a2a20');
    brazo(-4, -50, 6, -14, 26, -17, 11, k.sombra); bola(c, 30, -18, 4.6, 3, k.pielSombra);
    const m = 33 + gesto * 17; brazo(3, -49, 13, -8, m - 7, -17, 11, k.manga); brazo(4, -48, 13, -12, m - 9, -19.5, 3, k.luz);
    bola(c, m - 2, -18, 5.2, 3.2, k.piel); caja(c, m, -20, 6, 1.8, k.pielLuz); caja(c, m, -17.6, 5.4, 1.6, k.piel); c.restore();
  }
  const JOSE = { ropa: '#5a2720', sombra: '#371512', luz: '#b5533a', manga: '#74352a', piel: '#d38a58', pielSombra: '#8e4a30', pielLuz: '#ffc98c', pelo: '#27120f' };
  const LUIS = { ropa: '#2c5a66', sombra: '#173843', luz: '#7fb0a4', manga: '#3c727c', piel: '#dd9764', pielSombra: '#96543a', pielLuz: '#ffd69c', pelo: '#5b3420' };

  function interior(c, t, luis) {
    caja(c, -215, -222, 370, 180, lin(c, 0, -222, 0, -42, [0, '#b4561c'], [.35, '#f0a02a'], [.7, '#fcc046'], [1, '#c26a22']));
    // pared del fondo: espejo, botellas, un cuadro
    caja(c, 10, -196, 128, 70, '#c96b24'); caja(c, 16, -190, 116, 58, lin(c, 16, 0, 132, 0, [0, '#ffd27a'], [1, '#e2923c']));
    caja(c, 6, -128, 138, 5, '#6e2a16');
    [['#3c5a34', 9, 26], ['#7a1f1c', 8, 22], ['#e8d9a0', 8, 28], ['#2c4a55', 10, 24], ['#8a3a18', 8, 30], ['#5d6b2c', 9, 21], ['#f3e3b8', 7, 25], ['#7a1f1c', 9, 27], ['#24434a', 8, 23], ['#a8641f', 9, 26]]
      .forEach(([k, w, h], i) => caja(c, 12 + i * 13, -128 - h, w, h, k));
    caja(c, -190, -192, 58, 44, '#7d3417'); caja(c, -185, -187, 48, 34, '#3d6470'); caja(c, -185, -168, 48, 15, '#c78a3c');
    // barra y quien atiende, de espaldas
    bola(c, 104, -110, 7, 9, '#3a1a14'); forma(c, '#efe2c2', 'M90-100Q104-108 118-100L122-70H86Z'); 
    caja(c, 30, -84, 130, 44, lin(c, 0, -84, 0, -40, [0, '#8a3d1a'], [1, '#4a1c12'])); caja(c, 28, -88, 132, 6, '#f2b45a');
    // lámparas
    [[-110, -176], [-24, -188], [70, -176]].forEach(([x, y]) => { caja(c, x - 1, -222, 2, y + 222 - 8, '#5a2412');
      halo(c, x, y + 6, 74, '255,226,140', .75); forma(c, '#7a2a18', `M${x - 15} ${y}Q${x} ${y - 20} ${x + 15} ${y}Z`); bola(c, x, y + 3, 11, 6, '#fff6cf'); });
    // la mesa: un café solo y un chocolate que humea
    bola(c, -99, -55, 40, 6.5, '#ffdf98'); bola(c, -99, -52, 40, 5.5, '#9a4c22'); bola(c, -99, -55.6, 38, 5.6, '#e9b266'); caja(c, -101, -50, 4, 12, '#4a1c12');
    // Luis se va inclinando: se abre. José acerca la mano y no llega a tocarle
    const abre = suave(96, 150, t), casi = suave(150, 176, t) * (.9 + .1 * Math.sin(t * .5)), voz = luis * Math.max(0, Math.sin(t * 2.1) * Math.sin(t * .63));
    persona(c, -158, 1, JOSE, .02 + abre * .05 * luis + Math.sin(t * .35) * .012, casi * .8 * luis, 0);
    if (luis) persona(c, -40, -1, LUIS, .0 + abre * .1 + Math.sin(t * .27 + 2) * .012, .15 + abre * .25, voz);
    else forma(c, '#5d2614', 'M-34-40L-31-92H-27L-25-40ZM-52-60H-29V-55H-52Z');
    bola(c, -121, -56, 8, 2.4, '#fff3d6'); caja(c, -125, -63, 8, 7, '#fff3d6'); bola(c, -121, -63, 4, 1.4, '#1d0b08');
    bola(c, -84, -56, 10, 3, '#fff8e2'); forma(c, '#fffaf0', 'M-90.5-67H-77.5L-79-57H-89Z'); forma(c, '#d8b48a', 'M-81-67H-77.5L-79-57H-82Z'); bola(c, -84, -67, 6.500, 2, '#4a1e10'); bola(c, -85, -67.300, 2.600, .8, '#a0592f');
    if (luis) for (let i = 0; i < 9; i++) { const y = -70 - i * 4.4, z = Math.sin(t * 1.1 + i * .75) * (1 + i * .5); bola(c, -84 + z, y, 2.4 + i * .55, 3.4, `rgba(255,246,222,${.5 - i * .05})`); }
    // la lámpara de la mesa cierra la burbuja de luz
    halo(c, -99, -96, 92, '255,206,96', .34);
    caja(c, -215, -92, 370, 50, lin(c, 0, -92, 0, -42, [0, 'rgba(255,224,150,0)'], [1, 'rgba(255,226,170,.26)']));
  }

  function fachada(c, t, luis, hora) {
    const dia = 1 - suave(4, 46, hora), luces = suave(12, 19, hora);
    // cielo y calle que se aleja hacia la derecha
    caja(c, -900, -1100, 1800, 1100, lin(c, 0, -620, 0, 0, [0, '#13263d'], [.55, '#24506a'], [1, '#4d7f83']));
    forma(c, '#1f4659', 'M352 0V-206H362V-262L382-372 402-262V-206H410V-150H452V0Z'); forma(c, '#2b5a68', 'M352 0V-206H362V-262L382-372 380 0Z');
    halo(c, 382, -226, 26, '255,190,96', .8);
    forma(c, '#17364a', 'M440 0V-250L520-300H900V0Z'); forma(c, '#1c4152', 'M286 0V-190L352-150V0Z');
    [[318, -84, .6], [346, -66, .42], [420, -100, .8]].forEach(([x, y, k]) => { caja(c, x - 1, y, 3, -y, '#112833'); halo(c, x, y, 80 * k, '255,190,70', .95 * luces); bola(c, x, y, 7 * k, 8 * k, luces > .5 ? '#ffe9ad' : '#7f98a0'); });
    [[468, -206], [502, -150], [468, -150], [505, -212]].forEach(([x, y], i) => caja(c, x, y, 17, 27, i % 2 ? '#e39a46' : '#122b3a'));
    // la casa
    caja(c, -900, -1100, 1190, 1100, lin(c, -520, 0, 290, 0, [0, '#1a3346'], [.4, '#2b5361'], [.75, '#27485a'], [1, '#16303f']));
    for (let y = -980; y < -300; y += 175) for (let x = -470; x < 260; x += 130) { const luz = (x === -80 && y === -455) || (x === -210 && y === -805);
      caja(c, x - 5, y - 6, 66, 112, '#3d6a70'); caja(c, x, y, 56, 100, luz ? lin(c, 0, y, 0, y + 100, [0, '#d98236'], [1, '#f3b558']) : '#10232f');
      caja(c, x + 26, y, 4, 100, '#3a6167'); caja(c, x - 14, y + 98, 84, 7, '#0e1f29'); for (let k = 0; k < 8; k++) caja(c, x - 12 + k * 11, y + 74, 2, 26, '#0e1f29'); }
    caja(c, -900, -286, 1190, 10, '#4a7a7b');
    // la última claridad de una tarde de invierno
    if (dia > 0) { caja(c, -900, -1100, 1800, 1100, `rgba(132,152,186,${dia * .5})`); caja(c, 286, -420, 600, 420, lin(c, 0, -420, 0, 0, [0, 'rgba(214,150,160,0)'], [1, `rgba(232,164,142,${dia * .55})`])); }
    // el café
    caja(c, -236, -240, 500, 240, '#1c2c2c'); interior(c, t, luis);
    caja(c, 176, -222, 66, 214, lin(c, 0, -222, 0, 0, [0, '#c2642a'], [.5, '#f0a547'], [1, '#8a3d1c'])); halo(c, 208, -170, 50, '255,226,140', .6);
    caja(c, 170, -90, 78, 90, '#23322f'); caja(c, 180, -128, 58, 38, '#e79a40'); caja(c, 206, -222, 4, 214, '#22302e'); bola(c, 200, -100, 3, 3, '#ffd88a');
    [-215, 0, 152].forEach(x => caja(c, x - 3, -224, 7, 184, '#20302f'));
    caja(c, -236, -44, 402, 44, lin(c, 0, -44, 0, 0, [0, '#3c4a3c'], [1, '#16211f'])); caja(c, -236, -48, 402, 7, '#c4803c');
    for (let x = -222; x < 150; x += 62) caja(c, x, -34, 48, 26, '#2c3c36');
    // el toldo, encendido por debajo
    forma(c, lin(c, 0, -280, 0, -216, [0, '#56202a'], [.7, '#a5352c'], [1, '#e0653a']), 'M-246-274H272L292-222H-266Z');
    for (let x = -240; x < 270; x += 52) forma(c, 'rgba(240,206,160,.5)', `M${x}-274h22l3 52h-27Z`);
    // la farola
    halo(c, -322, -262, 210, '255,178,56', .8 * luces); caja(c, -326, -248, 7, 248, '#0d1b22'); caja(c, -332, -16, 19, 16, '#0d1b22');
    forma(c, '#ffd98a', 'M-336-284H-309L-314-246H-331Z'); bola(c, -322, -264, 8, 13, luces > .5 ? '#fffbe0' : '#a9b7b4'); forma(c, '#0d1b22', 'M-342-284L-322-302-302-284Z');
    // luz que sale a la calle
    halo(c, -30, -70, 330, '255,170,56', .3);
  }

  // Candela, de espaldas y sin rostro, con el paraguas de lunares
  function paseante(c, x, y, t) {
    const b = Math.abs(Math.sin(t * 2.2)) * 4, a = Math.sin(t * 2.2) * 9; c.save(); c.translate(x, y - b);
    forma(c, '#c8412e', `M-14-46L${-15 - a} 0H${-2 - a}L-2-46Z`); forma(c, '#e8b72e', `M2-46L${2 + a} 0H${15 + a}L14-46Z`);
    forma(c, lin(c, -30, 0, 30, 0, [0, '#4f8a5d'], [.5, '#235041'], [1, '#12322d']), 'M-15-136Q0-146 15-136L31-40Q0-28-31-40Z');
    forma(c, '#2a1411', 'M-13-152Q0-168 13-152L15-118Q0-110-15-118Z'); 
    c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -100); c.lineTo(8, -205); c.stroke();
    forma(c, lin(c, -70, 0, 86, 0, [0, '#fff0cf'], [.55, '#e9e3cf'], [1, '#8fa6a8']), 'M-72-160Q-60-226 8-228 76-224 88-158 74-168 62-156 48-168 35-157 20-168 8-157-6-169-19-158-32-170-45-159-58-170-72-160Z');
    [[-50, -178], [-24, -200], [-22, -174], [6, -188], [32, -206], [36, -176], [64, -182], [4, -214]].forEach(([u, v]) => bola(c, u, v, 5.5, 5, '#141416'));
    c.restore();
  }

  // t: tiempo de mirada, que se pierde al irse. hora: la de la calle, que no espera a nadie
  function dibujar(t, hora, luis) {
    const a = alto.getContext('2d'), v = c => c.setTransform(esc, 0, 0, esc, ox, oy);
    // Candela cruza una sola vez. Si no estabas, ha pasado
    const va = hora - 38, llega = 21, espera = 10, px = va < llega ? 92 - (llega - va) * 34 : va < llega + espera ? 92 : 92 + (va - llega - espera) * 34;
    const pasa = !cerca && va > 0 && va < 50, anda = va < llega || va > llega + espera ? hora : 0;
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, W, H); v(a); fachada(a, t, luis, hora);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(alto, 0, 0);
    if (oy < H) suelo(t, px, pasa, anda);
    if (cerca) cristal();
    return pasa ? { x: (px * esc + ox) / W, y: ((Math.min(92, (H - oy) / esc * .5) - 110) * esc + oy) / H } : null;
  }

  function cristal() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (cerca > 1) { g.globalAlpha = .5; g.imageSmoothingEnabled = true; g.drawImage(vaho, 0, 0, W, H); g.globalAlpha = 1; }
    // en los bordes el cristal devuelve el frío de la calle
    const x = -100 * esc + ox, y = -92 * esc + oy, d = g.createRadialGradient(x, y, Math.min(W, H) * .3, x, y, Math.max(W, H) * .62);
    d.addColorStop(0, 'rgba(24,58,84,0)'); if (cerca > 1) d.addColorStop(.5, 'rgba(26,60,92,.62)'); d.addColorStop(1, `rgba(12,34,58,${cerca > 1 ? .93 : .5})`); g.fillStyle = d; g.fillRect(0, 0, W, H);
  }

  function suelo(t, px, pasa, anda) {
    const v = c => c.setTransform(esc, 0, 0, esc, ox, oy);
    // el suelo mojado devuelve la calle al revés, rota en franjas
    g.fillStyle = '#15303b'; g.fillRect(0, oy, W, H - oy);
    for (let y = 0; y < H - oy; y += 2) { const k = y / (H - oy), s = Math.sin(y * .55 + t * .5) * (1 + k * 7) + Math.sin(y * .21) * k * 6, fy = oy - 2 - y * 1.12;
      if (fy > 0) { g.globalAlpha = .98 - k * .22; g.drawImage(alto, 0, fy, W, 2, s, oy + y, W, 2); } }
    g.globalAlpha = 1; v(g);
    const f = (H - oy) / esc;
    g.fillStyle = lin(g, 0, 0, 0, f, [0, 'rgba(18,48,64,.04)'], [.5, 'rgba(14,42,66,.16)'], [1, 'rgba(12,28,50,.5)']); g.fillRect(-900, 0, 1800, f);
    // la luz del café y de las farolas, tendida sobre el agua
    g.globalCompositeOperation = 'lighter'; [[-120, 70, .3], [-20, 90, .34], [70, 60, .3], [208, 40, .3], [-322, 34, .3], [318, 20, .22], [420, 26, .26]].forEach(([x, w, k]) => {
      g.fillStyle = lin(g, 0, 20, 0, f, [0, `rgba(255,158,44,${k})`], [.6, `rgba(230,96,34,${k * .6})`], [1, 'rgba(180,60,30,0)']);
      for (let y = 22; y < f; y += 7) { const d = Math.sin(y * 1.7 + x + t * .6) * (4 + y * .07); g.fillRect(x - w / 2 + d, y, w * (.75 + .35 * Math.sin(y * 2.3 + x)), 4.5); } });
    g.globalCompositeOperation = 'source-over';
    caja(g, -900, 0, 1800, 5, '#4b6d6c'); caja(g, -900, 18, 1800, 3, 'rgba(12,28,36,.75)');
    for (let i = 0; i < 46; i++) { const y = 26 + (i * 37 % 100) / 100 * (f - 30), x = ((i * 211) % 1100) - 560; caja(g, x, y, 24 + y * .3, 1.6 + y * .01, i % 3 ? 'rgba(12,30,42,.5)' : 'rgba(150,196,190,.34)'); }
    if (pasa) { const y = Math.min(92, f * .5); g.save(); g.globalAlpha = .55; g.translate(0, y * 2); g.scale(1, -1); paseante(g, px, y, anda); g.restore(); paseante(g, px, y, anda); }
  }
  const punto = (x, y) => ({ x: (x * esc + ox) / W, y: (y * esc + oy) / H });
  return { lienzo, medir, encuadrar, empanar, limpiar, dibujar, punto, suelo: () => oy / H, cerca: () => cerca };
})();
