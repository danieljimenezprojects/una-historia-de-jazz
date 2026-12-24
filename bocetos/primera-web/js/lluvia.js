// LA LLUVIA que cae por delante de todo. Lluvia.techo es el paraguas del capítulo 7.
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Lluvia = {
  gotas: [], fuerza: 1, techo: null,
  poner(f) { this.fuerza = f; Sonido.lluvia(f); },
};
{
  const cv = document.getElementById('lluvia'), g = cv.getContext('2d');
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0);
    Lluvia.gotas = Array.from({ length: Math.min(170, innerWidth / 6) }, () => ({
      x: Math.random() * innerWidth * 1.2, y: Math.random() * innerHeight, l: 10 + Math.random() * 18, v: 7 + Math.random() * 8,
    }));
  };
  addEventListener('resize', medir); medir();
  const pintar = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    const n = Lluvia.gotas.length * Lluvia.fuerza, t = Lluvia.techo;
    g.strokeStyle = 'rgba(214,236,228,.3)'; g.lineWidth = 1.2; g.beginPath();
    for (let i = 0; i < n; i++) {
      const p = Lluvia.gotas[i];
      p.y += p.v; p.x -= p.v * 0.16;
      if (p.y > innerHeight || (t && Math.abs(p.x - t.x) < 88 && p.y > t.y - 40 && p.y < t.y + 330)) {
        p.y = t && Math.abs(p.x - t.x) < 110 ? -Math.random() * 200 : -20;
        p.x = Math.random() * innerWidth * 1.2;
      }
      g.moveTo(p.x, p.y); g.lineTo(p.x - p.l * 0.16, p.y + p.l);
    }
    g.stroke();
    if (!calma) requestAnimationFrame(pintar);
  };
  if (!calma) pintar();
}
