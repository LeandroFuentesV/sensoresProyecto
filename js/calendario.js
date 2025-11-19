
let listaCalendarios = [];


// mostrar datos al cargar la pagina
function iniciarCalendario() {
    
    const botonGuardar = document.getElementById('btnGuardarRiego');
    botonGuardar.addEventListener('click', guardarNuevoCalendario);

    
    mostrarTablaCalendarios();
}


// guardar nuevo registro
function guardarNuevoCalendario() {
    
    const fechaDesde = document.getElementById('fechaDesde').value;
    const fechaHasta = document.getElementById('fechaHasta').value;
    const frecuenciaHora = document.getElementById('frecuenciaHora').value;

    
    if (!fechaDesde || !fechaHasta || !frecuenciaHora) {
        mostrarNotificacion('Por favor completa todos los campos', 'warning');
        return; 
    }

    // validacion de fechas
    const fechaInicio = new Date(fechaDesde);
    const fechaFin = new Date(fechaHasta);

    if (fechaInicio > fechaFin) {
        mostrarNotificacion('La fecha de inicio debe ser antes de la fecha final', 'error');
        return; 
    }

    // encadenanamiento valor + hora(s)
    let textoFrecuencia = frecuenciaHora + ' hora';
    if (frecuenciaHora > 1) {
        textoFrecuencia = frecuenciaHora + ' horas';
    }

    // nuevo calendario
    const nuevoCalendario = {
        id: Date.now(), 
        fechaRegistro: obtenerFechaHoy(),
        fechaDesde: fechaDesde,
        fechaHasta: fechaHasta,
        frecuencia: textoFrecuencia,
        activo: true 
    };
 
    listaCalendarios.push(nuevoCalendario);

     
    mostrarTablaCalendarios();

    
    limpiarFormularioCalendario();

     
    mostrarNotificacion('✓ Calendario guardado exitosamente', 'success');
}

// mostrar calendarios en la tabla
function mostrarTablaCalendarios() {
     
    const tbody = document.getElementById('calendarioTableBody');


    tbody.innerHTML = '';

    
    if (listaCalendarios.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">No hay calendarios programados</td>
            </tr>
        `;
        return;
    }

    // crear una fila por cada calendario
    for (let i = 0; i < listaCalendarios.length; i++) {
        const calendario = listaCalendarios[i];

         
        const fila = document.createElement('tr');

        // id para el boton on/off
        const idBoton = 'status-' + calendario.id;

        // ver si esta encendido 
        let checkedTexto = '';
        if (calendario.activo === true) {
            checkedTexto = 'checked';
        }

        // llenar la fila 
        fila.innerHTML = `
            <td>${convertirFechaLarga(calendario.fechaRegistro)}</td>
            <td>${convertirFechaCorta(calendario.fechaDesde)}</td>
            <td>${convertirFechaCorta(calendario.fechaHasta)}</td>
            <td>${calendario.frecuencia}</td>
            <td class="td-toggle">
                <div class="status-toggle">
                    <input type="checkbox" id="${idBoton}" class="status-input" ${checkedTexto}>
                    <label for="${idBoton}" class="status-label">
                        <span class="status-slider"></span>
                    </label>
                </div>
            </td>
            <td class="td-toggle">
            </td>
        `;

        
        tbody.appendChild(fila);
    }
}

 
function limpiarFormularioCalendario() {
    document.getElementById('fechaDesde').value = '';
    document.getElementById('fechaHasta').value = '';
    document.getElementById('frecuenciaHora').value = '1';
}

// obtener fecha de hoy
function obtenerFechaHoy() {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = hoy.getMonth() + 1;
    const dia = hoy.getDate();

    // agregar cero si es menor a 10 (ejemplo: 5 -> 05)
    let mesTexto = mes.toString();
    if (mes < 10) {
        mesTexto = '0' + mes;
    }

    let diaTexto = dia.toString();
    if (dia < 10) {
        diaTexto = '0' + dia;
    }

    return año + '-' + mesTexto + '-' + diaTexto;
}

// convertir fecha a texto  
function convertirFechaLarga(fecha) {
    if (!fecha) return '';

    // separar la fecha  
    const partes = fecha.split('-');
    const año = partes[0];
    const mes = partes[1];
    const dia = partes[2];

    
    const meses = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];

    // convertir numero de mes a nombre  
    const numeroMes = parseInt(mes);
    const nombreMes = meses[numeroMes - 1];

    return dia + ' de ' + nombreMes + ' ' + año;
}

// convertir fecha a formato corto 
function convertirFechaCorta(fecha) {
    if (!fecha) return '';

    // separar la fecha   
    const partes = fecha.split('-');
    const año = partes[0];
    const mes = partes[1];
    const dia = partes[2];

    return dia + '-' + mes + '-' + año;
}
