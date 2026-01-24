/**
 * Setup global para tests
 * Aisla la configuración de tests del servidor en ejecución
 * 
 * IMPORTANTE: Este archivo solo se ejecuta en el proceso de Jest,
 * NO afecta al servidor que está corriendo en otro proceso.
 */

// Configurar NODE_ENV para tests si no está definido
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'test';
}

// Configurar API_KEY solo para tests si no está definida
// Esto SOLO afecta al proceso de Jest, NO al servidor en ejecución
if (!process.env.API_KEY) {
  process.env.API_KEY = 'test-api-key';
  console.log('⚠️  Test environment: Using test-api-key for tests');
  console.log('⚠️  This does NOT affect the running server');
}
