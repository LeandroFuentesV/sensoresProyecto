# 🌺 Sistema de Monitoreo de Orquídeas

Sistema web para monitorear temperatura, humedad y programar riego de orquídeas.

## 📁 Estructura del Proyecto (SIMPLIFICADA)

```
sesoresProyecto/
├── index.html              # Página principal
├── css/
│   └── styles.css         # Estilos visuales
└── js/
    ├── config.js          # Configuración general
    ├── utilidades.js      # Funciones reutilizables
    ├── api.js             # Comunicación con servidor (modo prueba)
    ├── weather.js         # Widget de clima
    ├── charts.js          # Gráficos de sensores
    ├── calendario.js      # Programación de riego
    ├── metricas.js        # Tabla de métricas
    └── main.js            # Inicialización de la app
```

## 🎯 ¿Qué hace cada archivo?

### 📄 **index.html**
- Estructura de la página web
- Contiene la barra lateral, tablas, formularios y gráficos

### 🎨 **css/styles.css**
- Todos los estilos visuales
- Colores, tamaños, animaciones

### ⚙️ **js/config.js**
- Configuración general del proyecto
- Rangos óptimos de temperatura y humedad
- URLs del servidor (cuando lo conectes)

### 🔧 **js/utilidades.js** ⭐ NUEVO
- Funciones comunes usadas en todo el proyecto
- `capitalizar()` - Pone mayúscula al inicio
- `formatearFecha()` - Convierte fechas a texto legible
- `mostrarNotificacion()` - Muestra mensajes en pantalla
- `calcularPromedio()` - Calcula promedios

### 🌐 **js/api.js**
- Conexión con el servidor backend
- **Por ahora en modo prueba** (no requiere servidor)
- Cuando tengas el backend, descomenta las líneas

### ☁️ **js/weather.js**
- Muestra el clima actual
- **Usa datos de prueba** (no requiere API externa)
- Muestra 21°C y emoji de clima

### 📊 **js/charts.js**
- Crea los gráficos circulares de temperatura y humedad
- **Usa Chart.js** (librería externa)
- Simula datos cambiantes cada 5 segundos

### 📅 **js/calendario.js**
- Formulario para programar riego
- Guarda calendarios en memoria
- Muestra tabla de riegos programados

### 📈 **js/metricas.js**
- Tabla de métricas/registros
- Análisis de condiciones ambientales
- Calcula promedios de temperatura y humedad

### 🚀 **js/main.js**
- Inicializa toda la aplicación
- Configura navegación entre secciones
- Maneja el switch de sensores

## 🚀 Cómo usar el proyecto

### 1. Abrir el proyecto
```bash
# Opción 1: Abrir directamente el index.html en el navegador
# Opción 2: Usar un servidor local (recomendado)
python3 -m http.server 8000
# Luego abrir: http://localhost:8000
```

### 2. Navegar en la aplicación
- **Sección Métricas**: Ver tabla de registros y gráficos de sensores
- **Sección Calendario**: Programar nuevos riegos
- **Toggle Sensores**: Activar/desactivar sincronización

### 3. Datos de prueba
Por ahora todo funciona con **datos simulados**:
- ✅ No necesitas servidor backend
- ✅ No necesitas API del clima
- ✅ Los gráficos se actualizan automáticamente
- ✅ Puedes agregar calendarios y se guardan en memoria

## 📝 Cambios realizados (Simplificación)

### ❌ Eliminado
- ~~Archivos duplicados~~ (calendar.js, sensors.js, app.js)
- ~~Funciones avanzadas~~ (exportar CSV, generar reportes)
- ~~Notificaciones del navegador~~
- ~~Atajos de teclado~~
- ~~Análisis estadísticos complejos~~
- ~~Manejo complejo de errores de API~~

### ✅ Agregado
- ✨ Archivo `utilidades.js` con funciones comunes
- ✨ Comentarios explicativos en TODOS los archivos
- ✨ Uso de Chart.js para gráficos más simples
- ✨ Datos de prueba en todos los módulos

### 🔄 Simplificado
- **metricas.js**: De 333 líneas → 147 líneas
- **charts.js**: De 180 líneas → 166 líneas (pero mucho más simple)
- **weather.js**: De 120 líneas → 100 líneas
- **calendario.js**: De 289 líneas → 164 líneas
- **main.js**: De 241 líneas → 105 líneas
- **api.js**: De 107 líneas → 86 líneas

## 🔮 Próximos pasos (cuando estés listo)

### 1. Conectar con backend
En `api.js`, descomenta las líneas que hacen peticiones reales:
```javascript
// Cambiar esto:
return null;

// Por esto:
return await this.request(getApiUrl('CALENDARIO'));
```

### 2. Conectar sensores reales
En `charts.js`, reemplaza `iniciarSimulacion()` con datos de sensores reales.

### 3. Agregar funciones (opcionales)
- Exportar datos a Excel
- Notificaciones de riego
- Gráficos históricos
- Sistema de usuarios

## 📚 Librerías utilizadas

- **Chart.js v4.4.0** - Para gráficos circulares
  - Documentación: https://www.chartjs.org/

## ❓ Preguntas frecuentes

**P: ¿Por qué no funcionan los gráficos?**
R: Asegúrate de tener conexión a internet para cargar Chart.js desde el CDN.

**P: ¿Cómo conecto con mi backend?**
R: Edita `config.js` con tu URL y descomenta las líneas en `api.js`.

**P: ¿Los datos se guardan?**
R: No, están en memoria. Se pierden al recargar la página. Para guardar datos reales, conecta un backend.

**P: ¿Puedo cambiar los rangos óptimos?**
R: Sí, edita los valores en `config.js` → `OPTIMAL_TEMP` y `OPTIMAL_HUMIDITY`.

## 🎓 Para estudiantes

Este código está diseñado para ser **fácil de entender**:

1. ✅ Todos los archivos tienen comentarios explicativos
2. ✅ Las funciones tienen nombres descriptivos en español
3. ✅ Cada módulo hace solo UNA cosa
4. ✅ No hay código complejo o avanzado
5. ✅ Funciona sin necesidad de servidor

**Recomendación**: Lee los archivos en este orden:
1. `config.js` - Configuración
2. `utilidades.js` - Funciones básicas
3. `main.js` - Cómo inicia todo
4. `weather.js` - El más simple
5. `charts.js` - Gráficos con Chart.js
6. `calendario.js` - Formularios
7. `metricas.js` - Tablas
8. `api.js` - Conexión con servidor

---

**¡Éxito con tu proyecto! 🚀**
