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
        actionsAsIcons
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
