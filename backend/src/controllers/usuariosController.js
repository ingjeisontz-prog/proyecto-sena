const { pool } = require('../config/database');
const { hashPassword, comparePassword } = require('../utils/bcrypt');
const { successResponse, errorResponse } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Obtener todos los usuarios
 * @route   GET /api/usuarios
 * @access  Private (Admin)
 */
const getAll = asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at FROM usuarios ORDER BY created_at DESC'
  );

  successResponse(res, result.rows, 'Usuarios obtenidos exitosamente');
});

/**
 * @desc    Obtener usuario por ID
 * @route   GET /api/usuarios/:id
 * @access  Private
 */
const getById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await pool.query(
    'SELECT id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at FROM usuarios WHERE id = $1',
    [id]
  );

  if (result.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  successResponse(res, result.rows[0], 'Usuario obtenido exitosamente');
});

/**
 * @desc    Crear nuevo usuario
 * @route   POST /api/usuarios
 * @access  Private (Admin)
 */
const create = asyncHandler(async (req, res) => {
  const { nombre, apellido, email, password, telefono, rol } = req.body;

  // Validar campos requeridos
  if (!nombre || !apellido || !email || !password) {
    return errorResponse(res, 'Nombre, apellido, email y contraseña son requeridos', 400);
  }

  // Validar que el email no exista
  const checkEmail = await pool.query(
    'SELECT id FROM usuarios WHERE email = $1',
    [email.toLowerCase()]
  );

  if (checkEmail.rows.length > 0) {
    return errorResponse(res, 'El email ya está registrado', 409);
  }

  // Validar rol
  const validRoles = ['administrador', 'vendedor', 'gerente'];
  const userRole = rol || 'vendedor';
  if (!validRoles.includes(userRole)) {
    return errorResponse(res, `Rol inválido. Debe ser uno de: ${validRoles.join(', ')}`, 400);
  }

  // Hash de contraseña
  const hashedPassword = await hashPassword(password);

  // Insertar usuario
  const result = await pool.query(
    `INSERT INTO usuarios (nombre, apellido, email, password, telefono, rol, activo)
     VALUES ($1, $2, $3, $4, $5, $6, true)
     RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at`,
    [nombre, apellido, email.toLowerCase(), hashedPassword, telefono || null, userRole]
  );

  successResponse(res, result.rows[0], 'Usuario creado exitosamente', 201);
});

/**
 * @desc    Actualizar usuario
 * @route   PUT /api/usuarios/:id
 * @access  Private (Admin)
 */
const update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nombre, apellido, email, telefono, rol } = req.body;

  // Validar que el usuario exista
  const checkUser = await pool.query('SELECT id FROM usuarios WHERE id = $1', [id]);

  if (checkUser.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  // Si se intenta cambiar email, validar que no exista otro con ese email
  if (email) {
    const checkEmail = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
      [email.toLowerCase(), id]
    );

    if (checkEmail.rows.length > 0) {
      return errorResponse(res, 'El email ya está registrado por otro usuario', 409);
    }
  }

  // Validar rol
  if (rol) {
    const validRoles = ['administrador', 'vendedor', 'gerente'];
    if (!validRoles.includes(rol)) {
      return errorResponse(res, `Rol inválido. Debe ser uno de: ${validRoles.join(', ')}`, 400);
    }
  }

  // Construir query dinámicamente
  const updates = [];
  const values = [];
  let paramCount = 1;

  if (nombre !== undefined) {
    updates.push(`nombre = $${paramCount++}`);
    values.push(nombre);
  }
  if (apellido !== undefined) {
    updates.push(`apellido = $${paramCount++}`);
    values.push(apellido);
  }
  if (email !== undefined) {
    updates.push(`email = $${paramCount++}`);
    values.push(email.toLowerCase());
  }
  if (telefono !== undefined) {
    updates.push(`telefono = $${paramCount++}`);
    values.push(telefono);
  }
  if (rol !== undefined) {
    updates.push(`rol = $${paramCount++}`);
    values.push(rol);
  }

  if (updates.length === 0) {
    return errorResponse(res, 'No hay campos para actualizar', 400);
  }

  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await pool.query(
    `UPDATE usuarios SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at`,
    values
  );

  successResponse(res, result.rows[0], 'Usuario actualizado exitosamente');
});

/**
 * @desc    Eliminar usuario (soft o hard delete)
 * @route   DELETE /api/usuarios/:id
 * @access  Private (Admin)
 */
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permanent } = req.query;

  // Validar que el usuario exista
  const checkUser = await pool.query('SELECT id FROM usuarios WHERE id = $1', [id]);

  if (checkUser.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  // Evitar auto-eliminación
  if (req.user && req.user.id === parseInt(id)) {
    return errorResponse(res, 'No puedes eliminar tu propia cuenta', 403);
  }

  if (permanent === 'true') {
    // Eliminación permanente (hard delete)
    await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
  } else {
    // Soft delete (desactivar)
    await pool.query(
      'UPDATE usuarios SET activo = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );
  }

  const message = permanent === 'true' ? 'Usuario eliminado permanentemente' : 'Usuario desactivado';
  successResponse(res, { id }, message);
});

/**
 * @desc    Alternar estado activo/inactivo del usuario
 * @route   PATCH /api/usuarios/:id/toggle
 * @access  Private (Admin)
 */
const toggle = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Validar que el usuario exista
  const checkUser = await pool.query('SELECT id, activo FROM usuarios WHERE id = $1', [id]);

  if (checkUser.rows.length === 0) {
    return errorResponse(res, 'Usuario no encontrado', 404);
  }

  const currentStatus = checkUser.rows[0].activo;

  // Actualizar estado
  const result = await pool.query(
    `UPDATE usuarios SET activo = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, nombre, apellido, email, telefono, rol, activo, created_at, updated_at`,
    [!currentStatus, id]
  );

  const message = `Usuario ${!currentStatus ? 'activado' : 'desactivado'} exitosamente`;
  successResponse(res, result.rows[0], message);
});

module.exports = {
  getAll,
  getById,
  create,
  update,
  deleteUser,
  toggle,
};
