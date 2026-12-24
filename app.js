// ── Navegación entre secciones ─────────────────────────
const navBtns = document.querySelectorAll(".nav-btn");
const secciones = document.querySelectorAll(".seccion");

function cambiarSeccion(idDestino) {
    navBtns.forEach(btn => {
        btn.classList.toggle("activo", btn.dataset.target === idDestino);
    });
    secciones.forEach(sec => {
        sec.classList.toggle("activa", sec.id === `sec-${idDestino}`);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-target]").forEach(el => {
    el.addEventListener("click", (e) => {
        e.preventDefault();
        cambiarSeccion(el.dataset.target);
    });
});

// ── DX Cluster ─────────────────────────────────────────
const API_URL = "https://leosevilla.es/github/api/spots.php";
const tabla = document.getElementById("tabla-spots");
const badgeEstado = document.getElementById("badge-estado");
const textoEstado = document.getElementById("texto-estado");
const ultimaAct = document.getElementById("ultima-act");
const botonesBanda = document.querySelectorAll(".btn-banda");

const spotsVistos = new Set();
let todosLosSpots = [];
let bandaSeleccionada = "TODAS";

botonesBanda.forEach(boton => {
    boton.addEventListener("click", () => {
        botonesBanda.forEach(b => b.classList.remove("activo"));
        boton.classList.add("activo");
        bandaSeleccionada = boton.dataset.banda;
        renderizarTabla();
    });
});

function renderizarTabla() {
    const filtrados = bandaSeleccionada === "TODAS"
        ? todosLosSpots
        : todosLosSpots.filter(s => s.band && s.band.toLowerCase() === bandaSeleccionada.toLowerCase());

    if (filtrados.length === 0) {
        tabla.innerHTML = `<tr><td colspan="6" class="mensaje-vacio">No hay spots recientes en ${bandaSeleccionada}</td></tr>`;
        return;
    }

    tabla.innerHTML = filtrados.map(spot => `
        <tr>
            <td class="mono">${spot.time_utc}Z</td>
            <td class="mono">${spot.spotter}</td>
            <td class="mono freq">${spot.freq_str}</td>
            <td><span class="tag-banda">${spot.band}</span></td>
            <td class="mono dx-call">${spot.dx_call}</td>
            <td class="comentario">${spot.comentarioLimpio}</td>
        </tr>
    `).join("");
}

async function cargarSpots() {
    try {
        const respuesta = await fetch(`${API_URL}?t=${Date.now()}`);
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);

        const datos = await respuesta.json();
        const listaSpots = datos?.spots?.spots || [];
        let hayNuevos = false;

        for (const spot of [...listaSpots].reverse()) {
            const idUnico = `${spot.ts}_${spot.dx_call}_${spot.spotter}_${spot.freq_str}`;

            if (!spotsVistos.has(idUnico)) {
                spotsVistos.add(idUnico);
                spot.comentarioLimpio = (spot.comment || "").replace(/\u0007/g, "").trim();
                todosLosSpots.unshift(spot);
                hayNuevos = true;
            }
        }

        if (todosLosSpots.length > 100) {
            todosLosSpots = todosLosSpots.slice(0, 100);
        }

        if (hayNuevos) {
            renderizarTabla();
        }

        badgeEstado.classList.remove("error");
        textoEstado.textContent = "Conectado";
        ultimaAct.textContent = new Date().toLocaleTimeString();

    } catch (error) {
        console.error("Fallo al obtener spots:", error);
        badgeEstado.classList.add("error");
        textoEstado.textContent = "Error de conexión";
    }
}

cargarSpots();
setInterval(cargarSpots, 5000);
