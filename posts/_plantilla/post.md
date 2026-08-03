<!-- PLANTILLA DE ENTRADA
     Para crear una entrada nueva:
     1. Copia esta carpeta y renómbrala (sin espacios ni acentos): p. ej. "radiador-fusal"
     2. Escribe el contenido en este post.md
     3. Mete las imágenes en img/ y los modelos 3D (.stl, .glb, .obj) en la carpeta
     4. Añade la entrada a posts/posts.json (copia un bloque existente y cámbialo)
     5. Abre servidor.bat y comprueba cómo queda
-->

Párrafo de introducción: qué problema resuelve el proyecto y por qué es
interesante. Dos o tres frases.

## Modelo 3D

Un visor 3D interactivo se inserta con un bloque `modelo3d`. Formatos: STL,
GLB/GLTF y OBJ. Exporta STL directamente desde SolidWorks (Guardar como →
STL) o GLB desde Fusion/Blender. Si tienes un STEP, usa
`herramientas/step_a_stl.py`.

```modelo3d
src: pieza.stl
alto: 450
pie: Texto que aparece bajo el visor (opcional)
```

Opciones: `alto` en píxeles (por defecto 440), `color: #8899aa` (solo STL y
OBJ), `autorotar: no` para desactivar el giro automático.

## Imágenes con pie de figura

Una imagen normal de markdown. Si le pones "título" entre comillas, se
convierte en el pie de figura:

![Descripción de la imagen](img/foto.png "Este texto aparece como pie de figura")

## Gráficas interactivas

Un bloque `grafica` crea una gráfica interactiva (con tooltips al pasar el
ratón). Tipos: `linea`, `area`, `barras` y `dispersion`.

```grafica
tipo: linea
titulo: Rendimiento frente a par de entrada
ejeX: Par (N·m)
ejeY: Rendimiento (%)
etiquetas: 5, 10, 15, 20, 25, 30
serie Prototipo A: 78, 85, 89, 91, 92, 91
serie Prototipo B: 74, 82, 87, 90, 92, 93
```

Para nubes de puntos, cada dato es un par `(x, y)`:

```grafica
tipo: dispersion
titulo: Ensayos de tracción
ejeX: Deformación (%)
ejeY: Tensión (MPa)
serie Probetas: (0.1, 45), (0.2, 92), (0.3, 138), (0.4, 180), (0.5, 215)
```

Si necesitas algo más avanzado, el bloque también acepta una configuración
completa de [Chart.js](https://www.chartjs.org/docs/latest/) en JSON (empieza
el bloque con `{`).

## Fórmulas

Fórmulas en LaTeX entre `$` (en línea) o `$$` (centradas):

La tensión de Von Mises $\sigma_{vm}$ se compara con el límite elástico:

$$
\sigma_{vm} = \sqrt{\tfrac{1}{2}\left[(\sigma_1-\sigma_2)^2 + (\sigma_2-\sigma_3)^2 + (\sigma_3-\sigma_1)^2\right]} \le \frac{\sigma_y}{n}
$$

## Tablas y demás

| Parámetro | Valor | Unidad |
|---|---|---|
| Masa | 1,24 | kg |
| Material | Al 7075-T6 | — |

> Las citas destacadas se escriben con `>` al principio de la línea.

Y listas de estado del proyecto:

- [x] Diseño CAD
- [x] Simulación
- [ ] Fabricación
