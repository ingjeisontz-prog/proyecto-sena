const app = require('./app');
const config = require('./config/config');
const { testConnection } = require('./config/database');

// Puerto donde arrancará el servidor
const PORT = config.server.port;

/**
 * Función para iniciar el servidor
 */
const startServer = async () => {
  try {
    console.log('\n===========================================');
    console.log('🚀 INICIANDO SERVIDOR');
    console.log('===========================================');

    // ============================================
    // PROBAR CONEXIÓN A LA BASE DE DATOS
    // ============================================
    console.log('\n📊 Probando conexión a PostgreSQL...');
    const dbConnected = await testConnection();

    if (!dbConnected) {
      console.error('\n❌ No se pudo conectar a la base de datos.');
      console.error('Verifica tu archivo .env y que PostgreSQL esté corriendo.');
      process.exit(1);
    }

    const tryListen = (port) => new Promise((resolve, reject) => {
      const server = app.listen(port, () => resolve({ server, port }));
      server.on('error', reject);
    });

    let chosenPort = Number(PORT) || 3000;
    let serverInstance = null;
    const maxAttempts = 10;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const { server, port } = await tryListen(chosenPort);
        serverInstance = server;
        chosenPort = port;
        break;
      } catch (err) {
        if (err && err.code === 'EADDRINUSE') {
          console.warn(`\n⚠ Puerto ${chosenPort} en uso. Probando ${chosenPort + 1}...`);
          chosenPort += 1;
          continue;
        }
        throw err;
      }
    }

    if (!serverInstance) {
      throw new Error(`No se pudo iniciar el servidor. Puertos ${Number(PORT)}-${Number(PORT) + maxAttempts - 1} ocupados.`);
    }

    console.log('\n===========================================');
    console.log('✅ SERVIDOR INICIADO EXITOSAMENTE');
    console.log('===========================================');
    console.log(`📍 Entorno:        ${config.server.env}`);
    console.log(`🌐 Puerto:         ${chosenPort}`);
    console.log(`🔗 URL Local:      http://localhost:${chosenPort}`);
    console.log(`💚 Health Check:   http://localhost:${chosenPort}/api/health`);
    console.log('===========================================');
    console.log(`⏰ Servidor iniciado a las ${new Date().toLocaleString()}`);
    console.log('👀 Esperando peticiones...\n');

  } catch (error) {
    console.error('\n❌ Error fatal al iniciar el servidor:');
    console.error(error);
    process.exit(1);
  }
};

// ============================================
// MANEJO DE ERRORES GLOBALES
// ============================================

// Promesas rechazadas no manejadas
process.on('unhandledRejection', (err) => {
  console.error('\n💥 UNHANDLED REJECTION! Apagando servidor...');
  console.error('Error:', err.name, err.message);
  console.error(err);
  process.exit(1);
});

// Excepciones no capturadas
process.on('uncaughtException', (err) => {
  console.error('\n💥 UNCAUGHT EXCEPTION! Apagando servidor...');
  console.error('Error:', err.name, err.message);
  console.error(err);
  process.exit(1);
});

// Señales del sistema
process.on('SIGTERM', () => {
  console.log('\n👋 SIGTERM recibido. Cerrando servidor gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT recibido (Ctrl+C). Cerrando servidor...');
  process.exit(0);
});

// ============================================
// INICIAR SERVIDOR
// ============================================

startServer();
