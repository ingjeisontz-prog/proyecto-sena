import { useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { BarChart3, Users, Package, FolderTree } from 'lucide-react';
import { useCategories, useProducts, useUsers, useSales, useAdvisories } from '../hooks';

export default function Dashboard() {
  const { user } = useAuth();
  const { categories, fetchCategories, loading: loadingCategories } = useCategories();
  const { products, fetchProducts, loading: loadingProducts } = useProducts();
  const { users, fetchUsers, loading: loadingUsers } = useUsers();
  const { revenue, loading: loadingSales, fetchMonthlySales } = useSales();
  const { advisories, loading: loadingAdvisories, fetchAdvisories } = useAdvisories();

  const anyLoading = loadingCategories || loadingProducts || loadingUsers || loadingSales || loadingAdvisories;

  useEffect(() => {
    fetchCategories(false);
    fetchProducts();
    fetchUsers();
    fetchMonthlySales();
    fetchAdvisories();
  }, [fetchCategories, fetchProducts, fetchUsers, fetchMonthlySales, fetchAdvisories]);

  const stats = [
    {
      title: 'Categorías de Productos',
      value: String(categories.length || 0),
      icon: FolderTree,
      color: 'bg-blue-500',
      description: 'Categorías activas',
    },
    {
      title: 'Artículos en Inventario',
      value: String(products.length || 0),
      icon: Package,
      color: 'bg-green-500',
      description: 'Productos disponibles',
    },
    {
      title: 'Usuarios del Sistema',
      value: String(users.length || 0),
      icon: Users,
      color: 'bg-purple-500',
      description: 'Equipo activo',
    },
    {
      title: 'Ventas del Mes',
      value: new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD' }).format(revenue || 0),
      icon: BarChart3,
      color: 'bg-orange-500',
      description: 'Ingresos totales',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          ¡Bienvenido, {user?.nombre}!
        </h1>
        <p className="text-gray-600 mt-1">
          Sistema de gestión para ventas de artículos de tecnología, asesorías y servicios.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {anyLoading ? (
          <div className="col-span-full text-center py-10">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Cargando estadísticas...</p>
          </div>
        ) : stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`p-3 rounded-lg ${stat.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.title}
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </dd>
                      {stat.description && (
                        <dd className="text-xs text-gray-400 mt-1">
                          {stat.description}
                        </dd>
                      )}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Actividad Reciente
          </h3>
          <RecentActivity
            products={products}
            categories={categories}
            users={users}
            advisories={advisories}
            loading={anyLoading}
          />
        </div>
      </div>
    </div>
  );
}

function RecentActivity({ products, categories, users, advisories, loading }) {
  const items = [];

  const pushEvent = (type, title, when, icon) => {
    items.push({ type, title, when, icon });
  };

  const parseDate = (obj) => {
    const d = obj?.updated_at || obj?.created_at || obj?.fecha || obj?.date || obj?.timestamp;
    return d ? new Date(d) : null;
  };

  const timeAgo = (date) => {
    if (!date) return 'Hace un momento';
    const ms = Date.now() - date.getTime();
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0) return `Hace ${d} día${d > 1 ? 's' : ''}`;
    if (h > 0) return `Hace ${h} hora${h > 1 ? 's' : ''}`;
    if (m > 0) return `Hace ${m} minuto${m > 1 ? 's' : ''}`;
    return 'Hace segundos';
  };

  (products || []).forEach((p) => {
    const date = parseDate(p);
    pushEvent('producto', `Artículo: ${p?.nombre || 'Nuevo artículo'}`, date, Package);
  });

  (categories || []).forEach((c) => {
    const date = parseDate(c);
    pushEvent('categoria', `Categoría: ${c?.nombre || 'Actualizada'}`, date, FolderTree);
  });

  (users || []).forEach((u) => {
    const date = parseDate(u);
    pushEvent('usuario', `Usuario: ${u?.nombre ? `${u.nombre} ${u.apellido || ''}` : 'Registrado'}`, date, Users);
  });

  (advisories || []).forEach((a) => {
    const date = parseDate(a);
    pushEvent('asesoria', `Asesoría: ${a?.titulo || a?.tema || 'Registrada'}`, date, Users);
  });

  items.sort((a, b) => {
    const ta = a.when ? a.when.getTime() : 0;
    const tb = b.when ? b.when.getTime() : 0;
    return tb - ta;
  });

  const top = items.slice(0, 5);

  if (loading) {
    return (
      <div className="text-center py-6">
        <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Cargando actividad...</p>
      </div>
    );
  }

  if (top.length === 0) {
    return <p className="text-sm text-gray-500">Sin actividad reciente.</p>;
  }

  return (
    <div className="space-y-4">
      {top.map((ev, idx) => {
        const Icon = ev.icon;
        const colorMap = {
          producto: 'bg-blue-100 text-blue-600',
          categoria: 'bg-purple-100 text-purple-600',
          usuario: 'bg-green-100 text-green-600',
          asesoria: 'bg-teal-100 text-teal-600',
        };
        const style = colorMap[ev.type] || 'bg-gray-100 text-gray-600';
        return (
          <div key={idx} className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${style}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{ev.title}</p>
              <p className="text-xs text-gray-500">{timeAgo(ev.when)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
