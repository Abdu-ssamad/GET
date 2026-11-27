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
        actionsAsIcons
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
