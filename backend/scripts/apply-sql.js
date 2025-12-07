const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { pool } = require('../src/config/database');

function readSqlFile(sqlPath) {
  const abs = path.isAbsolute(sqlPath) ? sqlPath : path.join(process.cwd(), sqlPath);
  if (!fs.existsSync(abs)) throw new Error(`Archivo SQL no encontrado: ${abs}`);
  let content = fs.readFileSync(abs, 'utf8');
  content = content.replace(/^\uFEFF/, ''); // BOM
  return content;
}

function splitStatements(sql) {
  const lines = sql.split('\n');
  const cleaned = [];
  for (const l of lines) {
    const trimmed = l.trim();
    if (trimmed.startsWith('--')) continue; // comentario línea
    cleaned.push(l);
  }
  const joined = cleaned.join('\n');
  // dividir por ';' de fin de sentencia
  return joined
    .split(/;[\r\n]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);
}

async function applySql(sqlPath) {
  const sql = readSqlFile(sqlPath);
  const statements = splitStatements(sql);
  console.log(`Aplicando ${statements.length} sentencias desde ${sqlPath}...`);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const [i, stmt] of statements.entries()) {
      await client.query(stmt);
      if ((i + 1) % 10 === 0) console.log(`  ✓ ${i + 1} ejecutadas`);
    }
    await client.query('COMMIT');
    console.log('✓ SQL aplicado correctamente');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error aplicando SQL:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
  }
}

async function main() {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error('Uso: node scripts/apply-sql.js <ruta-al-archivo.sql>');
    process.exit(1);
  }
  await applySql(fileArg);
}

main();

