document.addEventListener("DOMContentLoaded", function(){
    const map = L.map('map').setView([20.67, -103.35], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    L.control.scale().addTo(map);
    let ubicacionSeleccionada = null;
    let marcadorSeleccionado = null;
    let reportes = [];
    let siguienteId = 1;
    const formulario = document.getElementById("formulario");
    const lista = document.getElementById("listaReportes");
    const totalReportes = document.getElementById("totalReportes");
    const reportesAltos = document.getElementById("reportesAltos");
    const reportesBajos = document.getElementById("reportesBajos");
    map.on('click', function(e){
        ubicacionSeleccionada = e.latlng;
        if(marcadorSeleccionado){
            map.removeLayer(marcadorSeleccionado);
        }
        marcadorSeleccionado = L.marker(e.latlng).addTo(map);
        marcadorSeleccionado.bindPopup("Ubicacion Seleccionada");
        marcadorSeleccionado.openPopup();
    });
    function obtenerColor(prioridad){
        if(prioridad === "Alta"){
            return "red";
        }
        if(prioridad === "Media"){
            return "orange";
        }
        return "green";
    }
    function actualizarEstadisticas(){
        totalReportes.textContent = reportes.length;
        reportesAltos.textContent =
            reportes.filter(r => r.prioridad === "Alta").length;
        reportesBajos.textContent =
            reportes.filter(r => r.prioridad === "Baja").length;
    }
    formulario.addEventListener("submit", function(e){
        e.preventDefault();
        console.log("El formulario esta intentando enviarse");
        const calle = document.getElementById("calle").value.trim();
        const descripcion = document.getElementById("descripcion").value.trim();
        const prioridad = document.getElementById("prioridad").value;
        const archivo = document.getElementById("foto").files[0];
        if(!ubicacionSeleccionada){
            alert("Primero selecciona una ubicacion en el mapa.");
            return;
        }
        if(archivo && !archivo.type.startsWith("image/")){
            alert("Selecciona un archivo de imagen valido.");
            return;
        }
        if(archivo && archivo.size > 5 * 1024 * 1024){
            alert("La fotografia debe pesar menos de 5 MB.");
            return;
        }
        const nuevoReporte = {
            id: siguienteId++,
            calle: calle,
            descripcion: descripcion,
            prioridad: prioridad,
            ubicacion: ubicacionSeleccionada,
            foto: archivo ? URL.createObjectURL(archivo) : null,
            marcador: null
        };
        const color = obtenerColor(prioridad);
        const marcador = L.circleMarker(ubicacionSeleccionada, {
            radius: 10,
            color: color,
            fillColor: color,
            fillOpacity: 0.8,
            weight: 2
        }).addTo(map);
        nuevoReporte.marcador = marcador;
        const contenido = document.createElement("div");
        const titulo = document.createElement("h3");
        titulo.textContent = calle;
        const texto = document.createElement("p");
        texto.textContent = descripcion;
        const nivel = document.createElement("p");
        nivel.textContent = "Prioridad: " + prioridad;
        contenido.append(titulo, texto, nivel);
        if(nuevoReporte.foto){
            const imagen = document.createElement("img");
            imagen.src = nuevoReporte.foto;
            imagen.style.width = "150px";
            imagen.style.margin = "8px";
            contenido.appendChild(imagen);
        }
        marcador.bindPopup(contenido);
        reportes.push(nuevoReporte);
        mostrarReportes();
        actualizarEstadisticas();
        map.setView(ubicacionSeleccionada, 15);
        if(marcadorSeleccionado){
            map.removeLayer(marcadorSeleccionado);
        }
        marcadorSeleccionado = null;
        ubicacionSeleccionada = null;
        formulario.reset();
        alert("¡Reporte registrado correctamente!");
    });
    function mostrarReportes(){
        lista.innerHTML = "";
        if(reportes.length === 0){
            lista.textContent = "No hay reportes registrados todavia.";
            return;
        }
        reportes.forEach(function(reporte){
            const tarjeta = document.createElement("div");
            tarjeta.className = "reporte";
            const titulo = document.createElement("h3");
            titulo.textContent = reporte.calle;
            const descripcion = document.createElement("p");
            descripcion.textContent = reporte.descripcion;
            const nivel = document.createElement("span");
            nivel.className = "Prioridad" + reporte.prioridad;
            nivel.textContent = "Prioridad: " + reporte.prioridad;
            tarjeta.append(titulo, descripcion, nivel);
            if(reporte.foto){
                const imagen = document.createElement("img");
                imagen.src = reporte.foto;
                imagen.className = "foto-reporte";
                tarjeta.appendChild(imagen);
            }
            const botonVer = document.createElement("button");
            botonVer.textContent = "Ver ubicacion";
            botonVer.style.background = "#2563eb";
            botonVer.style.color = "white";
            botonVer.style.marginTop = "8px";
            botonVer.style.marginRight = "8px";
            botonVer.addEventListener("click", function(){
                map.setView(reporte.ubicacion, 16);
                reporte.marcador.openPopup();
            });
            const botonEliminar = document.createElement("button");
            botonEliminar.textContent = "Eliminar";
            botonEliminar.className = "btn-eliminar";
            botonEliminar.addEventListener("click", function(){
                const confirmar = confirm("¿Deseas eliminar este reporte?");
                if(!confirmar) return;
                map.removeLayer(reporte.marcador);
                if(reporte.foto){
                    URL.revokeObjectURL(reporte.foto);
                }
                reportes = reportes.filter(r => r.id !== reporte.id);
                mostrarReportes();
                actualizarEstadisticas();
            });
            tarjeta.append(botonVer, botonEliminar);
            lista.appendChild(tarjeta);
        });
    }
    actualizarEstadisticas();
});
