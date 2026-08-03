// Carga una entrada: lee posts/<slug>/post.md, la convierte a HTML y monta
// los visores 3D (bloques ```modelo3d), las gráficas (bloques ```grafica)
// y las fórmulas (KaTeX, $...$ y $$...$$).

import { montarVisor } from "./viewer3d.js";

document.getElementById("anio").textContent = new Date().getFullYear();

const graficasCreadas = [];

document.getElementById("botonTema").addEventListener("click", () => {
  const html = document.documentElement;
  const oscuro = html.dataset.theme === "dark";
  if (oscuro) { delete html.dataset.theme; localStorage.setItem("tema", "claro"); }
  else { html.dataset.theme = "dark"; localStorage.setItem("tema", "oscuro"); }
  for (const g of graficasCreadas) aplicarTemaGrafica(g);
});

function colorTexto() {
  return getComputedStyle(document.body).getPropertyValue("--texto").trim();
}
function colorSuave() {
  return getComputedStyle(document.body).getPropertyValue("--texto-suave").trim();
}
function colorBorde() {
  return getComputedStyle(document.body).getPropertyValue("--borde").trim();
}

function formatearFecha(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("es-ES", {
    year: "numeric", month: "long", day: "numeric",
  });
}

const parametros = new URLSearchParams(location.search);
const slug = parametros.get("p");
const articulo = document.getElementById("contenidoPost");
const base = "posts/" + slug + "/";

function esAbsoluta(ruta) {
  return /^([a-z]+:|\/|#)/i.test(ruta);
}

function fallo(mensaje) {
  document.getElementById("tituloPost").textContent = "Entrada no encontrada";
  articulo.innerHTML = `<div class="aviso-error">${mensaje}</div>`;
}

if (!slug || !/^[\w-]+$/.test(slug)) {
  fallo("Falta el parámetro de entrada. Vuelve al <a href='index.html'>inicio</a>.");
} else {
  cargar();
}

async function cargar() {
  let indice, markdown;
  try {
    const [respuestaIndice, respuestaMd] = await Promise.all([
      fetch("posts/posts.json"),
      fetch(base + "post.md"),
    ]);
    if (!respuestaIndice.ok || !respuestaMd.ok) throw new Error("archivo no encontrado");
    indice = await respuestaIndice.json();
    markdown = await respuestaMd.text();
  } catch (e) {
    fallo(`No se pudo cargar la entrada (${e.message}). Si abriste el archivo con
      doble clic, usa <code>servidor.bat</code>: el navegador bloquea la carga local.`);
    return;
  }

  const meta = indice.posts.find(p => p.slug === slug);
  if (meta) {
    document.title = meta.titulo + " · Spas Dimitrov";
    document.getElementById("tituloPost").textContent = meta.titulo;
    document.getElementById("fechaPost").textContent = formatearFecha(meta.fecha);
    document.getElementById("etiquetasPost").innerHTML = (meta.etiquetas || [])
      .map(e => `<span class="etiqueta">${e}</span>`).join(" ");
  } else {
    document.getElementById("tituloPost").textContent = slug;
  }

  // Bloques especiales que se montan después de convertir el markdown
  const pendientes = [];

  const renderer = {
    image(href, title, text) {
      const src = esAbsoluta(href) ? href : base + href;
      const pie = title ? `<figcaption>${title}</figcaption>` : "";
      return `<figure><img src="${src}" alt="${text || ""}" loading="lazy">${pie}</figure>`;
    },
    link(href, title, text) {
      const destino = esAbsoluta(href) ? href : base + href;
      const externo = /^https?:/i.test(href) ? ` target="_blank" rel="noopener"` : "";
      return `<a href="${destino}"${externo}${title ? ` title="${title}"` : ""}>${text}</a>`;
    },
    code(codigo, lenguaje) {
      if (lenguaje === "modelo3d" || lenguaje === "grafica") {
        const id = pendientes.length;
        pendientes.push({ tipo: lenguaje, contenido: codigo });
        return `<div data-bloque="${id}"></div>`;
      }
      return false; // renderizado por defecto
    },
  };

  marked.use({ renderer });
  articulo.innerHTML = marked.parse(markdown);

  // Monta visores 3D y gráficas en sus huecos
  for (const hueco of articulo.querySelectorAll("[data-bloque]")) {
    const { tipo, contenido } = pendientes[Number(hueco.dataset.bloque)];
    try {
      if (tipo === "modelo3d") montarModelo(hueco, contenido);
      else montarGrafica(hueco, contenido);
    } catch (e) {
      hueco.outerHTML = `<div class="aviso-error">Error en bloque ${tipo}: ${e.message}</div>`;
    }
  }

  // Fórmulas KaTeX
  const renderizarFormulas = () => {
    if (typeof renderMathInElement !== "undefined") {
      renderMathInElement(articulo, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
        ],
        throwOnError: false,
      });
    }
  };
  if (typeof renderMathInElement !== "undefined") renderizarFormulas();
  else window.addEventListener("load", renderizarFormulas);
}

// ---- Bloque modelo3d -------------------------------------------------------
// ```modelo3d
// src: modelo.stl        (STL, GLB/GLTF u OBJ, relativo a la carpeta del post)
// alto: 480              (opcional, px)
// color: #9aa7b8         (opcional, solo STL/OBJ)
// autorotar: no          (opcional)
// pie: Texto bajo el visor (opcional)
// ```
function montarModelo(hueco, contenido) {
  const opciones = leerClaves(contenido);
  if (!opciones.src) throw new Error("falta la línea «src: archivo.stl»");
  const visor = document.createElement("div");
  visor.className = "visor3d";
  hueco.replaceWith(visor);
  if (opciones.pie) {
    const pie = document.createElement("figcaption");
    pie.className = "pie-visor";
    pie.textContent = opciones.pie;
    visor.after(pie);
  }
  montarVisor(visor, {
    src: esAbsoluta(opciones.src) ? opciones.src : base + opciones.src,
    alto: Number(opciones.alto) || 440,
    color: opciones.color,
    autorotar: opciones.autorotar,
  });
}

// ---- Bloque grafica --------------------------------------------------------
// Formato sencillo:
// ```grafica
// tipo: linea | area | barras | dispersion
// titulo: ...
// ejeX: ...      ejeY: ...
// etiquetas: 0, 10, 20, 30
// serie Nombre: 91, 93, 94, 95
// serie Otra: (0, 12), (10, 14)      ← pares x,y para dispersion
// ```
// Avanzado: si el bloque empieza por «{», se interpreta como configuración
// completa de Chart.js en JSON.
const PALETA = ["#3b82c4", "#e8a13c", "#3fa47a", "#c95b5b", "#8a6fc9", "#4fa3a5"];

function montarGrafica(hueco, contenido) {
  const caja = document.createElement("div");
  caja.className = "grafica-caja";
  const lienzo = document.createElement("div");
  lienzo.className = "lienzo";
  const canvas = document.createElement("canvas");
  lienzo.appendChild(canvas);
  caja.appendChild(lienzo);
  hueco.replaceWith(caja);

  let config;
  if (contenido.trim().startsWith("{")) {
    config = JSON.parse(contenido);
  } else {
    config = construirConfig(contenido);
  }
  config.options = config.options || {};
  config.options.responsive = true;
  config.options.maintainAspectRatio = false;

  const grafica = new Chart(canvas, config);
  graficasCreadas.push(grafica);
  aplicarTemaGrafica(grafica);
}

function construirConfig(contenido) {
  const claves = leerClaves(contenido);
  const tipos = { linea: "line", area: "line", barras: "bar", dispersion: "scatter" };
  const tipo = tipos[claves.tipo] || "line";

  const series = [];
  let indice = 0;
  for (const [clave, valor] of Object.entries(claves)) {
    if (!clave.startsWith("serie ")) continue;
    const color = PALETA[indice % PALETA.length];
    let datos;
    if (claves.tipo === "dispersion") {
      datos = [...valor.matchAll(/\(([^)]+)\)/g)].map(m => {
        const [x, y] = m[1].split(",").map(Number);
        return { x, y };
      });
    } else {
      datos = valor.split(",").map(v => Number(v.trim()));
    }
    series.push({
      label: clave.slice(6),
      data: datos,
      borderColor: color,
      backgroundColor: claves.tipo === "barras" ? color + "cc" : color + "33",
      fill: claves.tipo === "area",
      tension: 0.25,
      pointRadius: claves.tipo === "dispersion" ? 4 : 2.5,
      borderWidth: 2,
    });
    indice++;
  }
  if (!series.length) throw new Error("añade al menos una línea «serie Nombre: valores»");

  return {
    type: tipo,
    data: {
      labels: claves.etiquetas ? claves.etiquetas.split(",").map(v => v.trim()) : undefined,
      datasets: series,
    },
    options: {
      plugins: {
        title: claves.titulo ? { display: true, text: claves.titulo, font: { size: 15 } } : undefined,
        legend: { display: series.length > 1 },
      },
      scales: {
        x: { title: claves.ejex ? { display: true, text: claves.ejex } : undefined },
        y: { title: claves.ejey ? { display: true, text: claves.ejey } : undefined },
      },
    },
  };
}

function aplicarTemaGrafica(grafica) {
  const texto = colorTexto(), suave = colorSuave(), borde = colorBorde();
  const opciones = grafica.options;
  opciones.plugins = opciones.plugins || {};
  if (opciones.plugins.title) opciones.plugins.title.color = texto;
  if (opciones.plugins.legend) opciones.plugins.legend.labels = { color: texto };
  for (const eje of Object.values(opciones.scales || {})) {
    eje.ticks = { ...eje.ticks, color: suave };
    eje.grid = { ...eje.grid, color: borde };
    if (eje.title) eje.title.color = texto;
  }
  grafica.update();
}

// Lee líneas «clave: valor» de un bloque
function leerClaves(contenido) {
  const resultado = {};
  for (const linea of contenido.split("\n")) {
    const separador = linea.indexOf(":");
    if (separador === -1) continue;
    const clave = linea.slice(0, separador).trim();
    const valor = linea.slice(separador + 1).trim();
    if (!clave) continue;
    resultado[clave.startsWith("serie ") ? clave : clave.toLowerCase()] = valor;
  }
  return resultado;
}
