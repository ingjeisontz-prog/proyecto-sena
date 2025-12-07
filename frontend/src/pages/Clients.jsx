import { useState, useEffect } from 'react';
import { useClients } from '../hooks';
import { ClientForm } from '../components/forms';
import { Users, Plus, Edit2, Trash2, Search, Check, X } from 'lucide-react';

export default function ClientsPage() {
  const { clients, loading, fetchClients, createClient, updateClient, deleteClient, toggleClient } = useClients();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showInactive, setShowInactive] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingId) {
        await updateClient(editingId, {
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
        });
        alert('Cliente actualizado correctamente');
      } else {
        await createClient(formData);
        alert('Cliente creado correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving client:', error);
      const message = error?.response?.data?.message || 'Error al guardar el cliente';
      alert(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (client) => {
    try {
      if (client.activo) {
        if (!window.confirm('¿Desactivar este cliente?')) return;
        await deleteClient(client.id, false);
        alert('Cliente desactivado');
      } else {
        if (!window.confirm('¿Eliminar PERMANENTEMENTE este cliente? Esta acción no se puede deshacer.')) return;
        await deleteClient(client.id, true);
        alert('Cliente eliminado permanentemente');
      }
    } catch (error) {
      console.error('Error deleting client:', error);
      alert(error?.response?.data?.message || 'Error al eliminar el cliente');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleClient(id);
    } catch (error) {
      console.error('Error toggling client:', error);
      alert(error?.response?.data?.message || 'Error al cambiar el estado del cliente');
    }
  };

  const resetForm = () => {
    setFormData({ nombre: '', apellido: '', email: '', telefono: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (client) => {
    setEditingId(client.id);
    setFormData({
      nombre: client.nombre,
      apellido: client.apellido,
      email: client.email,
      telefono: client.telefono || '',
    });
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const filtered = clients
    .filter((c) => showInactive || c.activo)
    .filter((c) => `${c.nombre} ${c.apellido} ${c.email}`.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users size={32} className="text-blue-600" />
          Clientes
        </h1>
        <button
          onClick={() => { setShowForm(!showForm); if (editingId) resetForm(); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nuevo Cliente
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <label className="flex items-center text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="mr-2 rounded"
            />
            Mostrar clientes inactivos
          </label>
        </div>

        {showForm && (
          <div className="w-full lg:w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">{editingId ? 'Editar cliente' : 'Nuevo cliente'}</h3>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700 text-xl font-bold">✕</button>
            </div>
            <ClientForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando clientes...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Users size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay clientes para mostrar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Teléfono</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Estado</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr key={client.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm">
                    <span className="font-medium">{client.nombre} {client.apellido}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{client.telefono || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    {client.activo ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                        <Check size={16} /> Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                        <X size={16} /> Inactivo
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex gap-2 justify-center">
                      <button onClick={() => openEdit(client)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Editar">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleToggle(client.id)} className={`p-2 rounded-lg transition ${client.activo ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'}`} title={client.activo ? 'Desactivar' : 'Activar'}>
                        {client.activo ? '⊘' : '✓'}
                      </button>
                      <button onClick={() => handleDelete(client)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition" title="Eliminar">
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
