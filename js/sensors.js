// Módulo para manejar los sensores
const Sensors = {
    currentData: {
        temperature: null,
        humidity: null
    },
    updateInterval: null,
    syncEnabled: false,

    // Inicializar el módulo de sensores
    init() {
        this.loadSyncState();
        this.fetchSensorData();
        this.startAutoUpdate();
        this.loadRecords();
    },

    // Obtener datos actuales de los sensores desde la API
    async fetchSensorData() {
        const result = await API.getSensorData();
        
        if (result.success && result.data) {
            this.currentData = result.data;
            this.updateSensorGauges(result.data);
            this.checkAlerts(result.data);
        } else {
            // Si falla, usar datos de demostración
            this.useDemoData();
        }
    },

    // Usar datos de demostración cuando la API no está disponible
    useDemoData() {
        const demoData = {
            temperature: 20 + Math.random() * 4, // Entre 20-24°C
            humidity: 75 + Math.random() * 10 // Entre 75-85%
        };
        
        this.currentData = demoData;
        this.updateSensorGauges(demoData);
    },

    // Actualizar los indicadores circulares de los sensores
    updateSensorGauges(data) {
        // Actualizar temperatura
        if (data.temperature !== null && data.temperature !== undefined) {
            this.updateGauge('temp', data.temperature, 0, 40);
        }

        // Actualizar humedad
        if (data.humidity !== null && data.humidity !== undefined) {
            this.updateGauge('humidity', data.humidity, 0, 100);
        }
    },

    // Actualizar un indicador circular específico
    updateGauge(type, value, min, max) {
        const valueElement = document.getElementById(`${type}-value`);
        const progressElement = document.getElementById(`${type}-progress`);

        if (valueElement) {
            valueElement.textContent = Math.round(value);
        }

        if (progressElement) {
            const percentage = ((value - min) / (max - min)) * 100;
            const circumference = 2 * Math.PI * 80; // radio = 80
            const offset = circumference - (percentage / 100) * circumference;
            progressElement.style.strokeDashoffset = offset;

            // Cambiar color según el valor
            if (type === 'temp') {
                const { MIN, MAX } = CONFIG.ALERTS.TEMPERATURE;
                if (value < MIN || value > MAX) {
                    progressElement.style.stroke = '#e74c3c';
                } else {
                    progressElement.style.stroke = '#27ae60';
                }
            } else if (type === 'humidity') {
                const { MIN, MAX } = CONFIG.ALERTS.HUMIDITY;
                if (value < MIN || value > MAX) {
                    progressElement.style.stroke = '#e74c3c';
                } else {
                    progressElement.style.stroke = '#27ae60';
                }
            }
        }
    },

    // Verificar alertas de temperatura y humedad
    checkAlerts(data) {
        // Verificar temperatura
        if (data.temperature) {
            const tempAlert = Validator.checkTemperatureAlert(data.temperature);
            if (tempAlert.alert) {
                NotificationUI.warning(tempAlert.message);
            }
        }

        // Verificar humedad
        if (data.humidity) {
            const humidityAlert = Validator.checkHumidityAlert(data.humidity);
            if (humidityAlert.alert) {
                NotificationUI.warning(humidityAlert.message);
            }
        }
    },

    // Cargar registros históricos
    async loadRecords() {
        const result = await API.getRecords();
        
        if (result.success && result.data) {
            this.displayRecords(result.data);
        } else {
            // Si falla, usar datos de demostración
            this.displayDemoRecords();
        }
    },

    // Mostrar registros en la tabla
    displayRecords(records) {
        const tbody = document.getElementById('records-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!records || records.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay registros disponibles</td></tr>';
            return;
        }

        records.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.usuario || 'Sistema'}</td>
                <td>${DateUtils.formatTime(record.hora)}</td>
                <td>${record.frecuencia || 'N/A'}</td>
                <td><span class="status-badge status-${record.estado.toLowerCase()}">${record.estado}</span></td>
            `;
            tbody.appendChild(row);
        });
    },

    // Mostrar registros de demostración
    displayDemoRecords() {
        const demoRecords = [
            {
                usuario: 'admin',
                hora: new Date().toISOString(),
                frecuencia: '1 hora',
                estado: 'Activo'
            },
            {
                usuario: 'sistema',
                hora: new Date(Date.now() - 3600000).toISOString(),
                frecuencia: '30 minutos',
                estado: 'Activo'
            },
            {
                usuario: 'admin',
                hora: new Date(Date.now() - 7200000).toISOString(),
                frecuencia: '2 horas',
                estado: 'Completado'
            }
        ];

        this.displayRecords(demoRecords);
    },

    // Iniciar actualización automática
    startAutoUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }

        if (this.syncEnabled) {
            this.updateInterval = setInterval(() => {
                this.fetchSensorData();
                this.loadRecords();
            }, CONFIG.REFRESH_INTERVALS.SENSORS);
        }
    },

    // Detener actualización automática
    stopAutoUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    },

    // Habilitar/deshabilitar sincronización
    async toggleSync(enabled) {
        this.syncEnabled = enabled;
        localStorage.setItem('sensorSync', enabled.toString());

        // Enviar estado a la API
        const result = await API.syncSensors(enabled);

        if (enabled) {
            this.startAutoUpdate();
            NotificationUI.success('Sincronización de sensores activada');
        } else {
            this.stopAutoUpdate();
            NotificationUI.info('Sincronización de sensores desactivada');
        }

        return result;
    },

    // Cargar estado de sincronización desde localStorage
    loadSyncState() {
        const saved = localStorage.getItem('sensorSync');
        this.syncEnabled = saved === 'true';

        const toggle = document.getElementById('sync-toggle');
        if (toggle) {
            toggle.checked = this.syncEnabled;
        }

        if (this.syncEnabled) {
            this.startAutoUpdate();
        }
    },

    // Obtener datos actuales
    getCurrentData() {
        return this.currentData;
    },

    // Obtener historial de sensores
    async getHistory(filters = {}) {
        const result = await API.getSensorHistory(filters);
        return result;
    }
};

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Sensors.init());
} else {
    Sensors.init();
}
