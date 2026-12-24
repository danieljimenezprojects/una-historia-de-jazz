// LAS INTERACCIONES. Cada función recibe `caja` (el hueco en la página) y pone algo dentro.
// Para añadir una: escribe aquí la función y pon su nombre en historia.js.
const al = (min, max) => min + Math.random() * (max - min);
const crear = (padre, tag, clase, html = '') => {
  const e = document.createElement(tag); if (clase) e.className = clase; if (tag === 'button') e.type = 'button';
  e.innerHTML = html; padre.append(e); return e;
};
const decir = (caja, texto) => { const p = crear(caja, 'p', 'dice'); p.setAttribute('aria-live', 'polite'); p.textContent = texto; return p; };
// Recorre el camino del dedo o del ratón a pasos cortos, para que un gesto rápido no se salte nada
const camino = (zona, paso) => {
  let ax, ay;
  zona.addEventListener('pointerdown', e => { ax = e.clientX; ay = e.clientY; paso(ax, ay); });
  zona.addEventListener('pointerleave', () => { ax = undefined; });
  zona.addEventListener('pointermove', e => {
    const x = e.clientX, y = e.clientY; if (ax === undefined) { ax = x; ay = y; }
    const n = Math.max(1, Math.ceil(Math.hypot(x - ax, y - ay) / 10));
    for (let i = 1; i <= n; i++) paso(ax + (x - ax) * i / n, ay + (y - ay) * i / n);
    ax = x; ay = y; });
};

const JUEGOS = {
  gotas(caja) {
    const barra = crear(caja, 'div', 'bar'), d = decir(caja, 'Pasa la mano por la barra.');
    const mojar = () => { for (let i = 0; i < 34; i++) { const g = crear(barra, 'i'), t = al(10, 26);
      g.style.cssText = `left:${al(2, 95)}%;top:${al(8, 82)}%;width:${t}px;height:${t * .8}px`; } };
    mojar();
    const secar = g => { g.remove(); Sonido.improvisar({ vol: .08, dura: .7 });
      if (!barra.children.length) { d.textContent = 'Seca. El vaso vuelve a chorrear.'; setTimeout(mojar, 1800); } };
    // La mano seca todo lo que quede a menos de 32 píxeles
    camino(barra, (x, y) => { for (const g of [...barra.children]) { const r = g.getBoundingClientRect();
      if (Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) < 32) secar(g); } });
  },

  palabra(caja) {
    const l = crear(caja, 'label', '', 'Escribe una palabra y escúchala'), i = crear(l, 'input');
    i.id = 'palabra'; i.maxLength = 24; i.value = 'palabra'; i.autocomplete = 'off';
    const b = crear(caja, 'button', '', 'Decirla'), s = crear(caja, 'p', 'silabas'); s.setAttribute('aria-live', 'polite');
    const V = 'aeiouáéíóúü', C = `[^${V}]`;
    const re = new RegExp(`${C}*(?:[iuü]?[aeoáéó](?:[iu](?![${V}]))?|[iuü]{1,2}|[íú])(?:(?!(?:[bcdfgpt][lr]|ch|ll|rr)[${V}])${C}(?=${C}|$))*`, 'gi');
    const hablar = () => { const p = i.value.trim().toLowerCase(); s.replaceChildren();
      (p.match(re) || (p ? [p] : [])).forEach((x, k) => { const e = crear(s, 'span'); e.textContent = x; e.style.animationDelay = k * 260 + 'ms';
        setTimeout(() => Sonido.improvisar(), k * 260); }); };
    b.onclick = hablar; i.onkeydown = e => { if (e.key === 'Enter') hablar(); };
  },

  pecas(caja) {
    const z = crear(caja, 'div', 'pecas', '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline/></svg>'), d = decir(caja, 'Cuéntalas, una a una.'), pts = [];
    for (let i = 0; i < 18; i++) { const x = (i % 6) * 16 + al(6, 13), y = Math.floor(i / 6) * 31 + al(10, 26), b = crear(z, 'button');
      b.style.cssText = `left:${x}%;top:${y}%`; b.setAttribute('aria-label', 'Peca');
      b.onclick = () => { if (b.classList.contains('si')) return; b.classList.add('si'); pts.push(x + ',' + y);
        z.querySelector('polyline').setAttribute('points', pts.join(' ')); Sonido.improvisar({ vol: .1 });
        d.textContent = pts.length < 18 ? pts.length : '18. Todas están en su sitio.'; }; }
  },

  charcos(caja) {
    const z = crear(caja, 'div', 'fila'), d = decir(caja, '¿Los pisas o los esquivas?'); let n = 0;
    for (let i = 0; i < 6; i++) { const b = crear(z, 'button', 'charco'); b.setAttribute('aria-label', 'Pisar el charco');
      b.onclick = () => { b.classList.remove('plas'); void b.offsetWidth; b.classList.add('plas'); n++;
        Sonido.nota(al(38, 46), { dura: .3, vol: .3 }); Sonido.improvisar({ vol: .08 });
        d.textContent = n < 6 ? `Charcos pisados: ${n}` : `Charcos pisados: ${n}. Vas a su paso.`; }; }
  },

  farolas(caja) {
    const z = crear(caja, 'div', 'fila'), d = decir(caja, 'Enciende la calle.');
    for (let i = 0; i < 6; i++) { const b = crear(z, 'button', 'farola', '<svg viewBox="0 0 40 110"><path class="luz" d="M8 24H32L27 52H13Z"/><path d="M4 24L20 8 36 24ZM18 52H22V104H30V108H10V104H18Z" fill="currentColor"/></svg>');
      b.setAttribute('aria-label', 'Farola'); b.setAttribute('aria-pressed', false);
      b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); if (on) Sonido.improvisar();
        d.textContent = z.querySelectorAll('.on').length === 6 ? 'Aquí es donde brillan más anaranjadas.' : 'Enciende la calle.'; }; }
  },

  volar(caja) {
    decir(caja, 'Toca cada frase para que despegue.');
    [['Horarios sin horas', 'Horas sin horarios'], ['Camas sin quien amas', 'Amar sin necesidad de cama'], ['Prisa con las risas', 'Risas sin prisas'], ['Mucho R-ruido', 'Silbidos parecidos a susurros']].forEach(p => {
      const b = crear(caja, 'button', 'frase', p[0]);
      b.onclick = () => { b.textContent = b.classList.toggle('vuela') ? p[1] : p[0]; Sonido.improvisar(); }; });
  },

  paraguas(caja) {
    const b = crear(caja, 'button', '', 'Abrir el paraguas'), d = decir(caja, 'La lluvia no te seguirá.');
    const p = crear(caja, 'div', 'movil', `<svg viewBox="-115 -95 230 245">${paraguas(0, 0)}</svg>`); p.hidden = true;
    const mover = e => { if (!caja.isConnected) return removeEventListener('pointermove', mover);
      if (p.hidden) return; p.style.transform = `translate(${e.clientX - 90}px,${e.clientY - 150}px)`; Lluvia.techo = { x: e.clientX, y: e.clientY - 80 }; };
    addEventListener('pointermove', mover);
    b.onclick = e => { p.hidden = !p.hidden; b.textContent = p.hidden ? 'Abrir el paraguas' : 'Cerrar el paraguas'; Lluvia.techo = null;
      d.textContent = p.hidden ? 'La lluvia no te seguirá.' : 'Muévete: la lluvia se aparta.'; Sonido.improvisar();
      const r = b.getBoundingClientRect(); mover({ clientX: e.clientX || r.right + 60, clientY: e.clientY || r.top }); };
  },

  silencio(caja) {
    const b = crear(caja, 'button', '', 'Callar con ellos'), m = crear(caja, 'div', 'medida', '<i></i>'), d = decir(caja, 'Ocho segundos sin tocar nada.');
    let t0 = 0, reloj;
    const parar = () => { clearInterval(reloj); ['pointermove', 'keydown', 'wheel', 'touchstart'].forEach(e => removeEventListener(e, romper)); };
    const romper = () => { if (performance.now() - t0 > 700) { t0 = performance.now(); d.textContent = 'Te has movido. Vuelve a empezar.'; } };
    b.onclick = () => { parar(); t0 = performance.now(); d.textContent = 'Silencio.'; Sonido.lluvia(0);
      ['pointermove', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, romper, { passive: true }));
      reloj = setInterval(() => { if (!caja.isConnected) return parar(); const s = (performance.now() - t0) / 8000; m.firstChild.style.width = Math.min(100, s * 100) + '%';
        if (s >= 1) { parar(); d.textContent = 'No fue incómodo.'; Sonido.improvisar(); } }, 100); };
  },

  violin(caja) {
    const z = crear(caja, 'div', 'violin'); decir(caja, 'Pasa el arco por las cuerdas. Hacia la derecha, más agudo.');
    const escala = [0, 2, 3, 5, 7, 9, 10, 12];
    [76, 69, 62, 55].forEach((m, i) => { const c = crear(z, 'button', '', '<i></i>'); c.dataset.m = m; c.setAttribute('aria-label', 'Cuerda ' + ['mi', 'la', 're', 'sol'][i]); });
    const tocar = (c, x = 0) => { const r = c.getBoundingClientRect(), k = Math.max(0, Math.min(7, Math.floor((x - r.left) / r.width * 8)));
      Sonido.nota(+c.dataset.m + escala[k], { tipo: 'sawtooth', dura: 1.3, vol: .09 }); c.classList.remove('vibra'); void c.offsetWidth; c.classList.add('vibra'); };
    let ultima;
    camino(z, (x, y) => { const c = document.elementFromPoint(x, y)?.closest('.violin button'); if (c && c !== ultima) tocar(c, x); ultima = c; });
    z.addEventListener('pointerleave', () => { ultima = null; });
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e.target); } });
  },

  melon(caja) {
    const z = crear(caja, 'div', 'fila'), b = crear(caja, 'button', '', 'Aceptar un melón'), d = decir(caja, ''); let n = 0;
    b.onclick = () => { if (n >= 12) { z.replaceChildren(); n = 0; } n++; Sonido.improvisar();
      crear(z, 'span', 'melon', '<svg viewBox="0 0 90 64"><ellipse cx="45" cy="34" rx="42" ry="27" fill="#e6d255"/><path d="M45 61a42 27 0 0 0 36-41q-4 30-36 41Z" fill="#b99d2c"/><path d="M6 24q38-20 78 2M4 36q40-14 82 0M12 50q34-10 66 0" fill="none" stroke="#a88f27" stroke-width="2.5"/><path d="M45 8q0-8 8-8" stroke="#4c6b2a" stroke-width="5" fill="none"/></svg>');
      d.textContent = n === 1 ? 'Felices. No necesitan mucho.' : `${n} melones.`; };
  },

  mesa(caja) {
    const z = crear(caja, 'div', 'mesa'), d = decir(caja, 'Quita una pata.'), t = crear(z, 'button', 'tablero'); t.setAttribute('aria-label', 'Tablero: reconstruir las patas');
    const patas = [6, 34, 62, 90].map((x, i) => { const p = crear(z, 'button', 'pata'); p.style.left = x + '%'; p.setAttribute('aria-label', 'Pata ' + (i + 1));
      p.onclick = () => { p.hidden = true; Sonido.nota(40 + i * 3, { dura: .4, vol: .3 }); ver(); }; return p; });
    const ver = () => { const q = patas.map((p, i) => p.hidden ? -1 : i).filter(i => i >= 0), izq = q.some(i => i < 2), der = q.some(i => i > 1);
      z.dataset.cae = !q.length ? 'todo' : !izq ? 'izq' : !der ? 'der' : '';
      d.textContent = !q.length ? 'Solo quedas tú. Toca el tablero para construir otras.' : q.length === 4 ? 'Quita una pata.' : `Quedan ${q.length}.`; };
    t.onclick = () => { patas.forEach(p => p.hidden = false); Sonido.improvisar(); ver(); };
  },

  latido(caja) {
    const b = crear(caja, 'button', 'corazon', 'Mantén la mano aquí'), d = decir(caja, '132 latidos por minuto'); let bpm = 132, mano = false;
    b.onpointerdown = b.onkeydown = e => { if (e.type === 'pointerdown' || e.key === ' ' || e.key === 'Enter') { mano = true; b.classList.add('mano'); } };
    b.onpointerup = b.onpointerleave = b.onpointercancel = b.onkeyup = b.onblur = () => { mano = false; b.classList.remove('mano'); };
    b.oncontextmenu = e => e.preventDefault();
    const late = () => { if (!caja.isConnected) return;
      bpm = mano ? Math.max(62, bpm - 5) : Math.min(132, bpm + 2);
      d.textContent = bpm === 62 ? '62. Late en dirección a Candela.' : bpm + ' latidos por minuto';
      b.animate?.([{ transform: 'scale(1)' }, { transform: `scale(${calma ? 1 : 1.06})` }, { transform: 'scale(1)' }], 260);
      const r = b.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) Sonido.nota(33, { dura: .25, vol: .5 });
      setTimeout(late, 60000 / bpm); };
    setTimeout(late, 0);
    d.setAttribute('aria-live', 'off');
  },

  baile(caja) {
    const quien = ['el besugo', 'Spiderman', 'el robot', 'el león', 'el gato', 'el pingüino', 'la farola', 'la tortuga gigante'];
    const como = ['inteligente', 'en el agua', 'con obsolescencia programada', 'nada más levantarse', 'que quiere ser perro', 'con paraguas', 'con sombrero de copa', 'que toca el violín'];
    const p = crear(caja, 'p', 'papel', 'el besugo inteligente'), b = crear(caja, 'button', '', '¡Te toca!'); p.setAttribute('aria-live', 'polite'); decir(caja, 'Hay que bailarlo. Nadie mira.');
    b.onclick = () => { const antes = p.textContent; do p.textContent = quien[Math.floor(al(0, 8))] + ' ' + como[Math.floor(al(0, 8))]; while (p.textContent === antes);
      p.classList.remove('baila'); void p.offsetWidth; p.classList.add('baila'); [0, 160, 320, 560].forEach(t => setTimeout(() => Sonido.improvisar({ dura: .5 }), t)); };
  },

  litoral(caja) {
    const b = crear(caja, 'button', 'mar', '<span>literal</span><i></i>'); decir(caja, 'Toca la palabra.');
    b.onclick = () => { b.firstChild.textContent = b.classList.toggle('sube') ? 'litoral' : 'literal'; Sonido.improvisar(); };
  },

  luz(caja) {
    const z = crear(caja, 'div', 'carrera', '<svg viewBox="0 0 60 120"><circle cx="30" cy="16" r="12"/><path d="M30 30Q48 32 48 50L44 78 40 118H31L30 84 29 118H20L16 78 12 50Q12 32 30 30Z"/></svg>');
    const b = crear(caja, 'button', '', 'Correr'), d = decir(caja, 'Bajo la lluvia, hasta que no haya edificios.'); let n = 0;
    b.onclick = () => { n++; Sonido.nota(n % 2 ? 38 : 41, { dura: .2, vol: .3 }); z.style.setProperty('--lejos', Math.min(1, n / 9));
      if (n === 9) { z.classList.add('ya'); d.textContent = '¿Lo has visto?'; b.textContent = 'Volver a correr'; [74, 81, 86].forEach((m, i) => setTimeout(() => Sonido.nota(m, { dura: 3 }), i * 90)); }
      else if (n > 9) { n = 0; z.classList.remove('ya'); z.style.setProperty('--lejos', 0); b.textContent = 'Correr'; d.textContent = 'Bajo la lluvia, hasta que no haya edificios.'; } };
  },
};
