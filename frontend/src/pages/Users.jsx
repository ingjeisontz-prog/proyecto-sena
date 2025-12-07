import { useState, useEffect } from 'react';
import { useUsers, useSalesAdvisors } from '../hooks';
import { UserForm } from '../components/forms';
import { Users, Plus, Edit2, Trash2, Search, Check, X } from 'lucide-react';

export default function UsersPage() {
  const { users, loading, fetchUsers, createUser, updateUser, deleteUser, toggleUser } = useUsers();
  const { salesAdvisors, fetchSalesAdvisors } = useSalesAdvisors();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showInactive, setShowInactive] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    rol: 'vendedor',
    password: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
    fetchSalesAdvisors();
  }, [fetchUsers, fetchSalesAdvisors]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      if (editingId) {
        await updateUser(editingId, {
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
          rol: formData.rol,
        });
        alert('Usuario actualizado correctamente');
      } else {
        if (!formData.password) {
          alert('La contraseña es requerida para nuevos usuarios');
          return;
        }
        await createUser(formData);
        alert('Usuario creado correctamente');
      }
      resetForm();
    } catch (error) {
      console.error('Error saving user:', error);
      const message = error?.response?.data?.message || 'Error al guardar el usuario';
      alert(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (user) => {
    try {
      if (user.activo) {
        if (!window.confirm('¿Estás seguro de que deseas eliminar (desactivar) este usuario?')) return;
        await deleteUser(user.id, false);
        alert('Usuario desactivado');
      } else {
        if (!window.confirm('El usuario ya está inactivo. ¿Deseas eliminarlo permanentemente? Esta acción no se puede deshacer.')) return;
        await deleteUser(user.id, true);
        alert('Usuario eliminado permanentemente');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error?.response?.data?.message || 'Error al eliminar el usuario');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleUser(id);
    } catch (error) {
      console.error('Error toggling user:', error);
      alert(error?.response?.data?.message || 'Error al cambiar el estado del usuario');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      rol: 'vendedor',
      password: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (user) => {
    setEditingId(user.id);
    setFormData({
      nombre: user.nombre,
      apellido: user.apellido,
      email: user.email,
      telefono: user.telefono || '',
      rol: user.rol,
      password: '',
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

  const advisorEmails = new Set((salesAdvisors || []).map((a) => a.email).filter(Boolean));
  const filtered = users
    .filter((u) => showInactive || u.activo)
    .filter((u) =>
      `${u.nombre} ${u.apellido} ${u.email}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

  const getRolBadgeColor = (rol) => {
    const colors = {
      administrador: 'bg-red-100 text-red-800',
      gerente: 'bg-blue-100 text-blue-800',
      vendedor: 'bg-green-100 text-green-800',
    };
    return colors[rol] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Users size={32} className="text-blue-600" />
          Usuarios
        </h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            if (editingId) resetForm();
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} /> Nuevo Usuario
        </button>
      </div>

      <div className="mb-6 flex flex-col lg:flex-row lg:items-start lg:gap-6">
        {/* Búsqueda y filtros */}
        <div className="flex-1 mb-4 lg:mb-0">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar usuarios..."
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
            Mostrar usuarios inactivos
          </label>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="w-full lg:w-96">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">
                {editingId ? 'Editar usuario' : 'Nuevo usuario'}
              </h3>
              <button
                onClick={resetForm}
                className="text-gray-500 hover:text-gray-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>
            <UserForm
              formData={formData}
              onSubmit={handleSubmit}
              onChange={handleFormChange}
              isEditing={!!editingId}
              loading={formLoading}
            />
          </div>
        )}
      </div>

      {/* Tabla de usuarios */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Cargando usuarios...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Users size={48} className="mx-auto text-gray-300 mb-2" />
          <p className="text-gray-500">No hay usuarios para mostrar</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Teléfono</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Rol</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Asesor</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Estado</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm">
                    <span className="font-medium">{user.nombre} {user.apellido}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.telefono || '-'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRolBadgeColor(user.rol)}`}>
                      {user.rol}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {user.rol === 'vendedor' || advisorEmails.has(user.email) ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">Sí</span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {user.activo ? (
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
                      <button
                        onClick={() => openEdit(user)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Editar"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleToggle(user.id)}
                        className={`p-2 rounded-lg transition ${
                          user.activo
                            ? 'text-yellow-600 hover:bg-yellow-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                        title={user.activo ? 'Desactivar' : 'Activar'}
                      >
                        {user.activo ? '⊘' : '✓'}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Eliminar"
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
