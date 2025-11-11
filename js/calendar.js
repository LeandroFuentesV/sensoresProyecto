// Módulo para manejar el calendario de riego
const Calendar = {
    schedules: [],
    modal: null,
    form: null,

    // Inicializar el módulo de calendario
    init() {
        this.modal = document.getElementById('schedule-modal');
        this.form = document.getElementById('schedule-form');
        this.setupEventListeners();
        this.loadSchedules();
        this.setupNotificationCheck();
    },

    // Configurar event listeners
    setupEventListeners() {
        // Botón para abrir modal
        const addBtn = document.getElementById('add-schedule-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.openModal());
        }

        // Botón para cerrar modal
        const closeBtn = document.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }

        // Cerrar modal al hacer click fuera
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.closeModal();
                }
            });
        }

        // Botón cancelar
        const cancelBtn = document.getElementById('cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.closeModal());
        }

        // Submit del formulario
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSchedule();
            });
        }

        // Filtros de fecha
        const dateFrom = document.getElementById('date-from');
        const dateTo = document.getElementById('date-to');
        
        if (dateFrom) {
            dateFrom.addEventListener('change', () => this.applyFilters());
        }
        if (dateTo) {
            dateTo.addEventListener('change', () => this.applyFilters());
        }
    },

    // Abrir modal
    openModal() {
        if (this.modal) {
            this.modal.classList.add('show');
            this.resetForm();
        }
    },

    // Cerrar modal
    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('show');
        }
    },

    // Resetear formulario
    resetForm() {
        if (this.form) {
            this.form.reset();
            // Establecer fecha y hora actual por defecto
            document.getElementById('schedule-date').value = DateUtils.getCurrentDate();
            document.getElementById('schedule-time').value = DateUtils.getCurrentTime();
        }
    },

    // Cargar horarios desde la API
    async loadSchedules() {
        const result = await API.getSchedules();
        
        if (result.success && result.data) {
            this.schedules = result.data;
            this.displaySchedules(result.data);
        } else {
            // Si falla, usar datos de demostración
            this.displayDemoSchedules();
        }
    },

    // Mostrar horarios en la tabla
    displaySchedules(schedules) {
        const tbody = document.getElementById('calendar-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!schedules || schedules.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No hay horarios programados</td></tr>';
            return;
        }

        schedules.forEach(schedule => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${DateUtils.formatDate(schedule.fecha)}</td>
                <td>${schedule.hora}</td>
                <td>${schedule.frecuencia}</td>
                <td><span class="status-badge status-${this.getStatusClass(schedule.estado)}">${schedule.estado}</span></td>
            `;
            
            // Agregar event listener para editar/eliminar
            row.addEventListener('click', () => this.showScheduleOptions(schedule));
            
            tbody.appendChild(row);
        });
    },

    // Mostrar horarios de demostración
    displayDemoSchedules() {
        const now = new Date();
        const demoSchedules = [
            {
                id: 1,
                fecha: now.toISOString(),
                hora: '08:00',
                frecuencia: 'Diaria',
                estado: 'Activo'
            },
            {
                id: 2,
                fecha: new Date(now.getTime() + 86400000).toISOString(),
                hora: '14:00',
                frecuencia: 'Cada 2 días',
                estado: 'Pendiente'
            },
            {
                id: 3,
                fecha: new Date(now.getTime() - 86400000).toISOString(),
                hora: '18:00',
                frecuencia: 'Semanal',
                estado: 'Completado'
            }
        ];

        this.schedules = demoSchedules;
        this.displaySchedules(demoSchedules);
    },

    // Guardar horario
    async saveSchedule() {
        const scheduleData = {
            fecha: document.getElementById('schedule-date').value,
            hora: document.getElementById('schedule-time').value,
            frecuencia: document.getElementById('schedule-frequency').value,
            estado: 'Pendiente'
        };

        // Validar datos
        if (!scheduleData.fecha || !scheduleData.hora) {
            NotificationUI.error('Por favor completa todos los campos');
            return;
        }

        // Enviar a la API
        const result = await API.createSchedule(scheduleData);

        if (result.success) {
            NotificationUI.success('Horario de riego guardado exitosamente');
            this.closeModal();
            this.loadSchedules();
        } else {
            // Si falla la API, guardar localmente como demo
            scheduleData.id = Date.now();
            scheduleData.estado = 'Activo';
            this.schedules.unshift(scheduleData);
            this.displaySchedules(this.schedules);
            NotificationUI.success('Horario guardado (modo demo)');
            this.closeModal();
        }
    },

    // Mostrar opciones de horario
    showScheduleOptions(schedule) {
        if (confirm('¿Deseas eliminar este horario?')) {
            this.deleteSchedule(schedule.id);
        }
    },

    // Eliminar horario
    async deleteSchedule(id) {
        const result = await API.deleteSchedule(id);

        if (result.success) {
            NotificationUI.success('Horario eliminado');
            this.loadSchedules();
        } else {
            // Si falla la API, eliminar localmente
            this.schedules = this.schedules.filter(s => s.id !== id);
            this.displaySchedules(this.schedules);
            NotificationUI.success('Horario eliminado (modo demo)');
        }
    },

    // Aplicar filtros
    applyFilters() {
        const dateFrom = document.getElementById('date-from').value;
        const dateTo = document.getElementById('date-to').value;

        let filtered = [...this.schedules];

        if (dateFrom) {
            filtered = filtered.filter(s => {
                const scheduleDate = new Date(s.fecha);
                return scheduleDate >= new Date(dateFrom);
            });
        }

        if (dateTo) {
            filtered = filtered.filter(s => {
                const scheduleDate = new Date(s.fecha);
                return scheduleDate <= new Date(dateTo);
            });
        }

        this.displaySchedules(filtered);
    },

    // Obtener clase de estado
    getStatusClass(estado) {
        const statusMap = {
            'Activo': 'active',
            'Pendiente': 'pending',
            'Completado': 'inactive',
            'Inactivo': 'inactive'
        };
        return statusMap[estado] || 'inactive';
    },

    // Configurar verificación de notificaciones
    setupNotificationCheck() {
        // Verificar cada minuto si hay que regar
        setInterval(() => {
            this.checkScheduleNotifications();
        }, 60000); // Cada 60 segundos

        // Verificar inmediatamente
        this.checkScheduleNotifications();
    },

    // Verificar notificaciones de horario
    checkScheduleNotifications() {
        const now = new Date();
        const currentDate = DateUtils.getCurrentDate();
        const currentTime = now.getHours().toString().padStart(2, '0') + ':' + 
                          now.getMinutes().toString().padStart(2, '0');

        this.schedules.forEach(schedule => {
            const scheduleDate = DateUtils.formatDate(schedule.fecha);
            
            // Si es la fecha y hora correcta, notificar
            if (scheduleDate === currentDate && schedule.hora === currentTime && schedule.estado === 'Activo') {
                this.sendReminderNotification(schedule);
            }
        });
    },

    // Enviar notificación de recordatorio
    sendReminderNotification(schedule) {
        NotificationUI.info(`⏰ Es hora de regar las orquídeas (${schedule.hora})`);

        // Si el navegador soporta notificaciones
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Recordatorio de Riego', {
                body: `Es hora de regar las orquídeas según tu horario de ${schedule.hora}`,
                icon: '/favicon.ico'
            });
        }
    },

    // Solicitar permiso para notificaciones
    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
};

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        Calendar.init();
        Calendar.requestNotificationPermission();
    });
} else {
    Calendar.init();
    Calendar.requestNotificationPermission();
}
