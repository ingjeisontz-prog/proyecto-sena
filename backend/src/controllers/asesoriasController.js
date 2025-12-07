const { pool } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

const getAsesorias = asyncHandler(async (req, res) => {
  const { cliente_id, usuario_id, servicio_id, estado } = req.query;
  const filters = [];
  const params = [];
  if (cliente_id) { params.push(cliente_id); filters.push(`cliente_id = $${params.length}`); }
  if (usuario_id) { params.push(usuario_id); filters.push(`usuario_id = $${params.length}`); }
  if (servicio_id) { params.push(servicio_id); filters.push(`servicio_id = $${params.length}`); }
  if (estado) { params.push(estado); filters.push(`estado = $${params.length}`); }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
  const result = await pool.query(`SELECT * FROM asesorias ${where} ORDER BY created_at DESC`, params);
  successResponse(res, { total: result.rows.length, asesorias: result.rows }, 'Asesorías obtenidas exitosamente');
});

const getAsesoriaById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM asesorias WHERE id = $1', [id]);
  if (result.rows.length === 0) return errorResponse(res, 'Asesoría no encontrada', 404);
  successResponse(res, result.rows[0], 'Asesoría obtenida exitosamente');
});

const createAsesoria = asyncHandler(async (req, res) => {
  const { titulo, descripcion, fecha, estado, cliente_id, usuario_id, servicio_id } = req.body;
  if (!titulo || !cliente_id || !usuario_id) return errorResponse(res, 'Título, cliente y asesor son requeridos', 400);
  const c = await pool.query('SELECT id FROM clientes WHERE id = $1', [cliente_id]);
  if (c.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  const u = await pool.query('SELECT id FROM usuarios WHERE id = $1', [usuario_id]);
  if (u.rows.length === 0) return errorResponse(res, 'Usuario no encontrado', 404);
  if (servicio_id) {
    const s = await pool.query('SELECT id FROM servicios WHERE id = $1', [servicio_id]);
    if (s.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  }
  const result = await pool.query(
    `INSERT INTO asesorias (titulo, descripcion, fecha, estado, cliente_id, usuario_id, servicio_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [titulo, descripcion || null, fecha || new Date().toISOString().slice(0, 10), estado || 'pendiente', cliente_id, usuario_id, servicio_id || null]
  );
  successResponse(res, result.rows[0], 'Asesoría creada exitosamente', 201);
});

const updateAsesoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, fecha, estado, cliente_id, usuario_id, servicio_id } = req.body;
  const row = await pool.query('SELECT * FROM asesorias WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Asesoría no encontrada', 404);
  if (cliente_id) {
    const c = await pool.query('SELECT id FROM clientes WHERE id = $1', [cliente_id]);
    if (c.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  }
  if (usuario_id) {
    const u = await pool.query('SELECT id FROM usuarios WHERE id = $1', [usuario_id]);
    if (u.rows.length === 0) return errorResponse(res, 'Usuario no encontrado', 404);
  }
  if (servicio_id) {
    const s = await pool.query('SELECT id FROM servicios WHERE id = $1', [servicio_id]);
    if (s.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  }
  const next = await pool.query(
    `UPDATE asesorias SET
      titulo = COALESCE($1, titulo),
      descripcion = COALESCE($2, descripcion),
      fecha = COALESCE($3, fecha),
      estado = COALESCE($4, estado),
      cliente_id = COALESCE($5, cliente_id),
      usuario_id = COALESCE($6, usuario_id),
      servicio_id = COALESCE($7, servicio_id),
      updated_at = NOW()
     WHERE id = $8
     RETURNING *`,
    [titulo || null, descripcion || null, fecha || null, estado || null, cliente_id || null, usuario_id || null, servicio_id || null, id]
  );
  successResponse(res, next.rows[0], 'Asesoría actualizada exitosamente');
});

const deleteAsesoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query;
  const row = await pool.query('SELECT * FROM asesorias WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Asesoría no encontrada', 404);
  if (permanent === 'true') {
    await pool.query('DELETE FROM asesorias WHERE id = $1', [id]);
    return successResponse(res, null, 'Asesoría eliminada permanentemente');
  }
  const next = await pool.query('UPDATE asesorias SET estado = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [id, 'completada']);
  successResponse(res, next.rows[0], 'Asesoría marcada como completada');
});

const toggleAsesoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const row = await pool.query('SELECT estado FROM asesorias WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Asesoría no encontrada', 404);
  const estado = row.rows[0].estado === 'completada' ? 'pendiente' : 'completada';
  const next = await pool.query('UPDATE asesorias SET estado = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [id, estado]);
  successResponse(res, next.rows[0], `Asesoría ${estado === 'completada' ? 'completada' : 'pendiente'}`);
});

module.exports = {
  getAsesorias,
  getAsesoriaById,
  createAsesoria,
  updateAsesoria,
  deleteAsesoria,
  toggleAsesoria,
};
