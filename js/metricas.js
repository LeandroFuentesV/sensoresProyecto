
let listaRegistros = [];

 
async function iniciarMetricas() {
    await cargarDatosReales();
    
    mostrarTablaMetricas();

    setInterval(async function () {
        await cargarDatosReales();
        mostrarTablaMetricas();
    }, 30000);  
}


async function cargarDatosReales() {

    const datos = await obtenerUltimasLecturas();

    if (datos && datos.length > 0) {
        listaRegistros = datos;
        console.log('Datos de sensores cargados:', datos.length, 'registros');
    } else {
        console.log('No se pudieron cargar datos de la API');
    }
}

 
function mostrarTablaMetricas() {
    const tbody = document.getElementById('dataTableBody');

    if (!tbody) return;

   
    tbody.innerHTML = '';

    
    if (listaRegistros.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">Sin datos disponibles</td>
            </tr>
        `;
        
        actualizarGraficos(null);
        return;
    }

     
    listaRegistros.forEach(registro => {
        const fila = document.createElement('tr');

        fila.innerHTML = `
            <td>${registro.temperatura} °C</td>
            <td>${registro.humedad} %</td>
            <td>${registro.fecha || 'N/A'}</td>
            <td>${registro.hora || 'N/A'}</td>
        `;

        tbody.appendChild(fila);
    });

     
    actualizarGraficos(listaRegistros[0]);
}

 
function actualizarGraficos(ultimoRegistro) {
    const tempChart = document.getElementById('tempChart');
    const humidityChart = document.getElementById('humidityChart');

    if (ultimoRegistro) {
        if (tempChart) tempChart.textContent = ultimoRegistro.temperatura + '°C';
        if (humidityChart) humidityChart.textContent = ultimoRegistro.humedad + '%';
    } else {
        if (tempChart) tempChart.textContent = '--°C';
        if (humidityChart) humidityChart.textContent = '--%';
    }
}