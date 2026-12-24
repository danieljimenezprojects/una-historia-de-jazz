// EL PINTOR. Mirar es pintar: el tiempo de mirada decide el tamaño de la pincelada. Lo dirige obra.js a través de DIRECTOR.
{
  const cv = document.getElementById('cuadro'), P = new URLSearchParams(location.search);
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = window.DIRECTOR; // un capítulo puede dirigir al pintor (ver capitulo-9)
  const LEJOS = 74; // segundos hasta ocupar su sitio; mirando a esa persona pasan el doble de rápido
  Escena.ir(D ? D.lugar : Math.max(0, Math.min(Escena.total - 1, +P.get('lugar') || 0)));
  const FONDO = [.17, .125, .115]; // imprimación cálida: asoma entre las pinceladas frías

  if (!gl || P.has('motivo')) {
    Escena.medir(innerWidth, innerHeight); Escena.dibujar(+P.get('t') || 60);
    cv.replaceWith(Escena.lienzo); Escena.lienzo.style.cssText = 'width:100vw;height:100dvh';
  } else {

  // Con 16 bits por color el agua diluye sin ensuciar los tonos
  const fino = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');

  const VS = `#version 300 es
  in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0,1); }`;
  const RUIDO = `
  float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }`;

  // Una pincelada: cerdas, carga de pintura al empezar y sequedad al terminar
  const pincel = programa(`#version 300 es
  in vec2 q; in vec4 a; in vec4 b; in vec3 c; uniform vec2 res; out vec2 p; flat out vec3 col; flat out vec2 s; flat out float rel;
  // a: x, y, largo, ancho (px)   b: ángulo, curva, semilla, opacidad
  void main(){ p=q*vec2(1.12,1.25); col=c; s=b.zw; rel=a.z/a.w; vec2 o=vec2(q.x*a.z*1.12,(q.y*1.25+b.y*(q.x*q.x-.4))*a.w);
    float k=cos(b.x),n=sin(b.x); vec2 z=(a.xy+mat2(k,n,-n,k)*o)/res*2.-1.; gl_Position=vec4(z.x,-z.y,0,1); }`,
  `#version 300 es
  precision highp float; in vec2 p; flat in vec3 col; flat in vec2 s; flat in float rel; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; ${RUIDO}
  void main(){ float ce=ru(vec2(p.y*7.+s.x*91.,p.x*1.1+s.x*17.)), fi=ru(vec2(p.y*19.+s.x*57.,p.x*2.4+s.x*31.));
    float punta=1.-smoothstep(.0,.2,abs(p.x)+(ce-.5)*.34+p.y*p.y*.22*min(1.,2.2/rel)-.84);
    float lado=1.-smoothstep(.0,.16,abs(p.y)+(ru(vec2(p.x*4.,s.x*77.))-.5)*.24-.86);
    float seca=smoothstep(.1,1.,p.x)*.75; float cerda=smoothstep(seca-.22,seca+.2,mix(ce,fi,.45)+.1);
    float al=clamp(punta*lado*cerda,0.,1.)*s.y; if(al<.01) discard;
    float cresta=smoothstep(.62,.92,abs(p.y))*.35; float alt=.22+.5*mix(ce,fi,.55)+cresta;
    vec3 k=col*(.9+.2*fi)+(ce-.5)*.045; o0=vec4(k*al,al); o1=vec4(vec3(alt)*al,al); }`);

  // El agua: arrastra hacia abajo la pintura que aún está fresca
  const agua = programa(VS, `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D C,A,M; uniform vec2 res; uniform float t,lava; uniform vec3 burb; uniform vec3 fondo; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; ${RUIDO}
  void main(){ float x=uv.x*res.x/res.y, m=texture(M,vec2(uv.x,1.-uv.y)).r;
    // la burbuja de luz resiste: la lluvia no llega a borrarla
    vec2 db=(vec2(uv.x,1.-uv.y)-burb.xy)*vec2(res.x/res.y,1.); float lava_=lava*smoothstep(.78,1.08,length(db)/burb.z+(ru(uv*vec2(9.,6.))-.5)*.5+(ru(uv*vec2(38.,16.))-.5)*.22);
    // regueros finos que arrastran color hacia abajo y dejan detrás parte de lo que había
    float xx=x+(ru(vec2(uv.y*7.,x*11.))-.5)*.02, r1=smoothstep(.66,.86,ru(vec2(xx*58.,uv.y*.9+t*.16))), r2=smoothstep(.6,.85,ru(vec2(xx*21.+40.,uv.y*.7+t*.12)));
    float reg=max(r1,r2*.8), k=res.y/900., gota=1.+.8*ru(vec2(xx*58.,uv.y*6.+t*2.5));
    vec2 d=vec2((ru(vec2(x*60.,uv.y*40.-t*.7))-.5)*2.2,reg*8.*gota+.9)*k*lava_/res; float w=mix(.16,.62,reg)*smoothstep(0.,.15,lava_);
    vec4 c0=texture(C,uv), c=mix(c0,texture(C,uv+d),w), h=mix(texture(A,uv),texture(A,uv+d),w);
    c.rgb=mix(c.rgb,vec3(.075,.13,.17),lava_*(.0022+.0035*reg)*(1.4-m)); h.rgb*=1.-lava_*.02; o0=c; o1=h; }`);

  // Lo que se ve: la pintura con su relieve, la trama de la tela y la lluvia por delante
  const vista = programa(VS, `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D C,A; uniform vec2 res; uniform float t,llueve; uniform vec4 vent; out vec4 o; ${RUIDO}
  float al(vec2 u){ return texture(A,u).r; }
  float raya(vec2 p,float n,float v,float largo,float s){ p.x+=p.y*.13; float col=floor(p.x*n), r=h1(vec2(col,s)); float y=p.y*largo+t*v*(.8+r*.5)+r*37.;
    float vive=step(.74,h1(vec2(col,floor(y)+s))); float f=fract(y),dx=abs(fract(p.x*n)-.5+(ru(vec2(p.y*30.,col))-.5)*.25);
    return vive*smoothstep(.0,.25,f)*smoothstep(.62,.3,f)*smoothstep(.3,.06,dx); }
  void main(){ vec2 e=1./res; vec3 c=texture(C,uv).rgb; vec2 px=uv*res;
    float tela=(ru(px*vec2(.42,.16))+ru(px*vec2(.16,.42))-1.)*.035;
    vec2 n=vec2(al(uv+vec2(e.x,0.))-al(uv-vec2(e.x,0.)),al(uv+vec2(0.,e.y))-al(uv-vec2(0.,e.y)));
    float luz=dot(n,normalize(vec2(1.,-1.))); 
    c*=1.+clamp(luz*1.15,-.3,.4); c+=pow(max(luz,0.),2.)*vec3(1.,.93,.8)*.55; c+=tela*(.35+c);
    if(llueve>0.){ vec2 p=vec2(uv.x*res.x/res.y,uv.y); float l=raya(p,85.,2.6,2.3,1.)*.5+raya(p,46.,3.3,1.5,9.)*.75; vec2 w=vec2(uv.x,1.-uv.y); l*=smoothstep(vent.x-.01,vent.x,w.x)*smoothstep(vent.z+.01,vent.z,w.x)*smoothstep(vent.y-.01,vent.y,w.y)*smoothstep(vent.w+.02,vent.w-.04,w.y);
      vec3 d=texture(C,uv+vec2(.012,.05)).rgb; c=mix(c,d*1.08+vec3(.12,.16,.17),l*llueve*.36); }
    vec2 z=uv-.5; c*=1.-dot(z,z)*.42; o=vec4(c,1.); }`);

  function programa(v, f) { const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u }; }

  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const MAX = 900, datos = new Float32Array(MAX * 11), ins = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ins); gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
  const vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, ins); [['a', 4, 0], ['b', 4, 16], ['c', 3, 32]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(pincel.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(l, 1); });

  // Dos lienzos que se turnan, cada uno con color y relieve
  let W, H, telas = [], cara = 0;
  const GX = 64, GY = 40, atencion = new Float32Array(GX * GY), bytes = new Uint8Array(GX * GY), texM = gl.createTexture();
  const textura = (t, w, h) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fino ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, fino ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  gl.bindTexture(gl.TEXTURE_2D, texM); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);

  function montar() {
    const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / (w * h)));
    W = cv.width = Math.round(w * k); H = cv.height = Math.round(h * k);
    telas.forEach(f => { gl.deleteFramebuffer(f.f); gl.deleteTexture(f.c); gl.deleteTexture(f.a); });
    telas = [0, 1].map(() => { const c = textura(gl.createTexture(), W, H), a = textura(gl.createTexture(), W, H), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, a, 0);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.clearBufferfv(gl.COLOR, 0, [...FONDO, 1]); gl.clearBufferfv(gl.COLOR, 1, [.2, .2, .2, 1]); return { f, c, a }; });
    Escena.medir(w, h); observar();
  }

  // El ojo: la escena en varios grados de desenfoque, de la mancha al detalle
  let niveles = [];
  const mini = [2, 4, 8, 16].map(() => document.createElement('canvas'));
  function observar() {
    Escena.dibujar(hora); D?.motivo(Escena.lienzo, hora); const s = Escena.lienzo;
    niveles = [{ w: s.width, h: s.height, d: s.getContext('2d').getImageData(0, 0, s.width, s.height).data }]; let antes = s;
    mini.forEach(m => { m.width = Math.max(2, antes.width >> 1); m.height = Math.max(2, antes.height >> 1); const c = m.getContext('2d', { willReadFrequently: true });
      c.imageSmoothingQuality = 'high'; c.drawImage(antes, 0, 0, m.width, m.height); niveles.push({ w: m.width, h: m.height, d: c.getImageData(0, 0, m.width, m.height).data }); antes = m; });
  }
  const ver = (n, x, y, o) => { const l = niveles[n], i = (Math.max(0, Math.min(l.h - 1, y * l.h | 0)) * l.w + Math.max(0, Math.min(l.w - 1, x * l.w | 0))) * 4; o[0] = l.d[i]; o[1] = l.d[i + 1]; o[2] = l.d[i + 2]; return o; };
  const lum = o => o[0] * .3 + o[1] * .59 + o[2] * .11, A = [0, 0, 0], B = [0, 0, 0];
  const dif = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  const az = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const gauss = () => (az() + az() + az() + az() - 2) * 1.0;

  // La mirada
  let mirada = 0, hora = 0, camino = 0, fuera = 0, desde = 0, ausente = false, lava = 0, foco = { x: .5, y: .5 }, raton = null, ultimo = 0, reposo = 0;
  const paseo = () => { const l = Escena.mira(), i = Math.floor(desde / 4.5), p = Escena.persona();
    return p && i % 3 === 1 ? p : Escena.punto(...l[i % l.length]); };
  const atender = (x, y, r, k, tope) => { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const dx = ((i + .5) / GX - x) * W / H, dy = (j + .5) / GY - y, f = Math.exp(-(dx * dx + dy * dy) / (r * r)), n = j * GX + i;
    if (atencion[n] < tope) atencion[n] = Math.min(tope, atencion[n] + k * f); } };

  let n = 0;
  function pincelada(x, y, fija) {
    if (x < -.03 || x > 1.03 || y < -.03 || y > 1.03) return;
    let a = atencion[Math.max(0, Math.min(GY - 1, y * GY | 0)) * GX + Math.max(0, Math.min(GX - 1, x * GX | 0))];
    if (D?.salta(x, y)) return; const animo = D ? D.animo : 0; a *= 1 - animo * .55;
    let r = Math.min(H, W * 1.25) * .043 * Math.pow(.062, a) * az(.7, 1.35);
    const nv = fija ? 1 : a < .2 ? 3 : a < .42 ? 2 : a < .68 ? 1 : 0; ver(nv, x, y, A);
    if (fija) r = fija * az(.75, 1.4);
    // donde no hay nada que contar, la pincelada sigue siendo ancha
    if (a > .4 && !fija) { ver(Math.min(4, nv + 3), x, y, B); if (dif(A, B) < 26) { if (az() < .72) return; r *= az(1.6, 3.2); } }
    // la dirección sigue la forma; si no hay forma, sigue la materia
    const g = Math.max(1, nv), l = niveles[g], ex = 1.5 / l.w, ey = 1.5 / l.h, C = [0, 0, 0];
    const gx = lum(ver(g, x + ex, y, C)) - lum(ver(g, x - ex, y, C)), gy = lum(ver(g, x, y + ey, C)) - lum(ver(g, x, y - ey, C));
    const suelo = y > Escena.suelo(); let an = suelo ? az(-.16, .16) : 1.15 + Math.sin(x * 7 + y * 5) * .6 + az(-.35, .35);
    if (gx * gx + gy * gy > (suelo ? 900 : 90)) an = Math.atan2(gx, -gy) + az(-.14, .14);
    // cuando la música puede con quien mira, todo se inclina hacia fuera desde el violín
    if (animo > .2 && az() < animo * .8) an = Math.atan2((y - D.origen.y) * H, (x - D.origen.x) * W) + az(-.3, .3);
    if (az() < .5) an += Math.PI;
    // se detiene al llegar a otro color
    const mx = r * (suelo ? 5.5 : 4.2) * az(.7, 1.2), ux = Math.cos(an) / W, uy = Math.sin(an) / H; let d0 = r * .8, d1 = r * .8;
    for (let k = 1; k <= 5; k++) { const d = mx * k / 5; if (dif(ver(nv, x + ux * d, y + uy * d, C), A) > 64) break; d1 = Math.max(d1, d); }
    for (let k = 1; k <= 5; k++) { const d = mx * k / 5; if (dif(ver(nv, x - ux * d, y - uy * d, C), A) > 64) break; d0 = Math.max(d0, d); }
    x += ux * (d1 - d0) / 2; y += uy * (d1 - d0) / 2;
    // el color se rompe: cada pincelada se desvía un poco, y las sombras tienen color
    const L = lum(A) / 255, v = 1 - a * .55, m = L * 255, sat = 1.16 + animo * .5; let R = (m + (A[0] - m) * sat) / 255, G = (m + (A[1] - m) * sat) / 255, Z = (m + (A[2] - m) * sat) / 255;
    const j = gauss() * .075 * v, w = gauss() * .07 * v; R += j + w; G += j * .9 - w * .2; Z += j - w;
    const q = az(); if (L < .3 && q < .13 * v) { R += .015; G += .075; Z += .11; } else if (L < .3 && q < .19 * v) { R += .09; G += .015; Z += .08; } else if (L > .5 && q < .12 * v) { R += .06; G += .07; Z -= .05; } else if (L > .42 && q < .19 * v) { R += .07; G -= .06; Z += .03; }
    datos.set([x * W, y * H, (d0 + d1) / 2 + r * .5, r, an, gauss() * .5, az(), az(.82, 1), Math.max(0, R), Math.max(0, G), Math.max(0, Z)], n * 11); if (++n === MAX) volcar();
  }
  function trazo(x, y, largo, ancho, an, curva, c) { datos.set([x * W, y * H, largo * H, ancho * H, an, curva, az(), az(.85, 1), ...c], n * 11); if (++n === MAX) volcar(); }
  function volcar() {
    if (!n) return; gl.bindFramebuffer(gl.FRAMEBUFFER, telas[cara].f); gl.viewport(0, 0, W, H); gl.useProgram(pincel.p); gl.uniform2f(pincel.u.res, W, H);
    gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, ins); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos, 0, n * 11);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND); n = 0;
  }
  const unir = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); };
  function mojar(t) {
    const de = telas[cara], a = telas[1 - cara]; gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, W, H); gl.useProgram(agua.p); gl.bindVertexArray(vaoQ);
    unir(agua.u.C, 0, de.c); unir(agua.u.A, 1, de.a); for (let i = 0; i < bytes.length; i++) bytes[i] = atencion[i] * 255;
    if (agua.u.M) { unir(agua.u.M, 2, texM); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, GX, GY, 0, gl.RED, gl.UNSIGNED_BYTE, bytes); }
    gl.uniform2f(agua.u.res, W, H); gl.uniform1f(agua.u.t, t); gl.uniform1f(agua.u.lava, lava); { const b = burbuja(); gl.uniform3f(agua.u.burb, b.x, b.y, b.r); } gl.uniform3fv(agua.u.fondo, FONDO); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cara = 1 - cara;
  }
  function mostrar(t) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(vista.p); gl.bindVertexArray(vaoQ); unir(vista.u.C, 0, telas[cara].c); unir(vista.u.A, 1, telas[cara].a);
    gl.uniform2f(vista.u.res, W, H); gl.uniform1f(vista.u.t, Math.floor(t * 14) / 14); gl.uniform1f(vista.u.llueve, calma || D.seco || Escena.seca() ? 0 : 1);
    gl.uniform4f(vista.u.vent, -1, D.cielo ?? -1, 2, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // lo último que borra la lluvia es la persona
  const burbuja = () => ({ ...(Escena.persona() || { x: .5, y: .5 }), r: Escena.persona() ? .17 : .001 });
  // Llegar: la plaza anterior sigue húmeda debajo mientras aparece la nueva
  function llegar(k, prisa) { Escena.ir(k); brote = prisa === 2 ? 1 : 0; camino = 0; desde = prisa ? 16 : 0; vistoEn = -9; atencion.fill(prisa === 2 ? .3 : prisa ? .38 : .06); cv.setAttribute('aria-label', 'Pintura: ' + Escena.nombre()); 
    if (prisa === 2) { observar(); atencion.fill(.04); for (let i = 0; i < 1700; i++) pincelada((i % 50 + az()) / 50, ((i / 50 | 0) + az()) / 34); volcar(); atencion.fill(.3); } }
  let vistoEn = 0, resto = 0, brote = 0;
  function paso(dt, t) {
    if (D?.parado) return; // en pausa no se mueve nada
    lava += ((ausente ? 1 : 0) - lava) * Math.min(1, dt * (ausente ? .8 : 2.5)); if (lava < .01) lava = 0;
    hora += dt; if (D && !saltando) D.paso(dt, { trazo, llegar, W, H });
    if (ausente) { fuera += dt; const b = burbuja(); camino = Math.max(0, camino - dt * 3); desde = Math.max(3, desde - dt * 4);
      for (let i = 0; i < atencion.length; i++) { const dx = ((i % GX + .5) / GX - b.x) * W / H, dy = ((i / GX | 0) + .5) / GY - b.y; if (dx * dx + dy * dy > b.r * b.r) atencion[i] = Math.max(0, atencion[i] - dt * .075); } }
    else {
      mirada += dt; reposo += dt; desde += dt; fuera = 0;
      const suya = raton && t - ultimo < 6, p = suya ? raton : paseo(), v = 1 - Math.exp(-dt * 2.2), q = Escena.persona(); foco.x += (p.x - foco.x) * v; foco.y += (p.y - foco.y) * v;
      const quieto = Math.min(1, reposo / .5); // mirar deprisa no pinta
      if (q && D) atender(q.x, q.y, .19, dt * .034, .95);
      else if (q) { camino += dt * (suya && Math.hypot((foco.x - q.x) * W / H, foco.y - q.y) < .16 ? 2 : 1); if (camino > LEJOS) { llegar(Escena.donde() + 1); return; } atender(q.x, q.y, .19, dt * .034, .95); }
      if (D?.atiende) atender(D.atiende.x, D.atiende.y, D.atiende.r, dt * .5, .97); atender(.5, .5, 9, dt * .017, .62); atender(foco.x, foco.y, .16, dt * .075 * quieto, 1);
      if (D.quieto) return; // hay momentos en que la pintura se detiene
      if (mirada - vistoEn > (D.vivo || 1.1) || mirada < vistoEn) { vistoEn = mirada; observar(); }
      resto += dt * (Math.min(850, 40 + desde ** 2 * 1.3) + (brote > 0 ? 5200 : 0)); brote -= dt; // el corte seco se pinta de golpe
      let k = Math.min(MAX, resto | 0); resto -= k;
      while (k-- > 0) { const u = az(); if (D?.atiende && az() < .22) pincelada(D.atiende.x + gauss() * D.atiende.r * H / W, D.atiende.y + gauss() * D.atiende.r); else if (q && u < .16) pincelada(q.x + gauss() * .13 * H / W, q.y + .03 + gauss() * .16); else if (u < .45 && desde > 4) pincelada(foco.x + gauss() * .2 * H / W, foco.y + gauss() * .2); else pincelada(az(-.02, 1.02), az(-.02, 1.02)); }
      volcar();
    }
    if (lava) mojar(t);
  }

  // Irse: cambiar de pestaña o sacar el cursor de la ventana
  let salida, seFue = 0;
  const irse = () => { ausente = true; }, volver = () => { clearTimeout(salida); ausente = false; };
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(salida); salida = setTimeout(irse, 1800); } });
  document.documentElement.addEventListener('pointerenter', volver);
  const mover = e => { volver(); const x = e.clientX / innerWidth, y = e.clientY / innerHeight; if (!raton || Math.hypot(x - raton.x, y - raton.y) > .035) reposo = 0; raton = { x, y }; ultimo = reloj; };
  addEventListener('pointermove', mover); addEventListener('pointerdown', mover);
  document.addEventListener('visibilitychange', () => { if (document.hidden) seFue = D?.parado ? 0 : performance.now(); else if (seFue) { // la lluvia no ha parado mientras no mirabas
    const s = Math.min(14, (performance.now() - seFue) / 1000), falta = (performance.now() - seFue) / 1000 - s; hora += falta; seFue = 0; antes = performance.now(); ausente = true; for (let i = 0; i < s * 30; i++) paso(1 / 30, reloj += 1 / 30); ausente = false; } });
  let tam; addEventListener('resize', () => { clearTimeout(tam); tam = setTimeout(() => { montar(); adelantar(Math.min(desde, 40), true); }, 200); });

  // Cada lugar suena a lo suyo, y lo siguiente se oye antes de verse
  const SUENA = []; [{ lluvia: 1, tejado: .35, campana: .5 }, { lluvia: .6, tejado: .55, violin: .9 }, { lluvia: .85, trafico: .8, pasos: .6 }, { lluvia: .75, tejado: .4, sala: .75, cristal: .42 }, { lluvia: .55, tejado: .95, pulso: .7 }, { lluvia: .5, campana: .3 }];
  const oir = () => { if (D) return Oir.seguir(D.suena(ausente)); const k = Escena.donde(), a = SUENA[k], b = SUENA[k + 1] || a, m = Math.max(0, Math.min(.5, (camino / LEJOS - .62) * 1.4)), e = {};
    for (const n of ['lluvia', 'tejado', 'campana', 'violin', 'trafico', 'pasos', 'sala', 'cristal', 'pulso']) { const x = a[n] || 0, y = b[n] || 0; e[n] = n === 'cristal' ? Math.max(x, y) : (x * (1 - m) + y * m) * (ausente && !['lluvia', 'tejado'].includes(n) ? 0 : 1); }
    e.calma = Math.min(1, camino / LEJOS); Oir.seguir(e); }; // en el Fontán, el pulso se calma a medida que uno se acerca
  addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], k = Escena.donde() + d; if (!D && d && k >= 0 && k < Escena.total) llegar(k); });
  let reloj = 0, antes = performance.now(), saltando = false;
  function adelantar(s, conservar) { saltando = true; const h = hora, c = camino; if (conservar) { atencion.fill(0); vistoEn = -9; desde = 0; camino = 0; } for (let i = 0; i < s * 20; i++) paso(1 / 20, reloj += 1 / 20); if (conservar) { hora = h; camino = c; } saltando = false; }
  montar(); llegar(Escena.donde()); adelantar(calma ? 60 : +P.get('t') || 0); mostrar(reloj);
  const bucle = ahora => { const dt = Math.max(0, Math.min(.05, (ahora - antes) / 1000)); antes = ahora; if (!D?.parado) reloj += dt; paso(dt, reloj); mostrar(reloj); oir(); requestAnimationFrame(bucle); };
  requestAnimationFrame(bucle);
  window.estudio = { paso: (s, fuera) => { ausente = !!fuera; for (let i = 0; i < s * 30; i++) paso(1 / 30, reloj += 1 / 30); mostrar(reloj); return mirada; }, estado: () => ({ mirada, hora, camino, desde, lava, ausente, lugar: Escena.donde() }) };
  }
}
