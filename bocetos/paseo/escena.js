// EL PASEO. Cinco lugares de Oviedo, de noche y lloviendo. El lector nunca ve estos dibujos: solo las pinceladas que los miran.
// Unidades de mundo: x=0 es el centro, y=0 la línea donde las fachadas tocan el suelo (arriba es negativo).
// En cada lugar hay alguien. Mirarlo lleva a donde está. La última plaza es la primera, sin nadie.
const Escena = (() => {
  const lienzo = document.createElement('canvas'), alto = document.createElement('canvas');
  const g = lienzo.getContext('2d', { willReadFrequently: true });
  let W, H, esc, ox, oy, horizontal, k = 0;
  const lin = (c, x0, y0, x1, y1, ...p) => { const d = c.createLinearGradient(x0, y0, x1, y1); p.forEach(([o, q]) => d.addColorStop(o, q)); return d; };
  const halo = (c, x, y, r, col, a) => { const d = c.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${col},${a})`); d.addColorStop(.35, `rgba(${col},${a * .38})`); d.addColorStop(1, `rgba(${col},0)`); c.fillStyle = d; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const caja = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const forma = (c, f, d) => { c.fillStyle = f; c.fill(new Path2D(d)); };
  const bola = (c, x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const raya = (c, f, w, d) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
  const arco = (c, x, y, w, h, f) => forma(c, f, `M${x - w / 2} ${y}V${y - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y - h + w / 2}V${y}Z`);
  const LUZ = '255,178,62', cielo = (c, a, b, d) => caja(c, -1200, -1200, 2400, 1202, lin(c, 0, -560, 0, 0, [0, a], [.6, b], [1, d]));

  function globos(c, x, y, s) { // la farola de tres globos
    caja(c, x - 3 * s, y - 176 * s, 6 * s, 176 * s, '#0c1a20'); caja(c, x - 10 * s, y - 24 * s, 20 * s, 24 * s, '#0c1a20'); raya(c, '#0c1a20', 4 * s, `M${x - 26 * s} ${y - 168 * s}Q${x} ${y - 140 * s} ${x + 26 * s} ${y - 168 * s}`);
    [[-26, -180], [26, -180], [0, -200]].forEach(([a, b]) => { halo(c, x + a * s, y + b * s, 105 * s, LUZ, .5); bola(c, x + a * s, y + b * s, 10 * s, 12 * s, '#fff0bd'); }); }
  const ventana = (c, x, y, w, h, luz, marco) => { caja(c, x - 3, y - 3, w + 6, h + 6, marco); caja(c, x, y, w, h, luz ? lin(c, 0, y, 0, y + h, [0, '#d9822f'], [1, '#f7be5c']) : '#12222d'); caja(c, x + w / 2 - 1, y, 2, h, marco); };
  const balcon = (c, x, y, w) => { caja(c, x, y, w, 4, '#0c1820'); for (let i = 0; i <= w; i += 7) caja(c, x + i, y - 17, 1.8, 17, '#0c1820'); caja(c, x, y - 18, w, 2.4, '#0c1820'); };

  // Las personas. Nadie enseña la cara
  function conParaguas(c, x, y, t, s = 1) { c.save(); c.translate(x, y + Math.sin(t * .5)); c.scale(s, s);
    forma(c, '#c8412e', 'M-14-46L-16 0H-3L-2-46Z'); forma(c, '#e8b72e', 'M2-46L3 0H16L14-46Z'); forma(c, lin(c, -30, 0, 30, 0, [0, '#12322d'], [.5, '#2a5f48'], [1, '#6fa566']), 'M-15-136Q0-146 15-136L31-40Q0-28-31-40Z');
    raya(c, '#1f4a3d', 9, 'M12-128Q26-122 34-146'); forma(c, '#2a1411', 'M-13-152Q0-168 13-152L15-118Q0-110-15-118Z'); raya(c, '#111', 3, 'M18-102L8-205');
    forma(c, lin(c, -70, 0, 86, 0, [0, '#8fa6a8'], [.45, '#e9e3cf'], [1, '#fff0cf']), 'M-72-160Q-60-226 8-228 76-224 88-158 74-168 62-156 48-168 35-157 20-168 8-157-6-169-19-158-32-170-45-159-58-170-72-160Z');
    [[-50, -178], [-24, -200], [-22, -174], [6, -188], [32, -206], [36, -176], [64, -182], [4, -214]].forEach(([u, v]) => bola(c, u, v, 5.5, 5, '#141416')); c.restore(); }
  function violinista(c, x, y, t, s = 1) { const a = Math.sin(t * 1.5) * 13; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .7) * .03);
    forma(c, '#9c3324', 'M-12-46L-13 0H-2L-1-46Z'); forma(c, '#d59a2a', 'M1-46L2 0H13L12-46Z'); forma(c, '#143a33', 'M-16-108Q0-118 16-108L25-38Q0-28-25-38Z'); forma(c, '#5f9a62', 'M12-109L16-108 25-38 16-35Z');
    bola(c, -3, -126, 11, 14, '#4a2218'); forma(c, '#1d0d0c', 'M-16-122Q-18-146-1-144 13-142 9-122L4-104Q-10-98-19-106Z');
    c.save(); c.translate(-14, -110); c.rotate(-.18); bola(c, -10, 0, 13, 7.5, '#a8481c'); bola(c, -13, -2, 7, 3.4, '#ee9a48'); caja(c, -43, -2, 24, 3.4, '#2a120c'); c.restore();
    raya(c, '#143a33', 8, `M13-102Q26-84 ${10 - a * .3}-92`); raya(c, '#ffe6b0', 1.8, `M${-38 - a}-${128 + a * .2}L${26 - a}-${88 - a * .2}`); raya(c, '#1c4a40', 7, 'M-13-100Q-26-86-42-106'); c.restore(); }
  function deEspaldas(c, x, y, t, s = 1) { const p = Math.sin(t * 3.1) * 7; c.save(); c.translate(x, y - Math.abs(Math.sin(t * 3.1)) * 2.4); c.scale(s, s);
    forma(c, '#101d2a', `M-12-52L${-10 - p * .6} 0H${1 - p * .6}L0-52Z`); forma(c, '#0b1722', `M0-52L${-1 + p * .6} 0H${10 + p * .6}L12-52Z`); forma(c, lin(c, -24, 0, 24, 0, [0, '#1b3346'], [.6, '#2c4757'], [1, '#c5834a']), 'M-21-104Q0-124 21-104L24-46Q0-38-24-46Z');
    forma(c, '#6b2f28', 'M-12-116Q0-108 12-116L13-106Q0-100-13-106Z'); bola(c, 0, -125, 10.5, 13, '#2c1a17'); forma(c, '#a9683e', 'M7-133Q12-126 9-115L6-115Z'); c.restore(); }
  function sentado(c, x, y, t, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .3) * .012);
    raya(c, '#9fb0b0', 3, 'M20 0V-44M-8 0V-40M22-44H-10M21-44L27-86'); raya(c, '#13222e', 13, 'M12-48Q-18-54-20-42L-22-4'); forma(c, lin(c, -20, 0, 26, 0, [0, '#e59a4c'], [.35, '#53647a'], [1, '#22344a']), 'M24-42L-2-42Q-12-84 6-100 26-98 26-70Z');
    bola(c, 2, -114, 10, 13, '#d98f58'); forma(c, '#3b211a', 'M-5-122Q2-134 13-126 19-114 12-103 9-114-5-122Z'); raya(c, '#53647a', 8, 'M8-86Q-2-58-24-62'); bola(c, -27, -63, 4.5, 3.6, '#eaa568'); c.restore(); }
  function fumando(c, x, y, t, s = 1) { const cala = Math.max(0, Math.sin(t * .55)) ** 6; c.save(); c.translate(x, y); c.scale(s, s);
    forma(c, '#b23b2a', 'M-11-46L-9 0H2L1-46Z'); forma(c, '#dba62c', 'M0-46L10-2H20L12-46Z'); forma(c, lin(c, -24, 0, 20, 0, [0, '#1a443a'], [.7, '#2f6b4e'], [1, '#c69a4e']), 'M-15-110Q0-120 14-110L20-38Q0-30-22-38Z');
    bola(c, 2, -127, 10.5, 13.5, '#7b412a'); forma(c, '#26110f', 'M-11-120Q-15-146 2-145 15-144 13-131 4-134 2-120L-1-104Q-10-100-14-108Z'); raya(c, '#24584a', 8, 'M10-102Q30-90 20-117'); bola(c, 20, -120, 4, 4, '#e8a468');
    raya(c, '#f6ead0', 2.4, 'M20-122L29-125'); halo(c, 30, -125, 16 + cala * 26, '255,110,40', .6 + cala * .4); bola(c, 30, -125, 2.3 + cala, 2.3 + cala, '#ffb257');
    for (let i = 0; i < 12; i++) bola(c, 33 + Math.sin(t * .6 + i * .6) * (2 + i * 1.3) + i * 1.6, -132 - i * 8, 3.2 + i * 1.1, 4.5 + i * .5, `rgba(214,222,214,${.42 - i * .032})`); c.restore(); }

  const LUGARES = [
  { nombre: 'la plaza de la Catedral', z: [.68, .94], sombra: '14,34,58', luces: [[-60, 60, .3], [85, 50, .28], [-215, 44, .34], [260, 60, .2]], persona: [-206, 58, -130], estrecho: [-146, 58, -104], quien: conParaguas, s: [1, .8], mira: [[86, -440], [86, -250], [-60, -130], [86, -400]],
    fondo(c, t) {
      cielo(c, '#0d1d38', '#1f4166', '#4a7186'); [[-330, -420, 210, 34], [190, -470, 250, 40], [360, -350, 220, 30], [-140, -520, 160, 26]].forEach(([x, y, a, b]) => bola(c, x, y, a, b, 'rgba(92,122,150,.32)'));
      caja(c, -900, -236, 716, 236, '#1f3b4b'); forma(c, '#16293a', 'M-900-236L-880-258H-196L-176-236Z'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = -240 - i * 62, y = -214 + j * 62; ventana(c, x, y, 25, 42, (i * 3 + j * 5) % 7 === 1, '#4b6d70'); if (j < 2) balcon(c, x - 8, y + 46, 42); }
      caja(c, 142, -104, 800, 104, lin(c, 142, 0, 600, 0, [0, '#8c7850'], [1, '#33505a'])); forma(c, '#3a2f36', 'M142-104H940L930-122H142Z'); for (let i = 0; i < 6; i++) ventana(c, 178 + i * 58, -72, 20, 32, i === 2, '#5a5648');
      // la nave: piedra dorada, encendida desde abajo
      const piedra = lin(c, 0, -300, 0, 0, [0, '#5d6b68'], [.45, '#a08a58'], [1, '#e2ad58']); caja(c, -168, -176, 200, 176, piedra); forma(c, piedra, 'M-116-176V-218L-60-248-4-218V-176Z'); forma(c, '#38474f', 'M-122-216L-60-252 2-216-4-212-60-244-116-212Z');
      bola(c, -60, -192, 23, 23, '#5c4a35'); bola(c, -60, -192, 18, 18, '#e59a3e'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; raya(c, '#4d3a2c', 2.4, `M${-60 - Math.cos(a) * 18} ${-192 - Math.sin(a) * 18}L${-60 + Math.cos(a) * 18} ${-192 + Math.sin(a) * 18}`); }
      [[-140, 40, 78], [-60, 66, 116]].forEach(([x, w, h]) => { arco(c, x, 0, w + 16, h + 9, '#c79a53'); arco(c, x, 0, w + 6, h + 4, '#5a4734'); arco(c, x, 0, w, h, lin(c, 0, -h, 0, 0, [0, '#1a2229'], [.6, '#54371f'], [1, '#b8692a'])); });
      [-168, -106, -14].forEach(x => { caja(c, x, -196, 9, 196, '#7f7452'); forma(c, '#8f845c', `M${x - 1}-196L${x + 4.5}-222 ${x + 10}-196Z`); });
      // la torre, sola: nunca hubo una segunda
      caja(c, 28, -330, 116, 330, lin(c, 28, 0, 144, 0, [0, '#dcae62'], [.45, '#a98f5a'], [1, '#4d6468'])); caja(c, 28, -330, 116, 150, lin(c, 0, -330, 0, -180, [0, 'rgba(38,66,88,.62)'], [1, 'rgba(38,66,88,0)']));
      [28, 132].forEach(x => { caja(c, x, -342, 13, 342, x < 60 ? '#e8bd72' : '#3f585f'); forma(c, x < 60 ? '#b79a62' : '#3f585f', `M${x - 2}-340L${x + 6.5}-392 ${x + 15}-340Z`); }); [-122, -190, -262, -330].forEach(y => caja(c, 24, y, 124, 6, '#cda866'));
      arco(c, 85, 0, 62, 100, '#cda05a'); arco(c, 85, 0, 48, 90, lin(c, 0, -90, 0, 0, [0, '#1c2329'], [1, '#a35f2a'])); [[70, -200], [100, -200], [70, -272], [100, -272]].forEach(([x, y]) => arco(c, x, y + 4, 17, 48, '#1f2e38'));
      forma(c, lin(c, 48, 0, 124, 0, [0, '#c39f62'], [1, '#47606a']), 'M48-330V-384H124V-330Z'); arco(c, 86, -334, 20, 42, '#1f2e38'); [50, 122].forEach(x => forma(c, '#7d7b62', `M${x - 5}-380L${x}-416 ${x + 5}-380Z`));
      forma(c, lin(c, 54, 0, 118, 0, [0, '#a8925f'], [.5, '#66736a'], [1, '#2e4757']), 'M52-384L86-512 120-384Z'); for (let i = 0; i < 7; i++) caja(c, 58 + i * 4, -400 - i * 15, 56 - i * 8, 3, '#22333f'); raya(c, '#2c3d47', 2, 'M86-510V-530M81-522H91');
      halo(c, -40, -20, 210, LUZ, .32); halo(c, 90, -20, 170, LUZ, .3); globos(c, 268, 0, .62); },
    delante(c) { horizontal ? globos(c, -254, 60, 1.08) : globos(c, -182, 60, .9); } },

  { nombre: 'la plaza de Feijoo', z: [1, 1.02], sombra: '30,24,30', luces: [[-190, 60, .3], [-112, 60, .34], [-34, 60, .34], [44, 56, .3], [138, 74, .42], [-268, 60, .28], [300, 60, .2]], persona: [138, 10, -96], quien: violinista, s: [.98, .98], mira: [[-112, -80], [-34, -50], [-112, -30], [-190, -60]],
    fondo(c, t) {
      cielo(c, '#070d1a', '#0e1a2b', '#1b2834'); caja(c, -1000, -212, 1080, 212, lin(c, 0, -212, 0, 0, [0, '#7a6238'], [.45, '#c18d3c'], [.75, '#f3bd57'], [1, '#d18a34'])); forma(c, '#43241f', 'M-1000-212L-990-236H70L86-212Z'); caja(c, -1000, -212, 1084, 6, '#2a1a1c'); caja(c, -1000, -112, 1080, 5, '#8c4a26');
      for (let i = 0; i < 12; i++) { const x = 44 - i * 78; [-194, -152].forEach((y, j) => { ventana(c, x - 10, y, 20, j ? 27 : 29, (i * 5 + j * 3) % 8 === 4, '#5c3a24'); if (!j) balcon(c, x - 17, y + 33, 34); });
        arco(c, x, 0, 62, 88, '#7c3b22'); arco(c, x, 0, 51, 81, lin(c, 0, -81, 0, 0, [0, '#ffd97e'], [.4, '#c87a2a'], [1, '#3a2220'])); raya(c, '#2b1c1c', 2, `M${x}-80V0M${x - 25}-46H${x + 25}`); halo(c, x + 39, -96, 62, '255,214,110', .85); bola(c, x + 39, -96, 4.6, 6, '#fffbe2'); }
      // el arco: una calle estrecha y cubierta donde no hay nadie
      caja(c, 80, -262, 1000, 262, lin(c, 80, 0, 420, 0, [0, '#8d5529'], [.4, '#5d3a2a'], [1, '#262830'])); forma(c, '#241a1e', 'M74-262L82-280H1080V-262Z'); caja(c, 80, -262, 9, 262, '#c98340'); caja(c, 206, -262, 8, 262, '#6d4028'); for (let i = 0; i < 26; i++) caja(c, 92 + (i * 37 % 108), -250 + (i * 53 % 236), 15, 5, i % 2 ? 'rgba(220,150,80,.3)' : 'rgba(40,24,28,.4)');
      [[108, -226], [160, -226], [248, -200], [310, -200], [248, -120], [310, -120]].forEach(([x, y], i) => ventana(c, x, y, 20, 32, i === 1 || i === 5, '#3d2620'));
      arco(c, 138, 0, 106, 164, '#d99a4c'); arco(c, 138, 0, 92, 156, lin(c, 0, -156, 0, 0, [0, '#4a2718'], [.45, '#a65e26'], [1, '#5b3420'])); arco(c, 142, 0, 52, 112, '#f1a845'); arco(c, 143, 0, 34, 88, '#ffdc8c'); arco(c, 144, 0, 18, 58, '#2c4a5c'); halo(c, 142, -92, 88, '255,206,104', .75);
      raya(c, '#2b1712', 3, 'M142-160V-138'); bola(c, 142, -132, 5, 7, '#fffbe2'); },
    delante(c) { bola(c, -112, 34, 104, 13, '#25331f'); bola(c, -112, 31, 96, 9, '#4c5b2b'); caja(c, -140, 14, 56, 17, '#7a603c'); caja(c, -131, -38, 38, 54, lin(c, -131, 0, -93, 0, [0, '#e0ac5c'], [.5, '#7d6442'], [1, '#e8b767'])); caja(c, -136, -44, 48, 7, '#c79a56');
      // Feijoo, de piedra, de espaldas a la luz
      forma(c, lin(c, -128, 0, -96, 0, [0, '#8f7a50'], [.25, '#2f3134'], [.75, '#25292f'], [1, '#b08c54']), 'M-128-44Q-132-92-121-112L-103-112Q-92-92-96-44Z'); bola(c, -112, -121, 8, 10, '#2b2e32'); [-300, -236, -20, 40, 226, 290].forEach(x => { caja(c, x, 26, 5, 30, '#0c1218'); bola(c, x + 2.5, 25, 4, 4, '#1a232a'); }); } },

  { nombre: 'la calle Jovellanos', z: [1, 1.05], sombra: '12,32,52', luces: [[-28, 26, .3], [-150, 40, .26], [130, 90, .3], [20, 30, .24], [-300, 60, .22]], persona: [34, 74, -96], quien: deEspaldas, s: [1, 1],
    fondo(c, t) {
      cielo(c, '#0d1e33', '#1c405a', '#5d7f82'); [[-52, 60, -128], [-22, 40, -98], [8, 32, -120]].forEach(([x, w, y], i) => { caja(c, x, y, w, -y, ['#2a5262', '#35636c', '#234857'][i]); for (let j = 0; j < 5; j++) caja(c, x + 6 + j * 9 % (w - 10), y + 10 + j * 17, 5, 8, j % 2 ? '#e7a549' : '#173544'); });
      // las casas nuevas, a la izquierda, con sus vidas encendidas
      forma(c, lin(c, -560, 0, -50, 0, [0, '#1a3347'], [1, '#41676d']), 'M-52-132L-620-560V4H-52Z'); for (let i = 0; i < 9; i++) { const p = 1.27 ** i, x = -62 - (p - 1) * 62, w = 9 * p; for (let j = 0; j < 6; j++) { const y = -22 * p - j * 18.5 * p - 6, luz = (i * 7 + j * 5) % 6 < 2; forma(c, luz ? (j % 2 ? '#f0ae4e' : '#d98035') : '#122838', `M${x}${y}V${y - 11 * p}L${x - w} ${y - 12.6 * p}V${y + .8 * p}Z`); if (j % 2) raya(c, 'rgba(150,180,176,.32)', 1 + p * .3, `M${x + 2} ${y + 4 * p}L${x - w - 2} ${y + 5 * p}`); } }
      forma(c, '#e7a243', 'M-70 0V-17L-420-62V4Z'); forma(c, 'rgba(24,40,50,.8)', 'M-130 0V-27L-170-32V0ZM-250 0V-42L-310-50V0Z'); halo(c, -20, -34, 70, '255,206,130', .55); },
    delante(c, t) {
      // la pared del convento: piedra de muralla, alta, casi sin ventanas
      forma(c, lin(c, 40, 0, 560, 0, [0, '#8d7a56'], [.18, '#6d6650'], [.5, '#47545a'], [1, '#1b2c3a']), 'M44-116L640-640V190L44 6Z'); forma(c, '#2b2430', 'M40-120L640-668V-634L40-112Z');
      for (let i = 0; i < 150; i++) { const u = ((i * 61.8) % 100) / 100, v = ((i * 37.7) % 100) / 100, x = 48 + u * u * 520, r = (x - 44) / 596, a = -112 - r * 520, b = 5 + r * 180, y = a + (b - a) * v; caja(c, x, y, 9 + r * 44, 3 + r * 14, i % 3 ? (i % 2 ? 'rgba(196,164,104,.24)' : 'rgba(20,34,48,.32)') : 'rgba(110,140,130,.22)'); }
      [[92, -96, 7, 15], [142, -132, 10, 22], [218, -188, 15, 32], [330, -270, 22, 48]].forEach(([x, y, w, h], i) => { caja(c, x - 2, y - 2, w + 4, h + 4, '#a08a5c'); caja(c, x, y, w, h, i === 1 ? '#e9a345' : '#101d28'); });
      [[70, -52, .5], [128, -72, .8], [236, -116, 1.35]].forEach(([x, y, s]) => { raya(c, '#0b161e', 3 * s, `M${x + 12 * s} ${y - 6 * s}H${x}V${y}`); halo(c, x, y + 6 * s, 96 * s, LUZ, .8); bola(c, x, y + 6 * s, 6 * s, 8 * s, '#fff2c0'); });
      [[-78, 4, .5], [-138, 18, .85], [-262, 48, 1.5]].forEach(([x, y, s]) => { caja(c, x - 1.6 * s, y - 104 * s, 3.2 * s, 104 * s, '#0b161e'); halo(c, x, y - 108 * s, 80 * s, LUZ, .8); bola(c, x, y - 108 * s, 6 * s, 8 * s, '#fff2c0'); });
      const f = Math.max(0, Math.sin(t * .16)); [[-24, 0], [-10, 0]].forEach(([x]) => { halo(c, x, -9, 24 + 34 * f, '255,240,200', .4 + .5 * f); bola(c, x, -9, 2.5 + f * 2, 2.5 + f * 2, '#fffbe6'); }); } },

  { nombre: 'la plaza de Riego', z: [1, 1.02], sombra: '14,34,54', luces: [[-20, 90, .32], [72, 80, .36], [-190, 60, .24], [240, 70, .26], [350, 60, .24]], persona: [126, 46, -84], quien: sentado, s: [1.02, 1.02],
    fondo(c, t) {
      cielo(c, '#0f2038', '#254a68', '#5a7c88'); forma(c, '#4d6468', 'M58-250V-352H104V-250Z'); arco(c, 81, -300, 18, 34, '#1b303c'); caja(c, 54, -356, 54, 6, '#8a7f5c'); forma(c, '#33424c', 'M60-356Q81-396 102-356Z'); raya(c, '#33424c', 2.4, 'M81-376V-402'); halo(c, 81, -312, 60, LUZ, .32);
      caja(c, -1000, -276, 860, 276, '#152029'); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = -222 - i * 86, y = -258 + j * 62; caja(c, x - 5, y - 5, 66, 54, '#c3cbbb'); for (let q = 0; q < 3; q++) caja(c, x + q * 19, y, 16, 43, (i + j * 2 + q) % 5 === 1 ? '#efab4c' : '#24404c'); } caja(c, -1000, -70, 860, 70, '#1c2a2c'); for (let i = 0; i < 5; i++) caja(c, -222 - i * 86, -56, 58, 52, i % 2 ? '#a9632c' : '#2c3f42');
      caja(c, -140, -290, 266, 290, lin(c, -140, 0, 126, 0, [0, '#a98a4a'], [.5, '#8c8052'], [1, '#5a6d62'])); forma(c, '#2b2a34', 'M-146-290H132L124-304H-138Z'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -122 + i * 64, y = -272 + j * 62; ventana(c, x, y, 24, 38, (i * 3 + j) % 5 === 2, '#4d4a38'); balcon(c, x - 9, y + 42, 42); }
      // el bajo encendido
      caja(c, -140, -92, 266, 92, '#22302f'); caja(c, -128, -78, 112, 72, lin(c, 0, -78, 0, 0, [0, '#ffd27a'], [.5, '#ee9f3e'], [1, '#93451d'])); caja(c, 0, -78, 114, 72, lin(c, 0, -78, 0, 0, [0, '#ffd27a'], [.5, '#ee9f3e'], [1, '#93451d'])); [[-100, 1], [-74, .9], [-40, 1.05], [22, .95], [58, 1]].forEach(([x, s], i) => { forma(c, ['#6d2c1c', '#8a4320', '#5a2a24', '#7a3a1c', '#4a2420'][i], `M${x - 9 * s}-6V-${32 * s}Q${x}-${44 * s} ${x + 9 * s}-${32 * s}V-6Z`); bola(c, x, -46 * s, 5, 6.5, '#b4683a'); });
      forma(c, lin(c, 0, -104, 0, -76, [0, '#4a2028'], [1, '#d2573a']), 'M-146-104H132L146-76H-160Z'); halo(c, -20, -44, 170, LUZ, .4);
      caja(c, 126, -236, 900, 236, lin(c, 126, 0, 520, 0, [0, '#9c7646'], [.5, '#64604e'], [1, '#2b414c'])); forma(c, '#33262e', 'M122-236H1000V-250H130Z'); for (let i = 0; i < 6; i++) { const x = 146 + i * 74; [-214, -146].forEach((y, j) => { ventana(c, x, y, 24, 40, (i + j) % 4 === 1, '#4c3c30'); balcon(c, x - 8, y + 44, 40); }); arco(c, x + 13, 0, 52, 74, '#c39355'); arco(c, x + 13, 0, 42, 68, i % 2 ? '#e8993c' : '#3b2c28'); }
      [[-226, 1], [-300, .9], [196, 1], [286, .95], [372, 1]].forEach(([x, s]) => { caja(c, x - 3, -70 * s, 6, 70 * s, '#17211f'); bola(c, x, -98 * s, 34 * s, 38 * s, '#1f3f33'); bola(c, x + (x < 0 ? 10 : -10), -94 * s, 20 * s, 28 * s, '#6b7a35'); bola(c, x + (x < 0 ? 17 : -17), -88 * s, 9 * s, 17 * s, '#c79a3f'); }); },
    delante(c) {
      // la columna y el busto, a contraluz
      caja(c, -122, 24, 76, 13, '#7c8478'); caja(c, -112, 10, 56, 15, '#5d6c69'); forma(c, lin(c, -106, 0, -62, 0, [0, '#4b6067'], [.6, '#7f8272'], [1, '#e2ad62']), 'M-106 10L-101-92H-67L-62 10Z'); caja(c, -110, -102, 52, 11, '#a99a72'); caja(c, -94, -114, 20, 13, '#54605c'); forma(c, '#1c2f35', 'M-104-114Q-100-132-84-134-68-132-64-114Z'); bola(c, -84, -144, 9.5, 12, '#22383d'); forma(c, '#b98a4c', 'M-78-154Q-72-144-77-133L-70-130-66-114H-72Z');
      // sillas apiladas y una silla libre
      for (let i = 0; i < 9; i++) { raya(c, i % 2 ? '#d5c79c' : '#7f9598', 2.6, `M-34 ${40 - i * 9}H-6M-34 ${40 - i * 9}L-38 ${14 - i * 9}`); } raya(c, '#7f9598', 3, 'M-32 44V-40M-8 44V-34'); raya(c, '#c9d0c2', 3, 'M36 48V6M60 48V6M34 6H62M35 6L29-36M31-24L33-12');
      bola(c, 84, -10, 27, 6, '#dfe0cc'); bola(c, 84, -7, 27, 5, '#6c7f80'); caja(c, 82, -6, 4, 52, '#6c7f80'); caja(c, 74, -20, 8, 9, '#fff6de'); caja(c, 90, -20, 8, 9, '#fff6de');
      // la sombrilla que la terraza no recogió
      forma(c, lin(c, 0, 0, 176, 0, [0, '#f0c27c'], [.5, '#c8a884'], [1, '#5c7583']), 'M10-116Q70-160 98-162 130-160 190-116 160-122 130-113 100-122 70-113 40-122 10-116Z'); caja(c, 97, -116, 4, 160, '#3b4a4e'); halo(c, 92, -70, 80, LUZ, .32); } },

  { nombre: 'los soportales del Fontán', z: [1, 1.04], sombra: '16,34,52', luces: [[-210, 50, .28], [-86, 60, .3], [44, 66, .42], [168, 60, .28], [300, 60, .26], [-130, 40, .3]], persona: [66, 12, -104], quien: fumando, s: [1, 1],
    fondo(c, t) {
      cielo(c, '#0e1e36', '#21456a', '#4d7488');
      // casas de colores, apagadas por la noche
      [[-900, 640, '#a8873c', 246], [-260, 218, '#b8934a', 246], [-42, 176, '#a39a78', 262], [134, 120, '#91443a', 286], [254, 130, '#6d8a5a', 268], [384, 700, '#4d7492', 280]].forEach(([x, w, f, h]) => { caja(c, x, -h, w, h, lin(c, 0, -h, 0, -90, [0, '#3b5561'], [.5, f], [1, f])); caja(c, x, -h, w, h - 100, 'rgba(20,42,68,.26)'); forma(c, '#3a2329', `M${x - 5}-${h}H${x + w + 5}L${x + w}-${h + 17}H${x}Z`); });
      for (let i = 0; i < 8; i++) { const x = -92 - i * 56; caja(c, x - 7, -194, 40, 58, '#1d5488'); ventana(c, x, -192, 26, 54, i === 1 || i === 4, '#3f86b4'); } caja(c, -900, -238, 852, 6, '#1d5488'); for (let i = 0; i < 62; i++) caja(c, -52 - i * 8, -222, 2.4, 20, '#2a6a9e'); caja(c, -900, -202, 852, 5, '#1d5488'); for (let i = 0; i < 22; i++) bola(c, -60 - i * 21, -207, 8, 5, i % 3 ? '#a83038' : '#4d6a34');
      [[-24, 0], [30, 1], [84, 0]].forEach(([x, l]) => { ventana(c, x, -236, 24, 46, l, '#4b3022'); ventana(c, x, -164, 24, 46, !l && x > 0, '#4b3022'); }); [-42, 8, 62, 130].forEach(x => caja(c, x, -262, 5, 164, '#5b3a28')); caja(c, -42, -180, 176, 5, '#5b3a28');
      [[152, 1], [202, 0], [272, 0], [326, 1], [406, 0], [462, 1]].forEach(([x, l]) => { ventana(c, x, -258, 26, 48, l, '#d7cdb0'); ventana(c, x, -176, 26, 50, !l && x > 260, '#d7cdb0'); balcon(c, x - 8, -122, 42); });
      // debajo, los soportales
      caja(c, -900, -104, 1900, 104, lin(c, 0, -104, 0, 0, [0, '#5b2c18'], [.35, '#b8672a'], [.75, '#8a4a24'], [1, '#4a2a22'])); [[-236, 1], [-168, 0], [-104, 0], [-16, 1], [112, 0], [184, 1], [250, 0], [330, 1]].forEach(([x, l]) => { caja(c, x - 3, -80, 46, 80, '#3a1e16'); caja(c, x, -77, 40, 74, l ? '#f6b754' : '#4d3626'); caja(c, x + 19, -77, 2.4, 74, '#3a1e16'); });
      [[-190, -84], [-58, -84], [44, -86], [168, -84], [294, -84]].forEach(([x, y]) => { halo(c, x, y, 92, '255,200,96', .85); bola(c, x, y, 5, 7, '#fffbe0'); }); caja(c, -900, -114, 1900, 13, '#4b2c22'); caja(c, -900, -118, 1900, 4, '#93714a'); },
    delante(c, t) {
      [-262, -192, -122, -52, 18, 116, 186, 256, 326, 396].forEach(x => { caja(c, x - 9, 6, 20, 8, '#a08d68'); caja(c, x - 6, -98, 13, 106, lin(c, x - 6, 0, x + 7, 0, [0, '#e2a75c'], [.4, '#a18a62'], [1, '#3f5058'])); caja(c, x - 10, -104, 21, 8, '#b89a66'); });
      for (let i = 0; i < 40; i++) { const x = -430 + i * 23, y = ((t * 150 + i * 71) % 116) - 112; caja(c, x, y, 1.6, 9, 'rgba(206,226,222,.55)'); } globos(c, -154, 74, 1.02); } },
  ];
  // Para el capítulo 9: ella a cubierto en un portal, y ese mismo portal desde más cerca
  function resguardada(c, x, y, t, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * .4) * .01);
    forma(c, '#c8412e', 'M-12-46L-12 0H-1L-1-46Z'); forma(c, '#e8b72e', 'M1-46L1 0H12L12-46Z'); forma(c, '#143a33', 'M-16-108Q0-118 16-108L22-38Q0-28-22-38Z'); forma(c, '#4f9068', 'M9-110L16-108 22-38 14-35Z');
    raya(c, '#1c4a40', 8, 'M-14-100Q-24-74-6-72M14-100Q26-76 6-68'); forma(c, '#5a2a1a', 'M15-62Q29-66 28-46L25-14Q22-6 16-14L12-46Z'); forma(c, '#b0683a', 'M22-62Q29-62 28-46L25-14 22-12Z');
    bola(c, 0, -125, 10.5, 13, '#8a4b30'); forma(c, '#1d0d0c', 'M-12-116Q-17-145 0-144 17-145 12-116L10-104Q9-128 0-133-9-128-10-104Z'); c.restore(); }
  const total = 6;
  LUGARES.push({ ...LUGARES[0], nombre: 'la plaza de la Catedral, sin nadie', persona: null });

  LUGARES.push({ ...LUGARES[1], persona: [-34, 5, -56], quien: resguardada, s: [.52, .52], mira: [[-34, -40], [138, -60], [-112, -60]] });
  LUGARES.push({ ...LUGARES[6], z: [1.55, 1.75], cx: -34, bajo: .76, mira: [[-34, -40], [-34, -70], [5, -96]] });

  // Para el capítulo 12: los soportales al llegar, y después a un paso de ella
  LUGARES.push({ ...LUGARES[4], z: [1.3, 1.2], cx: 50, bajo: .74 });
  LUGARES.push({ ...LUGARES[4], z: [2.15, 1.9], cx: 58, bajo: .9, mira: [[66, -60], [44, -80], [112, -50]] });

  function medir(a, b) { horizontal = a > b; H = horizontal ? 480 : 800; W = Math.round(H * a / b); lienzo.width = alto.width = W; lienzo.height = alto.height = H; ir(k); }
  function ir(n) { k = n; const l = LUGARES[k]; esc = (horizontal ? H / 560 : Math.max(W / 430, H / 1150)) * l.z[horizontal ? 0 : 1]; ox = W * .5 - (l.cx || 0) * esc; oy = H * (horizontal ? l.bajo || .67 : .62); }
  function dibujar(t) {
    const a = alto.getContext('2d'), l = LUGARES[k], v = c => c.setTransform(esc, 0, 0, esc, ox, oy), f = (H - oy) / esc;
    v(a); l.fondo(a, t); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(alto, 0, 0);
    // el suelo mojado devuelve la plaza al revés, rota en franjas
    for (let y = 0; y < H - oy; y += 2) { const q = y / (H - oy), s = Math.sin(y * .55 + t * .5) * (1 + q * 7) + Math.sin(y * .21) * q * 6, fy = oy - 2 - y * 1.12; if (fy > 0) g.drawImage(alto, 0, fy, W, 2, s, oy + y, W, 2); }
    v(g); caja(g, -1400, 0, 2800, f, lin(g, 0, 0, 0, f, [0, `rgba(${l.sombra},.22)`], [.5, `rgba(${l.sombra},.42)`], [1, `rgba(${l.sombra},.72)`]));
    g.globalCompositeOperation = 'lighter'; l.luces.forEach(([x, w, q]) => { g.fillStyle = lin(g, 0, 6, 0, f, [0, `rgba(255,158,44,${q})`], [.6, `rgba(230,96,34,${q * .6})`], [1, 'rgba(180,60,30,0)']); for (let y = 8; y < f; y += 7) g.fillRect(x - w / 2 + Math.sin(y * 1.7 + x + t * .6) * (4 + y * .07), y, w * (.75 + .35 * Math.sin(y * 2.3 + x)), 4.5); }); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 46; i++) { const y = 10 + (i * 37 % 100) / 100 * (f - 12); caja(g, ((i * 211) % 1500) - 760, y, 24 + y * .3, 1.6 + y * .01, i % 3 ? 'rgba(12,30,42,.42)' : 'rgba(150,196,190,.26)'); }
    l.delante(g, t); if (l.persona) { const [x, y] = quien(l), s = l.s[horizontal ? 0 : 1]; g.save(); g.globalAlpha = .42; g.translate(0, y * 2); g.scale(1, -1); l.quien(g, x, y, t, s); g.restore(); l.quien(g, x, y, t, s); }
  }
  const quien = l => !horizontal && l.estrecho && l.persona ? l.estrecho : l.persona;
  const punto = (x, y) => ({ x: (x * esc + ox) / W, y: (y * esc + oy) / H });
  const persona = () => { const p = quien(LUGARES[k]); return p ? punto(p[0], p[1] + p[2]) : null; };
  return { lienzo, medir, ir, dibujar, punto, persona, suelo: () => oy / H, donde: () => k, total, nombre: () => LUGARES[k].nombre, mira: () => LUGARES[k].mira || LUGARES[k].luces.map((l, i) => [l[0], [-70, -120, -40, 40][i % 4]]) };
})();
