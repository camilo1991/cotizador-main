// js/logger.js
const logger = {
  info: (msg, data) => console.log(`%c[INFO] ${new Date().toISOString()} - ${msg}`, 'color: blue;', data || ''),
  error: (msg, data) => console.error(`%c[ERROR] ${new Date().toISOString()} - ${msg}`, 'color: red;', data || ''),
  debug: (msg, data) => console.debug(`%c[DEBUG] ${new Date().toISOString()} - ${msg}`, 'color: gray;', data || '')
};

// Exporta logger si usas módulos
export default logger;