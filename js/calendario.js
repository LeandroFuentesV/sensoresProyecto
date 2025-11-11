// Módulo para gestionar el calendario de riego
const Calendario = {
    calendarios: [],
    notificationInterval: null,

    // Inicializar módulo
    async init() {
        this.setupEventListeners();
        await this.cargarCalendarios();
        this.iniciarNotificaciones();
    },

    // Configurar event listeners
    setupEventListeners() {
        const btnGuardar = document.getElementById('btnGuardarRiego');
        if (btnGuardar) {
            btnGuardar.addEventListener('click', () => this.guardarCalendario());
        }
    },

    // Cargar calendarios desde la API
    async cargarCalendarios() {
        try {
            const data = await API.obtenerCalendarios();
            this.calendarios = data || this.getMockCalendarios();
            this.renderTabla();
        } catch (error) {
            handleApiError(error, 'Error al cargar calendarios');
            this.calendarios = this.getMockCalendarios();
            this.renderTabla();
        }
    },

    // Datos de prueba
    getMockCalendarios() {
        return [
            {
                id: 1,
                fecha: '2025-11-10',
                hora: '08:00',
                frecuencia: 'Diaria',
                estado: 'activo'
            },
            {
                id: 2,
                fecha: '2025-11-10',
                hora: '18:00',
                frecuencia: 'Diaria',
                estado: 'activo'
            },
            {
                id: 3,
                fecha: '2025-11-12',
                hora: '10:00',
                frecuencia: 'Cada 2 días',
                estado: 'pendiente'
            }
        ];
    },

    // Guardar nuevo calendario
    async guardarCalendario() {
        const fechaDesde = document.getElementById('fechaDesde').value;
        const fechaHasta = document.getElementById('fechaHasta').value;
        const horaRiego = document.getElementById('horaRiego').value;
        const frecuencia = document.getElementById('frecuenciaRiego').value;

        // Validaciones
        if (!fechaDesde || !fechaHasta || !horaRiego || !frecuencia) {
            showNotification('Por favor complete todos los campos', 'warning');
            return;
        }

        if (new Date(fechaDesde) > new Date(fechaHasta)) {
            showNotification('La fecha de inicio debe ser anterior a la fecha de fin', 'error');
            return;
        }

        // Convertir el valor de frecuencia a texto legible
        const frecuenciaTexto = this.getFrecuenciaTexto(frecuencia);

        const nuevoCalendario = {
            fechaInicio: fechaDesde,
            fechaFin: fechaHasta,
            hora: horaRiego,
            frecuencia: frecuenciaTexto,
            frecuenciaValor: frecuencia, // Para cálculos internos
            estado: 'activo'
        };

        try {
            const resultado = await API.crearCalendario(nuevoCalendario);
            
            if (resultado) {
                showNotification('✓ Calendario guardado exitosamente', 'success');
                await this.cargarCalendarios();
                this.limpiarFormulario();
            }
        } catch (error) {
            // Si falla la API, agregar localmente para pruebas
            const calendarioLocal = {
                id: Date.now(),
                fecha: fechaDesde,
                hora: horaRiego,
                frecuencia: frecuenciaTexto,
                estado: 'activo'
            };
            this.calendarios.push(calendarioLocal);
            this.renderTabla();
            showNotification('✓ Calendario guardado (modo local)', 'success');
            this.limpiarFormulario();
        }
    },

    // Convertir valor de frecuencia a texto legible
    getFrecuenciaTexto(valor) {
        const frecuencias = {
            'diaria': 'Diaria',
            'cada2dias': 'Cada 2 días',
            'cada3dias': 'Cada 3 días',
            'semanal': 'Semanal',
            'quincenal': 'Quincenal',
            'mensual': 'Mensual'
        };
        return frecuencias[valor] || 'Diaria';
    },

    // Limpiar formulario
    limpiarFormulario() {
        document.getElementById('fechaDesde').value = '';
        document.getElementById('fechaHasta').value = '';
        document.getElementById('horaRiego').value = '';
        document.getElementById('frecuenciaRiego').value = 'diaria';
    },

    // Calcular todas las fechas de riego según la frecuencia
    calcularFechasRiego(fechaInicio, fechaFin, frecuenciaValor) {
        const fechas = [];
        const inicio = new Date(fechaInicio + 'T00:00:00');
        const fin = new Date(fechaFin + 'T00:00:00');
        
        // Determinar el intervalo en días según la frecuencia
        const intervalos = {
            'diaria': 1,
            'cada2dias': 2,
            'cada3dias': 3,
            'semanal': 7,
            'quincenal': 15,
            'mensual': 30
        };
        
        const intervalo = intervalos[frecuenciaValor] || 1;
        
        // Generar todas las fechas
        let fechaActual = new Date(inicio);
        while (fechaActual <= fin) {
            fechas.push(new Date(fechaActual));
            fechaActual.setDate(fechaActual.getDate() + intervalo);
        }
        
        return fechas;
    },

    // Renderizar tabla de calendarios
    renderTabla() {
        const tbody = document.getElementById('calendarioTableBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        this.calendarios.forEach(calendario => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatearFecha(calendario.fecha)}</td>
                <td>${calendario.hora}</td>
                <td>${calendario.frecuencia}</td>
                <td><span class="status-badge status-${calendario.estado}">${this.capitalizar(calendario.estado)}</span></td>
            `;
            tbody.appendChild(row);
        });
    },

    // Formatear fecha
    formatearFecha(fecha) {
        const date = new Date(fecha + 'T00:00:00');
        return date.toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    },

    // Capitalizar primera letra
    capitalizar(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    // Iniciar sistema de notificaciones
    iniciarNotificaciones() {
        // Verificar notificaciones cada minuto
        this.notificationInterval = setInterval(() => {
            this.verificarRiegos();
        }, 60000);

        // Verificar inmediatamente
        this.verificarRiegos();
    },

    // Verificar si hay riegos pendientes
    verificarRiegos() {
        const ahora = new Date();
        const horaActual = `${ahora.getHours().toString().padStart(2, '0')}:${ahora.getMinutes().toString().padStart(2, '0')}`;
        const fechaActual = ahora.toISOString().split('T')[0];

        this.calendarios.forEach(calendario => {
            if (calendario.estado === 'activo') {
                // Verificar si hoy corresponde riego según la frecuencia
                const debeRegarHoy = this.verificarFrecuencia(
                    calendario.fecha,
                    calendario.fechaFin || calendario.fecha,
                    fechaActual,
                    calendario.frecuenciaValor || 'diaria'
                );

                if (debeRegarHoy && calendario.hora === horaActual) {
                    this.enviarNotificacionRiego(calendario);
                }
            }
        });
    },

    // Verificar si corresponde riego hoy según la frecuencia
    verificarFrecuencia(fechaInicio, fechaFin, fechaActual, frecuenciaValor) {
        const inicio = new Date(fechaInicio + 'T00:00:00');
        const fin = new Date(fechaFin + 'T00:00:00');
        const actual = new Date(fechaActual + 'T00:00:00');

        // Verificar que estemos dentro del rango
        if (actual < inicio || actual > fin) {
            return false;
        }

        // Calcular días desde el inicio
        const diffTime = actual - inicio;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // Determinar el intervalo según la frecuencia
        const intervalos = {
            'diaria': 1,
            'cada2dias': 2,
            'cada3dias': 3,
            'semanal': 7,
            'quincenal': 15,
            'mensual': 30
        };

        const intervalo = intervalos[frecuenciaValor] || 1;

        // Verificar si hoy corresponde riego
        return diffDays % intervalo === 0;
    },

    // Enviar notificación de riego
    enviarNotificacionRiego(calendario) {
        showNotification(`💧 Es hora de regar las orquídeas (${calendario.hora})`, 'success');
        
        // Intentar notificación del navegador si está permitido
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Recordatorio de Riego', {
                body: `Es hora de regar las orquídeas a las ${calendario.hora}`,
                icon: '/icon.png' // Agregar un icono si lo tienes
            });
        }
    },

    // Solicitar permisos de notificación
    solicitarPermisosNotificacion() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    },

    // Detener notificaciones
    destroy() {
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
    }
};