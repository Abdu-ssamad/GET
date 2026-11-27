import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SchoolHeader from '../components/SchoolHeader';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Already logged in? Go to the right home page.
  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/dashboard' : '/my-timetable', { replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedUser = await login(email.trim(), password);

      navigate(loggedUser.role === 'admin' ? '/dashboard' : '/my-timetable', { replace: true });
    } catch (requestError) {
      const message =
        requestError.response?.data?.message ||
        'Connexion au serveur impossible. Vérifiez que l’API est démarrée.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-800 via-primary-700 to-primary-600 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <div className="flex justify-center">
          <SchoolHeader />
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-bold text-slate-800">Connexion</h1>
          <p className="mt-1 text-sm text-slate-500">Gestion des emplois du temps</p>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              autoComplete="username"
              placeholder="admin@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              className="input"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Accès réservé au personnel de l’EST Agadir.
        </p>
      </div>
    </div>
  );
}
