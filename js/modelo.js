// Página de un modelo 3D suelto: lee modelos/modelos.json y monta el visor

import { montarVisor } from "./viewer3d.js";

document.getElementById("anio").textContent = new Date().getFullYear();

document.getElementById("botonTema").addEventListener("click", () => {
  const html = document.documentElement;
  const oscuro = html.dataset.theme === "dark";
  if (oscuro) { delete html.dataset.theme; localStorage.setItem("tema", "claro"); }
  else { html.dataset.theme = "dark"; localStorage.setItem("tema", "oscuro"); }
});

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
    });
  })
  .catch(err => {
    document.getElementById("tituloModelo").textContent = "Modelo no encontrado";
    document.getElementById("visorModelo").outerHTML =
      `<div class="aviso-error">No se pudo cargar el modelo (${err.message}).
       Vuelve al <a href="index.html#modelos">inicio</a>.</div>`;
  });
