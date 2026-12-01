// Contenido de la charla "IA para investigar" — Bachillerato, 45 min.
// Árbol de navegación: cada nodo es un bloque, un punto o (en el Bloque 2) una fase con herramientas dentro.
//
// - children: convierte el nodo en un MENÚ (tarjetas clicables).
// - keywords: convierte el nodo en una PANTALLA de contenido (solo palabras clave, nunca párrafos).
// - big: pantalla de frase gigante centrada (sin título, keywords muy grandes).
// - imageOnly: { src, caption } → pantalla a pantalla completa con una sola imagen grande y su cita debajo.
// - subtitle: línea pequeña bajo el título (p. ej. la pregunta/búsqueda usada en la herramienta).
// - caseNote: texto MUY corto para el botón-círculo junto al título ("simulación de investigación").
// - images: [{ src, topLabel, caption }] → galería a la derecha, cada una clicable para abrirse en grande.
//   Si el archivo no existe todavía, se muestra automáticamente un aviso de "captura pendiente".
// - operatorsButton: { label, src, caption } → botón aparte (fila propia) que abre una imagen en grande.
// - sideButton: { label, icon, src, caption } → botón bajo las palabras clave (izquierda), más grande, para
//   casos tipo "Ejemplo" o "¡Ojo!". Su pop-up muestra la imagen en grande con la cita al lado, no debajo.
// - extraButtons: [{ label, icon, type: 'image'|'citations'|'audio'|'video'|'pdf', src, items, caption }]
//   fila de botones extra debajo del contenido (referencias, podcast, vídeo, presentación, infografía...).
// - predict: { footnote, prompts } → juego "autocompleta como ChatGPT".
// - screenshot + captureSpec: sistema antiguo, todavía usado en los bloques 3-5 (pendientes de revisar) —
//   deja un único hueco de "captura pendiente" con la ficha de qué hay que capturar.

const CITA_PROPIA = "Elaboración propia (autora: Blanca Hernández Pardo; tomada el 4 de septiembre de 2026).";

const CONTENT = {
  id: "root",
  title: "IA para investigar",
  tagline: "Cómo usar la inteligencia artificial en tus trabajos de investigación sin que te la cuelen",
  description: "Conferencia especializada sobre uso de la inteligencia artificial con fines investigadores para jóvenes preuniversitarios",
  presenter: "Prof.ª Dr.ª Blanca Hernández Pardo",
  institution: "Universidad Pontificia Comillas",
  children: [
    {
      id: "b0",
      title: "Apertura",
      icon: "👋",
      children: [
        {
          id: "b0-1a",
          title: "Sondeo inicial",
          big: true,
          keywords: ["¿Quién ha usado IA esta semana?"],
        },
        {
          id: "b0-1b",
          title: "Sondeo inicial",
          big: true,
          keywords: ["¿Quién ha usado IA para un trabajo de clase?"],
        },
        {
          id: "b0-2",
          title: "El caso de Air Canada",
          imageOnly: {
            src: "assets/img/caso-inicial.png",
            caption:
              "Fuente: vídeo de YouTube “Moffatt v. Air Canada Made AI Chatbots Legally Binding Employees: Building the Liability Firewall” — https://www.youtube.com/watch?v=HU3egX8T6Hs",
          },
        },
        {
          id: "b0-3",
          title: "De qué va esta charla",
          keywords: [
            "Herramientas reales de IA",
            "Para investigar mejor",
            "Casos reales de cuando falla",
            "Cómo usarla sin que te la cuelen",
          ],
        },
      ],
    },
    {
      id: "b1",
      title: "¿Qué es investigar?",
      icon: "🧭",
      children: [
        {
          id: "b1-1",
          title: "Las 5 fases",
          keywords: ["1. Preguntar", "2. Buscar", "3. Leer", "4. Sintetizar", "5. Escribir y citar"],
        },
        {
          id: "b1-juego",
          title: "Juega: autocompleta como ChatGPT",
          predict: {
            footnote: "Probabilidades inventadas con fines didácticos (no son mediciones de ningún modelo real).",
            prompts: [
              {
                tab: "Fácil",
                before: "El gato se subió al",
                options: [
                  { w: "tejado", p: 38 },
                  { w: "árbol", p: 27 },
                  { w: "sofá", p: 17 },
                  { w: "coche", p: 9 },
                  { w: "cohete", p: 1 },
                ],
                verdict: "Elige lo **más probable**. No sabe qué es un gato.",
              },
              {
                tab: "Creativo",
                before: "Mi profesora de Lengua es muy",
                options: [
                  { w: "exigente", p: 22 },
                  { w: "simpática", p: 21 },
                  { w: "buena", p: 19 },
                  { w: "estricta", p: 14 },
                  { w: "lista", p: 11 },
                ],
                verdict: "Muchas opciones parecidas: **cada vez responde distinto**.",
              },
              {
                tab: "Dato seguro",
                before: "La capital de Francia es",
                options: [
                  { w: "París", p: 97 },
                  { w: "Lyon", p: 1 },
                  { w: "Marsella", p: 1 },
                  { w: "Niza", p: 0.5 },
                  { w: "Burdeos", p: 0.5 },
                ],
                verdict: "Aquí acierta porque ha leído esto **millones de veces**.",
              },
              {
                tab: "Sin respuesta",
                before: "La presidenta de Marte en 2031 se llama",
                options: [
                  { w: "Elena", p: 12 },
                  { w: "Sofía", p: 10 },
                  { w: "Carmen", p: 9 },
                  { w: "Laura", p: 8 },
                  { w: "Marta", p: 7 },
                ],
                verdict: "No hay respuesta… y **aun así elige una**. Así nace una alucinación.",
              },
            ],
          },
        },
        {
          id: "b1-2",
          title: "¿Dónde ayuda la IA?",
          keywords: ["Fases 1·2·3 → ✅", "Fase 5 (pulir) → ✅", "Fase 4 (pensar) → ❌ → Esa es tuya"],
        },
        {
          id: "b1-3",
          title: "Idea clave",
          big: true,
          keywords: ["Copiloto,", "no piloto automático"],
        },
      ],
    },
    {
      id: "b2",
      title: "Kit de herramientas",
      icon: "🧰",
      children: [
        {
          id: "b2-f1",
          title: "Fase 1 · Preguntar y explorar",
          icon: "❓",
          children: [
            {
              id: "b2-f1-perplexity",
              title: "Perplexity",
              caseNote:
                "Buscamos qué dice la evidencia científica sobre los efectos de las redes sociales en la adolescencia, para arrancar la investigación con una visión general y sus fuentes.",
              keywords: [
                "Buscador con IA",
                "Responde citando fuentes",
                "Notas al pie enlazadas",
                "Comprobar: pinchar y ver que la fuente existe",
              ],
              images: [
                { src: "assets/img/b2-f1-perplexity-1.png", topLabel: "Pestaña Respuesta", caption: CITA_PROPIA },
                { src: "assets/img/b2-f1-perplexity-2.png", topLabel: "Pestaña Enlaces", caption: CITA_PROPIA },
              ],
            },
            {
              id: "b2-f1-chatgpt",
              title: "ChatGPT / Claude",
              caseNote:
                "Usamos IA conversacional para dos tareas distintas: que ChatGPT aclare un concepto estadístico difícil, y que Claude ayude a convertir un tema muy amplio en una pregunta de investigación concreta.",
              keywords: ["Aclarar dudas", "Explicar con otras palabras", "Definir tu pregunta de investigación", "❌ No es una fuente citable"],
              images: [
                { src: "assets/img/b2-f1-chatgpt.png", topLabel: "ChatGPT: explicar el p-valor en 5 líneas", caption: CITA_PROPIA },
                { src: "assets/img/b2-f1-claude.png", topLabel: "Claude: de “los videojuegos” a una pregunta concreta", caption: CITA_PROPIA },
              ],
            },
          ],
        },
        {
          id: "b2-f2",
          title: "Fase 2 · Buscar literatura académica",
          icon: "🔎",
          children: [
            {
              id: "b2-f2-scholar",
              title: "Google Scholar",
              caseNote:
                "Buscamos con operadores booleanos y de truncamiento estudios sobre redes sociales, adolescentes y salud mental, excluyendo la población adulta.",
              keywords: ["Buscador académico clásico", "Artículos y citas", "Enlace a PDF", "No es IA generativa: es la base de todo"],
              images: [
                {
                  src: "assets/img/b2-f2-scholar.png",
                  topLabel:
                    "Estudios que traten sobre el uso de redes sociales en adolescentes y su relación con la salud mental, excluyendo aquellos que se centren en población adulta.",
                  caption: CITA_PROPIA,
                },
              ],
              operatorsButton: {
                label: "Operadores",
                src: "assets/img/operadores.png",
                caption: CITA_PROPIA,
              },
            },
            {
              id: "b2-f2-consensus",
              title: "Consensus",
              subtitle: "“Does caffeine improve memory?”",
              caseNote: "Consultamos qué dice el conjunto de la evidencia científica sobre una pregunta de investigación concreta, con el medidor de consenso.",
              keywords: ["Lee cientos de papers", "\"Medidor de consenso\"", "Sí / No / Depende"],
              images: [{ src: "assets/img/b2-f2-consensus.png", caption: CITA_PROPIA }],
            },
          ],
        },
        {
          id: "b2-f3",
          title: "Fase 3 · Mapear estudios relacionados",
          icon: "🕸️",
          children: [
            {
              id: "b2-f3-connected",
              title: "Connected Papers",
              caseNote:
                "Partimos de un artículo real de Amy Orben y Andrew Przybylski (Nature Human Behaviour, 2019) sobre el impacto de las pantallas y las redes sociales en el bienestar adolescente, para ver qué otros estudios están conectados con él.",
              keywords: ["Mapa visual de papers", "A partir de 1 artículo", "\"Papers primos\" relacionados"],
              sideButton: { label: "Ejemplo", icon: "🖼️", src: "assets/img/ejemplo-fase3.png", caption: CITA_PROPIA },
              images: [
                { src: "assets/img/b2-f3-connected-1.png", topLabel: "Antes de buscar: por título, DOI o palabras clave", caption: CITA_PROPIA },
                { src: "assets/img/b2-f3-connected-2.png", topLabel: "Resultados posibles al buscar", caption: CITA_PROPIA },
                { src: "assets/img/b2-f3-connected-3.png", topLabel: "El grafo final", caption: CITA_PROPIA },
              ],
            },
            {
              id: "b2-f3-researchrabbit",
              title: "ResearchRabbit",
              caseNote:
                "Mismo punto de partida que Connected Papers: el artículo de Orben y Przybylski (2019) sobre pantallas, redes sociales y bienestar adolescente.",
              keywords: ["\"Spotify de los papers\"", "Recomienda estudios similares", "Red de citas", "Gratis"],
              sideButton: { label: "Ejemplo", icon: "🖼️", src: "assets/img/ejemplo-fase3.png", caption: CITA_PROPIA },
              images: [
                { src: "assets/img/b2-f3-researchrabbit-1.png", topLabel: "Antes de buscar: por DOI o subiendo el PDF", caption: CITA_PROPIA },
                { src: "assets/img/b2-f3-researchrabbit-2.png", topLabel: "Resultados y grafo", caption: CITA_PROPIA },
              ],
            },
          ],
        },
        {
          id: "b2-f4",
          title: "Fase 4 · Leer y sintetizar tus fuentes",
          icon: "📚",
          children: [
            {
              id: "b2-f4-notebooklm",
              title: "Gemini Notebook",
              caseNote:
                "Subimos dos publicaciones académicas propias sobre el lenguaje del cáncer en los medios de comunicación, para generar un resumen, un podcast y otros materiales a partir de esas fuentes.",
              keywords: [
                "Subes tus PDFs / apuntes",
                "Responde solo con tus fuentes",
                "Cita la página exacta",
                "🎧 Audio Overview: podcast con 2 voces IA",
              ],
              images: [
                { src: "assets/img/b2-f4-notebooklm-1.png", caption: CITA_PROPIA },
                { src: "assets/img/b2-f4-notebooklm-2.png", caption: CITA_PROPIA },
              ],
              extraButtons: [
                {
                  label: "Referencias",
                  icon: "📖",
                  type: "citations",
                  items: [
                    "Cedillo Corrochano, C., Hernández Pardo, B. y Soler Bonafont, M. A. (2025). El lenguaje del cáncer a través de las publicaciones de El País: una lucha contra las palabras. En A. M. Botella Nicolás, G. Escorihuela Carbonell y A. R. Fernández Paradas (Eds.), *Efectos de la narrativa escrita y su enseñanza en lo social* (pp. 141-152). Peter Lang. ISBN: 978-3-631-91600-1. https://doi.org/10.3726/b22632",
                    "Hernández Pardo, B., Soler Bonafont, M. A. y Cedillo Corrochano, C. M. (2026). Palabras que acompañan: reflexión lingüística y propuesta de material visual informativo para hablar del cáncer. *Discurso & Sociedad*, 20(2), 583–612. https://doi.org/10.14198/dissoc.29982",
                  ],
                },
                { label: "Podcast", icon: "🎧", type: "audio", src: "assets/img/podcast-nlm.m4a" },
                { label: "Vídeo", icon: "🎬", type: "video", src: "assets/img/video-nlm.mp4" },
                { label: "Presentación", icon: "📊", type: "pdf", src: "assets/img/presentacion-nlm.pdf" },
                { label: "Infografía", icon: "🖼️", type: "image", src: "assets/img/inofgrafia-nlm.png" },
                { label: "Mapa mental", icon: "🧠", type: "image", src: "assets/img/mapa-mental-nlm.png" },
              ],
            },
            {
              id: "b2-f4-semanticscholar",
              title: "Semantic Scholar",
              subtitle: "“Sleep Schedules and Daytime Functioning in Adolescents”",
              caseNote: "Comprobamos qué dice y cómo ha influido en estudios posteriores un artículo clásico sobre los horarios de sueño en adolescentes.",
              keywords: ["Buscador académico con IA", "Resumen \"TL;DR\" generado por IA", "Destaca las citas más influyentes", "100% gratis"],
              images: [{ src: "assets/img/b2-f4-semanticscholar.png", caption: CITA_PROPIA }],
            },
          ],
        },
        {
          id: "b2-f5",
          title: "Fase 5 · Organizar, citar y traducir",
          icon: "🗂️",
          children: [
            {
              id: "b2-f5-zotero",
              title: "Zotero",
              caseNote: "Organizamos en Zotero las referencias de un trabajo de ejemplo, usando la búsqueda automática por identificador (DOI) para que los datos bibliográficos sean correctos.",
              keywords: ["Gestor de referencias gratuito", "Búsqueda automática por DOI", "Bibliografía automática (APA/MLA)"],
              images: [
                { src: "assets/img/b2-f5-zotero-1.png", topLabel: "Biblioteca con las referencias importadas (búsqueda automática)", caption: CITA_PROPIA },
                { src: "assets/img/b2-f5-zotero-2.png", topLabel: "Bibliografía generada automáticamente", caption: CITA_PROPIA },
              ],
            },
            {
              id: "b2-f5-deepl",
              title: "DeepL",
              caseNote: "Traducimos un fragmento de una fuente académica en inglés para poder usarla en el trabajo, comprobando después su fiabilidad.",
              keywords: ["Traductor con IA", "Más natural que un traductor clásico", "Abre fuentes en otros idiomas"],
              images: [{ src: "assets/img/b2-f5-deepl.png", caption: CITA_PROPIA }],
              sideButton: {
                label: "¡Ojo!",
                icon: "⚠️",
                src: "assets/img/deepl-analisis-errores.png",
                caption:
                  "Hernández Pardo, B. (2026). Desafíos de la traducción automática: la importancia de la intervención humana en la era de la inteligencia artificial. En F. J. Cristófol Rodríguez, A. Sandulescu Budea, R. Moreno López, C. Porras Florido y Á. Martín Gutiérrez (Coords.), *Innovación y transformación digital en la sociedad del siglo XXI* (pp. 257-268). Arco/Libros–La Muralla. https://doi.org/10.5281/zenodo.20427758",
              },
            },
          ],
        },
      ],
    },
    {
      id: "b3",
      title: "Cuando la IA se equivoca",
      icon: "⚠️",
      children: [
        {
          id: "b3-c1",
          title: "El abogado y las sentencias falsas",
          keywords: [
            "Nueva York, 2023",
            "Abogado pide jurisprudencia a ChatGPT",
            "6 sentencias inventadas",
            "Presentadas ante el juez",
            "Ninguna existía",
            "Sanción económica",
          ],
          images: [
            {
              src: "assets/img/b3-c1.png",
              caption:
                "Izquierda: Mata v. Avianca, Inc., 678 F. Supp. 3d 443 (S.D.N.Y. 2023), n.º 22-cv-1461 (PKC), sentencia firmada el 22 de junio de 2023. · Derecha: Elaboración propia (autora: Blanca Hernández Pardo; 6 de septiembre de 2026), infografía generada con Gemini Notebook.",
            },
          ],
        },
        {
          id: "b3-c2",
          title: "La rata imposible",
          keywords: [
            "Revista Frontiers, febrero de 2024",
            "Imagen generada por IA",
            "Genitales gigantes + texto sin sentido",
            "Pasó la revisión científica",
            "Se hizo viral → artículo retirado",
          ],
          images: [
            {
              src: "assets/img/b3-c2.png",
              caption:
                "Guo, X., Dong, L., y Hao, D. (2023). RETRACTED: Cellular functions of spermatogonial stem cells in relation to JAK/STAT signaling pathway. Frontiers in Cell and Developmental Biology, 11, artículo 1339390 (publicado el 13 de febrero de 2024; retractado el 16 de febrero de 2024). https://doi.org/10.3389/fcell.2023.1339390",
            },
          ],
        },
        {
          id: "b3-c3",
          title: "\"Comed una piedra al día\"",
          keywords: [
            "Google AI Overviews, 2024",
            "Fuente real: un chiste en un foro",
            "Y un artículo satírico",
            "🍕 \"Pega el queso con pegamento\"",
            "🪨 \"Una piedra pequeña al día\"",
          ],
          images: [
            {
              src: "assets/img/b3-c3.png",
              caption:
                "Arriba izquierda (\"piedras\"): TN. (2024, 16 de junio). La IA de Google \"deliró\" y recomendó comer piedras o ponerle pegamento a la pizza: los motivos. https://tn.com.ar/tecno/novedades/2024/06/16/la-ia-de-google-deliro-y-recomendo-comer-piedras-o-ponerle-pegamento-a-la-pizza-los-motivos/ · Abajo izquierda (\"pegamento\"): @heavenrend [SG-r01]. (2024). Captura del AI Overview de Google sobre el queso y la pizza [Publicación en X]. https://x.com/heavenrend/status/1793346515261432027 · Derecha: Reid, E. (2024, 30 de mayo). AI Overviews: About last week. Google (The Keyword). https://blog.google/products-and-platforms/products/search/ai-overviews-update-may-2024/",
            },
          ],
        },
        {
          id: "b3-c4",
          title: "El chatbot que inventó un descuento",
          keywords: [
            "Air Canada, 2024",
            "Chatbot promete tarifa por duelo",
            "La política no existía",
            "La aerolínea: \"el chatbot es responsable de sí mismo\"",
            "El tribunal: la empresa debe pagar",
            "🔁 Así termina el caso de la apertura",
          ],
          images: [
            {
              src: "assets/img/b3-c4.png",
              caption:
                "Izquierda: St-Hilaire, I. (2025). Lying chatbot makes airline liable: Negligent misrepresentation in Moffatt v Air Canada. 2025 CanLIIDocs 1963. https://www.canlii.org/en/commentary/doc/2025CanLIIDocs1963 · Derecha: Elaboración propia (autora: Blanca Hernández Pardo; 6 de septiembre de 2026), infografía generada con Gemini Notebook.",
            },
          ],
        },
      ],
    },
    {
      id: "b4",
      title: "El método (5 reglas)",
      icon: "✅",
      children: [
        {
          id: "b4-r1",
          title: "Regla 1",
          keywords: ["Copiloto,", "no piloto automático", "Tú sigues llevando el trabajo"],
        },
        {
          id: "b4-r2",
          title: "Regla 2",
          keywords: ["Verifica cada dato", "Verifica cada cita", "Ábrela. Léela. Como siempre."],
        },
        {
          id: "b4-r3",
          title: "Regla 3",
          keywords: ["Declara el uso de IA", "Si tu centro lo pide", "Igual que citas un libro"],
        },
        {
          id: "b4-r4",
          title: "Regla 4",
          keywords: ["IA → para la forma", "Tú → para el fondo", "Ideas y conclusiones: tuyas"],
        },
        {
          id: "b4-r5",
          title: "Regla 5",
          keywords: ["Ojo con las \"alucinaciones bibliográficas\"", "Busca el autor y el título por tu cuenta", "30 segundos de comprobación"],
        },
      ],
    },
    {
      id: "b5",
      title: "Cierre y reto",
      icon: "🎯",
      children: [
        {
          id: "b5-1",
          title: "La frase para llevarte",
          big: true,
          keywords: ["La IA busca y ordena rápido.", "Pensar y verificar: eso es tuyo."],
        },
        {
          id: "b5-2",
          title: "Reto de la semana",
          keywords: [
            "Elige 1 herramienta",
            "Pruébala con tu Trabajo de Investigación",
            "Antes de entregarlo o de la próxima sesión",
            "Analiza el resultado y su utilidad",
          ],
        },
        {
          id: "b5-3",
          title: "Sondeo final",
          big: true,
          keywords: ["¿A alguien le ha pasado ya algún caso parecido?"],
        },
        {
          id: "b5-4",
          title: "IA para investigar",
          tagline: "Cómo usar la inteligencia artificial en tus trabajos de investigación sin que te la cuelen",
          description: "Conferencia especializada sobre uso de la inteligencia artificial con fines investigadores para jóvenes preuniversitarios",
          presenter: "Prof.ª Dr.ª Blanca Hernández Pardo",
          institution: "Universidad Pontificia Comillas",
          closing: true,
        },
      ],
    },
  ],
};
