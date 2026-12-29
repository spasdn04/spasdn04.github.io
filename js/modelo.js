// Página de un modelo 3D suelto: lee modelos/modelos.json y monta el visor

import { montarVisor } from "./viewer3d.js";

document.getElementById("anio").textContent = new Date().getFullYear();

document.getElementById("botonTema").addEventListener("click", () => {
  const html = document.documentElement;
  const oscuro = html.dataset.theme === "dark";
  if (oscuro) { delete html.dataset.theme; localStorage.setItem("tema", "claro"); }
  else { html.dataset.theme = "dark"; localStorage.setItem("tema", "oscuro"); }
  if (grafica) aplicarTemaGrafica();
});

let grafica = null;

const slug = new URLSearchParams(location.search).get("m");

fetch("modelos/modelos.json")
  .then(r => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  })
  .then(({ modelos }) => {
    const modelo = modelos.find(m => m.slug === slug);
    if (!modelo) throw new Error("el modelo no existe");

    document.title = modelo.titulo + " · Spas Dimitrov";
    document.getElementById("tituloModelo").textContent = modelo.titulo;
    document.getElementById("resumenModelo").textContent = modelo.resumen;
    document.getElementById("fechaModelo").textContent =
      new Date(modelo.fecha + "T12:00:00").toLocaleDateString("es-ES", {
        year: "numeric", month: "long", day: "numeric",
      });
    document.getElementById("datosModelo").innerHTML =
      [modelo.programa, ...(modelo.datos || [])].filter(Boolean)
        .map(d => `<span class="etiqueta">${d}</span>`).join(" ");

    montarVisor(document.getElementById("visorModelo"), {
      src: "modelos/" + modelo.archivo,
      alto: Math.min(560, Math.round(window.innerHeight * 0.6)),
      color: modelo.color,
      autorotar: modelo.autorotar,
      alejar: modelo.alejar,
    });

    if (modelo.simulacion) pintarSimulacion(modelo.simulacion);
  })
  .catch(err => {
    document.getElementById("tituloModelo").textContent = "Modelo no encontrado";
    document.getElementById("visorModelo").outerHTML =
      `<div class="aviso-error">No se pudo cargar el modelo (${err.message}).
       Vuelve al <a href="index.html#modelos">inicio</a>.</div>`;
  });

// Apartado opcional «simulacion»: pieza deformada, curva, resultados y notas
function pintarSimulacion(sim) {
  const seccion = document.getElementById("simulacionModelo");
  const parrafos = (sim.texto || []).map(t => `<p>${t}</p>`).join("");
  const filas = (sim.resultados || [])
    .map(([nombre, valor]) => `<tr><th scope="row">${nombre}</th><td>${valor}</td></tr>`).join("");
  const notas = (sim.notas || []).map(n => `<li>${n}</li>`).join("");
  const leyenda = sim.leyenda ? `
    <div class="leyenda-fem">
      <span>${sim.leyenda.min}</span>
      <span class="barra" style="background: linear-gradient(to right, ${sim.leyenda.colores.join(", ")})"></span>
      <span>${sim.leyenda.max}</span>
    </div>` : "";

  seccion.innerHTML = `
    <h2>${sim.titulo}</h2>
    ${parrafos}
    <div class="visor3d" id="visorSimulacion"></div>
    ${leyenda}
    ${sim.pie ? `<p class="pie-fem">${sim.pie}</p>` : ""}
    ${sim.grafica ? `<div class="grafica-caja"><div class="lienzo"><canvas role="img" aria-label="${sim.grafica.titulo}"></canvas></div></div>` : ""}
    ${filas ? `<table>${filas}</table>` : ""}
    ${notas ? `<h3>Limitaciones</h3><ul>${notas}</ul>` : ""}`;
  seccion.hidden = false;

  montarVisor(document.getElementById("visorSimulacion"), {
    src: "modelos/" + sim.archivo,
    alto: Math.min(460, Math.round(window.innerHeight * 0.55)),
    autorotar: "no",
    alejar: sim.alejar,
  });

  if (sim.grafica && typeof Chart !== "undefined") {
    const g = sim.grafica;
    grafica = new Chart(seccion.querySelector("canvas"), {
      type: "line",
      data: { datasets: [{
        label: g.ejey,
        data: g.puntos.map(([x, y]) => ({ x, y })),
        borderWidth: 2, pointRadius: 2, tension: 0,
      }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: g.titulo, font: { size: 15 } },
          legend: { display: false },
        },
        scales: {
          x: { type: "linear", title: { display: true, text: g.ejex } },
          y: { beginAtZero: true, title: { display: true, text: g.ejey } },
        },
      },
    });
    aplicarTemaGrafica();
  }
}

function aplicarTemaGrafica() {
  const color = nombre => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
  const { options, data } = grafica;
  data.datasets[0].borderColor = data.datasets[0].backgroundColor = color("--acento");
  options.plugins.title.color = color("--texto");
  for (const eje of Object.values(options.scales)) {
    eje.ticks = { ...eje.ticks, color: color("--texto-suave") };
    eje.grid = { ...eje.grid, color: color("--borde") };
    eje.title.color = color("--texto");
  }
  grafica.update();
}
