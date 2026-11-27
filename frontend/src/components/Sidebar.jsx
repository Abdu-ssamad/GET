import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SchoolHeader from './SchoolHeader';

const ADMIN_LINKS = [
  { to: '/dashboard', label: 'Tableau de bord', icon: 'dashboard' },
  { to: '/timetable', label: 'Emploi du temps', icon: 'calendar' },
  { to: '/teachers', label: 'Enseignants', icon: 'teacher' },
  { to: '/rooms', label: 'Salles', icon: 'room' },
  { to: '/groups', label: 'Groupes', icon: 'group' },
  { to: '/subjects', label: 'Matières', icon: 'book' },
  { to: '/conflicts', label: 'Conflits', icon: 'warning' },
];

const TEACHER_LINKS = [
  { to: '/my-timetable', label: 'Mon emploi du temps', icon: 'calendar' },
];

// Small outline icons (18 px), kept here so the sidebar has no icon library.
const ICONS = {
  dashboard: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  calendar: <path d="M4 7h16M8 3v4M16 3v4M5 7h14v14H5zM8 11h3M13 11h3M8 15h3" />,
  teacher: <path d="M12 11a4 4 0 100-8 4 4 0 000 8zM5 21a7 7 0 0114 0" />,
  room: <path d="M4 21V5a1 1 0 011-1h9a1 1 0 011 1v16M15 9h4a1 1 0 011 1v11M8 9h3M8 13h3M8 17h3" />,
  group: <path d="M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20a6 6 0 0112 0M17 10.5a2.5 2.5 0 100-5M21 20a5 5 0 00-4-4.9" />,
  book: <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM19 19H6" />,
  warning: (
    <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
  ),
};

function MenuIcon({ name }) {
  return (
    <svg
      className="h-[18px] w-[18px] shrink-0 opacity-80"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth();
  const links = isAdmin ? ADMIN_LINKS : TEACHER_LINKS;

  return (
    <>
      {/* Dark overlay on small screens */}
      {open && (
        <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden print:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 print:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-primary-50/80 via-white to-white p-3">
          <SchoolHeader stacked />
        </div>

        <nav className="mt-6 flex flex-1 flex-col gap-1">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Navigation
          </p>

          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary text-white shadow-sm shadow-primary-600/25'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <MenuIcon name={link.icon} />
              <span className="truncate">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
          <p className="text-xs font-semibold text-slate-700">EST Agadir</p>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
            Gestion des emplois du temps
          </p>
        </div>
      </aside>
    </>
  );
}
