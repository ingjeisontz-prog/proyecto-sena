import { useState, useEffect } from 'react';
import { useAdvisories, useUsers, useServices, useClients, useSalesAdvisors } from '../hooks';
import { AdvisoryForm } from '../components/forms';
import { MessageSquare, Plus, Edit2, Trash2, Search, X } from 'lucide-react';

export default function Advisories() {
  const { advisories, loading, fetchAdvisories, createAdvisory, updateAdvisory, deleteAdvisory } = useAdvisories();
  const { users, fetchUsers } = useUsers();
  const { salesAdvisors, fetchSalesAdvisors } = useSalesAdvisors();
  const { services, fetchServices } = useServices();
  const { clients, fetchClients } = useClients();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ titulo: '', descripcion: '', fecha: '', estado: 'pendiente' });
  const [searchTerm, setSearchTerm] = useState('');
  const [formLoading] = useState(false);
  const userMap = Object.fromEntries((salesAdvisors.length ? salesAdvisors : users).map((u) => [u.id, `${u.nombre} ${u.apellido}`]));
  const serviceMap = Object.fromEntries(services.map((s) => [s.id, s.nombre]));
  const clientMap = Object.fromEntries(clients.map((c) => [c.id, `${c.nombre} ${c.apellido}`]));
  const [selectedUserId,   setSelectedUserId] = useState('');
  const [selectedServiceId,setSelectedServiceId] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');

  useEffect(() => {
    fetchAdvisories();
    fetchUsers();
    fetchServices();
    fetchClients();
    fetchSalesAdvisors();
  }, [fetchAdvisories, fetchUsers, fetchServices, fetchClients, fetchSalesAdvisors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAdvisory(editingId, formData);
        alert('Asesoría actualizada correctamente');
      } else {
        await createAdvisory(formData);
        alert('Asesoría creada correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error guardando asesoría:', error);
      alert(error?.response?.data?.message || 'Error al guardar la asesoría');
    }
  };

  const resetForm = () => {
    setFormData({ titulo: '', descripcion: '', fecha: '', estado: 'pendiente', cliente_id: '', usuario_id: '', servicio_id: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (adv) => {
    setEditingId(adv.id);
    setFormData({
      titulo: adv.titulo || '',
      descripcion: adv.descripcion || '',
      fecha: adv.fecha || adv.created_at || '',
      estado: adv.estado || 'pendiente',
      cliente_id: adv.cliente_id || adv.client_id || '',
      usuario_id: adv.usuario_id || adv.user_id || '',
      servicio_id: adv.servicio_id || adv.service_id || '',
    });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const filtered = advisories
    .filter((a) => `${a.titulo || ''} ${a.descripcion || ''}`.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter((a) => {
      const advUserId = a.usuario_id || a.user_id || '';
      const advSvcId  = a.servicio_id || a.service_id || '';
      const advClientId = a.cliente_id || a.client_id || '';
      const userOk = selectedUserId ? String(advUserId) === String(selectedUserId) : true;
      const svcOk  = selectedServiceId ? String(advSvcId) === String(selectedServiceId) : true;
      const clientOk = selectedClientId ? String(advClientId) === String(selectedClientId) : true;
      return userOk && svcOk && clientOk;
    });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <MessageSquare size={32} className="text-blue-600" />
          Asesorías Tecnológicas
        </h1>
        <button
          onClick={() => { setShowForm(!showForm); if (editingId) resetForm(); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nueva Asesoría
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar asesorías..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {advisories.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">Mostrando {filtered.length} de {advisories.length} asesoría(s)</p>
          )}
          {(selectedUserId || selectedServiceId || selectedClientId) && (
            <div className="mt-2 flex items-center gap-2">
              {selectedClientId && (
                <button
                  onClick={() => setSelectedClientId('')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs"
                  title="Quitar filtro de cliente"
                >
                  Cliente: {clientMap[selectedClientId] || selectedClientId} <X size={14} />
                </button>
              )}
              {selectedUserId && (
                <button
                  onClick={() => setSelectedUserId('')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs"
                  title="Quitar filtro de usuario"
                >
                  Usuario: {userMap[selectedUserId] || selectedUserId} <X size={14} />
                </button>
              )}
              {selectedServiceId && (
                <button
                  onClick={() => setSelectedServiceId('')}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs"
                  title="Quitar filtro de servicio"
                >
                  Servicio: {serviceMap[selectedServiceId] || selectedServiceId} <X size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        {showForm && (
          <div className="w-full lg:w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">{editingId ? 'Editar asesoría' : 'Nueva asesoría'}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700 text-xl font-bold">✕</button>
            </div>
            <AdvisoryForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
              users={users}
              advisors={salesAdvisors}
              services={services}
              clients={clients}
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando asesorías...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <MessageSquare size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay asesorías para mostrar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a) => (
            <div key={a.id} className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{a.titulo}</h4>
                  <p className="text-sm text-gray-600">{a.descripcion || 'Sin descripción'}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedClientId(a.cliente_id || a.client_id || '')}
                      className="px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs hover:bg-green-100"
                      title="Filtrar por cliente"
                    >
                      Cliente: {clientMap[a.cliente_id || a.client_id] || 'Sin cliente'}
                    </button>
                    <button
                      onClick={() => setSelectedUserId(a.usuario_id || a.user_id || '')}
                      className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs hover:bg-blue-100"
                      title="Filtrar por asesor"
                    >
                      Asesor: {userMap[a.usuario_id || a.user_id] || 'Sin asesor'}
                    </button>
                    <button
                      onClick={() => setSelectedServiceId(a.servicio_id || a.service_id || '')}
                      className="px-2 py-1 rounded-full bg-purple-50 text-purple-700 text-xs hover:bg-purple-100"
                      title="Filtrar por servicio"
                    >
                      Servicio: {serviceMap[a.servicio_id || a.service_id] || 'Sin servicio'}
                    </button>
                  </div>
                </div>
                <button onClick={() => openEdit(a)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Editar">
                  <Edit2 size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between text-sm mt-3">
                <span className="text-gray-500">{a.estado || 'pendiente'}</span>
                <span className="text-gray-400">{a.fecha || a.created_at ? new Date(a.fecha || a.created_at).toLocaleDateString() : ''}</span>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => deleteAdvisory(a.id, true)} className="flex-1 p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Eliminar">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
