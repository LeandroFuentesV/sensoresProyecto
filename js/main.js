 
document.addEventListener('DOMContentLoaded', function () {
    iniciarTodo();
});

 
function iniciarTodo() {
    configurarNavegacion();
    configurarToggleSensores();
    iniciarMetricas();
    iniciarCalendario();

    mostrarNotificacion('Sistema listo', 'success');
}

 
function configurarNavegacion() {
    const botones = document.querySelectorAll('.nav-item');
    const secciones = document.querySelectorAll('.content-section');

    for (let i = 0; i < botones.length; i++) {
        botones[i].addEventListener('click', function (e) {
            e.preventDefault();


            for (let j = 0; j < botones.length; j++) {
                botones[j].classList.remove('active');
            }
            for (let j = 0; j < secciones.length; j++) {
                secciones[j].classList.remove('active');
            }


            this.classList.add('active');


            const nombreSeccion = this.getAttribute('data-section');
            const seccion = document.getElementById(nombreSeccion + '-section');

            if (seccion) {
                seccion.classList.add('active');
            }
        });
    }
}

// toggle de sensores on/off
function configurarToggleSensores() {
    const toggle = document.getElementById('sensorToggle');
    if (!toggle) return;

    // cargar estado guardado
    const estadoGuardado = localStorage.getItem('sensoresActivados');
    if (estadoGuardado !== null) {
        if (estadoGuardado === 'true') {
            toggle.checked = true;
        } else {
            toggle.checked = false;
        }
    }

   
    actualizarVistaSensores(toggle.checked);

    
    toggle.addEventListener('change', function () {
        const activado = toggle.checked;

        
        localStorage.setItem('sensoresActivados', activado);

        
        actualizarVistaSensores(activado);

      
        if (activado) {
            mostrarNotificacion('✓ Sensores activados', 'success');
        } else {
            mostrarNotificacion('Sensores desactivados', 'info');
        }
    });
}

 
function actualizarVistaSensores(activado) {
    const tabla = document.querySelector('.data-table');
    const graficos = document.querySelector('.sensor-charts');

    if (activado) {

        if (tabla) tabla.style.display = 'block';
        if (graficos) graficos.style.display = 'grid';
    } else {

        if (tabla) tabla.style.display = 'none';
        if (graficos) graficos.style.display = 'none';
    }
}