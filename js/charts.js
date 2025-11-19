
function iniciarGraficos() {
    actualizarValores();
}

// actualizar valores
function actualizarValores() {
    // obtener el ultimo registro
    if (listaRegistros && listaRegistros.length > 0) {
        const ultimoRegistro = listaRegistros[0];

        
        const temperatura = ultimoRegistro.temperatura;
        mostrarTemperatura(temperatura);

        
        const humedad = ultimoRegistro.humedad;
        mostrarHumedad(humedad);
    }

    
    setTimeout(actualizarValores, 5000);
}

// mostrar temperatura  
function mostrarTemperatura(temperatura) {
    const canvas = document.getElementById('tempChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

   
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e74c3c';

    
    const texto = temperatura + '°C';
    ctx.fillText(texto, canvas.width / 2, canvas.height / 2);
}

// mostrar humedad  
function mostrarHumedad(humedad) {
    const canvas = document.getElementById('humidityChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

     
    ctx.clearRect(0, 0, canvas.width, canvas.height);

     
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3498db';

     
    const texto = humedad + '%';
    ctx.fillText(texto, canvas.width / 2, canvas.height / 2);
}
