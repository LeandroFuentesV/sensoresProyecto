// Configuración general de la aplicación
const CONFIG = {
    // URL base de tu API Spring Boot (cambiar según tu servidor)
    API_BASE_URL: 'http://localhost:8080/api',
    
    // OpenWeatherMap API (puedes usar esta clave de ejemplo o registrarte para obtener la tuya)
    // Registrarse en: https://openweathermap.org/api
    WEATHER_API_KEY: 'TU_API_KEY_AQUI', // Reemplazar con tu API key
    WEATHER_API_URL: 'https://api.openweathermap.org/data/2.5/weather',
    
    // Ciudad para el clima (basado en la ubicación del usuario: Temuco, Chile)
    CITY: 'Temuco',
    COUNTRY: 'CL',
    
    // Parámetros óptimos para orquídeas
    OPTIMAL_HUMIDITY: {
        min: 70,
        max: 90,
        target: 80
    },
    OPTIMAL_TEMP: {
        min: 18,
        max: 24,
        target: 21
    },
    
    // Intervalos de actualización (en milisegundos)
    WEATHER_UPDATE_INTERVAL: 600000, // 10 minutos
    SENSOR_UPDATE_INTERVAL: 5000,    // 5 segundos
    
    // Endpoints de la API
    ENDPOINTS: {
        CALENDARIO: '/calendario',
        METRICAS: '/metricas',
        SENSORES: '/sensores',
        REGISTROS: '/registros'
    }
};

// Función para construir URL completa de endpoint
function getApiUrl(endpoint) {
    return CONFIG.API_BASE_URL + CONFIG.ENDPOINTS[endpoint];
}

// Función para obtener URL de clima
function getWeatherUrl() {
    return `${CONFIG.WEATHER_API_URL}?q=${CONFIG.CITY},${CONFIG.COUNTRY}&appid=${CONFIG.WEATHER_API_KEY}&units=metric&lang=es`;
}
