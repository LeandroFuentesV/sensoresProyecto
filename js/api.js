// gestionar todas las llamadas a la API
const API = {
    // Método genérico para hacer peticiones
    async request(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const config = { ...defaultOptions, ...options };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error en la petición:', error);
            throw error;
        }
    },

    // ===== CALENDARIO =====  
    async obtenerCalendarios() {
        return await this.request(getApiUrl('CALENDARIO')); 
    },

    async crearCalendario(datos) {
        return await this.request(getApiUrl('CALENDARIO'), {
            method: 'POST',
            body: JSON.stringify(datos)
        });
    },

    async actualizarCalendario(id, datos) {
        return await this.request(`${getApiUrl('CALENDARIO')}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(datos)
        });
    },

    async eliminarCalendario(id) {
        return await this.request(`${getApiUrl('CALENDARIO')}/${id}`, {
            method: 'DELETE'
        });
    },

    // ===== MÉTRICAS =====
    async obtenerMetricas(filtros = {}) {
        const params = new URLSearchParams(filtros);
        return await this.request(`${getApiUrl('METRICAS')}?${params}`);
    },

    async obtenerMetricasHistoricas(fechaInicio, fechaFin) {
        const params = new URLSearchParams({
            fechaInicio,
            fechaFin
        });
        return await this.request(`${getApiUrl('METRICAS')}/historico?${params}`);
    },

    // ===== SENSORES =====
    async obtenerEstadoSensores() {
        return await this.request(getApiUrl('SENSORES'));
    },

    async sincronizarSensores(estado) {
        return await this.request(`${getApiUrl('SENSORES')}/sincronizar`, {
            method: 'POST',
            body: JSON.stringify({ activo: estado })
        });
    },

    async obtenerDatosSensor(tipo) {
        return await this.request(`${getApiUrl('SENSORES')}/${tipo}`);
    },

    // ===== REGISTROS =====
    async obtenerRegistros(params = {}) {
        const queryParams = new URLSearchParams(params);
        return await this.request(`${getApiUrl('REGISTROS')}?${queryParams}`);
    },

    async crearRegistro(datos) {
        return await this.request(getApiUrl('REGISTROS'), {
            method: 'POST',
            body: JSON.stringify(datos)
        });
    }
};

// Función auxiliar para manejar errores de API
function handleApiError(error, mensaje = 'Error al conectar con el servidor') {
    console.error(mensaje, error);
    showNotification(mensaje, 'error');
    
    // En desarrollo, si el servidor no está disponible, usar datos de prueba
    if (error.message.includes('Failed to fetch')) {
        console.warn('Usando datos de prueba - servidor no disponible');
        return null;
    }
}
