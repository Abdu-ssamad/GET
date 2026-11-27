# Étape 6 — Layout, connexion et pages CRUD

Code complet des 14 fichiers.

## `src/components/Sidebar.jsx`

```jsx
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SchoolHeader from './SchoolHeader';

const ADMIN_LINKS = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/timetable', label: 'Emploi du temps' },
  { to: '/teachers', label: 'Enseignants' },
  { to: '/rooms', label: 'Salles' },
  { to: '/groups', label: 'Groupes' },
  { to: '/subjects', label: 'Matières' },
  { to: '/conflicts', label: 'Conflits' },
];

const TEACHER_LINKS = [{ to: '/my-timetable', label: 'Mon emploi du temps' }];

export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth();
  const links = isAdmin ? ADMIN_LINKS : TEACHER_LINKS;

  return (
    <>
      {/* Dark overlay on small screens */}
      {open && (
        <div className="fixed inset-0 z-30 bg-slate-900/40 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white p-4 transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SchoolHeader stacked />

        <nav className="mt-6 flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <p className="mt-auto pt-6 text-xs text-slate-400">
          EST Agadir · {new Date().getFullYear()}
        </p>
      </aside>
    </>
  );
}
```

## `src/components/Navbar.jsx`

```jsx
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
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:px-6">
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
          className="text-sm font-medium text-primary hover:underline"
        >
          Changer mon mot de passe
        </NavLink>

        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </header>
  );
}
```

## `src/components/Layout.jsx`

```jsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMenu={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

## `src/components/Modal.jsx`

```jsx
/**
 * Simple modal built by hand:
 * - closes on the overlay click or the ✕ button
 * - children are the modal content (a form, a confirmation text...)
 */
export default function Modal({ open, title, onClose, children, maxWidth = 'max-w-lg' }) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} rounded-xl bg-white shadow-xl`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
```

## `src/components/DataTable.jsx`

```jsx
import { useMemo, useState } from 'react';
import Modal from './Modal';

/**
 * Reusable table with:
 * - a search box (client-side, matches any text value of a row)
 * - an "Actions" column with Modifier / Supprimer
 * - a loading state and an empty state
 * - a "Êtes-vous sûr ?" confirmation before deleting
 *
 * columns: [{ key, label, render? }]
 */
export default function DataTable({
  columns,
  rows,
  loading = false,
  onEdit,
  onDelete,
  emptyMessage = 'Aucun résultat.',
  deleteLabel = () => 'cet élément',
}) {
  const [search, setSearch] = useState('');
  const [rowToDelete, setRowToDelete] = useState(null);

  const hasActions = Boolean(onEdit || onDelete);

  // Very simple search: any displayed value may match the query.
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return rows;
    }

    return rows.filter((row) =>
      Object.values(row).some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [rows, search]);

  const columnCount = columns.length + (hasActions ? 1 : 0);

  function confirmDelete() {
    const row = rowToDelete;
    setRowToDelete(null);
    onDelete(row);
  }

  return (
    <div className="card">
      <div className="mb-4">
        <input
          type="search"
          className="input sm:max-w-xs"
          placeholder="Rechercher…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-3 py-2 font-semibold">
                  {column.label}
                </th>
              ))}
              {hasActions && <th className="px-3 py-2 text-right font-semibold">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={columnCount} className="px-3 py-8 text-center text-slate-500">
                  Chargement…
                </td>
              </tr>
            )}

            {!loading && filteredRows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="px-3 py-8 text-center text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!loading &&
              filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-3 py-2">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}

                  {hasActions && (
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-3">
                        {onEdit && (
                          <button
                            type="button"
                            className="text-sm font-medium text-primary hover:underline"
                            onClick={() => onEdit(row)}
                          >
                            Modifier
                          </button>
                        )}
                        {onDelete && (
                          <button
                            type="button"
                            className="text-sm font-medium text-danger hover:underline"
                            onClick={() => setRowToDelete(row)}
                          >
                            Supprimer
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={rowToDelete !== null}
        title="Confirmer la suppression"
        onClose={() => setRowToDelete(null)}
      >
        <p className="text-sm text-slate-600">
          Êtes-vous sûr de vouloir supprimer {rowToDelete ? deleteLabel(rowToDelete) : ''} ? Cette
          action est définitive.
        </p>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => setRowToDelete(null)}>
            Annuler
          </button>
          <button type="button" className="btn-danger" onClick={confirmDelete}>
            Supprimer
          </button>
        </div>
      </Modal>
    </div>
  );
}
```

## `src/components/SchoolHeader.jsx`

```jsx
import { useState } from 'react';

/**
 * School identity block: logo + Arabic name + French name.
 * If /logo.png cannot be loaded, the image is simply hidden.
 *
 * stacked: logo above the names (used in the sidebar),
 * otherwise logo on the left and names on the right.
 */
export default function SchoolHeader({ className = '', dark = false, stacked = false }) {
  const [logoMissing, setLogoMissing] = useState(false);

  return (
    <div
      className={`${stacked ? 'flex flex-col items-start gap-2' : 'flex items-center gap-3'} ${className}`}
    >
      {!logoMissing && (
        <img
          src="/logo.png"
          alt="Logo EST Agadir"
          className={
            stacked
              ? 'h-16 w-auto max-w-full object-contain'
              : 'h-12 w-auto max-w-[110px] shrink-0 object-contain'
          }
          onError={() => setLogoMissing(true)}
        />
      )}

      <div className="min-w-0 text-left">
        <p
          dir="rtl"
          lang="ar"
          className={`text-sm font-bold leading-snug ${stacked ? '' : 'truncate'} ${
            dark ? 'text-white' : 'text-primary-800'
          }`}
        >
          المدرسة العليا للتكنولوجيا - أكادير
        </p>
        <p
          className={`text-xs leading-snug ${stacked ? '' : 'truncate'} ${
            dark ? 'text-primary-100' : 'text-slate-600'
          }`}
        >
          École Supérieure de Technologie - Agadir
        </p>
      </div>
    </div>
  );
}
```

## `src/pages/Login.jsx`

```jsx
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
```

## `src/pages/ChangePassword.jsx`

```jsx
import { useState } from 'react';
import { changePassword } from '../api/auth';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = {
  current_password: '',
  new_password: '',
  new_password_confirmation: '',
};

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await changePassword(form);
      setSuccess('Mot de passe modifié avec succès.');
      setForm(EMPTY_FORM);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Changer mon mot de passe</h1>
        <p className="text-sm text-slate-500">
          Choisissez un nouveau mot de passe de 8 caractères minimum.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-success">
          {success}
        </div>
      )}

      <form className="card space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="label" htmlFor="current_password">
            Mot de passe actuel
          </label>
          <input
            id="current_password"
            type="password"
            className="input"
            autoComplete="current-password"
            value={form.current_password}
            onChange={(event) => updateField('current_password', event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="new_password">
            Nouveau mot de passe
          </label>
          <input
            id="new_password"
            type="password"
            className="input"
            autoComplete="new-password"
            value={form.new_password}
            onChange={(event) => updateField('new_password', event.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="new_password_confirmation">
            Confirmation du nouveau mot de passe
          </label>
          <input
            id="new_password_confirmation"
            type="password"
            className="input"
            autoComplete="new-password"
            value={form.new_password_confirmation}
            onChange={(event) => updateField('new_password_confirmation', event.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Enregistrement…' : 'Modifier le mot de passe'}
        </button>
      </form>
    </div>
  );
}
```

## `src/pages/Rooms.jsx`

```jsx
import { useEffect, useState } from 'react';
import { createRoom, deleteRoom, getRooms, updateRoom } from '../api/rooms';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { ROOM_TYPES } from '../config/school';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = { name: '', capacity: 30, type: 'classroom' };

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadRooms() {
    setLoading(true);

    try {
      setRooms(await getRooms());
      setError('');
    } catch {
      setError('Impossible de charger les salles. Vérifiez que le serveur est démarré.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(room) {
    setEditing(room);
    setForm({ name: room.name, capacity: room.capacity, type: room.type });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name.trim(),
      capacity: Number(form.capacity),
      type: form.type,
    };

    try {
      if (editing) {
        await updateRoom(editing.id, payload);
      } else {
        await createRoom(payload);
      }

      setModalOpen(false);
      await loadRooms();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(room) {
    try {
      await deleteRoom(room.id);
      await loadRooms();
    } catch (requestError) {
      // Example: "Impossible de supprimer cette salle : elle est utilisée par des séances."
      setError(getErrorMessage(requestError));
    }
  }

  const columns = [
    { key: 'name', label: 'Nom' },
    { key: 'capacity', label: 'Capacité' },
    {
      key: 'type',
      label: 'Type',
      render: (room) => ROOM_TYPES.find((type) => type.value === room.type)?.label ?? room.type,
    },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Salles</h1>
          <p className="text-sm text-slate-500">Gérez les salles de l’établissement.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          + Ajouter une salle
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={rooms}
        loading={loading}
        onEdit={openEdit}
        onDelete={handleDelete}
        emptyMessage="Aucune salle pour le moment."
        deleteLabel={(room) => `la salle « ${room.name} »`}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Modifier la salle' : 'Ajouter une salle'}
        onClose={() => setModalOpen(false)}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {formError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="room-name">
              Nom
            </label>
            <input
              id="room-name"
              type="text"
              className="input"
              placeholder="Salle A101"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="room-capacity">
              Capacité
            </label>
            <input
              id="room-capacity"
              type="number"
              min="1"
              className="input"
              value={form.capacity}
              onChange={(event) => setForm({ ...form, capacity: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="room-type">
              Type
            </label>
            <select
              id="room-type"
              className="input"
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value })}
            >
              {ROOM_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```

## `src/pages/Groups.jsx`

```jsx
import { useEffect, useState } from 'react';
import { createGroup, deleteGroup, getGroups, updateGroup } from '../api/groups';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = { name: '', student_count: 30 };

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadGroups() {
    setLoading(true);

    try {
      setGroups(await getGroups());
      setError('');
    } catch {
      setError('Impossible de charger les groupes. Vérifiez que le serveur est démarré.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGroups();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(group) {
    setEditing(group);
    setForm({ name: group.name, student_count: group.student_count });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name.trim(),
      student_count: Number(form.student_count),
    };

    try {
      if (editing) {
        await updateGroup(editing.id, payload);
      } else {
        await createGroup(payload);
      }

      setModalOpen(false);
      await loadGroups();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(group) {
    try {
      await deleteGroup(group.id);
      await loadGroups();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const columns = [
    { key: 'name', label: 'Nom du groupe' },
    {
      key: 'student_count',
      label: 'Étudiants',
      render: (group) => `${group.student_count} étudiants`,
    },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Groupes</h1>
          <p className="text-sm text-slate-500">Gérez les groupes d’étudiants.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          + Ajouter un groupe
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={groups}
        loading={loading}
        onEdit={openEdit}
        onDelete={handleDelete}
        emptyMessage="Aucun groupe pour le moment."
        deleteLabel={(group) => `le groupe « ${group.name} »`}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Modifier le groupe' : 'Ajouter un groupe'}
        onClose={() => setModalOpen(false)}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {formError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="group-name">
              Nom
            </label>
            <input
              id="group-name"
              type="text"
              className="input"
              placeholder="GI S1 - Groupe 1"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="group-students">
              Nombre d’étudiants
            </label>
            <input
              id="group-students"
              type="number"
              min="0"
              className="input"
              value={form.student_count}
              onChange={(event) => setForm({ ...form, student_count: event.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```

## `src/pages/Subjects.jsx`

```jsx
import { useEffect, useState } from 'react';
import { createSubject, deleteSubject, getSubjects, updateSubject } from '../api/subjects';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = { name: '', code: '', color: '#2563eb' };

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadSubjects() {
    setLoading(true);

    try {
      setSubjects(await getSubjects());
      setError('');
    } catch {
      setError('Impossible de charger les matières. Vérifiez que le serveur est démarré.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(subject) {
    setEditing(subject);
    setForm({ name: subject.name, code: subject.code, color: subject.color });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      color: form.color,
    };

    try {
      if (editing) {
        await updateSubject(editing.id, payload);
      } else {
        await createSubject(payload);
      }

      setModalOpen(false);
      await loadSubjects();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(subject) {
    try {
      await deleteSubject(subject.id);
      await loadSubjects();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const columns = [
    {
      key: 'name',
      label: 'Matière',
      render: (subject) => (
        <span className="inline-flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full border border-slate-200"
            style={{ backgroundColor: subject.color }}
          />
          {subject.name}
        </span>
      ),
    },
    { key: 'code', label: 'Code' },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Matières</h1>
          <p className="text-sm text-slate-500">Gérez les matières et leurs couleurs.</p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          + Ajouter une matière
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={subjects}
        loading={loading}
        onEdit={openEdit}
        onDelete={handleDelete}
        emptyMessage="Aucune matière pour le moment."
        deleteLabel={(subject) => `la matière « ${subject.name} »`}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Modifier la matière' : 'Ajouter une matière'}
        onClose={() => setModalOpen(false)}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {formError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="subject-name">
              Nom
            </label>
            <input
              id="subject-name"
              type="text"
              className="input"
              placeholder="Algorithmique et Programmation"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="subject-code">
              Code
            </label>
            <input
              id="subject-code"
              type="text"
              className="input"
              placeholder="ALGO101"
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="subject-color">
              Couleur
            </label>
            <div className="flex items-center gap-3">
              <input
                id="subject-color"
                type="color"
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                value={form.color}
                onChange={(event) => setForm({ ...form, color: event.target.value })}
              />
              <span className="text-sm text-slate-500">{form.color}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```

## `src/pages/Teachers.jsx`

```jsx
import { useEffect, useState } from 'react';
import {
  createTeacher,
  deleteTeacher,
  getTeachers,
  toggleTeacherAccount,
  updateTeacher,
} from '../api/teachers';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { getErrorMessage } from '../utils/errorMessage';

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  password: '',
};

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadTeachers() {
    setLoading(true);

    try {
      setTeachers(await getTeachers());
      setError('');
    } catch {
      setError('Impossible de charger les enseignants. Vérifiez que le serveur est démarré.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeachers();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(teacher) {
    setEditing(teacher);
    setForm({
      first_name: teacher.first_name,
      last_name: teacher.last_name,
      email: teacher.email,
      phone: teacher.phone ?? '',
      password: '',
    });
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
    };

    // On update, an empty password means "keep the current one".
    if (form.password) {
      payload.password = form.password;
    }

    try {
      if (editing) {
        await updateTeacher(editing.id, payload);
      } else {
        await createTeacher(payload);
      }

      setModalOpen(false);
      await loadTeachers();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(teacher) {
    try {
      await deleteTeacher(teacher.id);
      await loadTeachers();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function handleToggleAccount(teacher) {
    try {
      await toggleTeacherAccount(teacher.id);
      await loadTeachers();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const columns = [
    { key: 'full_name', label: 'Nom complet' },
    { key: 'email', label: 'Email' },
    {
      key: 'phone',
      label: 'Téléphone',
      render: (teacher) => teacher.phone || '—',
    },
    {
      key: 'account',
      label: 'Compte',
      render: (teacher) => (
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              teacher.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {teacher.is_active ? 'Actif' : 'Inactif'}
          </span>

          <button
            type="button"
            className="text-xs font-medium text-primary hover:underline"
            onClick={() => handleToggleAccount(teacher)}
          >
            {teacher.is_active ? 'Désactiver' : 'Activer'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Enseignants</h1>
          <p className="text-sm text-slate-500">
            Chaque enseignant reçoit un compte de connexion.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={openCreate}>
          + Ajouter un enseignant
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        rows={teachers}
        loading={loading}
        onEdit={openEdit}
        onDelete={handleDelete}
        emptyMessage="Aucun enseignant pour le moment."
        deleteLabel={(teacher) => `l’enseignant « ${teacher.full_name} »`}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Modifier l’enseignant' : 'Ajouter un enseignant'}
        onClose={() => setModalOpen(false)}
      >
        {formError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {formError}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="teacher-first-name">
                Prénom
              </label>
              <input
                id="teacher-first-name"
                type="text"
                className="input"
                value={form.first_name}
                onChange={(event) => setForm({ ...form, first_name: event.target.value })}
              />
            </div>

            <div>
              <label className="label" htmlFor="teacher-last-name">
                Nom
              </label>
              <input
                id="teacher-last-name"
                type="text"
                className="input"
                value={form.last_name}
                onChange={(event) => setForm({ ...form, last_name: event.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="teacher-email">
              Email
            </label>
            <input
              id="teacher-email"
              type="email"
              className="input"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="teacher-phone">
              Téléphone <span className="font-normal text-slate-400">(optionnel)</span>
            </label>
            <input
              id="teacher-phone"
              type="tel"
              className="input"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
            />
          </div>

          <div>
            <label className="label" htmlFor="teacher-password">
              Mot de passe
            </label>

            <div className="relative">
              <input
                id="teacher-password"
                type={showPassword ? 'text' : 'password'}
                className="input pr-24"
                autoComplete="new-password"
                placeholder={editing ? 'Laisser vide pour ne pas changer' : '8 caractères minimum'}
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-primary hover:bg-primary-50"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Masquer' : 'Afficher'}
              </button>
            </div>

            {editing && (
              <p className="mt-1 text-xs text-slate-500">Laisser vide pour ne pas changer.</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
```

## `src/utils/errorMessage.js`

```jsx
export function getErrorMessage(error) {
  const data = error?.response?.data;

  // Validation errors: { message, errors: { field: ["..."] } }
  if (data?.errors) {
    const firstFieldErrors = Object.values(data.errors)[0];
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0];
    }
  }

  if (data?.message) {
    return data.message;
  }

  return 'Une erreur est survenue. Veuillez réessayer.';
}
```

## `src/App.jsx`

```jsx
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import ChangePassword from './pages/ChangePassword';
import Conflicts from './pages/Conflicts';
import Dashboard from './pages/Dashboard';
import Groups from './pages/Groups';
import Login from './pages/Login';
import MyTimetable from './pages/MyTimetable';
import Rooms from './pages/Rooms';
import Subjects from './pages/Subjects';
import Teachers from './pages/Teachers';
import Timetable from './pages/Timetable';

/**
 * Guards a page:
 * - not logged in  -> /login
 * - teacher on an admin page -> /my-timetable
 */
function ProtectedRoute({ adminOnly = false, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Chargement…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/my-timetable" replace />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Every other page is inside the sidebar + navbar layout. */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute adminOnly>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timetable"
          element={
            <ProtectedRoute adminOnly>
              <Timetable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teachers"
          element={
            <ProtectedRoute adminOnly>
              <Teachers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rooms"
          element={
            <ProtectedRoute adminOnly>
              <Rooms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/groups"
          element={
            <ProtectedRoute adminOnly>
              <Groups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subjects"
          element={
            <ProtectedRoute adminOnly>
              <Subjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/conflicts"
          element={
            <ProtectedRoute adminOnly>
              <Conflicts />
            </ProtectedRoute>
          }
        />

        {/* Available to both roles */}
        <Route
          path="/my-timetable"
          element={
            <ProtectedRoute>
              <MyTimetable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
```
