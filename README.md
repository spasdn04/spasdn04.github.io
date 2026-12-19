# Portfolio de Spas Dimitrov

Portfolio estático con entradas de proyecto tipo blog: modelos 3D
interactivos, gráficas con datos, fórmulas LaTeX e imágenes con pie de
figura. Sin frameworks ni instalación — HTML, CSS y JavaScript planos con
three.js, Chart.js, marked y KaTeX cargados por CDN.

## Ver el portfolio

Doble clic en **`servidor.bat`** — arranca un servidor local y abre el
navegador. (Abrir `index.html` directamente no funciona: el navegador
bloquea la carga de los archivos de las entradas.)

## Añadir una entrada nueva

1. **Copia la carpeta `posts/_plantilla`** y renómbrala, p. ej.
   `posts/radiador-fusal` (minúsculas, guiones, sin acentos).
2. **Escribe `post.md`** — la plantilla trae ejemplos de todo: visor 3D,
   gráficas, fórmulas, tablas e imágenes.
3. **Mete las imágenes** en la subcarpeta `img/` y los **modelos 3D** (.stl,
   .glb u .obj) en la carpeta de la entrada.
4. **Registra la entrada en `posts/posts.json`**: copia un bloque existente
   y cambia `slug` (el nombre de la carpeta), `titulo`, `fecha`, `resumen`,
   `etiquetas` y `portada`.
5. Abre `servidor.bat` y revisa el resultado.

## Añadir un modelo 3D suelto

Para piezas sin memoria. Salen en la sección "Modelos 3D" de la portada y
cada una abre su visor en `modelo.html`.

1. Guarda la pieza (.glb, .stl u .obj) en `modelos/`.
2. Guarda una captura en `modelos/img/` (mejor PNG con fondo transparente).
3. Copia un bloque en `modelos/modelos.json` y cambia `slug`, `titulo`,
   `fecha`, `programa`, `resumen`, `datos`, `archivo` y `portada`.
4. Si la pieza tiene simulación, añade el apartado opcional `simulacion`
   (mira `probeta-traccion` como ejemplo).

## Modelos 3D

| Origen | Cómo |
|---|---|
| SolidWorks | Guardar como → STL (calidad "Fino" suele bastar) |
| Fusion 360 / Blender | Exportar GLB (conserva colores) |
| Archivo STEP | `herramientas/step_a_stl.py` con FreeCAD (instrucciones dentro) |

Peso recomendado: por debajo de ~15 MB por modelo para que cargue rápido.

## Publicar en internet (gratis, con GitHub Pages)

1. Crea un repositorio en GitHub (p. ej. `spasdn04.github.io`).
2. Sube todo el contenido de esta carpeta al repositorio.
3. En el repositorio: Settings → Pages → Source: rama `main`, carpeta `/`.
4. En unos minutos el portfolio queda en `https://spasdn04.github.io`.

Antes de publicar, revisa los comentarios `<!-- REVISA: ... -->` de las dos
entradas iniciales: son borradores que conviene completar. Y decide si
quieres el CV enlazado (está en `assets/cv.pdf`; si no, quita el botón de
`index.html`).

## Estructura

```
portfolio/
├─ index.html          Página principal (edita aquí tu presentación)
├─ post.html           Plantilla de entrada (no hace falta tocarla)
├─ modelo.html         Página de un modelo suelto (no hace falta tocarla)
├─ modelos/            Modelos 3D sueltos y su índice, modelos.json
├─ servidor.bat        Doble clic para ver el portfolio
├─ css/style.css       Estilos y colores (variables al principio)
├─ js/                 Lógica: grid, entradas, visor 3D, gráficas
├─ assets/             CV, favicon
├─ herramientas/       Conversor STEP → STL
└─ posts/
   ├─ posts.json       Índice de entradas (registra aquí cada nueva)
   ├─ _plantilla/      Plantilla comentada para entradas nuevas
   ├─ reductora-cicloidal/
   └─ achicador-piragua/
```
