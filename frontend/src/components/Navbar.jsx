import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenMenu }) {
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    // The logout also clears the token, so a full redirect is the simplest reset.
    window.location.href = '/login';
  }

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:px-6 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="rounded-md border border-slate-300 p-2 text-slate-600 md:hidden"
          onClick={onOpenMenu}
          aria-label="Ouvrir le menu"
        >
          ☰
        </button>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-800">{user?.name}</p>
          <p className="text-xs text-slate-500">
            {user?.role === 'admin' ? 'Administrateur' : 'Enseignant'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <NavLink
          to="/change-password"
          aria-label="Changer mon mot de passe"
          title="Changer mon mot de passe"
          className={({ isActive }) =>
            `group inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium shadow-sm transition ${
              isActive
                ? 'border-primary-200 bg-primary-50 text-primary-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700'
            }`
          }
        >
          <svg
            className="h-4 w-4 text-primary-500 transition group-hover:text-primary-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 7a2 2 0 012 2m4-2a6 6 0 01-7.74 5.74L9 16H7v2H5v2H2v-3l8.26-8.26A6 6 0 1121 7z"
            />
          </svg>

          <span className="hidden sm:inline">Changer mon mot de passe</span>
        </NavLink>

        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </header>
  );
}
