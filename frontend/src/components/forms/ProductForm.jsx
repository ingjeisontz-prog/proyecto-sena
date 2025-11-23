import PropTypes from 'prop-types';

/**
 * Componente de formulario para crear/editar productos
 */
export default function ProductForm({ formData, onSubmit, onChange, isEditing, loading, categories }) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4 max-h-96 overflow-y-auto">
      {/* Nombre */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nombre *
        </label>
        <input
          type="text"
          name="nombre"
          value={formData.nombre}
          onChange={onChange}
          placeholder="Ej: Laptop Dell"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* SKU */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          SKU *
        </label>
        <input
          type="text"
          name="sku"
          value={formData.sku}
          onChange={onChange}
          placeholder="Ej: DELL-12345"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descripción
        </label>
        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={onChange}
          placeholder="Descripción del producto..."
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Categoría */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Categoría *
        </label>
        <select
          name="categoria_id"
          value={formData.categoria_id}
          onChange={onChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Selecciona una categoría</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      {/* Precio de Costo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Precio de Costo *
        </label>
        <input
          type="number"
          step="0.01"
          name="precio_costo"
          value={formData.precio_costo}
          onChange={onChange}
          placeholder="Ej: 500.00"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Precio de Venta */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Precio de Venta *
        </label>
        <input
          type="number"
          step="0.01"
          name="precio_venta"
          value={formData.precio_venta}
          onChange={onChange}
          placeholder="Ej: 750.00"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Stock */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Stock Actual *
        </label>
        <input
          type="number"
          name="stock_actual"
          value={formData.stock_actual}
          onChange={onChange}
          placeholder="Ej: 10"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Botones */}
      <div className="flex gap-2 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear'}
        </button>
      </div>
    </form>
  );
}

ProductForm.propTypes = {
  formData: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    sku: PropTypes.string.isRequired,
    descripcion: PropTypes.string,
    categoria_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    precio_costo: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    precio_venta: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    stock_actual: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  onSubmit: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  isEditing: PropTypes.bool,
  loading: PropTypes.bool,
  categories: PropTypes.array,
};

ProductForm.defaultProps = {
  categories: [],
  loading: false,
  isEditing: false,
};
