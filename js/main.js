// Archivo principal - Coordina todos los módulos
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌺 Sistema de Monitoreo de Orquídeas iniciado');
    
    // Inicializar todos los módulos
    initApp();
});

// Función principal de inicialización
async function initApp() {
    try {
        // Inicializar navegación
        setupNavigation();
        
        // Inicializar toggle de sensores
        setupSensorToggle();
        
        // Inicializar módulos
        Weather.init();
        Charts.init();
        await Metricas.init();
        await Calendario.init();
        
        // Solicitar permisos de notificación
        Calendario.solicitarPermisosNotificacion();
        
        // Configurar atajos de teclado
        setupKeyboardShortcuts();
        
        console.log('✓ Aplicación inicializada correctamente');
        showNotification('Sistema listo', 'success');
        
    } catch (error) {
        console.error('Error al inicializar la aplicación:', error);
        showNotification('Error al iniciar la aplicación', 'error');
    }
}

// Configurar navegación entre secciones
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todos
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));
            
            // Agregar clase active al seleccionado
            this.classList.add('active');
            
            // Mostrar sección correspondiente
            const sectionId = this.getAttribute('data-section');
            const targetSection = document.getElementById(`${sectionId}-section`);
            
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

// Configurar toggle de sincronización de sensores
function setupSensorToggle() {
    const toggle = document.getElementById('sensorToggle');
    
    if (toggle) {
        // Cargar estado guardado
        const savedState = localStorage.getItem('sensorsEnabled');
        if (savedState !== null) {
            toggle.checked = savedState === 'true';
        }
        
        toggle.addEventListener('change', async function() {
            const isEnabled = this.checked;
            
            try {
                // Llamar a la API para sincronizar sensores
                await API.sincronizarSensores(isEnabled);
                
                // Guardar estado
                localStorage.setItem('sensorsEnabled', isEnabled);
                
                // Mostrar notificación
                const message = isEnabled ? 
                    '✓ Sensores sincronizados' : 
                    'Sincronización de sensores desactivada';
                showNotification(message, 'success');
                
                // Si se activan, obtener datos inmediatamente
                if (isEnabled) {
                    Charts.fetchSensorData();
                }
                
            } catch (error) {
                console.error('Error al sincronizar sensores:', error);
                showNotification('Error al sincronizar sensores', 'error');
                // Revertir el toggle
                this.checked = !isEnabled;
            }
        });
    }
}

// Configurar atajos de teclado
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + 1: Ir a Calendario
        if ((e.ctrlKey || e.metaKey) && e.key === '1') {
            e.preventDefault();
            document.querySelector('[data-section="calendario"]').click();
        }
        
        // Ctrl/Cmd + 2: Ir a Métricas
        if ((e.ctrlKey || e.metaKey) && e.key === '2') {
            e.preventDefault();
            document.querySelector('[data-section="metricas"]').click();
        }
        
        // Ctrl/Cmd + R: Generar reporte
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            Metricas.generarReporte();
        }
        
        // Ctrl/Cmd + E: Exportar a CSV
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            Metricas.exportarCSV();
        }
    });
}

// Función global para mostrar notificaciones
function showNotification(message, type = 'info') {
    const toast = document.getElementById('notificationToast');
    const messageSpan = document.getElementById('notificationMessage');
    
    if (!toast || !messageSpan) return;
    
    // Configurar mensaje y tipo
    messageSpan.textContent = message;
    toast.className = 'notification-toast';
    toast.classList.add('show', type);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
    
    // Limpiar clases después de la animación
    setTimeout(() => {
        toast.classList.remove(type);
    }, 3500);
}

// Función para formatear fechas
function formatDate(date, format = 'full') {
    const d = new Date(date);
    
    const options = {
        'full': {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        },
        'short': {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        },
        'time': {
            hour: '2-digit',
            minute: '2-digit'
        }
    };
    
    return d.toLocaleString('es-ES', options[format] || options.full);
}

// Función para validar rangos de temperatura
function validateTemperature(temp) {
    if (typeof temp !== 'number') return false;
    return temp >= -20 && temp <= 50;
}

// Función para validar rangos de humedad
function validateHumidity(humidity) {
    if (typeof humidity !== 'number') return false;
    return humidity >= 0 && humidity <= 100;
}

// Detectar si el usuario está offline
window.addEventListener('online', function() {
    showNotification('✓ Conexión restaurada', 'success');
    // Recargar datos
    Metricas.cargarRegistros();
    Calendario.cargarCalendarios();
});

window.addEventListener('offline', function() {
    showNotification('⚠ Sin conexión a internet', 'warning');
});

// Manejar errores globales
window.addEventListener('error', function(e) {
    console.error('Error global:', e.error);
});

// Limpiar recursos al cerrar
window.addEventListener('beforeunload', function() {
    Weather.destroy();
    Calendario.destroy();
});

// Exponer funciones útiles globalmente para debugging
window.AppDebug = {
    getMetrics: () => Metricas.analizarCondiciones(),
    getWeather: () => Weather.currentData,
    getChartData: () => ({
        temp: Charts.tempData,
        humidity: Charts.humidityData
    }),
    getCalendars: () => Calendario.calendarios,
    testNotification: (msg, type) => showNotification(msg, type)
};

// Service Worker para PWA (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Descomentar si quieres agregar PWA
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registrado'))
        //     .catch(err => console.log('Error al registrar SW:', err));
    });
}