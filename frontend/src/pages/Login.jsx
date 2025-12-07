import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { LogIn, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem('authErrorMessage');
    if (raw) {
      const data = JSON.parse(raw);
      setAuthMessage(data?.message || 'Tu sesión ha expirado');
      localStorage.removeItem('authErrorMessage');
    }

    const handler = (e) => {
      const msg = e?.detail?.message || 'Tu sesión ha expirado';
      setAuthMessage(msg);
    };
    window.addEventListener('auth-error', handler);
    return () => window.removeEventListener('auth-error', handler);
  }, []);

  const handleLogin = async (e) => {
    if (e) e.preventDefault(); // 🔥 EVITA QUE SE ENVÍE COMO GET

    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Por favor completa todos los campos');
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);

      if (result.success) {
        // Pequeño delay para asegurar que el estado se actualice
        // antes de navegar
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 100);
      } else {
        setError(result.message || 'Credenciales inválidas');
        setLoading(false);
      }
    } catch (err) {
      console.error('Error en login:', err);
      setError(err.message || 'Error de conexión con el servidor');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md w-full space-y-8">

        {/* Logo */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4 animate-[float_3s_ease-in-out_infinite] shadow-lg">
            <LogIn className="h-8 w-8 text-white animate-[wiggle_2.5s_ease-in-out_infinite]" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Tecnología MJ</h2>
          <p className="mt-2 text-sm text-gray-600">
            Sistema de Gestión - Ventas, Asesorías y Servicios Tecnológicos
          </p>
          {authMessage && (
            <div className="mt-4 inline-block px-3 py-2 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg">
              {authMessage}
            </div>
          )}
        </div>

        {/* FORMULARIO REAL */}
        <form onSubmit={handleLogin} className="bg-white rounded-lg shadow-xl p-8">
          <div className="space-y-6">

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="absolute inset-y-0 left-3 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="tu@ejemplo.com"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute inset-y-0 left-3 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="••••••••"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-500" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Botón */}
            <button
              type="submit" 
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Iniciando sesión...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-5 w-5" />
                  <span>Iniciar Sesión</span>
                </>
              )}
            </button>
          </div>

          {/* Credenciales de prueba */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-center text-gray-500">
              <strong>Credenciales de prueba:</strong><br />
              Email: prueba@123.com<br />
              Contraseña: 123
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
