// LOS LUGARES DE LA OBRA. Salen del boceto del paseo; los nuevos están en la segunda mitad. El lector nunca ve estos dibujos: solo las pinceladas que los miran.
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


  // ───────── LA OBRA ENTERA. Regla de cámara: quien dice «yo» no se ve. E guarda en qué momento del capítulo estamos: cada valor se desliza solo (ver guion.js)
  const E = new Proxy({}, { get: (o, k) => o[k] ?? 0 }), lim = v => Math.max(0, Math.min(1, v)), mez = (a, b, k) => a + (b - a) * k;
  const con = (c, a, f) => { if (a < .02) return; c.save(); c.globalAlpha *= Math.min(1, a); f(); c.restore(); };
  const CANDELA = { abrigo: ['#12322d', '#2f6b4e', '#8fae5e'], piernas: ['#c8412e', '#e8b72e'], piel: '#9a5636', pelo: '#26110f', largo: 1 };
  const TOMAS = { abrigo: ['#182d40', '#33546a', '#c5834a'], piernas: ['#101d2a', '#0b1722'], piel: '#c98a5a', pelo: '#2c1a17', cuello: '#a03a2a' };
  const MARTIN = { abrigo: ['#3a1a30', '#7f3550', '#e8b0a0'], piernas: ['#2a2a30', '#1c1e26'], piel: '#d09a68', pelo: '#6b5138' };
  const ALBA = { abrigo: ['#56688a', '#a3b2c6', '#f4e2c0'], piernas: ['#39415c', '#2c3450'], piel: '#e6b08a', pelo: '#9a4f22', largo: 1 };
  // Una persona sin cara. o: { pose: 'pie' | 'anda' | 'corre' | 'sienta', mira: 1 | -1, manos: [[x, y], …], giro }
  function gente(c, x, y, t, s, q, o = {}) { const pose = o.pose || 'pie', v = pose === 'corre' ? 7 : 3.1, amp = pose === 'corre' ? 22 : 9, p = pose === 'pie' || pose === 'sienta' ? 0 : Math.sin(t * v + (o.fase || 0)), sube = pose === 'corre' ? 7 : 2;
    c.save(); c.translate(x, y - Math.abs(p) * sube); c.scale(s * (o.mira || 1), s); c.rotate((o.giro || 0) + (pose === 'corre' ? .13 : 0) + Math.sin(t * .5 + x) * .008);
    if (pose === 'sienta') { raya(c, q.piernas[1], 13, 'M2-48Q28-52 32-44L34-4H44'); raya(c, q.piernas[0], 13, 'M-4-46Q20-50 24-42L25-4H35'); }
    else { raya(c, q.piernas[0], 11, `M-5-50Q${-6 - p * amp * .3}-26 ${-7 - p * amp}-3h6`); raya(c, q.piernas[1], 11, `M5-50Q${6 + p * amp * .5}-26 ${6 + p * amp}-3h6`); }
    const b = pose === 'sienta' ? 22 : 24; forma(c, lin(c, -24, 0, 24, 0, [0, q.abrigo[0]], [.55, q.abrigo[1]], [1, q.abrigo[2]]), pose === 'sienta' ? `M-15-106Q0-118 14-106L20-40Q0-32-20-40Z` : `M-15-110Q0-121 15-110L${b}-42Q0-32-${b}-42Z`);
    if (q.cuello) forma(c, q.cuello, 'M-11-117Q0-110 12-117L13-105Q0-99-13-105Z');
    const k = o.cabeza || 0; c.save(); c.translate(1 + k * 5, -126 + Math.abs(k) * 3); c.rotate(k * .32); bola(c, 0, 0, 10.5, 13.5, q.piel); forma(c, q.pelo, q.largo ? 'M-13 6Q-17-19 0-19 15-18 12-5 4-9 1 2L-1 24Q-11 26-15 17Z' : 'M-11 2Q-14-17 0-17 13-17 11-6 2-8-2 2L-6 9Z'); if (o.chistera) { caja(c, -17, -18, 34, 4, '#0d1018'); forma(c, '#141824', 'M-11-17L-13-44H13L11-17Z'); caja(c, -12, -24, 24, 4, '#8a2f2a'); } c.restore();
    (o.manos || [[-19 - p * 6, -62], [19 + p * 6, -62]]).forEach(([a, d], i) => { const l = i ? 1 : -1, hx = l * 12, cx = (hx + a) / 2 + l * 6, cy = (-102 + d) / 2 + 12; raya(c, q.abrigo[i], 8, `M${hx}-102Q${cx} ${cy} ${a} ${d}`); bola(c, a, d, 4, 4, q.piel); });
    if (o.despues) o.despues(c); c.restore(); }
  const humo = (c, x, y, t, k = 1) => { for (let i = 0; i < 13; i++) bola(c, x + Math.sin(t * .6 + i * .6) * (2 + i * 1.4) + i * 1.5, y - i * 9 * k, 3 + i * 1.3, 4.5 + i * .7, `rgba(214,222,214,${.4 - i * .029})`); };
  const lunares = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); raya(c, '#111', 3, 'M2 62L4-34'); forma(c, lin(c, -72, 0, 86, 0, [0, '#8fa6a8'], [.45, '#e9e3cf'], [1, '#fff0cf']), 'M-72 12Q-60-54 8-56 76-52 88 14 74 4 62 16 48 4 35 15 20 4 8 15-6 3-19 14-32 2-45 13-58 2-72 12Z');
    [[-50, -6], [-24, -28], [-22, -2], [6, -16], [32, -34], [36, -4], [64, -10], [4, -42]].forEach(([u, v]) => bola(c, u, v, 5.5, 5, '#141416')); c.restore(); };
  const estuche = (c, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); forma(c, '#5a2a1a', 'M-34-6Q-38-14-28-15L4-12Q14-18 22-14 30-8 24 2 14 8 4 3L-28 4Q-36 2-34-6Z'); forma(c, '#b0683a', 'M-28-15L4-12Q14-18 22-14L20-11 4-8-30-11Z'); c.restore(); };
  const violin = (c, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); bola(c, 0, 12, 14, 13, '#a8481c'); bola(c, 0, -8, 11, 11, '#b8561f'); bola(c, -4, -9, 5, 7, '#ee9a48'); bola(c, -5, 11, 6, 8, '#e08a3c'); caja(c, -2.2, -50, 4.4, 46, '#2a120c'); bola(c, 0, -52, 4, 5, '#5a2a18'); caja(c, -4, 16, 8, 3, '#2a120c'); c.restore(); };
  const arbol = (c, x, y, s, l) => { caja(c, x - 6 * s, y - 90 * s, 12 * s, 90 * s, l ? '#5a4632' : '#101a1e'); [[0, -150, 62, 54], [-34, -118, 40, 36], [36, -122, 42, 38], [10, -186, 40, 34]].forEach(([a, b, u, v], i) => bola(c, x + a * s, y + b * s, u * s, v * s, (l ? ['#3f6b35', '#5b8a3c', '#2f5a38', '#86a542'] : ['#12262a', '#0f2026', '#142c2c', '#183230'])[i])); if (l) [[24, -176], [-20, -146], [44, -136]].forEach(([a, b]) => bola(c, x + a * s, y + b * s, 17 * s, 13 * s, '#d8c452')); };

  // La barra, de cerca: el vaso y las gotas. La mano de quien mira las borra al pasar
  const GOTAS = Array.from({ length: 26 }, (_, i) => ({ x: -205 + (i * 97.3) % 430, y: 26 + (i * 53.7) % 128, r: 5 + (i * 7) % 8, viva: 1 }));
  const nuevo = {};
  const LUGAR = (k, l) => { nuevo[k] = LUGARES.length; LUGARES.push({ luces: [], sombra: '20,14,18', s: [1, 1], z: [1, 1.05], ...l }); };
  LUGAR('barra', { nombre: 'la barra, de cerca', techo: 1, z: [1.25, 1.12], sombra: '38,16,12', luces: [[-150, 70, .3], [110, 90, .34], [10, 40, .22]], mira: [[-62, -60], [60, 70], [-120, 90], [150, -90], [0, 40]],
    fondo(c, t) { caja(c, -1200, -1200, 2400, 1202, lin(c, 0, -400, 0, 0, [0, '#1a0d14'], [.5, '#3a1618'], [1, '#6b2a18'])); [[-300, -120, 70, 'a'], [-170, -190, 46], [120, -150, 86], [260, -90, 60], [30, -230, 40], [-60, -110, 40], [210, -240, 34]].forEach(([x, y, r], i) => { const q = 1 + Math.sin(t * .8 + i * 2) * .12; halo(c, x, y, r * 1.9 * q, i % 3 === 1 ? '255,96,60' : '255,164,58', .62); bola(c, x, y, r * .36, r * .36, i % 3 === 1 ? '#e8683a' : '#f6b050'); });
      for (let i = 0; i < 9; i++) { const x = -420 + i * 100 + (i % 2) * 12; if (Math.abs(x + 62) < 50) continue; forma(c, ['#274a3a', '#5a2a1c', '#7a5a24', '#1f3a4a'][i % 4], `M${x - 13} 0V-74Q${x - 13}-92 ${x - 5}-98V-126H${x + 5}V-98Q${x + 13}-92 ${x + 13}-74V0Z`); caja(c, x - 9, -70, 4, 56, 'rgba(255,196,110,.5)'); } caja(c, -1200, -8, 2400, 10, '#e09a48'); },
    delante(c, t) { // el vaso: hielo, menta y limón
      c.save(); c.translate(-62, 40); forma(c, 'rgba(196,220,206,.34)', 'M-34-150H34L28 0Q0 9-28 0Z'); forma(c, lin(c, 0, -112, 0, 0, [0, 'rgba(220,232,190,.75)'], [1, 'rgba(120,160,130,.8)']), 'M-32-112H32L27-3Q0 5-27-3Z'); [[-14, -86, .3], [10, -62, -.4], [-8, -36, .7]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a + Math.sin(t * .2) * .05); caja(c, -13, -12, 26, 24, 'rgba(236,246,238,.72)'); caja(c, -13, -12, 26, 5, '#ffffff'); c.restore(); });
      bola(c, 15, -108, 17, 15, '#e8c83a'); bola(c, 15, -108, 11, 10, '#f8ec9a'); forma(c, '#3f7a3c', 'M-20-112Q-34-140-14-150-6-130-14-110ZM-12-112Q-6-146 10-140 8-122-6-110Z'); raya(c, '#fff2cc', 3, 'M-31-146L-25-6'); raya(c, '#ffb45a', 3, 'M30-140L25-10'); c.restore();
      if (E.rastro) forma(c, `rgba(255,206,140,${.3 * E.rastro})`, 'M-190 74Q-60 40 60 66 150 84 214 58L206 84Q120 112 30 94-80 72-180 100Z');
      GOTAS.forEach((d, i) => { if (d.viva < .05) return; const r = d.r * d.viva * (1 + d.y / 190), b = .5 + .5 * Math.sin(t * 1.3 + i * 1.9); bola(c, d.x, d.y + r * .3, r * 1.25, r * .62, 'rgba(20,8,10,.65)'); bola(c, d.x, d.y, r * 1.15, r * .6, ['#e8683a', '#f6b050', '#d84a5a', '#5a9ab0'][i % 4]); bola(c, d.x - r * .3, d.y - r * .16, r * .5, r * .24, b > .5 ? '#fff6d8' : '#ffd08a'); }); } });

  // El local: violines en el techo, la banda naranja y ella en la barra
  const trio = (c, t) => { halo(c, -190, -120, 250, '255,140,40', .8); forma(c, lin(c, 0, -330, 0, 0, [0, 'rgba(255,170,70,.55)'], [1, 'rgba(255,120,30,.12)']), 'M-200-360H-170L-60 0H-330Z'); caja(c, -340, -14, 290, 16, '#3a1812'); const s = Math.sin(t * 1.9);
    c.save(); c.translate(-280, -14); forma(c, '#1a0c10', 'M-44-74H34V-64H28V0H22V-60H-34V0H-40Z'); forma(c, '#8a3a1c', 'M-44-78Q-20-128 34-78Z'); gente(c, 44, 0, t, .78, { abrigo: ['#1a1014', '#5a2a1c', '#e08a3a'], piernas: ['#120a0e', '#120a0e'], piel: '#b8683a', pelo: '#120a0c' }, { pose: 'sienta', mira: -1, manos: [[24, -70 + s * 2], [30, -72 - s * 2]] }); c.restore();
    c.save(); c.translate(-178, -14); c.rotate(-.1); bola(c, 0, -34, 21, 27, '#8a3a16'); bola(c, 0, -66, 15, 17, '#a84a1c'); bola(c, 6, -40, 8, 16, '#e08a3c'); caja(c, -2, -150, 4, 90, '#1a0c0a'); c.restore(); gente(c, -196, -14, t, .84, { abrigo: ['#1a1014', '#4a1f1c', '#d07a34'], piernas: ['#120a0e', '#120a0e'], piel: '#9a5a34', pelo: '#120a0c' }, { manos: [[14, -112], [20, -58 + s * 4]], cabeza: s * .3 });
    gente(c, -100, -14, t, .84, { abrigo: ['#1a1014', '#3a2224', '#f0a040'], piernas: ['#120a0e', '#120a0e'], piel: '#b8683a', pelo: '#120a0c' }, { mira: -1, giro: s * .04, manos: [[18, -84], [24, -68]], despues: d => raya(d, '#ffd27a', 6, 'M11-118Q22-108 24-84 26-54 38-58 44-62 42-72') }); };
  LUGAR('local', { nombre: 'el local de jazz', techo: 1, z: [1.12, 1.02], cx: -20, sombra: '30,12,14', luces: [[-190, 160, .36], [70, 60, .2], [150, 50, .2]], persona: [-8, 30, -100], quien() {}, mira: [[-190, -90], [-100, -90], [-60, -300], [-280, -70], [150, -110]],
    fondo(c, t) { caja(c, -1200, -1200, 2400, 1202, lin(c, -400, 0, 400, 0, [0, '#4a1c14'], [.5, '#33141a'], [1, '#1c1220'])); caja(c, -1200, -400, 2400, 90, '#140a10'); [[10, -250], [70, -236], [140, -254], [210, -238], [40, -186], [178, -184]].forEach(([x, y], i) => { caja(c, x, y, 40, 48, '#b88a4a'); caja(c, x + 4, y + 4, 32, 40, '#2a2224'); bola(c, x + 20, y + 20, 8, 10, i % 2 ? '#d8c49a' : '#a8906a'); caja(c, x + 9, y + 31, 22, 13, '#7a6a54'); });
      for (let i = 0; i < 11; i++) { const x = -330 + i * 66; raya(c, '#5a3a24', 1.6, `M${x}-400V${-330 + (i % 3) * 14}`); violin(c, x, -300 + (i % 3) * 14, .72, 3.14 + Math.sin(t * .4 + i) * .07); }
      trio(c, t); caja(c, 100, -196, 400, 100, '#24141a'); for (let i = 0; i < 16; i++) forma(c, ['#d88a3a', '#3f7a5a', '#a83a2a', '#c8b060'][i % 4], `M${110 + i * 22}-112V-140h3V-152h5V-140h3V-112Z`); halo(c, 220, -170, 130, '255,170,80', .5);
      gente(c, 214, 0, t, .9, { abrigo: ['#3a1a24', '#8a2f3a', '#f0a060'], piernas: ['#1a1014', '#1a1014'], piel: '#a8643c', pelo: '#140a0c', largo: 1 }, { mira: -1, manos: [[6, -96 + Math.sin(t * 6) * 5 * (1 - E.quieto)], [14, -92 + Math.sin(t * 6) * 5 * (1 - E.quieto)]] }); },
    delante(c, t) { con(c, E.tomas, () => gente(c, mez(-90, -8, E.tomas), 30, t, 1, TOMAS, { pose: E.tomas < .9 ? 'anda' : 'pie', manos: [[-20, -60], [24, -84 + Math.sin(t * 5) * 1.6]], despues: d => { caja(d, 20, -98, 9, 14, 'rgba(230,226,190,.8)'); } }));
      forma(c, lin(c, 0, -72, 0, 60, [0, '#a8602c'], [.12, '#5a2a1a'], [1, '#22101a']), 'M92-70H620V66H104Z'); caja(c, 88, -76, 560, 9, '#e0a050'); caja(c, 112, -100, 13, 25, 'rgba(226,238,206,.75)'); bola(c, 120, -101, 5, 5, '#e8c83a'); con(c, E.violin, () => estuche(c, 50, 58, 1.2, -.12)); } });

  // La cafetería bajo tierra: bajando unas escaleras
  LUGAR('cafe', { nombre: 'la cafetería bajo tierra', techo: 1, z: [1.3, 1.16], bajo: .74, sombra: '40,22,16', luces: [[0, 130, .34], [-200, 40, .14]], persona: [0, 10, -84], quien() {}, mira: [[98, -90], [-98, -90], [0, -60], [98, -60], [0, -190], [-98, -60], [-230, -150]],
    fondo(c, t) { caja(c, -1200, -1200, 2400, 1202, lin(c, 0, -330, 0, 0, [0, '#2a1715'], [.5, '#6a3a20'], [1, '#8a4e26'])); for (let j = 0; j < 17; j++) for (let i = 0; i < 26; i++) if ((i * 7 + j * 11) % 5 < 2) caja(c, -470 + i * 37 + (j % 2) * 18, -330 + j * 20, 30, 14, (i + j) % 3 ? 'rgba(214,130,66,.24)' : 'rgba(40,18,20,.4)');
      [[-320, 230], [0, 300], [330, 230]].forEach(([x, w]) => { arco(c, x, 0, w, 262, '#a8683a'); arco(c, x, 0, w - 26, 248, lin(c, 0, -248, 0, 0, [0, '#3a1f1a'], [.6, '#7a4524'], [1, '#5a301e'])); });
      // la noche baja por la escalera
      forma(c, lin(c, 0, -240, 0, 0, [0, '#5a86a8'], [.5, '#2a4a66'], [1, '#241c24']), 'M-300-232H-228V-170L-160 0H-330V-150Z'); for (let i = 0; i < 9; i++) caja(c, -300 + i * 14, -150 + i * 17, 60, 6, `rgba(170,200,216,${.6 - i * .05})`);
      caja(c, 218, -186, 240, 5, '#3a1e14'); caja(c, 218, -130, 240, 5, '#3a1e14'); for (let i = 0; i < 16; i++) { caja(c, 224 + (i % 8) * 24, (i < 8 ? -186 : -130) - 26, 17, 26, ['#c8a050', '#3f6a5a', '#a8482a', '#d8c8a0', '#4a5a7a'][i % 5]); } halo(c, 260, -150, 110, LUZ, .5);
      raya(c, '#1a0f10', 2, 'M0-420V-228'); halo(c, 0, -206, 240, '255,190,96', .9); forma(c, '#1f3a34', 'M-34-204Q-26-232 0-232 26-232 34-204Z'); bola(c, 0, -203, 13, 6, '#fff6d0'); },
    delante(c, t) { const r = E.remueve, w = Math.cos(t * 4) * 5 * r, z = Math.sin(t * 4) * 2 * r, izq = E.alba > .5 ? ALBA : TOMAS;
      const silla = (x, m) => raya(c, '#2a1410', 5, `M${x - 22 * m} 40L${x - 20 * m}-8H${x + 16 * m}V40M${x - 20 * m}-8L${x - 26 * m}-66`); silla(-104, 1); silla(104, -1);
      con(c, 1 - E.sinTomas, () => gente(c, -98, 34, t, 1.06, izq, { pose: 'sienta', cabeza: .4 * E.baja, giro: .05 * E.cerca, manos: [[30, -60], [mez(38, 46, r) + w, -70 + z]] })); con(c, 1 - E.sinMartin, () => gente(c, 98, 34, t, 1.06, MARTIN, { pose: 'sienta', mira: -1, cabeza: .5 * E.baja2, giro: .07 * E.cerca, manos: [[28, -60], [42, -62]] }));
      caja(c, -5, -34, 10, 80, '#1a0f10'); bola(c, 0, -30, 74, 15, '#3a1c12'); bola(c, 0, -35, 74, 15, '#c07a3a'); bola(c, -8, -37, 40, 7, '#eeb060'); [[-32, '#f4ead2', '#2a120c'], [32, '#f4ead2', '#e8d8a0']].forEach(([x, a, b], i) => { bola(c, x, -36, 17, 5, '#d8c8a8'); forma(c, a, `M${x - 11}-52H${x + 11}L${x + 8}-38H${x - 8}Z`); bola(c, x, -52, 11, 3.4, b); for (let k = 0; k < 5; k++) bola(c, x + Math.sin(t + k + i * 2) * 3, -60 - k * 9, 3 + k, 5, `rgba(240,230,214,${(.3 - k * .05) * (1 - E.frio)})`); });
      if (r > .1) raya(c, '#fff', 2, `M${-32 + w * .5}-52L${-26 + w}-72`); con(c, E.cuenta, () => { c.save(); c.translate(4, -39); c.rotate(-.2); caja(c, -9, -4, 20, 9, '#fffdf2'); c.restore(); });
      con(c, E.nubes, () => [-32, 32].forEach((x, k) => { for (let i = 0; i < 15; i++) bola(c, x + (k ? 1 : -1) * i * 2.6 + Math.sin(t * .35 + i * .5 + k * 2) * (3 + i * .7), -62 - i * 9, 4 + i * .9, 7 + i * .4, `rgba(244,234,216,${.5 - i * .03})`); })); } });

  // La buhardilla por la mañana. Candela toca un instrumento que no se ve; nadie más lo oye
  LUGAR('buhardilla', { nombre: 'la buhardilla, de mañana', seca: 1, z: [1.18, 1.08], bajo: .78, sombra: '96,70,56', persona: [22, -34, -86], quien() {}, mira: [[22, -100], [-120, -160], [100, -40], [-60, -30]],
    fondo(c, t) { const s = E.sol || 1; caja(c, -1200, -1200, 2400, 1202, lin(c, -300, 0, 400, 0, [0, '#e6c9a0'], [.5, '#c9a084'], [1, '#7a6470'])); forma(c, lin(c, 0, -420, 0, -120, [0, '#6a5a68'], [1, '#a88a80']), 'M-1200-1200H1200V-90L300-150 40-330H-60L-330-140-1200-60Z'); raya(c, '#5a4038', 9, 'M-330-140L-60-330H40L300-150M-190-240V-20M170-240V-20');
      forma(c, '#fff4cf', 'M-186-60V-196L-120-240-52-196V-60Z'); forma(c, lin(c, 0, -230, 0, -60, [0, '#fdf3d0'], [.6, '#ffd890'], [1, '#f2a868']), 'M-178-68V-190L-120-228-60-190V-68Z'); raya(c, '#8a6450', 5, 'M-119-230V-66M-180-136H-58'); forma(c, '#8a7a8a', 'M-178-68V-86L-150-96-132-84V-104L-122-118-112-104V-80L-84-92-60-82V-68Z'); halo(c, -119, -150, 260, '255,236,170', .75 * s); forma(c, `rgba(255,236,176,${.34 * s})`, 'M-178-190L-60-190 210 30H-120Z');
      caja(c, -1200, -4, 2400, 6, '#8a5a40'); },
    delante(c, t) { const v = Math.sin(t * 2.2) * 6 * (1 - E.calla), w = Math.sin(t * 3.1) * 5 * (1 - E.calla);
      caja(c, -1200, 0, 2400, 400, lin(c, 0, 0, 0, 160, [0, '#b07a54'], [1, '#6a4640'])); for (let i = 0; i < 9; i++) caja(c, -700 + i * 160, 0, 3, 300, 'rgba(70,40,36,.4)'); forma(c, 'rgba(255,226,160,.5)', 'M-120 30H210L320 120H-60Z');
      forma(c, '#5a4a54', 'M-150-8H250V66H-150Z'); forma(c, lin(c, 0, -60, 0, 60, [0, '#fff8ea'], [.5, '#e2d4cc'], [1, '#a090a4']), 'M-156-30Q-60-58 40-40 150-54 256-28L262 44Q60 70-160 46Z'); [[-90, -20, 60], [60, 6, 90], [160, -14, 60]].forEach(([x, y, w2]) => raya(c, 'rgba(130,116,146,.6)', 5, `M${x} ${y}q${w2 / 2}-14 ${w2} 6`)); bola(c, 200, -44, 50, 20, '#fffaf0');
      gente(c, 22, 4, t, 1.04, { ...CANDELA, abrigo: ['#c8b8b4', '#f2e6d8', '#fffaf0'] }, { pose: 'sienta', mira: -1, cabeza: .4, manos: [[36 + v, -108 + w], [30 - w, -74 + v]] }); humo(c, -28, -112, t, 1.3); bola(c, -30, -110, 3, 3, '#ff9a4a'); } });

  // Las pecas, de cerca: la nuca, los hombros y la camisa. Cada una se enciende al mirarla
  const PECAS = Array.from({ length: 21 }, (_, i) => { const a = i * 2.399, r = 13 * Math.sqrt(i + .6); return { x: 6 + Math.cos(a) * r * 1.9, y: -86 + Math.sin(a) * r * .92, r: 3 + (i * 5) % 3, vista: 0 }; });
  LUGAR('pecas', { nombre: 'unas pecas', seca: 1, z: [2.4, 1.9], bajo: .95, mira: PECAS.filter((_, i) => i % 3 === 0).map(p => [p.x, p.y]),
    fondo() {}, delante(c, t) { caja(c, -1200, -1200, 2400, 2400, lin(c, -260, 0, 300, 0, [0, '#fbe2ac'], [.5, '#d8a890'], [1, '#8a7488'])); halo(c, -230, -190, 260, '255,240,190', .8);
      forma(c, lin(c, -170, 0, 190, 0, [0, '#e2a472'], [.45, '#b87650'], [1, '#7a4642']), 'M-34-300Q-30-196-46-178-150-160-176-90-190-20-186 200H200Q204-20 184-92 156-164 52-178 36-196 40-300Z'); raya(c, 'rgba(110,58,48,.5)', 7, 'M4-170Q0-90 6 20'); forma(c, 'rgba(255,214,160,.5)', 'M-160-96Q-130-150-52-160-90-110-104-30-150-40-160-96Z');
      forma(c, '#2a1412', 'M-52-206Q-60-330 4-330 62-330 58-206 40-176 20-190 0-168-16-190-36-172-52-206Z'); forma(c, lin(c, 0, -40, 0, 120, [0, '#fff8ea'], [1, '#b0a0b0']), 'M-200-54Q-120 6 0 2 120 8 208-58L230 240H-230Z'); raya(c, 'rgba(140,124,150,.6)', 6, 'M-140 0Q-110 60-120 160M120 0Q96 60 110 160M-20 20Q-10 70-24 150');
      PECAS.forEach(p => { bola(c, p.x, p.y, p.r, p.r * .9, '#5a2a1e'); if (p.vista > .05) { halo(c, p.x, p.y, 20, '255,220,130', .8 * p.vista); bola(c, p.x, p.y, 3.4, 3.2, '#fff2b8'); } });
      con(c, Math.max(E.demas, E.vuelta), () => { halo(c, 104, -184, 20, '255,220,130', .7); }); if (E.humo > .1) humo(c, -120, -170, t, 1.2); } });

  // Al salir del local: los charcos, y él unos pasos por detrás
  const CHARCOS = [[-150, 96, 74, 13], [40, 74, 96, 14], [170, 118, 80, 15], [-40, 142, 110, 17], [250, 70, 60, 9]];
  LUGAR('charcos', { ...LUGARES[3], nombre: 'la calle, al salir del local', persona: [34, 62, -80], quien: (c, x, y, t) => { const e = Math.sin(t * 1.1); gente(c, x + e * 12, y + Math.cos(t * 2.2) * 4, t, 1.08, TOMAS, { pose: 'anda', giro: e * .13, manos: [[-30, -86 + e * 10], [30, -86 - e * 10]] }); }, mira: [[34, -20], [-60, -40], [40, 80], [-40, 130]],
    delante(c, t) { CHARCOS.forEach(([x, y, a, b], i) => { bola(c, x, y, a, b, 'rgba(8,20,34,.7)'); bola(c, x + 6, y - 1, a * .82, b * .66, ['#e09a44', '#5a86a0', '#c8703a', '#f0b858', '#3a6a88'][i]); bola(c, x - a * .3, y - 2, a * .3, b * .26, '#ffe6a8'); }); } });

  // Las farolas, más anaranjadas que en ningún sitio
  const quienPasea = (c, x, y, t) => { gente(c, x + 24, y, t, .76, CANDELA, { pose: 'anda', manos: [[-20, -64], [18, -60]], despues: d => estuche(d, 26, -48, .9, .1) }); gente(c, x - 26, y + 3, t, .78, TOMAS, { pose: 'anda', fase: 1.6 }); };
  LUGAR('farolas', { ...LUGARES[0], nombre: 'las farolas', z: [.98, 1.02], cx: 30, persona: [20, 62, -66], estrecho: [6, 62, -66], quien: quienPasea, mira: [[-120, -60], [150, -90], [20, -30], [60, 60]],
    delante(c, t) { const f = .5 + .6 * E.farolas; [[-150, 40, 1.02], [165, 36, .95], [-330, 60, 1.3], [350, 60, 1.3]].forEach(([x, y, s]) => { globos(c, x, y, s); halo(c, x, y - 184 * s, 250 * s, '255,140,30', .62 * f); halo(c, x, y + 20, 130 * s, '255,130,30', .5 * f); }); } });
  LUGAR('corren', { ...LUGARES[2], nombre: 'la calle Jovellanos, corriendo', persona: [30, 86, -90], quien: (c, x, y, t) => { gente(c, x, y, t, .84, CANDELA, { pose: 'corre', manos: [[-30, -92], [30, -80]], despues: d => estuche(d, 32, -72, .9, -.3) }); gente(c, x - 82, y + 4, t, .86, TOMAS, { pose: 'corre', fase: 2.2, manos: [[-28, -84], [30, -92]] }); } });
  LUGAR('funda', { ...LUGARES[1], nombre: 'una calle estrecha y cubierta', z: [1.5, 1.3], cx: 96, bajo: .76, persona: [128, 14, -80], mira: [[128, -80], [128, -30], [60, -60]], quien: (c, x, y, t) => { gente(c, x + 6, y, t, 1, CANDELA, { mira: -1, cabeza: .4, manos: [[16, -58 - E.saca * 26], [22, -56]], despues: d => { con(d, E.saca, () => violin(d, 24, -66 - E.saca * 22, .8, -.6)); } }); estuche(c, x - 26, y + 6, 1.1, 0); gente(c, x - 96, y + 26, t, 1.05, TOMAS, { cabeza: .1 }); } });

  LUGAR('toca', { ...LUGARES[1], z: [1.5, 1.3], cx: 96, bajo: .76 });

  // El cuarto de Alba, con la última luz en las cortinas
  LUGAR('cuarto', { nombre: 'un cuarto, al caer la tarde', seca: 1, z: [1.14, 1.06], bajo: .78, persona: [60, 6, -84], estrecho: [60, 6, -84], quien() {}, mira: [[60, -90], [-170, -150], [96, -90], [204, -90]],
    fondo() {}, delante(c, t) { const n = E.noche, s = 1 - n * .85; caja(c, -1200, -1200, 2400, 1202, lin(c, -300, 0, 340, 0, [0, '#b8683a'], [.45, '#6a4050'], [1, '#2a2440'])); caja(c, -1200, 0, 2400, 400, lin(c, 0, 0, 0, 170, [0, '#7a4634'], [1, '#2c1c2c']));
      caja(c, -262, -262, 170, 214, '#5a2e2a'); caja(c, -254, -254, 154, 198, lin(c, 0, -254, 0, -56, [0, '#f0a060'], [.6, '#ffd07a'], [1, '#e8683a'])); bola(c, -178, -92, 26, 24, '#fff2b8'); halo(c, -178, -110, 280, '255,150,60', .8 * s);
      const q = Math.sin(t * .5) * 6; forma(c, 'rgba(255,196,120,.78)', `M-268-266H-196Q${-206 + q}-150 ${-222 + q}-40H-270Z`); forma(c, 'rgba(240,150,90,.8)', `M-88-266H-158Q${-146 - q}-150 ${-134 - q}-40H-84Z`); forma(c, `rgba(255,170,80,${.3 * s})`, 'M-254-56H-100L130 110H-160Z');
      caja(c, 158, -206, 96, 210, '#7a5a5a'); caja(c, 166, -198, 80, 202, lin(c, 0, -198, 0, 0, [0, '#0e1024'], [1, '#1a1830'])); for (let i = 0; i < 14; i++) caja(c, 170 + (i * 29) % 72, -190 + ((t * 170 + i * 61) % 186), 1.8, 12, `rgba(150,190,214,${.75 * E.agua})`);
      caja(c, -30, -58, 116, 7, '#a8602c'); caja(c, -24, -52, 6, 58, '#4a2820'); caja(c, 74, -52, 6, 58, '#4a2820'); forma(c, '#fffaf0', 'M0-62L34-66 40-59 4-58Z'); raya(c, '#2a1410', 5, 'M-72 10L-70-38H-30V10M-70-38L-78-96');
      con(c, E.alba, () => gente(c, -52, 6, t, 1.02, ALBA, { pose: 'sienta', cabeza: .5 * (1 - E.beso), manos: [[36, -60], [44 + Math.sin(t * 5) * 3 * (1 - E.beso), -66]] })); con(c, 1 - E.puerta, () => { const x = mez(112, 8, E.beso); gente(c, x, 10, t, 1.02, { ...CANDELA, abrigo: ['#7a2f3a', '#c8604a', '#ffc07a'] }, { mira: -1, pose: 'pie', cabeza: .5, giro: .1 * E.beso, manos: E.beso > .4 ? [[22, -92], [28, -88]] : [[20, -84], [24, -82]], despues: d => con(d, 1 - E.beso * 2, () => forma(d, '#d8c8a0', 'M14-94L34-90 32-76 13-80Z')) }); });
      con(c, E.puerta, () => gente(c, 196, 4, t, .98, { ...CANDELA, abrigo: ['#3a1c34', '#7a3a4a', '#d88a5a'] }, { mira: 1, cabeza: -.3, manos: [[-32, -92 + Math.sin(t * 2.4) * 4], [18, -64]] })); caja(c, -1200, -1200, 2400, 2400, `rgba(8,8,24,${n * .84})`); con(c, n, () => halo(c, -178, -110, 150, '255,120,50', .35)); } });

  // Desde las nubes: el mundo por encima del hombro
  const nube = (c, x, y, s, k) => { [[0, 0, 70, 24], [-54, 8, 46, 18], [58, 10, 50, 18], [-20, -18, 40, 22], [26, -20, 44, 24]].forEach(([a, b, u, v], i) => bola(c, x + a * s, y + b * s, u * s, v * s, k ? ['#e8a890', '#c88a94', '#f4c8a0', '#ffe0b8', '#fff0d0'][i] : ['#8a86a8', '#6a6a94', '#a89ab4', '#c8b0bc', '#d8c4c4'][i])); };
  LUGAR('vuelo', { nombre: 'Oviedo desde las nubes', seca: 1, z: [1, 1], bajo: .8, persona: null, mira: [[190, -106], [-120, -120], [150, -230], [40, -40]],
    fondo() {}, delante(c, t) { caja(c, -1200, -1200, 2400, 2400, lin(c, 0, -480, 0, 60, [0, '#2f4a86'], [.45, '#8a7aa8'], [.75, '#f0a884'], [1, '#ffd890'])); bola(c, -210, -84, 30, 28, '#fff4c0'); halo(c, -210, -84, 300, '255,200,120', .7);
      caja(c, -1200, 40, 2400, 400, '#4a4a6a'); for (let i = 0; i < 70; i++) { const x = -520 + (i * 83) % 1040, y = 20 + (i * 37) % 130, w = 22 + (i * 7) % 20; forma(c, ['#a8503a', '#8a3f3a', '#c8703f', '#6a3a4a'][i % 4], `M${x} ${y}l${w * .5}-${w * .4} ${w * .5} ${w * .4}Z`); caja(c, x + 2, y, w - 4, 12, ['#d8b088', '#8a86a0', '#c89a80'][i % 3]); if (i % 4 === 0) caja(c, x + w * .4, y + 3, 4, 5, '#ffe08a'); }
      forma(c, '#c89a6a', 'M90 60V-4H112V60Z'); forma(c, '#7a6a7a', 'M88-2L101-58 114-2Z'); const d = (t * 5) % 900; nube(c, -260 + d * .4 - 80, -150, 1.1, 1); nube(c, 190 - d * .2, -106, 1.4, 1); nube(c, -60 + d * .15, -20, 1.5, 0); nube(c, 240 - d * .3, -270, .8, 0);
      nube(c, -170 + d * .5, 70, 1.7, 1); } });

  // La farola a la que se agarra una nueva Candela, y las caras de asco
  const cupula = (c, k, t) => con(c, k, () => { c.save(); c.translate(Math.sin(t * .6) * 4, (1 - k) * -150); forma(c, lin(c, -330, 0, 330, 0, [0, '#7f979c'], [.45, '#ece6d2'], [1, '#fff0cf']), 'M-620-640H620V-226Q470-262 330-196 190-262 60-196-70-262-210-196-350-262-620-206Z'); [[-250, -300], [-130, -262], [-30, -330], [110, -276], [230, -322], [330, -262], [-360, -258], [20, -252], [-190, -372], [170, -384], [-80, -410], [280, -392], [60, -372]].forEach(([x, y], i) => bola(c, x, y, 21, 17 - i % 3, '#141416')); raya(c, '#1a1a1e', 6, 'M4-640V-200'); c.restore(); }); // el paraguas de lunares, visto desde debajo
  LUGAR('farola', { ...LUGARES[3], nombre: 'una farola y mucha gente mirando', z: [1.02, 1.02], persona: [140, 40, -110], quien() {}, mira: [[-150, -90], [-120, -180], [90, -80], [190, -80], [0, 90]],
    delante(c, t) { bola(c, 30, 116, 190, 26, 'rgba(8,20,34,.7)'); bola(c, 40, 113, 160, 17, '#e09a44'); halo(c, 40, 113, 120, '255,220,130', .5); con(c, 1 - E.cupula, () => globos(c, Escena.vertical() ? -96 : -170, 120, 1.9));
      const g = E.gente; if (g > .02) [[-30, 1.05], [70, 1.2], [160, 1.05], [250, 1.45], [-250, 1.3], [350, 1.6], [-340, 1.6], [116, .8]].forEach(([x, s], i) => con(c, g * 1.4, () => { const X = 60 + (x - 60) * mez(2.4, 1, g), y = 70 + s * 26 + Math.sin(t + i) * 3; forma(c, i % 2 ? '#12141e' : '#1c1a2c', `M${X - 36 * s} ${y + 120}Q${X - 40 * s} ${y - 90 * s} ${X} ${y - 104 * s} ${X + 40 * s} ${y - 90 * s} ${X + 36 * s} ${y + 120}Z`); c.save(); c.translate(X, y - 116 * s); c.rotate(Math.sin(i * 3) * .22); bola(c, 0, 0, 15 * s, 22 * s, ['#c8d08a', '#d8a870', '#a0c0a8', '#e0c090'][i % 4]); bola(c, -5 * s, -4 * s, 3.6 * s, 5 * s, '#141018'); bola(c, 6 * s, -5 * s, 3.6 * s, 5 * s, '#141018'); raya(c, '#6a1424', 3 * s, `M${-7 * s} ${12 * s}Q0 ${5 * s} ${8 * s} ${13 * s}`); c.restore(); forma(c, ['#1a1c2c', '#4a1428', '#14283a', '#2c1c40'][i % 4], `M${X - 62 * s} ${y - 128 * s}Q${X} ${y - 206 * s} ${X + 62 * s} ${y - 128 * s} ${X} ${y - 146 * s} ${X - 62 * s} ${y - 128 * s}Z`); }));
      cupula(c, E.cupula, t); } });


  LUGAR('portal', { ...LUGARES[2], nombre: 'un portal', z: [1.25, 1.16], cx: 36, bajo: .74, persona: [92, 20, -86], quien() {}, mira: [[92, -80], [-20, -90], [92, -150], [30, 40]],
    delante(c, t) { forma(c, lin(c, 40, 0, 460, 0, [0, '#8d7a56'], [.3, '#5d5a4e'], [1, '#1b2c3a']), 'M34-600H700V24H34Z'); for (let i = 0; i < 60; i++) caja(c, 40 + (i * 61) % 380, -380 + (i * 37) % 390, 30, 11, i % 2 ? 'rgba(196,164,104,.2)' : 'rgba(20,34,48,.3)'); arco(c, 96, 20, 116, 214, '#c79a56'); arco(c, 96, 20, 98, 202, lin(c, 0, -190, 0, 20, [0, '#3a2018'], [.5, '#b86a2a'], [1, '#6a3a20'])); halo(c, 96, -150, 120, '255,200,100', .8); bola(c, 96, -160, 7, 9, '#fffbe2');
      const j = E.junto, p = E.pasean, tr = Math.sin(t * 13) * 1.6 * (1 - j); gente(c, mez(mez(96, 70, j), 66, p) + tr, mez(mez(22, 74, j), 128, p), t, mez(mez(1, 1.3, j), 1.75, p), ALBA, { mira: -1, pose: p > .3 ? 'anda' : 'pie', cabeza: .3 * (1 - j), manos: j > .5 ? [[14, -80], [32, -66]] : [[9, -84], [-8, -80]] }); cupula(c, E.cupula, t); } });

  // Un parque de día: la escalera donde espera Alba
  LUGAR('escalera', { nombre: 'la escalera del parque', seca: 1, z: [1.06, 1.02], bajo: .76, sombra: '60,80,50', persona: [58, 34, -90], quien() {}, mira: [[40, -80], [70, -120], [0, -220], [-170, -150]],
    fondo() {}, delante(c, t) { caja(c, -1200, -1200, 2400, 1300, lin(c, 0, -460, 0, 0, [0, '#8fb6c8'], [.5, '#d8dcb0'], [1, '#f2d890'])); halo(c, 170, -300, 330, '255,240,180', .8); [[-330, -20, 1.5], [-210, -40, 1.2], [230, -30, 1.35], [360, -10, 1.6], [120, -84, .8], [-90, -90, .8]].forEach(([x, y, s]) => arbol(c, x, y, s, 1));
      caja(c, -1200, -24, 2400, 500, lin(c, 0, -24, 0, 150, [0, '#8aa84a'], [1, '#4a6a3a'])); for (let i = 0; i < 9; i++) { const y = -78 + i * 22, w = 96 + i * 17; caja(c, -w, y, w * 2, 9, '#f0dcae'); caja(c, -w, y + 9, w * 2, 14, i % 2 ? '#a89a86' : '#988c80'); } [-1, 1].forEach(m => forma(c, m < 0 ? '#c8b48c' : '#8a8478', `M${m * 100}-96L${m * 126}-96 ${m * 276} 130 ${m * 238} 130Z`));
      for (let i = 0; i < 26; i++) bola(c, -230 + (i * 71) % 460, -60 + (i * 47) % 180, 15 + i % 9, 5, ['rgba(255,236,170,.5)', 'rgba(70,60,90,.4)', 'rgba(224,122,50,.42)'][i % 3]); caja(c, -1200, -1200, 2400, 2400, lin(c, -300, -300, 300, 100, [0, 'rgba(230,130,60,.12)'], [1, 'rgba(70,60,110,.28)'])); for (let i = 0; i < 22; i++) bola(c, -420 + (i * 131) % 840, -230 + (i * 53) % 110, 15, 11, ['rgba(214,120,48,.6)', 'rgba(60,64,96,.5)', 'rgba(236,190,90,.6)'][i % 3]);
      con(c, E.cande * 2, () => gente(c, mez(150, 58, E.cande), mez(-96, 34, E.cande), t, mez(.7, 1.04, E.cande), { ...CANDELA, abrigo: ['#0d0d14', '#23232e', '#6a6a76'] }, { mira: -1, pose: E.cande < .95 ? 'anda' : 'pie', manos: E.melon > .3 ? [[18, -74], [30, -74]] : undefined, despues: d => con(d, E.melon, () => { bola(d, 25, -80, 15, 13, '#8ab04a'); raya(d, '#e8e4a0', 2, 'M14-84Q25-92 37-82M13-78Q25-84 38-77'); }) })); } });

  // Las laderas: bailar lo que otra dicta, hasta que las nubes son estrellas
  LUGAR('laderas', { nombre: 'las cuestas del parque', seca: 1, z: [1, 1], bajo: .74, persona: [30, 10, -70], quien() {}, mira: [[30, -60], [-110, -70], [170, -160], [0, 60]],
    fondo() {}, delante(c, t) { const n = E.tarde, k = Math.max(0, n - .5) * 2, m = (a, b) => { const f = i => Math.round(mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), n)); return `rgb(${f(1)},${f(3)},${f(5)})`; };
      caja(c, -1200, -1200, 2400, 2400, lin(c, 0, -460, 0, 0, [0, m('#6aa8d0', '#141a48')], [.55, m('#b8d8d0', '#5a3a78')], [1, m('#f6eab0', '#e8805a')])); con(c, 1 - k, () => { bola(c, mez(180, 230, n), mez(-290, -70, n), 28, 27, '#fffbd8'); halo(c, mez(180, 230, n), mez(-290, -70, n), 280, '255,236,150', .8); }); for (let i = 0; i < 6; i++) con(c, 1 - k * .9, () => nube(c, -330 + i * 130 + (t * 3) % 40, -330 + (i * 53) % 120, .62, n > .3));
      con(c, k, () => { for (let i = 0; i < 46; i++) { const x = -430 + (i * 97) % 860, y = -440 + (i * 61) % 330; halo(c, x, y, 16, '255,240,190', .8); bola(c, x, y, 2.6, 2.6, '#fffbe0'); } bola(c, 130, -270, 21, 21, '#fff6d0'); halo(c, 130, -270, 130, '240,236,200', .6); });
      forma(c, m('#8ab46a', '#2a3a5a'), 'M-1200-60Q-300-150-60-70 160-10 330-96 600-180 1200-60V600H-1200Z'); [[-260, -96, .7], [-200, -88, .5], [290, -84, .8], [352, -96, .6]].forEach(([x, y, s]) => arbol(c, x, y, s, n < .75)); forma(c, lin(c, -300, 0, 300, 0, [0, m('#a8cc5a', '#3a4a5a')], [1, m('#6a9a44', '#1e2c48')]), 'M-1200 40Q-420-110-170-86 60-40 210 44 420 96 1200 30V600H-1200Z'); forma(c, m('#c4d86a', '#33405a'), 'M-1200 130Q-300 40-40 62 200 96 1200 60V600H-1200Z');
      for (let i = 0; i < 40; i++) bola(c, -430 + (i * 89) % 860, 70 + (i * 31) % 110, 4, 3, n > .7 ? '#5a6a8a' : ['#fff', '#f0c83a', '#e8705a', '#c890d0'][i % 4]);
      const r = E.rueda; if (r > .02 && r < .98) { const x = mez(-190, 90, r), y = mez(-84, 26, r); c.save(); c.translate(x, y - 14); c.rotate(r * 26); bola(c, 0, 0, 30, 13, '#2f6b4e'); bola(c, 27, 0, 9, 9, '#26110f'); bola(c, -28, 2, 10, 6, '#c8412e'); bola(c, -26, -5, 10, 5, '#e8b72e'); c.restore(); }
      const b = E.baila, w = t * 3.4, y = 62; if (E.sientan > .5) { gente(c, 30, y + 14, t, 1.12, CANDELA, { pose: 'sienta', cabeza: -.5 }); }
      else con(c, r > .02 && r < .98 ? 0 : 1, () => gente(c, 30, y, t, 1.1, CANDELA, { mira: -1, giro: b * Math.sin(w) * .16, manos: b > .3 ? [[-34, -118 + Math.sin(w) * 18], [34, -118 - Math.sin(w) * 18]] : undefined })); } });

  // Martín vuelve a casa por la calle de siempre
  LUGAR('vuelve', { ...LUGARES[2], nombre: 'la calle Jovellanos, con Martín', quien: (c, x, y, t) => gente(c, x, y, t, 1.05, MARTIN, { pose: 'anda', cabeza: .5, manos: [[-12, -64], [12, -64]] }) });
  LUGAR('sola', { ...LUGARES[2], nombre: 'la calle Jovellanos, vacía', persona: null });
  LUGAR('resguardo', { ...LUGARES[4], nombre: 'los soportales del Fontán, con Tomás', z: [1.9, 1.7], cx: 58, bajo: .84, persona: [62, 12, -96], s: [1.04, 1.04], quien: (c, x, y, t, s) => gente(c, x, y, t, s, TOMAS, { mira: -1, cabeza: .25 * (1 - E.sonrie), manos: [[-14, -66], [16, -70]] }) });
  // La mesa: las patas son su gente
  LUGAR('mesa', { nombre: 'una mesa enorme en mitad de la noche', techo: 1, z: [.92, .98], bajo: .78, sombra: '20,16,44', luces: [[-150, 40, .2], [150, 40, .2]], persona: [0, 26, -40], estrecho: [0, 26, -40], quien: (c, x, y, t) => con(c, 1 - E.yo, () => gente(c, x, y, t, .52, MARTIN, { pose: 'anda', cabeza: .3 })), mira: [[-190, -150], [-70, -150], [80, -150], [190, -150], [0, -300], [0, -10]],
    fondo(c, t) { const p = E.patas, piel = E.piel; caja(c, -1200, -1200, 2400, 1202, lin(c, 0, -460, 0, 0, [0, '#0a0c26'], [.45, '#3a1444'], [.8, '#a8342a'], [1, '#e87a2a'])); ['#101c4e', '#5a1030', '#0c3a48', '#6d1a22'].forEach((f, i) => { c.fillStyle = f; c.globalAlpha = .6; c.beginPath(); c.moveTo(-700, -460 + i * 60); for (let x = -700; x <= 700; x += 20) c.lineTo(x, -440 + i * 62 + Math.sin(x * .011 + i * 1.7 + t * .25) * 26); c.lineTo(700, -400 + i * 62); c.lineTo(-700, -400 + i * 62); c.fill(); c.globalAlpha = 1; });
      const Q = [[-206, TOMAS], [-78, { abrigo: ['#5a4320', '#b8903a', '#f4d080'], pelo: '#3a1a14', piel: '#d8a070' }], [86, { abrigo: ['#2f4a34', '#5a8a4a', '#d8c060'], pelo: '#8a8a88', piel: '#c89068' }], [210, { abrigo: ['#3a2f5a', '#6a5a9a', '#e0b0c0'], pelo: '#1a1014', piel: '#b87a50' }]], ceja = Math.sin(t * .4) * 4 * (4 - p) * .4;
      Q.forEach(([x, q], i) => con(c, E.mesa * lim(p - i), () => { c.save(); c.translate(x, 0); forma(c, lin(c, -26, 0, 26, 0, [0, q.abrigo[0]], [.5, q.abrigo[1]], [1, q.abrigo[2]]), 'M-15 2L-30-296H30L15 2Z');c.restore(); }));
      con(c, E.mesa, () => { const cae = piel * 40, dob = piel * 46; forma(c, lin(c, 0, -330, 0, -286, [0, '#f0b060'], [.35, '#a8602c'], [1, '#4a2018']), `M-300 ${-326 + cae + ceja}Q0 ${-336 - dob + cae} 300 ${-326 + cae - ceja}L286 ${-292 + cae - ceja}Q0 ${-302 - dob + cae}-286 ${-292 + cae + ceja}Z`);
        // su propia piel, en tiras, hasta el suelo
        if (piel > .02) [-236, -120, 116, 240].forEach((x, i) => { const l = mez(0, 300 - cae, lim(piel * 1.3 - i * .08)), y = -292 + cae; raya(c, ['#c87a3a', '#a85a2a', '#d89048', '#8a4424'][i], 11, `M${x} ${y}Q${x + Math.sin(t + i) * 16} ${y + l * .5} ${x + (i % 2 ? 12 : -12)} ${y + l}`); }); }); },
    delante(c) { con(c, 1 - E.piel * .6, () => globos(c, Escena.vertical() ? -150 : -330, 40, .9)); } });

  // Correr hasta donde se acaban las farolas y los caminos
  LUGAR('carrera', { ...LUGARES[2], nombre: 'corriendo bajo la lluvia', z: [1, 1.02], persona: [40, 84, -90], mira: [[40, -10], [-160, -100], [0, -60], [-60, 90]], luces: [], quien: (c, x, y, t) => { gente(c, x, y + 3, t, 1.08, TOMAS, { pose: 'corre', fase: .5, manos: [[-28, -84], [30, -92]] }); },
    fondo(c, t) { const k = E.campo; LUGARES[2].fondo(c, t); con(c, k, () => { caja(c, -1200, -1200, 2400, 1202, lin(c, 0, -420, 0, 0, [0, '#04060e'], [.7, '#0c1624'], [1, '#1c2a34'])); forma(c, '#0a121a', 'M-1200-20Q-300-70-60-30 180 0 400-44 700-80 1200-20V10H-1200Z'); [[-280, -30, .8], [230, -30, .9], [330, -40, .6]].forEach(([x, y, s]) => arbol(c, x, y, s, 0)); }); },
    delante(c, t) { const k = E.campo; con(c, 1 - k * 1.2, () => LUGARES[2].delante(c, t)); con(c, k, () => { caja(c, -1200, 0, 2400, 400, lin(c, 0, 0, 0, 190, [0, '#1a2628'], [1, '#060a10'])); for (let i = 0; i < 60; i++) raya(c, i % 3 ? '#22332c' : '#3a4a3a', 3, `M${-430 + (i * 83) % 860} ${20 + (i * 47) % 160}l${i % 2 ? 5 : -5}-16`); });
      const f = lim(1 - E.campo * 2.2); con(c, f * k * 3, () => [[-200, 60, 1.1], [190, 50, .9]].forEach(([x, y, s]) => globos(c, x, y, s)));
      if (E.luz > .02) con(c, E.luz, () => { const x = -190, y = 44; halo(c, x, y - 90, 330, '255,250,236', .95); c.save(); c.translate(x, y); forma(c, '#fffdf4', 'M-13 0L-10-56-22-94Q-20-126 0-126 20-126 22-94L10-56 13 0H3L0-46-3 0Z'); bola(c, 0, -142, 14, 17, '#fffdf4'); c.restore(); }); } });
  LUGAR('casa', { nombre: 'una casa abandonada', seca: 1, z: [1.02, 1], bajo: .74, mira: [[0, -120], [6, -40], [-90, -150], [0, 40]],
    fondo() {}, delante(c, t) { caja(c, -1200, -1200, 2400, 2400, lin(c, 0, -460, 0, 20, [0, '#0c1430'], [.6, '#2a3a5a'], [1, '#6a6a78'])); for (let i = 0; i < 24; i++) bola(c, -430 + (i * 131) % 860, -440 + (i * 57) % 250, 1.8, 1.8, '#d8e0e0'); forma(c, '#141c2a', 'M-1200-10Q-400-60-120-16 200 6 420-30 800-60 1200-10V500H-1200Z'); arbol(c, -240, 0, 1.2, 0); raya(c, '#0c1420', 8, 'M236 10Q226-90 250-170M240-90Q276-130 300-134M246-140Q216-176 196-180');
      forma(c, lin(c, -130, 0, 140, 0, [0, '#8a8a90'], [.5, '#5a606c'], [1, '#2a3446']), 'M-130 14V-178H140V14Z'); forma(c, '#2a2434', 'M-152-172L-60-268 90-262 164-172Z'); forma(c, '#0a1020', 'M20-262L52-262 74-214 36-206Z'); for (let i = 0; i < 40; i++) caja(c, -124 + (i * 47) % 250, -170 + (i * 31) % 178, 20, 6, i % 2 ? 'rgba(200,196,190,.16)' : 'rgba(16,22,34,.3)');
      [[-96, -140], [70, -140], [-96, -60], [78, -60]].forEach(([x, y], i) => { caja(c, x - 4, y - 4, 38, 48, '#a09a94'); caja(c, x, y, 30, 40, '#080c16'); if (i % 2) raya(c, '#6a625e', 5, `M${x - 4} ${y + 6}L${x + 34} ${y + 30}`); }); caja(c, -24, -88, 58, 102, '#a8a09a'); caja(c, -18, -82, 46, 96, '#04060c'); forma(c, '#4a4246', 'M-18-82L-40-70V24L-18 14Z');
      caja(c, -1200, 14, 2400, 400, lin(c, 0, 14, 0, 190, [0, '#4a4a50'], [1, '#1a2030'])); for (let i = 0; i < 70; i++) raya(c, i % 3 ? '#5a5a54' : '#8a8468', 2.6, `M${-440 + (i * 79) % 880} ${30 + (i * 43) % 150}l${i % 2 ? 6 : -5}-20`); } });
  // El violín, en un portal. Está seco
  // Los mismos soportales del 12, de día, secos y sin ellos
  LUGAR('secos', { ...LUGARES[4], nombre: 'los soportales del Fontán, de día y sin nadie', z: [1.3, 1.2], cx: 50, bajo: .74, persona: null, luces: [], dia: 1, mira: [[66, -40], [-20, -60], [150, -60], [66, -150]], delante(c, t) { caja(c, -1200, 0, 2400, 400, lin(c, 0, 0, 0, 170, [0, '#a89a84'], [1, '#6a6a70'])); for (let i = 0; i < 40; i++) caja(c, -430 + (i * 97) % 860, 8 + (i * 41) % 150, 34, 2, 'rgba(60,60,70,.35)'); [-262, -192, -122, -52, 18, 116, 186, 256, 326, 396].forEach(x => { caja(c, x - 9, 6, 20, 8, '#a08d68'); caja(c, x - 6, -98, 13, 106, '#b0a084'); caja(c, x - 10, -104, 21, 8, '#c0ae8c'); }); }, tras: c => con(c, E.violin, () => { bola(c, 62, 8, 34, 4, 'rgba(60,40,40,.5)'); violin(c, 60, -18, 1.35, .3); }) });
  // La fachada: dieciséis ventanas, en el orden en que se leen
  const FACHADA = (vert => Array.from({ length: 16 }, (_, i) => { const n = vert ? 4 : 8, f = i / n | 0, x = i % n; return vert ? [-153 + x * 82, -520 + f * 128, 44, 74] : [-336 + x * 88, -272 + f * 126, 44, 76]; }));
  LUGAR('fachada', { nombre: 'una fachada con dieciséis ventanas', z: [1.08, 1.04], sombra: '14,30,50', luces: [[-200, 50, .22], [40, 60, .26], [240, 50, .22]], mira: [[-200, -200], [0, -120], [200, -200], [100, -60]],
    fondo(c, t) { const v = Escena.vertical(), V = FACHADA(v), a = v ? -640 : -330; cielo(c, '#0b1830', '#1b3a5c', '#3a5a70'); caja(c, -1200, a, 2400, -a, lin(c, 0, a, 0, 0, [0, '#5a3428'], [.6, '#8a4a30'], [1, '#6a3626'])); for (let j = 0; j < (v ? 34 : 18); j++) for (let i = 0; i < 40; i++) if ((i * 7 + j * 5) % 4 < 2) caja(c, -700 + i * 36 + (j % 2) * 18, a + j * 19, 30, 13, (i + j) % 3 ? 'rgba(206,120,72,.26)' : 'rgba(40,20,24,.34)'); caja(c, -1200, a - 12, 2400, 14, '#2a1a20');
      V.forEach(([x, y, w, h], i) => { const l = E['v' + i]; caja(c, x - 5, y - 5, w + 10, h + 10, '#c8b48a'); caja(c, x, y, w, h, '#101a28'); con(c, l, () => { caja(c, x, y, w, h, i === 14 ? '#fffdf4' : lin(c, 0, y, 0, y + h, [0, '#e88a34'], [1, '#ffd078'])); }); if (l > .5) halo(c, x + w / 2, y + h / 2, 70, i === 14 ? '240,244,250' : LUZ, .45); if (E.aqui === i + 1) { const m = Math.sin(t * .9) * 9; bola(c, x + w / 2 + m, y + 32, 7, 9, '#2a1412'); forma(c, '#2a1412', `M${x + w / 2 + m - 14} ${y + h}Q${x + w / 2 + m} ${y + 30} ${x + w / 2 + m + 14} ${y + h}Z`); } caja(c, x + w / 2 - 1.5, y, 3, h, '#c8b48a'); balcon(c, x - 8, y + h + 7, w + 16); }); },
    delante(c) { globos(c, Escena.vertical() ? -150 : -390, 60, 1); } });


  function medir(a, b) { horizontal = a > b; H = horizontal ? 480 : 800; W = Math.round(H * a / b); lienzo.width = alto.width = W; lienzo.height = alto.height = H; ir(k); }
  function ir(n) { k = n; const l = LUGARES[k]; esc = (horizontal ? H / 560 : Math.max(W / 430, H / 1150)) * l.z[horizontal ? 0 : 1]; ox = W * .5 - (l.cx || 0) * esc; oy = H * (horizontal ? l.bajo || .67 : .62); }
  function dibujar(t) {
    const a = alto.getContext('2d'), l = LUGARES[k], v = c => c.setTransform(esc, 0, 0, esc, ox, oy), f = (H - oy) / esc;
    if (l.seca) { v(g); l.fondo(g, t); l.delante(g, t); return; } // de día o bajo techo no hay suelo mojado
    v(a); l.fondo(a, t); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(alto, 0, 0);
    if (!l.dia) // el suelo mojado devuelve la plaza al revés, rota en franjas
    for (let y = 0; y < H - oy; y += 2) { const q = y / (H - oy), s = Math.sin(y * .55 + t * .5) * (1 + q * 7) + Math.sin(y * .21) * q * 6, fy = oy - 2 - y * 1.12; if (fy > 0) g.drawImage(alto, 0, fy, W, 2, s, oy + y, W, 2); }
    v(g); caja(g, -1400, 0, 2800, f, lin(g, 0, 0, 0, f, [0, `rgba(${l.sombra},.22)`], [.5, `rgba(${l.sombra},.42)`], [1, `rgba(${l.sombra},.72)`]));
    g.globalCompositeOperation = 'lighter'; l.luces.forEach(([x, w, q]) => { g.fillStyle = lin(g, 0, 6, 0, f, [0, `rgba(255,158,44,${q})`], [.6, `rgba(230,96,34,${q * .6})`], [1, 'rgba(180,60,30,0)']); for (let y = 8; y < f; y += 7) g.fillRect(x - w / 2 + Math.sin(y * 1.7 + x + t * .6) * (4 + y * .07), y, w * (.75 + .35 * Math.sin(y * 2.3 + x)), 4.5); }); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 46; i++) { const y = 10 + (i * 37 % 100) / 100 * (f - 12); caja(g, ((i * 211) % 1500) - 760, y, 24 + y * .3, 1.6 + y * .01, i % 3 ? 'rgba(12,30,42,.42)' : 'rgba(150,196,190,.26)'); }
    l.delante(g, t); if (l.dia) { g.globalCompositeOperation = 'soft-light'; caja(g, -1400, -1400, 2800, 2800, 'rgba(255,248,226,.85)'); g.globalCompositeOperation = 'color'; caja(g, -1400, -1400, 2800, 2800, 'rgba(190,180,160,.5)'); g.globalCompositeOperation = 'screen'; caja(g, -1400, -1400, 2800, 2800, 'rgba(120,124,124,.42)'); g.globalCompositeOperation = 'source-over'; }
    l.tras?.(g, t);
    if (l.persona) { const [x, y] = quien(l), s = l.s[horizontal ? 0 : 1]; g.save(); g.globalAlpha = .42; g.translate(0, y * 2); g.scale(1, -1); l.quien(g, x, y, t, s); g.restore(); l.quien(g, x, y, t, s); }
  }
  const quien = l => !horizontal && l.estrecho && l.persona ? l.estrecho : l.persona;
  const punto = (x, y) => ({ x: (x * esc + ox) / W, y: (y * esc + oy) / H });
  const persona = () => { const p = quien(LUGARES[k]); return p ? punto(p[0], p[1] + p[2]) : null; };
  return { E, GOTAS, ventanas: () => FACHADA(!horizontal).map(([x, y, w, h]) => ({ a: punto(x, y), b: punto(x + w, y + h) })), PECAS, LUZ: nuevo, seca: () => !!(LUGARES[k].seca || LUGARES[k].techo || LUGARES[k].dia), vertical: () => !horizontal, lienzo, medir, ir, dibujar, punto, persona, suelo: () => oy / H, donde: () => k, total, nombre: () => LUGARES[k].nombre, mira: () => LUGARES[k].mira || LUGARES[k].luces.map((l, i) => [l[0], [-70, -120, -40, 40][i % 4]]) };
})();
