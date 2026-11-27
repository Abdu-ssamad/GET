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
    {
      key: 'capacity',
      label: 'Capacité',
      render: (room) => `${room.capacity} étudiants`,
    },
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
        actionsAsIcons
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
