// EL SONIDO. Todo se genera en el momento: no hay archivos de audio.
const Sonido = {
  ctx: null, activo: false, paso: 0,
  // Acordes por los que pasa la improvisación mientras se lee (números MIDI)
  acordes: [[50, 57, 60, 65, 69, 72], [55, 59, 62, 65, 69, 74], [48, 55, 59, 64, 67, 71], [57, 61, 64, 67, 70, 73]],

  alternar(on = !this.activo) {
    this.activo = on;
    if (on && !this.ctx) this.preparar();
    if (this.ctx) {
      if (on) this.ctx.resume();
      this.salida.gain.setTargetAtTime(on ? 0.8 : 0, this.ctx.currentTime, 0.15);
    }
    const b = document.getElementById('sonido');
    b.textContent = 'Sonido: ' + (on ? 'sí' : 'no');
    b.setAttribute('aria-pressed', on);
  },

  preparar() {
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.salida = c.createGain(); this.salida.gain.value = 0; this.salida.connect(c.destination);
    // Lluvia: ruido aleatorio en bucle, con los agudos y graves recortados
    const buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const r = c.createBufferSource(); r.buffer = buf; r.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.4;
    this.gLluvia = c.createGain(); this.gLluvia.gain.value = 0;
    r.connect(f).connect(this.gLluvia).connect(this.salida); r.start();
    this.lluvia(this.nivel || 0);
  },

  lluvia(nivel) {
    this.nivel = nivel;
    if (this.ctx) this.gLluvia.gain.setTargetAtTime(nivel * 0.07, this.ctx.currentTime, 0.8);
  },

  nota(midi, { tipo = 'sine', dura = 1.6, vol = 0.16 } = {}) {
    if (!this.activo) return;
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = tipo; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    f.type = 'lowpass'; f.frequency.value = 2200;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (tipo === 'sawtooth' ? 0.09 : 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    o.connect(f).connect(g).connect(this.salida); o.start(t); o.stop(t + dura + 0.05);
  },

  // Una nota al azar del acorde actual; cada cuatro notas cambia el acorde
  improvisar(op) {
    const a = this.acordes[Math.floor(this.paso / 4) % 4];
    if (this.paso % 4 === 0) this.nota(a[0] - 12, { dura: 2.6, vol: 0.2, tipo: 'triangle' });
    this.nota(a[1 + Math.floor(Math.random() * 5)] + (Math.random() < 0.3 ? 12 : 0), op);
    this.paso++;
  },
};
