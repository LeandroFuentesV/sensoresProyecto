let listaCalendarios = [];
let listaCalendariosOriginal = []; 

 
async function iniciarCalendario() {
    const botonGuardar = document.getElementById('btnGuardarRiego');
    botonGuardar.addEventListener('click', guardarNuevoCalendario);
    
     
    configurarFiltros();

    
    await cargarCalendariosDesdeAPI();

    
    mostrarTablaCalendarios();
}

 
function configurarFiltros() {
    const btnFiltrar = document.getElementById('btnFiltrarCalendario');
    const btnLimpiar = document.getElementById('btnLimpiarCalendario');
    
    if (btnFiltrar) {
        btnFiltrar.addEventListener('click', aplicarFiltros);
    }
    
    if (btnLimpiar) {
        btnLimpiar.addEventListener('click', limpiarFiltros);
    }
}

 
function aplicarFiltros() {
    
    const fechaRegistro = document.getElementById('filtroFechaRegistro').value;
    const frecuencia = document.getElementById('filtroFrecuencia').value;
    
    console.log('Aplicando filtros:', {fechaRegistro, frecuencia});
    
     
    if (!fechaRegistro && !frecuencia) {
        listaCalendarios = [...listaCalendariosOriginal];
        mostrarTablaCalendarios();
        mostrarNotificacion('Mostrando todos los calendarios', 'info');
        return;
    }
    
     
    listaCalendarios = listaCalendariosOriginal.filter(calendario => {
        let cumpleFiltro = true;
        
         
        if (fechaRegistro && calendario.fechaRegistro) {
             
            const fechaCalendario = convertirFechaParaComparar(calendario.fechaRegistro);
            if (fechaCalendario !== fechaRegistro) {
                cumpleFiltro = false;
            }
        }
        
         
        if (frecuencia && calendario.frecuenciaHoras) {
            if (calendario.frecuenciaHoras !== parseInt(frecuencia)) {
                cumpleFiltro = false;
            }
        }
        
        return cumpleFiltro;
    });
    
     
    mostrarTablaCalendarios();
    mostrarNotificacion(`Se encontraron ${listaCalendarios.length} calendarios`, 'success');
}

 
function limpiarFiltros() {
    
    document.getElementById('filtroFechaRegistro').value = '';
    document.getElementById('filtroFrecuencia').value = '';
    
    
    listaCalendarios = [...listaCalendariosOriginal];
    
  
    mostrarTablaCalendarios();
    mostrarNotificacion('Filtros limpiados', 'info');
}


function convertirFechaParaComparar(fechaDDMMYYYY) {
    if (!fechaDDMMYYYY) return '';
    const [dia, mes, año] = fechaDDMMYYYY.split('-');
    return `${año}-${mes}-${dia}`;
}


async function cargarCalendariosDesdeAPI() {
    const datos = await listarCalendarios();

    if (datos && datos.length > 0) {
        listaCalendariosOriginal = datos;  
        listaCalendarios = [...datos];    
        console.log('Calendarios cargados:', datos);
    }
}


async function guardarNuevoCalendario() {
     
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    const frecuenciaHora = document.getElementById('frecuenciaHora').value;

     
    if (!fechaDesde || !fechaHasta || !frecuenciaHora) {
        mostrarNotificacion('Por favor completa todos los campos', 'warning');
        return;
    }

     
    if (new Date(fechaDesde) > new Date(fechaHasta)) {
        mostrarNotificacion('La fecha de inicio debe ser antes de la fecha final', 'error');
        return;
    }

     
    const resultado = await crearCalendario(fechaDesde, fechaHasta, frecuenciaHora);

    if (resultado) {
        
        await cargarCalendariosDesdeAPI();

         
        mostrarTablaCalendarios();

         
        document.getElementById('fechaDesde').value = '';
        document.getElementById('fechaHasta').value = '';
        document.getElementById('frecuenciaHora').value = '1';
    }
}

 
function mostrarTablaCalendarios() {
    const tbody = document.getElementById('calendarioTableBody');
    tbody.innerHTML = '';

     
    if (listaCalendarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No hay calendarios programados</td></tr>';
        return;
    }

     
    listaCalendarios.forEach(calendario => {
        const fila = document.createElement('tr');
        const idBoton = 'status-' + calendario.id;
        const checked = calendario.activo ? 'checked' : '';

        fila.innerHTML = `
            <td>${calendario.fechaRegistro || 'N/A'}</td>
            <td>${calendario.fechaInicio || 'N/A'}</td>
            <td>${calendario.fechaFin || 'N/A'}</td>
            <td>${calendario.frecuenciaHoras} ${calendario.frecuenciaHoras == 1 ? 'hora' : 'horas'}</td>
            <td class="td-toggle">
                <div class="status-toggle">
                    <input type="checkbox"
                           id="${idBoton}"
                           class="status-input"
                           ${checked}
                           onchange="cambiarEstadoCalendario(${calendario.id}, this.checked)">
                    <label for="${idBoton}" class="status-label">
                        <span class="status-slider"></span>
                    </label>
                </div>
            </td>
            <td class="td-toggle">
                <button class="btn-eliminar" onclick="eliminarCalendarioUI(${calendario.id})">🗑️</button>
            </td>
        `;

        tbody.appendChild(fila);
    });
}

 
async function cambiarEstadoCalendario(id, nuevoEstado) {
    if (nuevoEstado) {
        await activarCalendario(id);
    } else {
        await desactivarCalendario(id);
    }

    
    await cargarCalendariosDesdeAPI();
    mostrarTablaCalendarios();
}

 
async function eliminarCalendarioUI(id) {
     
    if (confirm('¿Estás seguro de eliminar este calendario?')) {
        const resultado = await eliminarCalendario(id);

        if (resultado) {
            
            await cargarCalendariosDesdeAPI();
            mostrarTablaCalendarios();
        }
    }
}