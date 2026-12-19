// Página principal: pinta el grid de proyectos desde posts/posts.json

document.getElementById("anio").textContent = new Date().getFullYear();

// Toggle de tema claro/oscuro
document.getElementById("botonTema").addEventListener("click", () => {
  const html = document.documentElement;
  const oscuro = html.dataset.theme === "dark";
  if (oscuro) { delete html.dataset.theme; localStorage.setItem("tema", "claro"); }
  else { html.dataset.theme = "dark"; localStorage.setItem("tema", "oscuro"); }
});

function formatearFecha(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("es-ES", {
    year: "numeric", month: "long", day: "numeric",
  });
}

fetch("posts/posts.json")
  .then(r => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  })
  .then(datos => {
    const grid = document.getElementById("gridProyectos");
    const posts = datos.posts.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));

    for (const post of posts) {
      const tarjeta = document.createElement("a");
      tarjeta.className = "tarjeta";
      tarjeta.href = "post.html?p=" + encodeURIComponent(post.slug);

      const etiquetas = (post.etiquetas || [])
        .map(e => `<span class="etiqueta">${e}</span>`).join("");

      tarjeta.innerHTML = `
        <div class="portada">
          <img src="posts/${post.slug}/${post.portada}" alt="${post.titulo}" loading="lazy">
        </div>
        <div class="cuerpo">
          <h3>${post.titulo}</h3>
          <span class="fecha">${formatearFecha(post.fecha)}</span>
          <p class="resumen">${post.resumen}</p>
          <div class="etiquetas">${etiquetas}</div>
        </div>`;
      grid.appendChild(tarjeta);
    }
  })
  .catch(err => {
    document.getElementById("gridProyectos").innerHTML =
      `<div class="aviso-error">No se pudieron cargar los proyectos (${err.message}).
       Abre el portfolio con <code>servidor.bat</code> — con doble clic en index.html
       el navegador bloquea la carga de archivos.</div>`;
  });

// Modelos 3D sueltos (piezas sin memoria), desde modelos/modelos.json.
// Si no hay ninguno, la sección se queda oculta.
fetch("modelos/modelos.json")
  .then(r => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  })
  .then(datos => {
    const modelos = datos.modelos.slice().sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (!modelos.length) return;
    const grid = document.getElementById("gridModelos");

    for (const modelo of modelos) {
      const tarjeta = document.createElement("a");
      tarjeta.className = "tarjeta tarjeta-modelo";
      tarjeta.href = "modelo.html?m=" + encodeURIComponent(modelo.slug);

      const etiquetas = [modelo.programa, ...(modelo.datos || [])].filter(Boolean)
        .map(e => `<span class="etiqueta">${e}</span>`).join("");

      tarjeta.innerHTML = `
        <div class="portada">
          <img src="modelos/${modelo.portada}" alt="${modelo.titulo}" loading="lazy">
        </div>
        <div class="cuerpo">
          <h3>${modelo.titulo}</h3>
          <div class="etiquetas">${etiquetas}</div>
        </div>`;
      grid.appendChild(tarjeta);
    }
    document.getElementById("modelos").hidden = false;
    // La sección aparece tarde: si se llega con #modelos, baja hasta ella
    if (location.hash === "#modelos") document.getElementById("modelos").scrollIntoView();
  })
  .catch(err => console.error("No se pudieron cargar los modelos 3D:", err));
