// Aplicación principal que coordina todos los módulos
const App = {
    currentPage: 'metricas',

    // Inicializar la aplicación
    init() {
        console.log('Iniciando aplicación...');
        this.setupNavigation();
        this.setupSyncToggle();
        this.showPage(this.currentPage);
        this.initializeModules();
    },

    // Inicializar todos los módulos
    initializeModules() {
        // Los módulos se inicializan automáticamente cuando se cargan sus scripts
        console.log('Módulos inicializados');
    },

    // Configurar navegación
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.navigateTo(page);
            });
        });
    },

    // Navegar a una página
    navigateTo(page) {
        // Actualizar estado
        this.currentPage = page;

        // Actualizar navegación activa
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === page) {
                item.classList.add('active');
            }
        });

        // Mostrar página
        this.showPage(page);
    },

    // Mostrar página
    showPage(page) {
        // Ocultar todas las páginas
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });

        // Mostrar página seleccionada
        const pageElement = document.getElementById(`${page}-page`);
        if (pageElement) {
            pageElement.classList.add('active');
        }
    },

    // Configurar toggle de sincronización
    setupSyncToggle() {
        const syncToggle = document.getElementById('sync-toggle');
        
        if (syncToggle) {
            syncToggle.addEventListener('change', async (e) => {
                const enabled = e.target.checked;
                await Sensors.toggleSync(enabled);
            });
        }
    },

    // Métodos de utilidad para acceder a los módulos
    getWeatherData() {
        return Weather.getCurrentData();
    },

    getSensorData() {
        return Sensors.getCurrentData();
    },

    getSchedules() {
        return Calendar.schedules;
    },

    // Método para recargar todos los datos
    async refreshAllData() {
        NotificationUI.info('Actualizando datos...');
        
        await Promise.all([
            Weather.fetchWeather(),
            Sensors.fetchSensorData(),
            Sensors.loadRecords(),
            Calendar.loadSchedules()
        ]);

        NotificationUI.success('Datos actualizados');
    },

    // Exportar datos como JSON
    exportData() {
        const data = {
            timestamp: new Date().toISOString(),
            weather: this.getWeatherData(),
            sensors: this.getSensorData(),
            schedules: this.getSchedules()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `orchid-data-${Date.now()}.json`;
        link.click();

        NotificationUI.success('Datos exportados');
    },

    // Método para generar reporte
    generateReport() {
        NotificationUI.info('Esta funcionalidad estará disponible próximamente');
    }
};

// Inicializar la aplicación cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Exponer App globalmente para debugging
window.OrchidApp = App;

// Manejo de errores global
window.addEventListener('error', (e) => {
    console.error('Error global:', e.error);
    NotificationUI.error('Ha ocurrido un error en la aplicación');
});

// Manejo de promesas rechazadas
window.addEventListener('unhandledrejection', (e) => {
    console.error('Promise rejection:', e.reason);
    NotificationUI.error('Error en la comunicación con el servidor');
});

// Service Worker para modo offline (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Descomentar cuando tengas un service worker configurado
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registrado'))
        //     .catch(err => console.log('Error al registrar Service Worker:', err));
    });
}

// Detectar cuando la aplicación vuelve a estar online
window.addEventListener('online', () => {
    NotificationUI.success('Conexión restaurada');
    App.refreshAllData();
});

// Detectar cuando la aplicación se queda offline
window.addEventListener('offline', () => {
    NotificationUI.warning('Sin conexión a internet');
});

console.log('Sistema de Monitoreo de Orquídeas - Versión 1.0');
console.log('Desarrollado para INTEGRACIÓN DE COMPETENCIAS II');
