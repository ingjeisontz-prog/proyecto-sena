const { Pool } = require('pg');

/**
 * Simple audit logger that ensures `audit_logs` table exists and inserts a record.
 * @param {Pool} pool - pg Pool instance
 * @param {Object} opts - { action, table, record_id, user_id, before, after }
 */
async function ensureAuditTable(pool) {
  const createSql = `
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      action TEXT NOT NULL,
      table_name TEXT NOT NULL,
      record_id INTEGER,
      user_id INTEGER,
      before_data JSONB,
      after_data JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
  `;
  await pool.query(createSql);
}

async function logAudit(pool, { action, table, record_id = null, user_id = null, before = null, after = null }) {
  if (!pool) throw new Error('Pool is required for audit logging');

  await ensureAuditTable(pool);

  const insertSql = `
    INSERT INTO audit_logs (action, table_name, record_id, user_id, before_data, after_data)
    VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
  `;

  await pool.query(insertSql, [action, table, record_id, user_id, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null]);
}

module.exports = {
  logAudit,
};
