// Visor 3D para modelos STL, GLB/GLTF y OBJ, basado en three.js.
// Se usa desde post.js: montarVisor(contenedor, { src, alto, color, autorotar, alejar })

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

export function montarVisor(contenedor, opciones) {
  const alto = opciones.alto || 440;
  contenedor.style.height = alto + "px";

  const estado = document.createElement("div");
  estado.className = "estado";
  estado.textContent = "Cargando modelo 3D…";
  contenedor.appendChild(estado);

  // Carga diferida: el modelo no se descarga hasta que el visor se acerca al
  // viewport. Con un arranque de respaldo por si el observador no dispara
  // (pestañas en segundo plano, visores embebidos…).
  let iniciado = false;
  const arrancar = () => {
    if (iniciado) return;
    iniciado = true;
    observador.disconnect();
    iniciar(contenedor, estado, opciones);
  };
  const observador = new IntersectionObserver((entradas) => {
    if (entradas.some(e => e.isIntersecting)) arrancar();
  }, { rootMargin: "300px" });
  observador.observe(contenedor);
  setTimeout(arrancar, 2500);
}

function iniciar(contenedor, estado, opciones) {
  const escena = new THREE.Scene();

  const camara = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
  const renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  contenedor.appendChild(renderizador.domElement);

  // Iluminación: hemisférica + principal + relleno
  escena.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.1));
  const luzPrincipal = new THREE.DirectionalLight(0xffffff, 1.6);
  luzPrincipal.position.set(1, 1.2, 1.5);
  escena.add(luzPrincipal);
  const luzRelleno = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  luzRelleno.position.set(-1.5, -0.4, -1);
  escena.add(luzRelleno);

  const controles = new OrbitControls(camara, renderizador.domElement);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;

  let autorotar = opciones.autorotar !== "no";
  controles.addEventListener("start", () => { autorotar = false; actualizarBotones(); });

  function ajustarTamano() {
    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    renderizador.setSize(ancho, alto);
  }
  new ResizeObserver(ajustarTamano).observe(contenedor);
  ajustarTamano();

  let posicionInicial = null;

  function encuadrar(objeto) {
    const caja = new THREE.Box3().setFromObject(objeto);
    const centro = caja.getCenter(new THREE.Vector3());
    const tamano = caja.getSize(new THREE.Vector3()).length();
    objeto.position.sub(centro); // centra el modelo en el origen

    // En visores estrechos (móvil) se aleja para que la pieza no se corte
    const distancia = tamano * 0.62 * Math.max(1, 1.35 / camara.aspect) * (opciones.alejar || 1);
    camara.position.set(distancia, distancia * 0.55, distancia);
    camara.near = tamano / 100;
    camara.far = tamano * 10;
    camara.updateProjectionMatrix();
    controles.target.set(0, 0, 0);
    controles.update();
    posicionInicial = camara.position.clone();
  }

  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opciones.color || "#9aa7b8"),
    metalness: 0.35,
    roughness: 0.5,
  });

  const ruta = opciones.src;
  const extension = ruta.split(".").pop().toLowerCase();
  const grupo = new THREE.Group();
  escena.add(grupo);

  function alCargar(objeto) {
    grupo.add(objeto);
    encuadrar(grupo);
    estado.remove();
    agregarControles();
    agregarPista();
  }

  function alFallar(error) {
    console.error("Error cargando modelo:", ruta, error);
    estado.textContent = "No se pudo cargar el modelo (" + ruta.split("/").pop() + ")";
  }

  function alProgresar(evento) {
    if (evento.total) {
      const pct = Math.round(evento.loaded / evento.total * 100);
      estado.textContent = "Cargando modelo 3D… " + pct + " %";
    }
  }

  if (extension === "stl") {
    new STLLoader().load(ruta, (geometria) => {
      geometria.computeVertexNormals();
      alCargar(new THREE.Mesh(geometria, material));
    }, alProgresar, alFallar);
  } else if (extension === "glb" || extension === "gltf") {
    new GLTFLoader().load(ruta, (gltf) => alCargar(gltf.scene), alProgresar, alFallar);
  } else if (extension === "obj") {
    new OBJLoader().load(ruta, (objeto) => {
      objeto.traverse(n => { if (n.isMesh) n.material = material; });
      alCargar(objeto);
    }, alProgresar, alFallar);
  } else {
    estado.textContent = "Formato no soportado: ." + extension + " (usa STL, GLB o OBJ)";
    return;
  }

  // Botones: autorrotación, reencuadre y pantalla completa
  let botonRotar;
  function actualizarBotones() {
    if (botonRotar) botonRotar.classList.toggle("activo", autorotar);
  }

  function agregarControles() {
    const barra = document.createElement("div");
    barra.className = "controles";

    botonRotar = crearBoton("⟳", "Autorrotación", () => {
      autorotar = !autorotar;
      actualizarBotones();
    });
    const botonCentrar = crearBoton("⌖", "Reencuadrar", () => {
      camara.position.copy(posicionInicial);
      controles.target.set(0, 0, 0);
      controles.update();
    });
    const botonPantalla = crearBoton("⛶", "Pantalla completa", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else contenedor.requestFullscreen();
    });

    barra.append(botonRotar, botonCentrar, botonPantalla);
    contenedor.appendChild(barra);
    actualizarBotones();
  }

  function crearBoton(icono, titulo, accion) {
    const b = document.createElement("button");
    b.textContent = icono;
    b.title = titulo;
    b.addEventListener("click", accion);
    return b;
  }

  function agregarPista() {
    const pista = document.createElement("div");
    pista.className = "pista";
    pista.textContent = "Arrastra para rotar · rueda para zoom";
    contenedor.appendChild(pista);
    setTimeout(() => pista.remove(), 6000);
  }

  renderizador.setAnimationLoop(() => {
    if (autorotar) grupo.rotation.y += 0.004;
    controles.update();
    renderizador.render(escena, camara);
  });
}
