import PropTypes from 'prop-types';

/**
 * Componente de formulario para crear/editar usuarios
 */
export default function UserForm({ formData, onSubmit, onChange, isEditing, loading }) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <form onSubmit={handleFormSubmit} className="card-dark space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Nombre *
          </label>
          <input type="text" name="nombre" value={formData.nombre} onChange={onChange} placeholder="Ej: Juan" required className="input-field" />
        </div>

        {/* Apellido */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Apellido *
          </label>
          <input type="text" name="apellido" value={formData.apellido} onChange={onChange} placeholder="Ej: Pérez" required className="input-field" />
        </div>
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Email *
        </label>
        <input type="email" name="email" value={formData.email} onChange={onChange} placeholder="Ej: juan@correo.com" required className="input-field" />
      </div>

      {/* Teléfono */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Teléfono
        </label>
        <input type="tel" name="telefono" value={formData.telefono} onChange={onChange} placeholder="Ej: +57 300 123 4567" className="input-field" />
      </div>

      {/* Rol */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Rol *
        </label>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            id="es-asesor"
            checked={String(formData.rol).toLowerCase() === 'vendedor'}
            onChange={(e) => {
              if (e.target.checked) {
                onChange({ target: { name: 'rol', value: 'vendedor' } });
              }
            }}
            className="rounded"
          />
          <label htmlFor="es-asesor" className="text-sm text-gray-700">Es asesor de ventas</label>
        </div>
        <select name="rol" value={formData.rol} onChange={onChange} disabled={String(formData.rol).toLowerCase() === 'vendedor'} className="input-field">
          <option value="vendedor">Vendedor</option>
          <option value="gerente">Gerente</option>
          <option value="administrador">Administrador</option>
        </select>
        {String(formData.rol).toLowerCase() === 'vendedor' && (
          <p className="mt-1 text-xs text-gray-500">Marcado como asesor de ventas</p>
        )}
      </div>

      {/* Contraseña - Solo para nuevos usuarios */}
      {!isEditing && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Contraseña *
          </label>
          <input type="password" name="password" value={formData.password} onChange={onChange} placeholder="Mínimo 6 caracteres" required={!isEditing} className="input-field" />
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-2 pt-4">
        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
          {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
}

UserForm.propTypes = {
  formData: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    apellido: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    telefono: PropTypes.string,
    rol: PropTypes.string.isRequired,
    password: PropTypes.string,
  }).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  isEditing: PropTypes.bool,
  loading: PropTypes.bool,
};
