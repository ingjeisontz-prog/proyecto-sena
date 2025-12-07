const { pool } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

const getServicios = asyncHandler(async (req, res) => {
  const { estado } = req.query;
  let query = 'SELECT * FROM servicios';
  const params = [];
  if (estado) {
    query += ' WHERE estado = $1';
    params.push(estado);
  }
  query += ' ORDER BY nombre ASC';
  const result = await pool.query(query, params);
  successResponse(res, { total: result.rows.length, servicios: result.rows }, 'Servicios obtenidos exitosamente');
});

const getServicioById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM servicios WHERE id = $1', [id]);
  if (result.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  successResponse(res, result.rows[0], 'Servicio obtenido exitosamente');
});

const createServicio = asyncHandler(async (req, res) => {
  const { nombre, descripcion, precio, estado, responsable_id } = req.body;
  if (!nombre || precio === undefined) return errorResponse(res, 'Nombre y precio son requeridos', 400);
  if (responsable_id) {
    const staff = await pool.query('SELECT id FROM personal_servicio WHERE id = $1', [responsable_id]);
    if (staff.rows.length === 0) return errorResponse(res, 'Responsable no encontrado', 404);
  }
  const result = await pool.query(
    `INSERT INTO servicios (nombre, descripcion, precio, estado, responsable_id, activo)
     VALUES ($1, $2, $3, $4, $5, true)
     RETURNING *`,
    [nombre, descripcion || null, precio, estado || 'activo', responsable_id || null]
  );
  successResponse(res, result.rows[0], 'Servicio creado exitosamente', 201);
});

const updateServicio = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio, estado, responsable_id, activo } = req.body;
  const row = await pool.query('SELECT * FROM servicios WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  if (responsable_id) {
    const staff = await pool.query('SELECT id FROM personal_servicio WHERE id = $1', [responsable_id]);
    if (staff.rows.length === 0) return errorResponse(res, 'Responsable no encontrado', 404);
  }
  const next = await pool.query(
    `UPDATE servicios SET
      nombre = COALESCE($1, nombre),
      descripcion = COALESCE($2, descripcion),
      precio = COALESCE($3, precio),
      estado = COALESCE($4, estado),
      responsable_id = COALESCE($5, responsable_id),
      activo = COALESCE($6, activo),
      updated_at = NOW()
     WHERE id = $7
     RETURNING *`,
    [nombre || null, descripcion || null, precio === undefined ? null : precio, estado || null, responsable_id || null, typeof activo === 'boolean' ? activo : null, id]
  );
  successResponse(res, next.rows[0], 'Servicio actualizado exitosamente');
});

const deleteServicio = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query;
  const row = await pool.query('SELECT * FROM servicios WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  if (permanent === 'true') {
    await pool.query('DELETE FROM servicios WHERE id = $1', [id]);
    return successResponse(res, null, 'Servicio eliminado permanentemente');
  }
  const next = await pool.query('UPDATE servicios SET estado = $2, activo = false, updated_at = NOW() WHERE id = $1 RETURNING *', [id, 'inactivo']);
  successResponse(res, next.rows[0], 'Servicio desactivado');
});

const toggleServicio = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const row = await pool.query('SELECT estado FROM servicios WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Servicio no encontrado', 404);
  const estado = row.rows[0].estado === 'inactivo' ? 'activo' : 'inactivo';
  const next = await pool.query('UPDATE servicios SET estado = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [id, estado]);
  successResponse(res, next.rows[0], `Servicio ${estado === 'activo' ? 'activado' : 'desactivado'} exitosamente`);
});

module.exports = {
  getServicios,
  getServicioById,
  createServicio,
  updateServicio,
  deleteServicio,
  toggleServicio,
};
