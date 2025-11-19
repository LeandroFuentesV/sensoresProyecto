// ========================================
// FUNCIONES DE UTILIDAD
// ========================================
// Funciones que se usan en varias partes del proyecto

// ========================================
// MOSTRAR NOTIFICACIONES
// ========================================
// Muestra un mensaje en la pantalla por 3 segundos
// Tipos: 'success' (verde), 'error' (rojo), 'warning' (amarillo), 'info' (azul)
function mostrarNotificacion(mensaje, tipo) {
    // Si no se especifica tipo, usar 'info' por defecto
    if (!tipo) {
        tipo = 'info';
    }

    // Buscar los elementos del toast en el HTML
    const toast = document.getElementById('notificationToast');
    const mensajeSpan = document.getElementById('notificationMessage');

    // Si no existen, salir
    if (!toast || !mensajeSpan) return;

    // Poner el mensaje en el span
    mensajeSpan.textContent = mensaje;

    // Limpiar clases anteriores
    toast.className = 'notification-toast';

    // Agregar la clase del tipo y mostrar
    toast.classList.add('show', tipo);

    // Ocultar después de 3 segundos
    setTimeout(function() {
        toast.classList.remove('show');
    }, 3000);

    // Quitar el tipo después de 3.5 segundos
    setTimeout(function() {
        toast.classList.remove(tipo);
    }, 3500);
}
