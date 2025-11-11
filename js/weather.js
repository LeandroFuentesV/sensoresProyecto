// Módulo para gestionar la información del clima
const Weather = {
    currentData: null,
    updateInterval: null,

    // Inicializar el módulo de clima
    init() {
        this.fetchWeather();
        // Actualizar cada 10 minutos
        this.updateInterval = setInterval(() => {
            this.fetchWeather();
        }, CONFIG.WEATHER_UPDATE_INTERVAL);
    },

    // Obtener datos del clima
    async fetchWeather() {
        try {
            // Verificar si hay API key configurada
            if (CONFIG.WEATHER_API_KEY === 'TU_API_KEY_AQUI') {
                console.warn('API Key de OpenWeatherMap no configurada. Usando datos de ejemplo.');
                this.useMockData();
                return;
            }

            const response = await fetch(getWeatherUrl());
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.currentData = data;
            this.updateUI(data);
        } catch (error) {
            console.error('Error al obtener datos del clima:', error);
            this.useMockData();
        }
    },

    // Usar datos de prueba cuando no hay conexión
    useMockData() {
        const mockData = {
            main: {
                temp: 21.5,
                humidity: 75
            },
            weather: [{
                main: 'Clouds',
                description: 'nubes dispersas',
                icon: '02d'
            }]
        };
        this.currentData = mockData;
        this.updateUI(mockData);
    },

    // Actualizar la interfaz con los datos del clima
    updateUI(data) {
        const tempValue = document.getElementById('tempValue');
        const climaIcon = document.getElementById('climaIcon');

        if (tempValue) {
            const temp = Math.round(data.main.temp);
            tempValue.textContent = `${temp}°`;
        }

        if (climaIcon) {
            const iconCode = this.getWeatherIcon(data.weather[0].main);
            climaIcon.innerHTML = iconCode;
        }
    },

    // Obtener icono según el tipo de clima
    getWeatherIcon(weatherMain) {
        const icons = {
            'Clear': '☀️',
            'Clouds': '☁️',
            'Rain': '🌧️',
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Fog': '🌫️'
        };
        return icons[weatherMain] || '🌤️';
    },

    // Verificar si las condiciones son óptimas para las orquídeas
    checkOptimalConditions() {
        if (!this.currentData) return null;

        const temp = this.currentData.main.temp;
        const humidity = this.currentData.main.humidity;

        const tempOk = temp >= CONFIG.OPTIMAL_TEMP.min && temp <= CONFIG.OPTIMAL_TEMP.max;
        const humidityOk = humidity >= CONFIG.OPTIMAL_HUMIDITY.min && humidity <= CONFIG.OPTIMAL_HUMIDITY.max;

        return {
            optimal: tempOk && humidityOk,
            temperature: {
                value: temp,
                optimal: tempOk,
                range: CONFIG.OPTIMAL_TEMP
            },
            humidity: {
                value: humidity,
                optimal: humidityOk,
                range: CONFIG.OPTIMAL_HUMIDITY
            }
        };
    },

    // Detener actualizaciones
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
};
