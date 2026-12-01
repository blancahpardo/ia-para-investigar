# IA para investigar — web interactiva de la charla

Web estática (sin servidor, sin proceso de build) para acompañar la charla de 45 minutos
"IA para investigar", dirigida a alumnado de Bachillerato. Pensada para proyectar en pantalla
y navegar con clics: Inicio → Bloque → Punto, con botones "Anterior / Siguiente / Volver al menú".

Pantalla de entrada con dos contraseñas (en el código solo van sus hashes SHA-256): una abre
`antigua.html` (carpeta `antigua/`, diseño original) y la otra `nueva.html` (carpeta `nueva/`,
diseño nuevo con el juego). Las dos comparten la carpeta `assets/`.

## Estructura

```
index.html       → pantalla de contraseña (decide qué versión se abre)
antigua.html     → versión original: antigua/{style.css, content.js, app.js}
nueva.html       → versión con el diseño nuevo: nueva/{style.css, content.js, app.js}
assets/img/      → capturas de pantalla, compartidas por las dos versiones
SCREENSHOTS.md   → ficha de capturas
```

## Editar el contenido

Cada versión tiene su contenido en **`antigua/content.js`** o **`nueva/content.js`**, en un árbol de objetos. No hace falta tocar `app.js` ni
`index.html` para:
- Cambiar el texto de una palabra clave (`keywords: [...]`).
- Añadir o quitar un punto dentro de un bloque (añadir/quitar un objeto en `children`).
- Cambiar el orden de los bloques o los puntos (reordenar el array).
- Marcar una pantalla como "captura pendiente" (`screenshot: true` + `captureSpec: "..."`).

Cada pantalla de contenido solo debe llevar **palabras clave cortas**, nunca frases largas ni párrafos
— así se ha construido todo el contenido inicial.

## Probarla en local antes de publicar

```bash
cd ia-para-investigar
python3 -m http.server 8000
```

Abre `http://localhost:8000` (tiene que ser `http://localhost`, no un doble clic en el archivo —
el hash de la contraseña usa `crypto.subtle`, que exige un contexto seguro).

## Capturas de pantalla pendientes

La web funciona perfectamente sin ellas (se ve un aviso "📸 Captura pendiente" con la ficha de qué
falta). Cuando quieras añadirlas, sigue **`SCREENSHOTS.md`**: ahí tienes, pantalla por pantalla, qué
tiene que aparecer exactamente en cada una (13 de herramientas + 4 de casos reales con fuente
primaria/oficial). Solo hay que guardar el PNG en `assets/img/` con el nombre indicado — no hay que
tocar código.

## Publicar en GitHub Pages (blancahpardo.github.io/ia-para-investigar)

Necesitas tener `git` y `gh` (GitHub CLI) configurados con tu cuenta. Desde esta carpeta:

```bash
git init
git add .
git commit -m "Web interactiva de la charla IA para investigar"
gh repo create blancahpardo/ia-para-investigar --public --source=. --push
gh api repos/blancahpardo/ia-para-investigar/pages -X POST -f "build_type=workflow"
gh workflow run pages.yml
```

Comprueba que el despliegue termina bien con:

```bash
gh run list --workflow=pages.yml --limit 1
```

Cuando ponga `completed success`, la web estará en:
**https://blancahpardo.github.io/ia-para-investigar/**

A partir de ahí, cualquier `git push` a `main` (por ejemplo, tras añadir una captura de pantalla o
editar `content.js`) la vuelve a publicar automáticamente en 1-2 minutos.

## Durante la charla

- Botón **"⛶ Pantalla completa"** arriba a la derecha, útil para proyectar.
- Flechas **← / →** del teclado avanzan/retroceden entre los puntos de un mismo bloque.
- **Esc** o **Retroceso** vuelve al menú del bloque.
- El sitio recuerda que ya has entrado la contraseña mientras la pestaña siga abierta
  (se vuelve a pedir si cierras el navegador o abres una pestaña nueva).
