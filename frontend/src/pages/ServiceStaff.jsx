import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, Pencil, Eye, Power } from 'lucide-react';
import { ServiceStaffForm } from '../components/forms';
import { useServiceStaff } from '../hooks';

export default function ServiceStaffPage() {
  const { serviceStaff, loading, fetchServiceStaff, createServiceStaff, updateServiceStaff, deleteServiceStaff, toggleServiceStaff } = useServiceStaff();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', apellido: '', email: '', telefono: '', especialidad: '', disponibilidad: '' });

  useEffect(() => { fetchServiceStaff(); }, [fetchServiceStaff]);

  const filtered = useMemo(() => {
    return (serviceStaff || [])
      .filter((i) => showInactive ? true : i.activo !== false)
      .filter((i) => `${i.nombre || ''} ${i.apellido || ''} ${i.email || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [serviceStaff, searchTerm, showInactive]);

  const handleOpenCreate = () => { setFormData({ nombre: '', apellido: '', email: '', telefono: '', especialidad: '', disponibilidad: '' }); setEditingId(null); setShowForm(true); };
  const handleEdit = (id) => {
    const found = serviceStaff.find((i) => String(i.id) === String(id));
    if (!found) return;
    setFormData({ nombre: found.nombre || '', apellido: found.apellido || '', email: found.email || '', telefono: found.telefono || '', especialidad: found.especialidad || '', disponibilidad: found.disponibilidad || '' });
    setEditingId(id);
    setShowForm(true);
  };
  const handleChange = (e) => setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleSubmit = async () => {
    if (editingId) await updateServiceStaff(editingId, formData);
    else await createServiceStaff(formData);
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Personal de Servicio</h1>
        <button onClick={handleOpenCreate} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg"><Plus size={16}/> Nuevo Personal</button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2 px-3 py-2 border rounded-lg w-full max-w-md">
          <Search size={16} className="text-gray-500"/>
          <input value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} placeholder="Buscar personal..." className="w-full outline-none"/>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showInactive} onChange={(e)=>setShowInactive(e.target.checked)} /> Ver inactivos</label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((i) => (
          <div key={i.id} className="bg-white rounded-lg shadow p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-medium">{i.nombre} {i.apellido}</div>
              <span className={`text-xs px-2 py-1 rounded-full ${i.activo !== false ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{i.activo !== false ? 'Activo' : 'Inactivo'}</span>
            </div>
            <div className="text-sm text-gray-600">{i.email}</div>
            {i.telefono ? <div className="text-sm text-gray-600">{i.telefono}</div> : null}
            {i.especialidad ? <div className="text-xs text-gray-500">Especialidad: {i.especialidad}</div> : null}
            <div className="flex items-center gap-2 pt-2">
              <button onClick={()=>handleEdit(i.id)} className="px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100"><Pencil size={14}/></button>
              <button onClick={()=>toggleServiceStaff(i.id)} className="px-2 py-1 rounded bg-yellow-50 text-yellow-700 hover:bg-yellow-100"><Power size={14}/></button>
              <button onClick={()=>deleteServiceStaff(i.id, true)} className="px-2 py-1 rounded bg-red-50 text-red-700 hover:bg-red-100"><Trash2 size={14}/></button>
              <button className="ml-auto px-2 py-1 rounded bg-gray-50 text-gray-700"><Eye size={14}/></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-lg w-full max-w-xl">
            <div className="flex items-center justify-between p-4 border-b"><div className="font-semibold">{editingId ? 'Editar personal' : 'Nuevo personal'}</div><button onClick={()=>setShowForm(false)} className="text-gray-500">✕</button></div>
            <div className="p-4">
              <ServiceStaffForm formData={formData} onChange={handleChange} onSubmit={handleSubmit} isEditing={!!editingId} loading={loading} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
