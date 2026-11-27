import { useEffect, useState } from 'react';
import {
  createTeacher,
  deleteTeacher,
  getTeachers,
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
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            teacher.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {teacher.is_active ? 'Actif' : 'Inactif'}
        </span>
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
        actionsAsIcons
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
