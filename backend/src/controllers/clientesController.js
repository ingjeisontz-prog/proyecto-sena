const { pool } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

const getClientes = asyncHandler(async (req, res) => {
  const { activo } = req.query;
  let query = 'SELECT * FROM clientes';
  const params = [];
  if (activo !== undefined) {
    query += ' WHERE activo = $1';
    params.push(activo === 'true');
  }
  query += ' ORDER BY nombre ASC, apellido ASC';
  const result = await pool.query(query, params);
  successResponse(res, { total: result.rows.length, clientes: result.rows }, 'Clientes obtenidos exitosamente');
});

const getClienteById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM clientes WHERE id = $1', [id]);
  if (result.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  successResponse(res, result.rows[0], 'Cliente obtenido exitosamente');
});

const createCliente = asyncHandler(async (req, res) => {
  const { nombre, apellido, email, telefono } = req.body;
  if (!nombre || !apellido || !email) return errorResponse(res, 'Nombre, apellido y email son requeridos', 400);
  const exists = await pool.query('SELECT id FROM clientes WHERE LOWER(email) = LOWER($1)', [email]);
  if (exists.rows.length > 0) return errorResponse(res, 'El email ya está registrado', 409);
  const result = await pool.query(
    `INSERT INTO clientes (nombre, apellido, email, telefono, activo)
     VALUES ($1, $2, $3, $4, true)
     RETURNING *`,
    [nombre, apellido, email.toLowerCase(), telefono || null]
  );
  successResponse(res, result.rows[0], 'Cliente creado exitosamente', 201);
});

const updateCliente = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email, telefono, activo } = req.body;
  const row = await pool.query('SELECT * FROM clientes WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  if (email) {
    const emailExists = await pool.query('SELECT id FROM clientes WHERE LOWER(email) = LOWER($1) AND id != $2', [email, id]);
    if (emailExists.rows.length > 0) return errorResponse(res, 'El email ya está registrado', 409);
  }
  const next = await pool.query(
    `UPDATE clientes SET
      nombre = COALESCE($1, nombre),
      apellido = COALESCE($2, apellido),
      email = COALESCE($3, email),
      telefono = COALESCE($4, telefono),
      activo = COALESCE($5, activo),
      updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [nombre || null, apellido || null, email ? email.toLowerCase() : null, telefono || null, typeof activo === 'boolean' ? activo : null, id]
  );
  successResponse(res, next.rows[0], 'Cliente actualizado exitosamente');
});

const deleteCliente = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query;
  const row = await pool.query('SELECT * FROM clientes WHERE id = $1', [id]);
  if (row.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  if (permanent === 'true') {
    await pool.query('DELETE FROM clientes WHERE id = $1', [id]);
    return successResponse(res, null, 'Cliente eliminado permanentemente');
  }
  const next = await pool.query('UPDATE clientes SET activo = false, updated_at = NOW() WHERE id = $1 RETURNING *', [id]);
  successResponse(res, next.rows[0], 'Cliente desactivado');
});

const toggleCliente = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const next = await pool.query('UPDATE clientes SET activo = NOT activo, updated_at = NOW() WHERE id = $1 RETURNING *', [id]);
  if (next.rows.length === 0) return errorResponse(res, 'Cliente no encontrado', 404);
  const estado = next.rows[0].activo ? 'activado' : 'desactivado';
  successResponse(res, next.rows[0], `Cliente ${estado} exitosamente`);
});

module.exports = {
  getClientes,
  getClienteById,
  createCliente,
  updateCliente,
  deleteCliente,
  toggleCliente,
};
