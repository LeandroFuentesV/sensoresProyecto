
const API_URL = 'http://20.171.31.1:8080/api';

function convertirFormatoFecha(fechaISO) {
    if (!fechaISO) return '';
    const [año, mes, dia] = fechaISO.split('-');
    return `${dia}-${mes}-${año}`;
}

async function obtenerUltimasLecturas() {
    try {
        const response = await fetch(`${API_URL}/sensores/latest`);

        if (!response.ok) {
            throw new Error('Error al obtener lecturas');
        }

        const datos = await response.json();
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al cargar los datos de sensores', 'error');
        return [];
    }
}

/**
 * Obtener historial completo de sensores
 */
async function obtenerHistorialCompleto() {
    try {
        const response = await fetch(`${API_URL}/sensores/historial`);

        if (!response.ok) {
            throw new Error('Error al obtener historial');
        }

        const datos = await response.json();
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al cargar el historial', 'error');
        return [];
    }
}


async function registrarLectura(temperatura, humedad) {
    try {
        const response = await fetch(`${API_URL}/sensores/registrar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                temperatura: temperatura,
                humedad: humedad
            })
        });

        if (!response.ok) {
            throw new Error('Error al registrar lectura');
        }

        const datos = await response.json();
        mostrarNotificacion('✓ Lectura registrada exitosamente', 'success');
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al registrar la lectura', 'error');
        return null;
    }
}


async function crearCalendario(fechaInicio, fechaFin, frecuenciaHoras) {
    try {
        
        const fechaInicioFormateada = convertirFormatoFecha(fechaInicio);
        const fechaFinFormateada = convertirFormatoFecha(fechaFin);
        
        
        const response = await fetch(`${API_URL}/calendario/crear`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                fechaInicio: fechaInicioFormateada,
                fechaFin: fechaFinFormateada,
                frecuenciaHoras: parseInt(frecuenciaHoras),
                activo: true
            })
        });

        if (!response.ok) {
            throw new Error('Error al crear calendario');
        }

        const datos = await response.json();
        mostrarNotificacion('✓ Calendario creado exitosamente', 'success');
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al crear el calendario', 'error');
        return null;
    }
}

/**
 * Obtener lista de todos los calendarios
 */
async function listarCalendarios() {
    try {
        const response = await fetch(`${API_URL}/calendario/listar`);

        if (!response.ok) {
            throw new Error('Error al listar calendarios');
        }

        const datos = await response.json();
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al cargar los calendarios', 'error');
        return [];
    }
}


async function filtrarCalendarios(inicio, fin) {
    try {
        const response = await fetch(
            `${API_URL}/calendario/filtrar?inicio=${inicio}&fin=${fin}`
        );

        if (!response.ok) {
            throw new Error('Error al filtrar calendarios');
        }

        const datos = await response.json();
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al filtrar los calendarios', 'error');
        return [];
    }
}


async function actualizarCalendario(id, datos) {
    try {
        const response = await fetch(`${API_URL}/calendario/actualizar/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        });

        if (!response.ok) {
            throw new Error('Error al actualizar calendario');
        }

        const resultado = await response.json();
        mostrarNotificacion('✓ Calendario actualizado exitosamente', 'success');
        return resultado;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al actualizar el calendario', 'error');
        return null;
    }
}


async function activarCalendario(id) {
    try {
        const response = await fetch(`${API_URL}/calendario/activar/${id}`, {
            method: 'PUT'
        });

        if (!response.ok) {
            throw new Error('Error al activar calendario');
        }

        const datos = await response.json();
        mostrarNotificacion('✓ Calendario activado', 'success');
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al activar el calendario', 'error');
        return null;
    }
}


async function desactivarCalendario(id) {
    try {
        const response = await fetch(`${API_URL}/calendario/desactivar/${id}`, {
            method: 'PUT'
        });

        if (!response.ok) {
            throw new Error('Error al desactivar calendario');
        }

        const datos = await response.json();
        mostrarNotificacion('Calendario desactivado', 'info');
        return datos;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al desactivar el calendario', 'error');
        return null;
    }
}


async function eliminarCalendario(id) {
    try {
        const response = await fetch(`${API_URL}/calendario/eliminar/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Error al eliminar calendario');
        }

        mostrarNotificacion('✓ Calendario eliminado exitosamente', 'success');
        return true;
    } catch (error) {
        console.error('Error:', error);
        mostrarNotificacion('Error al eliminar el calendario', 'error');
        return false;
    }
}