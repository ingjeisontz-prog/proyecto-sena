import { useState, useEffect } from 'react';
import { useProducts, useCategories } from '../hooks';
import { ProductForm } from '../components/forms';
import { ShoppingCart, Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function Products() {
  const { products, loading, fetchProducts, createProduct, updateProduct, deleteProduct, toggleProduct } = useProducts();
  const { categories, fetchCategories } = useCategories();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    sku: '',
    descripcion: '',
    categoria_id: '',
    precio_costo: '',
    precio_venta: '',
    stock_actual: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingId) {
        await updateProduct(editingId, formData);
        alert('Producto actualizado correctamente');
      } else {
        await createProduct(formData);
        alert('Producto creado correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
      alert(error?.response?.data?.message || 'Error al guardar el producto');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, permanent = false) => {
    const message = permanent
      ? '¿Estás seguro de que deseas ELIMINAR PERMANENTEMENTE este producto? Esta acción NO se puede deshacer.'
      : '¿Estás seguro de que deseas desactivar este producto?';
    
    if (!window.confirm(message)) return;

    try {
      await deleteProduct(id, permanent);
      alert(permanent 
        ? 'Producto eliminado permanentemente' 
        : 'Producto desactivado correctamente');
    } catch (error) {
      console.error('Error deleting product:', error);
      const errorMessage = error?.response?.data?.message || error.message;
      
      if (permanent && errorMessage?.includes('ventas')) {
        const desactivar = window.confirm(
          errorMessage + '\n\n¿Deseas desactivarlo en su lugar?'
        );
        if (desactivar) {
          try {
            await deleteProduct(id, false);
            alert('Producto desactivado correctamente');
          } catch (err) {
            alert('Error: ' + (err?.response?.data?.message || err.message));
          }
        }
      } else {
        alert(errorMessage);
      }
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleProduct(id);
    } catch (error) {
      console.error('Error toggling product:', error);
      alert(error?.response?.data?.message || 'Error al cambiar el estado del producto');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      sku: '',
      descripcion: '',
      categoria_id: '',
      precio_costo: '',
      precio_venta: '',
      stock_actual: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      nombre: product.nombre,
      sku: product.sku,
      descripcion: product.descripcion || '',
      categoria_id: product.categoria_id,
      precio_costo: product.precio_costo,
      precio_venta: product.precio_venta,
      stock_actual: product.stock_actual,
    });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const filtered = products.filter(p =>
    `${p.nombre} ${p.sku}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingCart size={32} className="text-blue-600" />
          Artículos de Tecnología
        </h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            if (editingId) resetForm();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nuevo Artículo
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        {/* Búsqueda */}
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {products.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              Mostrando {filtered.length} de {products.length} producto(s)
            </p>
          )}
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="w-full lg:w-full lg:max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">
                {editingId ? 'Editar producto' : 'Nuevo producto'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>
            <ProductForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
              categories={categories}
            />
          </div>
        )}
      </div>

      {/* Tabla de productos */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando productos...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <ShoppingCart size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay productos para mostrar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Producto</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">SKU</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">Precio Venta</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Stock</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Estado</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr 
                  key={product.id} 
                  className={`border-b hover:bg-gray-50 transition ${!product.activo ? 'bg-gray-50' : ''}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div>
                        <p className="font-medium text-gray-900">{product.nombre}</p>
                        <p className="text-xs text-gray-500">{product.descripcion || 'Sin descripción'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{product.sku}</td>
                  <td className="px-6 py-4 text-right text-sm font-medium">
                    ${Number(product.precio_venta || 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center text-sm">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      product.stock_actual > 5 
                        ? 'bg-green-100 text-green-800' 
                        : product.stock_actual > 0
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.stock_actual || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {product.activo ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        Activo
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-300 text-gray-700 rounded-full text-xs font-semibold">
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => openEdit(product)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleToggle(product.id)}
                        className={`p-2 rounded-lg transition ${
                          product.activo
                            ? 'text-yellow-600 hover:bg-yellow-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                        title={product.activo ? 'Desactivar' : 'Activar'}
                      >
                        {product.activo ? '⊘' : '✓'}
                      </button>
                      <button
                        onClick={() => {
                          // Preguntar si desea eliminar permanentemente. OK = permanent, Cancel = soft delete
                          const permanent = window.confirm(
                            '¿Deseas ELIMINAR PERMANENTEMENTE este producto?\n\nPresiona Aceptar para ELIMINAR definitivamente, o Cancelar para solo desactivarlo.'
                          );
                          handleDelete(product.id, permanent);
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Desactivar / Eliminar permanentemente"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
