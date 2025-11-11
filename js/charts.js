// Módulo para crear y gestionar gráficos de sensores
const Charts = {
    tempChart: null,
    humidityChart: null,
    tempData: [],
    humidityData: [],
    maxDataPoints: 24, // Últimas 24 horas

    // Inicializar gráficos
    init() {
        this.createTempChart();
        this.createHumidityChart();
        this.startDataSimulation(); // Para pruebas sin backend
    },

    // Crear gráfico de temperatura
    createTempChart() {
        const canvas = document.getElementById('tempChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.tempChart = {
            canvas: canvas,
            ctx: ctx,
            data: []
        };

        this.drawChart(this.tempChart, 'Temperatura (°C)', '#e74c3c');
    },

    // Crear gráfico de humedad
    createHumidityChart() {
        const canvas = document.getElementById('humidityChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.humidityChart = {
            canvas: canvas,
            ctx: ctx,
            data: []
        };

        this.drawChart(this.humidityChart, 'Humedad (%)', '#3498db');
    },

    // Dibujar gráfico circular (gauge)
    drawChart(chart, label, color) {
        const ctx = chart.ctx;
        const canvas = chart.canvas;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;

        // Limpiar canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Dibujar círculo de fondo
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = '#ecf0f1';
        ctx.fill();
        ctx.strokeStyle = '#bdc3c7';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Valor actual (simulado o real)
        const value = chart.data.length > 0 ? chart.data[chart.data.length - 1] : 0;
        
        // Dibujar arco de progreso
        const percentage = this.getPercentage(label, value);
        const endAngle = (percentage / 100) * 2 * Math.PI - Math.PI / 2;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius - 15, -Math.PI / 2, endAngle);
        ctx.strokeStyle = color;
        ctx.lineWidth = 25;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Dibujar valor en el centro
        ctx.fillStyle = '#2c3e50';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(Math.round(value), centerX, centerY - 10);

        // Dibujar unidad
        ctx.font = '16px Arial';
        ctx.fillStyle = '#7f8c8d';
        const unit = label.includes('Temperatura') ? '°C' : '%';
        ctx.fillText(unit, centerX, centerY + 25);
    },

    // Calcular porcentaje según rangos óptimos
    getPercentage(label, value) {
        if (label.includes('Temperatura')) {
            const min = 0;
            const max = 40;
            return ((value - min) / (max - min)) * 100;
        } else {
            return value; // La humedad ya está en porcentaje
        }
    },

    // Actualizar datos de temperatura
    updateTemperature(value) {
        this.tempData.push(value);
        if (this.tempData.length > this.maxDataPoints) {
            this.tempData.shift();
        }
        
        if (this.tempChart) {
            this.tempChart.data = this.tempData;
            this.drawChart(this.tempChart, 'Temperatura (°C)', '#e74c3c');
        }

        // Verificar si está dentro del rango óptimo
        if (value < CONFIG.OPTIMAL_TEMP.min || value > CONFIG.OPTIMAL_TEMP.max) {
            showNotification(`⚠️ Temperatura fuera del rango óptimo: ${value.toFixed(1)}°C`, 'warning');
        }
    },

    // Actualizar datos de humedad
    updateHumidity(value) {
        this.humidityData.push(value);
        if (this.humidityData.length > this.maxDataPoints) {
            this.humidityData.shift();
        }
        
        if (this.humidityChart) {
            this.humidityChart.data = this.humidityData;
            this.drawChart(this.humidityChart, 'Humedad (%)', '#3498db');
        }

        // Verificar si está dentro del rango óptimo
        if (value < CONFIG.OPTIMAL_HUMIDITY.min || value > CONFIG.OPTIMAL_HUMIDITY.max) {
            showNotification(`⚠️ Humedad fuera del rango óptimo: ${value.toFixed(1)}%`, 'warning');
        }
    },

    // Simular datos para pruebas (eliminar cuando tengas el backend)
    startDataSimulation() {
        // Valores iniciales
        let currentTemp = 21;
        let currentHumidity = 75;

        // Actualizar cada 5 segundos
        setInterval(() => {
            // Simular variación natural
            currentTemp += (Math.random() - 0.5) * 2;
            currentHumidity += (Math.random() - 0.5) * 5;

            // Mantener dentro de rangos realistas
            currentTemp = Math.max(15, Math.min(30, currentTemp));
            currentHumidity = Math.max(60, Math.min(95, currentHumidity));

            this.updateTemperature(currentTemp);
            this.updateHumidity(currentHumidity);
        }, CONFIG.SENSOR_UPDATE_INTERVAL);
    },

    // Obtener datos reales desde la API
    async fetchSensorData() {
        try {
            const tempData = await API.obtenerDatosSensor('temperatura');
            const humidityData = await API.obtenerDatosSensor('humedad');

            if (tempData && tempData.valor) {
                this.updateTemperature(tempData.valor);
            }

            if (humidityData && humidityData.valor) {
                this.updateHumidity(humidityData.valor);
            }
        } catch (error) {
            console.error('Error al obtener datos de sensores:', error);
        }
    }
};
