import { useState, useEffect } from 'react';
import { useCategories } from '../hooks';
import { CategoryForm } from '../components/forms';
import { Tag, Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function Categories() {
  const { categories, loading, fetchCategories, createCategory, updateCategory, deleteCategory, toggleCategory } = useCategories();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCategories(showInactive);
  }, [showInactive, fetchCategories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingId) {
        await updateCategory(editingId, formData);
        alert('Categoría actualizada correctamente');
      } else {
        await createCategory(formData);
        alert('Categoría creada correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving category:', error);
      alert(error?.response?.data?.message || 'Error al guardar la categoría');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, permanent = true) => {
    const message = permanent
      ? '¿Estás seguro de que deseas ELIMINAR PERMANENTEMENTE esta categoría? Esta acción NO se puede deshacer.'
      : '¿Estás seguro de que deseas desactivar esta categoría?';
    
    if (!window.confirm(message)) return;
    
    try {
      await deleteCategory(id, permanent);
      alert(permanent 
        ? 'Categoría eliminada permanentemente' 
        : 'Categoría desactivada correctamente');
    } catch (error) {
      console.error('Error deleting category:', error);
      const errorMessage = error?.response?.data?.message || 'Error al eliminar la categoría';
      
      if (permanent && errorMessage.includes('producto')) {
        const desactivar = window.confirm(
          errorMessage + '\n\n¿Deseas desactivarla en su lugar?'
        );
        if (desactivar) {
          try {
            await deleteCategory(id, false);
            alert('Categoría desactivada correctamente');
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
      await toggleCategory(id);
    } catch (error) {
      console.error('Error toggling category:', error);
      alert(error?.response?.data?.message || 'Error al cambiar el estado de la categoría');
    }
  };

  const resetForm = () => {
    setFormData({ nombre: '', descripcion: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (category) => {
    setEditingId(category.id);
    setFormData({ nombre: category.nombre, descripcion: category.descripcion || '' });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const filtered = categories.filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.descripcion || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Tag size={32} className="text-purple-600" />
          Categorías de Productos
        </h1>
        <button 
          onClick={() => {
            setShowForm(!showForm);
            if (editingId) resetForm();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nueva Categoría
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        {/* Búsqueda y filtros */}
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Buscar categorías..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            Mostrar inactivas
          </label>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="w-full lg:w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">
                {editingId ? 'Editar categoría' : 'Nueva categoría'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>
            <CategoryForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
            />
          </div>
        )}
      </div>

      {/* Grid de categorías */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando categorías...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Tag size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay categorías para mostrar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(category => (
            <div 
              key={category.id} 
              className={`p-4 rounded-lg border transition ${ 
                category.activo 
                  ? 'border-gray-200 hover:shadow-md' 
                  : 'border-dashed border-gray-300 bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-gray-900">{category.nombre}</h4>
                    {!category.activo && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-gray-300 text-gray-700 rounded">
                        Inactiva
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{category.descripcion || 'Sin descripción'}</p>
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => openEdit(category)}
                  className="flex-1 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition text-sm font-medium"
                  title="Editar"
                >
                  <Edit2 size={16} className="inline mr-1" /> Editar
                </button>
                <button 
                  onClick={() => handleToggle(category.id)}
                  className={`flex-1 p-2 rounded-lg transition text-sm font-medium ${
                    category.activo
                      ? 'text-yellow-600 hover:bg-yellow-50'
                      : 'text-green-600 hover:bg-green-50'
                  }`}
                  title={category.activo ? 'Desactivar' : 'Activar'}
                >
                  {category.activo ? 'Desactivar' : 'Activar'}
                </button>
                <button
                  onClick={() => handleDelete(category.id, true)}
                  className="flex-1 p-2 text-red-600 hover:bg-red-50 rounded-lg transition text-sm font-medium"
                  title="Eliminar"
                >
                  <Trash2 size={16} className="inline mr-1" /> Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}