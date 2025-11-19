// Funcionalidad de los switches de estado en la tabla
document.addEventListener('DOMContentLoaded', function() {
    
    // Manejar todos los switches de estado en la tabla
    const statusToggles = document.querySelectorAll('.status-input');
    
    statusToggles.forEach(toggle => {
        toggle.addEventListener('change', function() {
            const rowId = this.id;
            const isActive = this.checked;
            
            console.log(`Estado del registro ${rowId}: ${isActive ? 'Activo' : 'Inactivo'}`);
            
            // Aquí puedes agregar la lógica para enviar el cambio al backend
            // Por ejemplo:
            // updateEstadoRiego(rowId, isActive);
        });
    });
    
    // Función ejemplo para actualizar el estado en el backend
    function updateEstadoRiego(registroId, estado) {
        // Aquí irá la llamada a tu API
        console.log(`Actualizando registro ${registroId} a estado: ${estado}`);
        
        // Ejemplo de llamada fetch (descomentar cuando tengas el endpoint)
        /*
        fetch('/api/riego/estado', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: registroId,
                activo: estado
            })
        })
        .then(response => response.json())
        .then(data => {
            console.log('Estado actualizado:', data);
        })
        .catch(error => {
            console.error('Error al actualizar estado:', error);
        });
        */
    }
});