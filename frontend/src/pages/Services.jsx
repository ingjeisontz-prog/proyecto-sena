import { useState, useEffect } from 'react';
import { useServices, useServiceStaff } from '../hooks';
import { ServiceForm } from '../components/forms';
import { Wrench, Plus, Edit2, Trash2, Search } from 'lucide-react';

export default function Services() {
  const { services, loading, fetchServices, createService, updateService, deleteService, toggleService } = useServices();
  const { serviceStaff, fetchServiceStaff } = useServiceStaff();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '', precio: '', estado: 'activo', responsable_id: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState('');

  useEffect(() => {
    fetchServices();
    fetchServiceStaff();
  }, [fetchServices, fetchServiceStaff]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingId) {
        await updateService(editingId, formData);
        alert('Servicio actualizado correctamente');
      } else {
        await createService(formData);
        alert('Servicio creado correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving service:', error);
      alert(error?.response?.data?.message || 'Error al guardar el servicio');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id, permanent = false) => {
    const message = permanent
      ? '¿Eliminar PERMANENTEMENTE este servicio? Esta acción NO se puede deshacer.'
      : '¿Deseas desactivar este servicio?';
    if (!window.confirm(message)) return;
    try {
      await deleteService(id, permanent);
      alert(permanent ? 'Servicio eliminado permanentemente' : 'Servicio desactivado');
    } catch (error) {
      console.error('Error deleting service:', error);
      alert(error?.response?.data?.message || 'Error al eliminar servicio');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleService(id);
    } catch (error) {
      console.error('Error toggling service:', error);
      alert(error?.response?.data?.message || 'Error al cambiar estado del servicio');
    }
  };

  const resetForm = () => {
    setFormData({ nombre: '', descripcion: '', precio: '', estado: 'activo', responsable_id: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (svc) => {
    setEditingId(svc.id);
    setFormData({
      nombre: svc.nombre,
      descripcion: svc.descripcion || '',
      precio: svc.precio || '',
      estado: svc.estado || 'activo',
      responsable_id: svc.responsable_id || '',
    });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const filtered = services
    .filter((s) => `${s.nombre} ${s.descripcion || ''}`.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter((s) => (selectedStaffId ? String(s.responsable_id) === String(selectedStaffId) : true));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Wrench size={32} className="text-blue-600" />
          Servicios Tecnológicos
        </h1>
        <button onClick={() => { setShowForm(!showForm); if (editingId) resetForm(); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Plus size={16} /> Nuevo Servicio
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar servicios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {services.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">Mostrando {filtered.length} de {services.length} servicio(s)</p>
          )}
        </div>
        {selectedStaffId && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-500">Filtros:</span>
            <button
              onClick={() => setSelectedStaffId('')}
              className="px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs hover:bg-green-100"
              title="Quitar filtro de responsable"
            >
              Responsable: {(() => { const p = serviceStaff.find((u) => String(u.id) === String(selectedStaffId)); return p ? `${p.nombre} ${p.apellido}` : '—'; })()}
              <span className="ml-2">✕</span>
            </button>
          </div>
        )}

        {showForm && (
          <div className="w-full lg:w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">{editingId ? 'Editar servicio' : 'Nuevo servicio'}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700 text-xl font-bold">✕</button>
            </div>
            <ServiceForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
              staff={serviceStaff}
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando servicios...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Wrench size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay servicios para mostrar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Servicio</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Precio</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Responsable</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Estado</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((svc) => (
                <tr key={svc.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{svc.nombre}</p>
                      <p className="text-xs text-gray-500">{svc.descripcion || 'Sin descripción'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">${Number(svc.precio || 0).toFixed(2)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {(() => {
                      const p = serviceStaff.find((u) => String(u.id) === String(svc.responsable_id));
                      const label = p ? `${p.nombre} ${p.apellido}` : '—';
                      return (
                        <button
                          onClick={() => setSelectedStaffId(svc.responsable_id || '')}
                          className="px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs hover:bg-green-100"
                          title="Filtrar por responsable"
                        >
                          {label}
                        </button>
                      );
                    })()}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {svc.estado !== 'inactivo' ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">Activo</span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-300 text-gray-700 rounded-full text-xs font-semibold">Inactivo</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex gap-2 justify-center">
                      <button onClick={() => openEdit(svc)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Editar">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleToggle(svc.id)} className={`p-2 rounded-lg transition ${svc.estado !== 'inactivo' ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'}`} title={svc.estado !== 'inactivo' ? 'Desactivar' : 'Activar'}>
                        {svc.estado !== 'inactivo' ? '⊘' : '✓'}
                      </button>
                      <button onClick={() => handleDelete(svc.id, true)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Eliminar">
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
