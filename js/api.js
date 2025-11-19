// ========================================
// MÓDULO DE API - SIMPLIFICADO
// ========================================
// Este archivo maneja las conexiones con el servidor backend
// Por ahora está preparado pero usa datos de prueba

const API = {
    // Método genérico para hacer peticiones HTTP
    async request(url, opciones = {}) {
        const opcionesPorDefecto = {
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const configuracion = { ...opcionesPorDefecto, ...opciones };

        try {
            const respuesta = await fetch(url, configuracion);

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            return await respuesta.json();

        } catch (error) {
            console.error('Error en la petición:', error);
            throw error;
        }
    },

    // ===== CALENDARIO =====
    async obtenerCalendarios() {
        // Por ahora retornamos null para usar datos de prueba
        // Cuando tengas backend, descomenta la siguiente línea:
        // return await this.request(getApiUrl('CALENDARIO'));
        return null;
    },

    async crearCalendario(datos) {
        // Por ahora retornamos true (simular éxito)
        // Cuando tengas backend, descomenta:
        // return await this.request(getApiUrl('CALENDARIO'), {
        //     method: 'POST',
        //     body: JSON.stringify(datos)
        // });
        console.log('Calendario creado (modo prueba):', datos);
        return true;
    },

    // ===== MÉTRICAS =====
    async obtenerMetricas(filtros = {}) {
        // Por ahora retornamos null para usar datos de prueba
        // Cuando tengas backend, descomenta:
        // const params = new URLSearchParams(filtros);
        // return await this.request(`${getApiUrl('METRICAS')}?${params}`);
        return null;
    },

    // ===== SENSORES =====
    async sincronizarSensores(estado) {
        // Por ahora solo mostramos en consola
        // Cuando tengas backend, descomenta:
        // return await this.request(`${getApiUrl('SENSORES')}/sincronizar`, {
        //     method: 'POST',
        //     body: JSON.stringify({ activo: estado })
        // });
        console.log('Sensores sincronizados (modo prueba):', estado);
        return { exito: true };
    },

    async obtenerDatosSensor(tipo) {
        // Por ahora retornamos null para usar simulación
        // Cuando tengas backend, descomenta:
        // return await this.request(`${getApiUrl('SENSORES')}/${tipo}`);
        return null;
    }
};

// Función para manejar errores de API
// Esta función ya no es tan necesaria porque ahora siempre usamos datos de prueba
function handleApiError(error, mensaje = 'Error al conectar con el servidor') {
    console.error(mensaje, error);
    mostrarNotificacion(mensaje, 'error');
}
