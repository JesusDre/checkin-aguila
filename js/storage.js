/* =========================================================
   storage.js – Gestión de cuota de almacenamiento (Integrante 1)
   - navigator.storage.estimate(): cuánto espacio usamos
   - navigator.storage.persist(): pedimos que el navegador no borre
     nuestros datos cuando le falte espacio
   - Lista de cachés del SW y botón para forzar recarga de catálogos
   ========================================================= */

function aMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function mostrarCuota() {
  navigator.storage.estimate().then(function (datos) {
    var porcentaje = (datos.usage / datos.quota) * 100;
    document.getElementById('medidor-barra').style.width = porcentaje + '%';
    document.getElementById('texto-cuota').textContent =
      'Usado: ' + aMB(datos.usage) + ' de ' + aMB(datos.quota) + ' (' + porcentaje.toFixed(1) + '%)';
  });
}

function pedirAlmacenamientoPersistente() {
  navigator.storage.persist().then(function (concedido) {
    document.getElementById('texto-persistente').textContent = concedido
      ? 'Almacenamiento persistente: activado'
      : 'Almacenamiento persistente: no concedido (el navegador podría liberar espacio)';
  });
}

// Muestra cada caché y cuántas respuestas guarda
function mostrarCaches() {
  caches.keys().then(function (nombres) {
    var lista = document.getElementById('lista-caches');
    lista.innerHTML = '';
    nombres.forEach(function (nombre) {
      caches.open(nombre)
        .then(function (cache) { return cache.keys(); })
        .then(function (peticiones) {
          lista.innerHTML += '<li><span>' + nombre + '</span><span>' + peticiones.length + '</span></li>';
        });
    });
  });
}

// Borra la caché de catálogos para que la próxima petición vaya a la red
function forzarRecargaCatalogos() {
  caches.keys().then(function (nombres) {
    var borrados = nombres
      .filter(function (nombre) { return nombre.indexOf('datos') === 0; })
      .map(function (nombre) { return caches.delete(nombre); });
    return Promise.all(borrados);
  }).then(function () {
    toast('Catálogos borrados: se descargarán de nuevo');
    mostrarCaches();
    mostrarCuota();
  });
}

function actualizarPantallaAlmacenamiento() {
  mostrarCuota();
  mostrarCaches();
}

document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('btn-limpiar-datos').addEventListener('click', forzarRecargaCatalogos);
  pedirAlmacenamientoPersistente();
  actualizarPantallaAlmacenamiento();
});

// Se refresca cada vez que el usuario entra a Ajustes
window.addEventListener('hashchange', function () {
  if (location.hash === '#ajustes') { actualizarPantallaAlmacenamiento(); }
});
