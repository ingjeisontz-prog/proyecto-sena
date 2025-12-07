import PropTypes from 'prop-types';

/**
 * Componente de formulario para crear/editar categorías
 */
export default function CategoryForm({ formData, onSubmit, onChange, isEditing, loading }) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <form onSubmit={handleFormSubmit} className="card-dark space-y-4">
      {/* Nombre */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Nombre *
        </label>
        <input type="text" name="nombre" value={formData.nombre} onChange={onChange} placeholder="Ej: Electrónica" required className="input-field" />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Descripción
        </label>
        <textarea name="descripcion" value={formData.descripcion} onChange={onChange} placeholder="Describe esta categoría..." rows="4" className="input-field resize-none" />
      </div>

      {/* Botones */}
      <div className="flex gap-2 pt-4">
        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
          {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
}

CategoryForm.propTypes = {
  formData: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    descripcion: PropTypes.string,
  }).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  isEditing: PropTypes.bool,
  loading: PropTypes.bool,
};
