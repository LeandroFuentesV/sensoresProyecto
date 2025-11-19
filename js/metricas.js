// ========================================
// MÉTRICAS DE SENSORES
// ========================================
// Este archivo maneja la tabla de temperatura y humedad

// Lista donde guardamos todos los registros de sensores
let listaRegistros = [];

// ========================================
// FUNCIÓN PRINCIPAL - Se ejecuta al cargar la página
// ========================================
function iniciarMetricas() {
    // Cargar los datos de ejemplo
    cargarDatosDePrueba();

    // Mostrar los datos en la tabla
    mostrarTablaMetricas();

    // Actualizar los datos cada 30 segundos
    setInterval(function() {
        cargarDatosDePrueba();
        mostrarTablaMetricas();
    }, 30000); // 30000 milisegundos = 30 segundos
}

// ========================================
// CARGAR DATOS DE PRUEBA
// ========================================
function cargarDatosDePrueba() {
    // LIMPIAR la lista para empezar de nuevo
    listaRegistros = [];

    // CREAR 10 registros de ejemplo
    for (let i = 0; i < 10; i++) {
        // Obtener la hora actual y restarle horas
        const ahora = new Date();
        ahora.setHours(ahora.getHours() - i);

        // Generar temperatura aleatoria entre 20 y 25 grados
        const temperatura = (20 + Math.random() * 5).toFixed(1);

        // Generar humedad aleatoria entre 45% y 60%
        const humedad = (45 + Math.random() * 15).toFixed(1);

        // Obtener la fecha del registro
        const año = ahora.getFullYear();
        const mes = String(ahora.getMonth() + 1).padStart(2, '0');
        const dia = String(ahora.getDate()).padStart(2, '0');
        const fechaRegistro = año + '-' + mes + '-' + dia;

        // Obtener la hora del registro
        const horas = String(ahora.getHours()).padStart(2, '0');
        const minutos = String(ahora.getMinutes()).padStart(2, '0');
        const segundos = String(ahora.getSeconds()).padStart(2, '0');
        const horaRegistro = horas + ':' + minutos + ':' + segundos;

        // CREAR el registro
        const registro = {
            id: i + 1,
            temperatura: temperatura,
            humedad: humedad,
            fechaRegistro: fechaRegistro,
            horaRegistro: horaRegistro
        };

        // AGREGAR el registro a la lista
        listaRegistros.push(registro);
    }
}

// ========================================
// MOSTRAR DATOS EN LA TABLA
// ========================================
function mostrarTablaMetricas() {
    // 1. BUSCAR el cuerpo de la tabla en el HTML
    const tbody = document.getElementById('dataTableBody');

    // Si no existe la tabla, salir
    if (!tbody) return;

    // 2. LIMPIAR la tabla (borrar todo lo que había antes)
    tbody.innerHTML = '';

    // 3. Si NO hay registros, mostrar mensaje
    if (listaRegistros.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">Sin datos disponibles</td>
            </tr>
        `;
        return; // Terminar aquí
    }

    // 4. CREAR una fila para cada registro
    for (let i = 0; i < listaRegistros.length; i++) {
        const registro = listaRegistros[i];

        // Crear la fila (TR = Table Row)
        const fila = document.createElement('tr');

        // LLENAR la fila con las columnas (TD = Table Data)
        fila.innerHTML = `
            <td>${registro.temperatura} °C</td>
            <td>${registro.humedad} %</td>
            <td>${convertirFechaCorta(registro.fechaRegistro)}</td>
            <td>${registro.horaRegistro}</td>
        `;

        // AGREGAR la fila a la tabla
        tbody.appendChild(fila);
    }
}

// ========================================
// FUNCIONES AUXILIARES
// ========================================

// Convertir fecha a formato corto: "19-11-2025"
function convertirFechaCorta(fecha) {
    if (!fecha) return '';

    const partes = fecha.split('-'); // Dividir "2025-11-19"
    const año = partes[0];
    const mes = partes[1];
    const dia = partes[2];

    return dia + '-' + mes + '-' + año;
}
