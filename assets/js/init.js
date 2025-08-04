// js/init.js
import logger from '../logger.js'; // Si usas módulos

document.addEventListener('DOMContentLoaded', function() {
  // Limpieza inicial
  console.clear();
  logger.info("Aplicación iniciada");

  // Configura manejador de errores global
  window.onerror = function(message, source, lineno, colno, error) {
    logger.error(`Error no capturado: ${message}`, {
      source, lineno, colno, stack: error?.stack
    });
  };

  // Resto de tu inicialización...
});