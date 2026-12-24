# Una historia de Jazz

Relato interactivo escrito por el autor del proyecto. HTML, CSS y JavaScript sin dependencias ni compilación: se abre con doble clic en `index.html`.

## Reglas
- El texto de `js/historia.js` es del autor. No lo corrijas, resumas ni reescribas sin que lo pida.
- `original/` no se toca.
- Responde en español. El autor es desarrollador web y está aprendiendo Claude Code: explica en una frase qué has cambiado y en qué archivo, sin explicarle lo básico de la web.
- Antes de idear o cambiar algo que el lector vea, oiga o toque, usa la skill `acompanante`.
- Nada de lo interactivo bloquea la lectura: siempre se puede seguir leyendo sin jugar.
- Debe funcionar a 375 px de ancho, con teclado y con `prefers-reduced-motion`.

## Idea central
Lo que se lee es humo; las frases que el lector toca se guardan como cenizas (capítulo 1).

## Archivos
- `index.html`: la obra. Un solo lienzo con los dieciséis capítulos.
- `js/historia.js`: el texto. (`juego` y `tras` solo los usa la primera web.)
- `obra/guion.js`: qué se ve y se oye en cada frase. Los momentos se buscan por sus palabras: si cambia el texto, comprueba que siguen apareciendo.
- `obra/obra.js`: pasa las frases, ceniza, pausa, la calle (fachada con 16 ventanas, se abre desde la pausa) y memoria en localStorage (`jazz-obra`).
- `obra/escena.js`: los lugares, dibujados en un lienzo oculto. `obra/pintura.js`: el pintor (WebGL2). `obra/sonido.js`: audio generado.
- `obra/capitulo-9.js` y `obra/capitulo-12.js`: los dos capítulos con dirección propia.
- `bocetos/`: los estudios anteriores y la primera web (`primera-web/`). No los usa la obra.
- `revision/`: faltas (`ortografia.md`), estilo (`estilo.md`), lectores (`lectores.md`), añadidos (`anadidos.md`) y organización (`organizacion.md`), cada uno con su estado.

## Reglas de la obra
- Quien dice «yo» no se ve. El lector ocupa su sitio.
- Llueve solo donde llueve el texto. El violín no suena antes del 9.
- La frase retenida ya no se pinta ni suena la próxima vez: guardar tiene un precio.
- La música nace de una frase: la pieza del 9 está escrita en `obra/capitulo-9.js` y su tema vuelve en el 12; la llamada de Alba (sol-mi-la-sol-mi) está en `obra/guion.js`.
- Sin rótulos, contadores ni premios. La casa donde no llueve y el violín seco no se explican.

## Probar
`python3 -m http.server 4173` y abrir http://localhost:4173. Para ir a un punto: `?c=7&frase=4`. En la consola, `estudio.paso(10)` adelanta diez segundos y `Obra.estado()` dice dónde está.

## Publicar
El repositorio es público. `original/`, `.claude/` y `revision/` están en `.gitignore` porque contienen nombres reales o notas privadas: no los añadas.
