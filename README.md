# IA para investigar — web interactiva de la charla

Web estática (sin servidor, sin proceso de build) para acompañar la charla de 45 minutos
"IA para investigar", dirigida a alumnado de Bachillerato. Pensada para proyectar en pantalla
y navegar con clics: Inicio → Bloque → Punto, con botones "Anterior / Siguiente / Volver al menú".

Protegida con la misma contraseña compartida que tus otras webs de asignatura
(**contraseña actual: `zapato`**, solo el hash SHA-256 va en el código, igual que en `/pln` y `/tee`).

## Estructura

```
index.html      → gate de contraseña + esqueleto de la app
style.css        → estilos (misma paleta que tus otras webs: azul #003B5C / amarillo #F4C542)
content.js       → TODO el contenido de la charla (árbol de bloques → puntos → palabras clave)
app.js           → motor de navegación (genérico, no hace falta tocarlo para editar contenido)
assets/img/      → aquí van las capturas de pantalla (ver SCREENSHOTS.md)
SCREENSHOTS.md    → ficha detallada de cada captura que falta por hacer
```

## Editar el contenido

Todo el contenido está en **`content.js`**, en un árbol de objetos. No hace falta tocar `app.js` ni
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
