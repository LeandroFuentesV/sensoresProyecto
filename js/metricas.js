// Módulo para gestionar métricas y registros
const Metricas = {
    registros: [],

    // Inicializar módulo
    async init() {
        await this.cargarRegistros();
        this.iniciarActualizacionAutomatica();
    },

    // Cargar registros desde la API
    async cargarRegistros() {
        try {
            const data = await API.obtenerRegistros();
            this.registros = data || this.getMockRegistros();
            this.renderTabla();
        } catch (error) {
            handleApiError(error, 'Error al cargar registros');
            this.registros = this.getMockRegistros();
            this.renderTabla();
        }
    },

    // Datos de prueba
    getMockRegistros() {
        return [
            {
                id: 1,
                usuario: 'Admin',
                horas: '08:00 - 20:00',
                frecuencia: '1 hora',
                estado: 'activo'
            },
            {
                id: 2,
                usuario: 'Sistema',
                horas: '00:00 - 23:59',
                frecuencia: '30 min',
                estado: 'activo'
            },
            {
                id: 3,
                usuario: 'Usuario1',
                horas: '09:00 - 18:00',
                frecuencia: '2 horas',
                estado: 'pendiente'
            }
        ];
    },

    // Renderizar tabla de registros
    renderTabla() {
        const tbody = document.getElementById('dataTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.registros.forEach(registro => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${registro.usuario}</td>
                <td>${registro.horas}</td>
                <td>${registro.frecuencia}</td>
                <td><span class="status-badge status-${registro.estado}">${this.capitalizar(registro.estado)}</span></td>
            `;
            tbody.appendChild(row);
        });
    },

    // Capitalizar primera letra
    capitalizar(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    // Iniciar actualización automática
    iniciarActualizacionAutomatica() {
        // Actualizar cada 30 segundos
        setInterval(() => {
            this.cargarRegistros();
        }, 30000);
    },

    // Obtener estadísticas
    obtenerEstadisticas() {
        const total = this.registros.length;
        const activos = this.registros.filter(r => r.estado === 'activo').length;
        const pendientes = this.registros.filter(r => r.estado === 'pendiente').length;

        return {
            total,
            activos,
            pendientes,
            porcentajeActivos: total > 0 ? (activos / total * 100).toFixed(1) : 0
        };
    },

    // Exportar datos a CSV
    exportarCSV() {
        const csvContent = this.convertirACSV();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `metricas_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('✓ Datos exportados exitosamente', 'success');
    },

    // Convertir datos a formato CSV
    convertirACSV() {
        const headers = ['Usuario', 'Horas', 'Frecuencia', 'Estado'];
        const rows = this.registros.map(r => 
            [r.usuario, r.horas, r.frecuencia, r.estado].join(',')
        );
        
        return [headers.join(','), ...rows].join('\n');
    },

    // Filtrar registros por fecha
    async filtrarPorFecha(fechaInicio, fechaFin) {
        try {
            const data = await API.obtenerMetricasHistoricas(fechaInicio, fechaFin);
            this.registros = data || [];
            this.renderTabla();
            showNotification('Filtro aplicado', 'success');
        } catch (error) {
            handleApiError(error, 'Error al filtrar registros');
        }
    },

    // Crear nuevo registro
    async crearRegistro(datos) {
        try {
            const resultado = await API.crearRegistro(datos);
            
            if (resultado) {
                showNotification('✓ Registro creado exitosamente', 'success');
                await this.cargarRegistros();
                return true;
            }
        } catch (error) {
            handleApiError(error, 'Error al crear registro');
            return false;
        }
    },

    // Análisis de datos
    analizarCondiciones() {
        // Obtener datos de los gráficos
        const tempData = Charts.tempData;
        const humidityData = Charts.humidityData;

        if (tempData.length === 0 || humidityData.length === 0) {
            return null;
        }

        // Calcular promedios
        const avgTemp = tempData.reduce((a, b) => a + b, 0) / tempData.length;
        const avgHumidity = humidityData.reduce((a, b) => a + b, 0) / humidityData.length;

        // Calcular desviación estándar
        const stdTemp = Math.sqrt(
            tempData.reduce((sq, n) => sq + Math.pow(n - avgTemp, 2), 0) / tempData.length
        );
        const stdHumidity = Math.sqrt(
            humidityData.reduce((sq, n) => sq + Math.pow(n - avgHumidity, 2), 0) / humidityData.length
        );

        // Verificar si está en rango óptimo
        const tempOptimal = avgTemp >= CONFIG.OPTIMAL_TEMP.min && 
                           avgTemp <= CONFIG.OPTIMAL_TEMP.max;
        const humidityOptimal = avgHumidity >= CONFIG.OPTIMAL_HUMIDITY.min && 
                               avgHumidity <= CONFIG.OPTIMAL_HUMIDITY.max;

        return {
            temperatura: {
                promedio: avgTemp.toFixed(1),
                desviacion: stdTemp.toFixed(1),
                optimo: tempOptimal,
                min: Math.min(...tempData).toFixed(1),
                max: Math.max(...tempData).toFixed(1)
            },
            humedad: {
                promedio: avgHumidity.toFixed(1),
                desviacion: stdHumidity.toFixed(1),
                optimo: humidityOptimal,
                min: Math.min(...humidityData).toFixed(1),
                max: Math.max(...humidityData).toFixed(1)
            },
            condicionesOptimas: tempOptimal && humidityOptimal
        };
    },

    // Generar reporte
    generarReporte() {
        const analisis = this.analizarCondiciones();
        if (!analisis) {
            showNotification('No hay suficientes datos para generar el reporte', 'warning');
            return;
        }

        const reporte = `
REPORTE DE CONDICIONES AMBIENTALES
Fecha: ${new Date().toLocaleString('es-ES')}

TEMPERATURA:
- Promedio: ${analisis.temperatura.promedio}°C
- Mínima: ${analisis.temperatura.min}°C
- Máxima: ${analisis.temperatura.max}°C
- Desviación: ${analisis.temperatura.desviacion}°C
- Estado: ${analisis.temperatura.optimo ? '✓ ÓPTIMO' : '⚠ FUERA DE RANGO'}

HUMEDAD:
- Promedio: ${analisis.humedad.promedio}%
- Mínima: ${analisis.humedad.min}%
- Máxima: ${analisis.humedad.max}%
- Desviación: ${analisis.humedad.desviacion}%
- Estado: ${analisis.humedad.optimo ? '✓ ÓPTIMO' : '⚠ FUERA DE RANGO'}

EVALUACIÓN GENERAL: ${analisis.condicionesOptimas ? 
    'Las condiciones son óptimas para el cultivo de orquídeas' : 
    'Se requiere ajustar las condiciones ambientales'}

RANGOS ÓPTIMOS:
- Temperatura: ${CONFIG.OPTIMAL_TEMP.min}°C - ${CONFIG.OPTIMAL_TEMP.max}°C
- Humedad: ${CONFIG.OPTIMAL_HUMIDITY.min}% - ${CONFIG.OPTIMAL_HUMIDITY.max}%
        `;

        // Crear blob y descargar
        const blob = new Blob([reporte], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `reporte_${new Date().toISOString().split('T')[0]}.txt`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('✓ Reporte generado exitosamente', 'success');
    }
};