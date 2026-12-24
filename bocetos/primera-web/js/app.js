// LA APLICACIÓN: qué pantalla se ve, qué se ha leído y qué frases se han guardado.
const HILOS = {
  noche:    { nombre: 'La noche',    quien: 'Candela y Tomás', orden: [1, 4, 5, 9, 12, 15] },
  paraguas: { nombre: 'El paraguas', quien: 'Candela y Alba', orden: [7, 10, 13, 3, 6] },
  cafe:     { nombre: 'El café',     quien: 'Martín y Tomás',      orden: [2, 8, 11, 14] },
  final:    { nombre: 'La ceniza',   quien: 'Alba',            orden: [16] },
};
const vista = document.getElementById('vista'), aviso = document.getElementById('aviso');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = n => HISTORIA.find(c => c.n === n);
const parrafos = c => c.texto.trim().split('\n');
const frases = p => p.match(/.+?(?:[.!?…]+["”»)\-–—]*(?=\s(?!—\p{Ll}))|$)\s*/gu) || [p];

// Lo guardado vive en este navegador (localStorage)
const leer = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch { return v; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let leidos = leer('jazz-leidos', []), cenizas = leer('jazz-cenizas', []);
const estaGuardada = (n, t) => cenizas.some(c => c.n === n && c.t === t);

let tAviso;
const avisar = t => { aviso.textContent = t; aviso.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('ver'), 2200); };
const contar = () => { document.getElementById('cuenta').textContent = cenizas.length || ''; };

function portada() {
  const sig = HISTORIA.find(c => !leidos.includes(c.n)), empezada = leidos.length > 0;
  vista.innerHTML = `<section class="portada">${ESCENAS.noche()}<div class="titulo"><h1>Una historia de Jazz</h1>
    <p>Una noche de lluvia en Oviedo, un paraguas y un café. Lo que leas es humo; las frases que toques se quedan en ceniza.</p>
    <div class="botones"><button id="entrar" type="button">${empezada && sig ? `Seguir en el capítulo ${sig.n}` : 'Entrar con sonido'}</button>
    <button id="callado" class="suave" type="button">${empezada && sig ? 'Seguir en silencio' : 'Entrar en silencio'}</button></div></div></section>`;
  const ir = s => { Sonido.alternar(s); location.hash = '#/capitulo/' + (sig ? sig.n : 1); };
  document.getElementById('entrar').onclick = () => ir(true);
  document.getElementById('callado').onclick = () => ir(false);
  ambiente('noche', 1);
}

function capitulo(n) {
  const c = cap(n), h = HILOS[c.hilo];
  const cuerpo = parrafos(c).map(p => {
    const f = frases(p).map(t => `<span class="f${estaGuardada(n, t.trim()) ? ' ceniza' : ''}" tabindex="0">${esc(t)}</span>`).join('');
    return `<p>${f}</p>` + (c.juego && p.includes(c.tras) ? '<aside class="juego"></aside>' : '');
  }).join('');
  vista.innerHTML = `<header class="escena">${ESCENAS[c.hilo]()}<div class="titulo"><h1>Capítulo ${n}</h1><p>${h.nombre}</p></div></header>
    <article>${cuerpo}</article>${n === 16 ? vuelta() : ''}<nav class="puertas" aria-label="Por dónde seguir">${puertas(c)}</nav>`;
  const caja = vista.querySelector('.juego'); if (caja) JUEGOS[c.juego](caja);
  ambiente(c.hilo, c.hilo === 'noche' || n === 7 ? 1 : c.hilo === 'final' ? .25 : 0);

  // Al pasar cada párrafo por el centro de la pantalla suena una nota; al llegar al final, queda leído
  const ojo = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    ojo.unobserve(e.target); e.target.classList.add('visto');
    if (e.target.matches('.puertas')) { if (!leidos.includes(n)) { leidos.push(n); guardar('jazz-leidos', leidos); } }
    else Sonido.improvisar({ vol: .07, dura: 2.4 });
  }), { rootMargin: '0px 0px -30% 0px' });
  vista.querySelectorAll('article>p,.vuelta p,.puertas').forEach(e => ojo.observe(e));
  limpiar = () => ojo.disconnect();
}

// Volver al tema: tras el último capítulo suena otra vez el primer párrafo del primero, tal cual y sin decir de quién es la mano
const vuelta = () => `<section class="vuelta"><p>${parrafos(cap(1))[0].split(' ').map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`).join(' ')}</p></section>`;

function puertas(c) {
  const o = HILOS[c.hilo].orden, sigHilo = o[o.indexOf(c.n) + 1], r = [];
  const puerta = (n, t, d) => `<a class="puerta" data-hilo="${cap(n).hilo}" href="#/capitulo/${n}"><b>${t}</b><span>${d}</span></a>`;
  if (c.n < 16) r.push(puerta(c.n + 1, 'Pasar la página', `Capítulo ${c.n + 1}, ${HILOS[cap(c.n + 1).hilo].nombre.toLowerCase()}`));
  if (sigHilo && sigHilo !== c.n + 1) r.push(puerta(sigHilo, 'Seguir con ellos', `Capítulo ${sigHilo}, ${HILOS[c.hilo].quien}`));
  if (c.n === 16) r.push('<a class="puerta" data-hilo="final" href="#/cenizas"><b>Ver tus cenizas</b><span>Lo que has salvado del humo</span></a>');
  r.push('<a class="puerta neutra" href="#/partitura"><b>Improvisar</b><span>Elegir otro capítulo en la partitura</span></a>');
  return r.join('');
}

function partitura() {
  const cols = ['noche', 'paraguas', 'cafe'], X = { noche: 24, paraguas: 68, cafe: 112, final: 68 }, H = 60;
  const lineas = cols.map(k => { const ns = HISTORIA.filter(c => c.hilo === k).map(c => c.n);
    return `<path class="${k}" d="M${X[k]} ${ns[0] * H - H / 2}V${15 * H - H / 2}Q${X[k]} ${15 * H} 68 ${16 * H - H / 2}"/>`; }).join('');
  vista.innerHTML = `<section class="pagina"><h1>Partitura</h1><p>Tres historias suenan a la vez. Lee de arriba abajo, como fue escrita, o sigue una sola voz.</p>
    <div class="voces">${cols.map(k => `<a class="puerta" data-hilo="${k}" href="#/capitulo/${HILOS[k].orden[0]}"><b>${HILOS[k].nombre}</b><span>${HILOS[k].quien}. Empieza en el ${HILOS[k].orden[0]}</span></a>`).join('')}</div>
    <div class="mapa"><svg width="136" height="${16 * H}" aria-hidden="true">${lineas}${HISTORIA.map(c => `<circle class="${c.hilo}${leidos.includes(c.n) ? ' leido' : ''}" cx="${X[c.hilo]}" cy="${c.n * H - H / 2}" r="12"/>`).join('')}</svg>
    <ol>${HISTORIA.map(c => { const p = parrafos(c).find(x => !x.startsWith('“')); return `<li><a href="#/capitulo/${c.n}"><b>${c.n}</b><span>${esc(p.replace(/^—/, ''))}</span><em>${leidos.includes(c.n) ? 'leído' : ''}</em></a></li>`; }).join('')}</ol></div></section>`;
  ambiente('noche', .4);
}

function verCenizas() {
  const l = [...cenizas].sort((a, b) => a.n - b.n);
  vista.innerHTML = `<section class="pagina"><h1>Tus cenizas</h1>${l.length
    ? `<p>Esto es lo que queda cuando se va el humo.</p><div class="poema">${l.map(c => `<p>${esc(c.t)} <a href="#/capitulo/${c.n}" aria-label="Ir al capítulo ${c.n}">${c.n}</a></p>`).join('')}</div>
       <div class="botones"><button id="copiar" type="button">Copiar el texto</button><button id="borrar" class="suave" type="button">Soplar y empezar de cero</button></div>`
    : `<p>Todavía no hay ninguna. Mientras lees, toca una frase y se quedará aquí.</p><div class="botones"><a class="boton" href="#/capitulo/1">Leer el capítulo 1</a></div>`}</section>`;
  ambiente('final', 0);
  if (!l.length) return;
  document.getElementById('copiar').onclick = () => navigator.clipboard.writeText(l.map(c => c.t).join('\n')).then(() => avisar('Copiado'), () => avisar('No se ha podido copiar'));
  const b = document.getElementById('borrar'); let seguro = false;
  b.onclick = () => { if (!seguro) { seguro = true; b.textContent = '¿Seguro? Se borran frases y lectura'; return; }
    cenizas = []; leidos = []; guardar('jazz-cenizas', cenizas); guardar('jazz-leidos', leidos); contar(); verCenizas(); };
}

function ambiente(hilo, lluvia) { document.body.dataset.hilo = hilo; Lluvia.techo = null; Lluvia.poner(lluvia); }

// Tocar una frase la guarda o la suelta
const tocarFrase = f => {
  const n = +location.hash.split('/')[2], t = f.textContent.trim(), ya = estaGuardada(n, t);
  cenizas = ya ? cenizas.filter(c => !(c.n === n && c.t === t)) : [...cenizas, { n, t }];
  f.classList.toggle('ceniza', !ya); guardar('jazz-cenizas', cenizas); contar(); if (!ya) Sonido.improvisar(); avisar(ya ? 'Vuelve a ser humo' : 'Guardada en cenizas');
};
vista.addEventListener('click', e => {
  const f = e.target.closest('.f'); if (f && !String(getSelection())) return tocarFrase(f);
  // Al cruzar una puerta el texto se va como humo
  const p = e.target.closest('.puertas a'), a = vista.querySelector('article');
  if (p && a && !calma && !e.metaKey && !e.ctrlKey) { e.preventDefault(); a.classList.add('humo'); setTimeout(() => { location.hash = p.getAttribute('href'); }, 650); }
});
vista.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.f')) tocarFrase(e.target); });
// Al pasar la mano por encima, las palabras de la vuelta se apagan un momento
vista.addEventListener('pointermove', e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.vuelta span'); if (!t || t.classList.contains('gota')) return; t.classList.add('gota'); setTimeout(() => t.classList.remove('gota'), 2600); });
document.getElementById('sonido').onclick = () => Sonido.alternar();

let limpiar = () => {};
function navegar() {
  limpiar(); limpiar = () => {};
  const [, ruta, n] = location.hash.split('/');
  document.body.classList.toggle('en-portada', !ruta);
  if (ruta === 'capitulo' && cap(+n)) capitulo(+n); else if (ruta === 'partitura') partitura(); else if (ruta === 'cenizas') verCenizas(); else portada();
  scrollTo(0, 0); vista.focus({ preventScroll: true });
}
addEventListener('hashchange', navegar); contar(); navegar();
