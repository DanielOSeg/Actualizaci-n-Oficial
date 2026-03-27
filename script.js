// Inicializamos la librería de mapas mentales
mermaid.initialize({ 
    startOnLoad: false, 
    theme: 'base',
    flowchart: { useMaxWidth: false } 
});

const menuContainer = document.getElementById('menu-temas');
const heroBanner = document.getElementById('hero-banner');

init();

function init() {
    generarMenu();
    cargarTema(0);
}

function generarMenu() {
    menuContainer.innerHTML = "";
    baseDeDatos.forEach((tema, index) => {
        const btn = document.createElement('button');
        btn.className = 'tema-btn';
        if(index === 0) btn.classList.add('active');
        btn.innerHTML = `<span class="tema-num">${index+1}</span> <span>${tema.titulo}</span>`;
        btn.onclick = () => {
            document.querySelectorAll('.tema-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            cargarTema(index);
        };
        menuContainer.appendChild(btn);
    });
}

function cargarTema(index) {
    const tema = baseDeDatos[index];
    
    // Cargar Cabecera
    document.getElementById('num-tema-badge').innerText = index + 1;
    document.getElementById('titulo-tema-grande').innerText = tema.titulo;
    document.getElementById('subtitulo-tema').innerText = tema.subtitulo;
    if(tema.imagen) {
        heroBanner.style.backgroundImage = `url('${tema.imagen}')`;
    }

    // Cargar Teoría y Esquemas
    document.getElementById('tab-teoria').innerHTML = marked.parse(tema.teoria || "No hay teoría.");
    document.getElementById('tab-esquemas').innerHTML = tema.esquemasHTML || "<p>No hay esquemas disponibles.</p>";
    
    // --- NUEVA LÓGICA DE MAPAS ---
    const contenedorMapas = document.getElementById('tab-mapas');
    if (tema.mapaMental) {
        // Guardamos el código limpio de NotebookLM pero NO lo dibujamos todavía
        contenedorMapas.innerHTML = `<div class="mermaid">${tema.mapaMental.trim()}</div>`;
        // Le ponemos una "etiqueta" avisando de que aún no está procesado
        contenedorMapas.dataset.procesado = "false"; 
    } else {
        contenedorMapas.innerHTML = "<p>No hay mapa mental para este tema.</p>";
        contenedorMapas.dataset.procesado = "true";
    }

    // Cargar Test
    renderizarTest(tema.test);

    // Volver siempre a la pestaña de Teoría al cambiar de tema
    cambiarPestana('teoria');
}

// FUNCIÓN DE PESTAÑAS
function cambiarPestana(tabName) {
    // 1. Apagamos todas las pestañas
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    // 2. Encendemos la que toca
    const contentDiv = document.getElementById('tab-' + tabName);
    const botonActivo = document.getElementById('btn-' + tabName);

    if(contentDiv) contentDiv.classList.add('active');
    if(botonActivo) botonActivo.classList.add('active');

    // --- EL TRUCO DEL MAPA MENTAL ---
    // Si la pestaña pulsada es 'mapas' y no se ha dibujado aún...
    if (tabName === 'mapas') {
        const contenedorMapas = document.getElementById('tab-mapas');
        if (contenedorMapas && contenedorMapas.dataset.procesado === "false") {
            // Le damos 50 milisegundos para que el navegador la haga visible del todo y lo dibujamos
            setTimeout(() => {
                mermaid.init(undefined, document.querySelectorAll('#tab-mapas .mermaid'));
            }, 50);
            // Lo marcamos como dibujado para que no vuelva a cargar si cambiamos de pestaña y volvemos
            contenedorMapas.dataset.procesado = "true"; 
        }
    }
}

// Conectamos los clics de forma segura
document.querySelectorAll('.tab-btn').forEach(boton => {
    boton.addEventListener('click', function() {
        const nombrePestana = this.id.split('-')[1];
        cambiarPestana(nombrePestana);
    });
});

function renderizarTest(preguntas) {
    const container = document.getElementById('lista-preguntas');
    container.innerHTML = "";
    if(!preguntas || preguntas.length === 0) {
        container.innerHTML = "<p>No hay preguntas.</p>";
        return;
    }

    preguntas.forEach((p, index) => {
        let opciones = "";
        p.opciones.forEach((op, i) => {
            opciones += `<div class="opcion-item" onclick="verificarRespuesta(this, ${i}, ${p.correcta}, 'exp-${index}')">${op}</div>`;
        });

        const html = `
            <div style="margin-bottom:30px">
                <h4 style="margin-bottom:10px">${index+1}. ${p.pregunta}</h4>
                ${opciones}
                <div id="exp-${index}" style="display:none; margin-top:10px; background:#eff6ff; padding:10px; border-radius:8px; color:#1e40af">
                    💡 ${p.explicacion}
                </div>
            </div>
        `;
        container.innerHTML += html;
    });
}

window.verificarRespuesta = function(div, seleccion, correcta, idExp) {
    div.parentElement.childNodes.forEach(child => {
        if(child.style) child.style.pointerEvents = "none";
    });
    if(seleccion === correcta) {
        div.style.background = "#dcfce7";
        div.style.borderColor = "#16a34a";
    } else {
        div.style.background = "#fee2e2";
        div.style.borderColor = "#ef4444";
    }
    document.getElementById(idExp).style.display = "block";
}