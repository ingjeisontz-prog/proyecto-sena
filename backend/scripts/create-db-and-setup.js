const { Pool } = require('pg');
const path = require('path');
const { spawn } = require('child_process');
require('dotenv').config();

async function createDatabase() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_HOST || !DB_PORT || !DB_USER || !DB_PASSWORD || !DB_NAME) {
    throw new Error('Faltan variables .env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME');
  }

  const adminPool = new Pool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: String(DB_PASSWORD),
    database: 'postgres',
  });

  try {
    const exists = await adminPool.query('SELECT 1 FROM pg_database WHERE datname = $1', [DB_NAME]);
    if (exists.rowCount === 0) {
      await adminPool.query(`CREATE DATABASE "${DB_NAME}" WITH OWNER "${DB_USER}" ENCODING 'UTF8' TEMPLATE template0`);
      console.log(`✓ Base de datos creada: ${DB_NAME}`);
    } else {
      console.log(`• La base de datos ya existe: ${DB_NAME}`);
    }
  } finally {
    await adminPool.end();
  }
}

function runNodeScript(args) {
  return new Promise((resolve, reject) => {
    const backendRoot = path.join(__dirname, '..');
    const child = spawn(process.execPath, args, { cwd: backendRoot, stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Proceso terminó con código ${code}`));
    });
  });
}

async function main() {
  try {
    await createDatabase();
    await runNodeScript(['scripts/apply-sql.js', '../database/schema.sql']);
    await runNodeScript(['scripts/apply-sql.js', '../database/seeds.sql']);
    console.log('✓ Base local inicializada con esquema y datos');
  } catch (err) {
    console.error('❌ Error inicializando base local:', err.message);
    process.exitCode = 1;
  }
}

main();

