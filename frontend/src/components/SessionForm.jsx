import { useEffect, useState } from 'react';
import { getAvailableRooms } from '../api/rooms';
import { checkSession, createSession, deleteSession, updateSession } from '../api/sessions';
import { DAYS, SESSION_TYPES, getEndTime, getValidDurations, getValidStartHours, toMinutes } from '../config/school';
import { getErrorMessage } from '../utils/errorMessage';
import ConflictAlert from './ConflictAlert';
import Modal from './Modal';

const EMPTY_FORM = {
  subject_id: '',
  teacher_id: '',
  room_id: '',
  group_id: '',
  day_of_week: '1',
  start_time: '08:00',
  duration: 1,
  type: 'lecture',
  notes: '',
};

const START_HOURS = getValidStartHours();

function durationFromTimes(session) {
  return (toMinutes(session.end_time) - toMinutes(session.start_time)) / 60;
}

export default function SessionForm({
  open,
  session,
  preset,
  teachers,
  rooms,
  groups,
  subjects,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [conflicts, setConflicts] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [checking, setChecking] = useState(false);
  const [availableRooms, setAvailableRooms] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Fill the form each time the modal opens.
  useEffect(() => {
    if (!open) {
      return;
    }

    if (session) {
      setForm({
        subject_id: String(session.subject_id),
        teacher_id: String(session.teacher_id),
        room_id: String(session.room_id),
        group_id: String(session.group_id),
        day_of_week: String(session.day_of_week),
        start_time: session.start_time,
        duration: durationFromTimes(session),
        type: session.type,
        notes: session.notes ?? '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        day_of_week: String(preset?.day_of_week ?? 1),
        start_time: preset?.start_time ?? '08:00',
      });
    }

    setConflicts([]);
    setWarnings([]);
    setAvailableRooms(null);
    setError('');
    setConfirmDelete(false);
  }, [open, session, preset]);

  const durations = getValidDurations(form.start_time);
  const endTime = getEndTime(form.start_time, form.duration);
  const hasRequiredFields = Boolean(
    form.subject_id && form.teacher_id && form.room_id && form.group_id,
  );

  // Live conflict check: runs whenever a rule-relevant field changes.
  useEffect(() => {
    if (!open || !hasRequiredFields) {
      return;
    }

    let cancelled = false;
    setChecking(true);

    checkSession({
      subject_id: Number(form.subject_id),
      teacher_id: Number(form.teacher_id),
      room_id: Number(form.room_id),
      group_id: Number(form.group_id),
      day_of_week: Number(form.day_of_week),
      start_time: form.start_time,
      end_time: endTime,
      type: form.type,
      ignore_session_id: session?.id,
    })
      .then((result) => {
        if (!cancelled) {
          setConflicts(result.conflicts);
          setWarnings(result.warnings);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConflicts([]);
          setWarnings([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setChecking(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    open,
    hasRequiredFields,
    form.subject_id,
    form.teacher_id,
    form.room_id,
    form.group_id,
    form.day_of_week,
    form.start_time,
    endTime,
    form.type,
    session,
  ]);

  // "Salles disponibles" hint for the chosen slot.
  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    getAvailableRooms({
      day_of_week: Number(form.day_of_week),
      start_time: form.start_time,
      end_time: endTime,
    })
      .then((list) => {
        if (!cancelled) {
          setAvailableRooms(list);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailableRooms([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, form.day_of_week, form.start_time, endTime]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  // Changing the start hour may invalidate the chosen duration.
  function handleStartChange(value) {
    const validDurations = getValidDurations(value);

    setForm((current) => ({
      ...current,
      start_time: value,
      duration: validDurations.includes(current.duration)
        ? current.duration
        : validDurations[validDurations.length - 1],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    const payload = {
      subject_id: Number(form.subject_id),
      teacher_id: Number(form.teacher_id),
      room_id: Number(form.room_id),
      group_id: Number(form.group_id),
      day_of_week: Number(form.day_of_week),
      start_time: form.start_time,
      end_time: endTime,
      type: form.type,
      notes: form.notes.trim() || null,
    };

    try {
      const result = session
        ? await updateSession(session.id, payload)
        : await createSession(payload);

      onSaved(result.warnings, 'Séance enregistrée.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError('');
    setSaving(true);

    try {
      await deleteSession(session.id);
      onSaved([], 'Séance supprimée.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      title={session ? 'Modifier le cours' : 'Ajouter un cours'}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="session-subject">
              Matière
            </label>
            <select
              id="session-subject"
              className="input"
              value={form.subject_id}
              onChange={(event) => updateField('subject_id', event.target.value)}
            >
              <option value="">— Choisir —</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-type">
              Type
            </label>
            <select
              id="session-type"
              className="input"
              value={form.type}
              onChange={(event) => updateField('type', event.target.value)}
            >
              {SESSION_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-teacher">
              Professeur
            </label>
            <select
              id="session-teacher"
              className="input"
              value={form.teacher_id}
              onChange={(event) => updateField('teacher_id', event.target.value)}
            >
              <option value="">— Choisir —</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-room">
              Salle
            </label>
            <select
              id="session-room"
              className="input"
              value={form.room_id}
              onChange={(event) => updateField('room_id', event.target.value)}
            >
              <option value="">— Choisir —</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>

            {availableRooms !== null && (
              <p className="mt-1 text-xs text-slate-500">
                {availableRooms.length > 0
                  ? `Salles disponibles : ${availableRooms.map((room) => room.name).join(', ')}`
                  : 'Aucune salle disponible sur ce créneau.'}
              </p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="session-group">
              Groupe
            </label>
            <select
              id="session-group"
              className="input"
              value={form.group_id}
              onChange={(event) => updateField('group_id', event.target.value)}
            >
              <option value="">— Choisir —</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-day">
              Jour
            </label>
            <select
              id="session-day"
              className="input"
              value={form.day_of_week}
              onChange={(event) => updateField('day_of_week', event.target.value)}
            >
              {DAYS.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-start">
              Heure de début
            </label>
            <select
              id="session-start"
              className="input"
              value={form.start_time}
              onChange={(event) => handleStartChange(event.target.value)}
            >
              {START_HOURS.map((hour) => (
                <option key={hour} value={hour}>
                  {hour}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="session-duration">
              Durée
            </label>
            <div className="flex items-center gap-2">
              <select
                id="session-duration"
                className="input"
                value={form.duration}
                onChange={(event) => updateField('duration', Number(event.target.value))}
              >
                {durations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration}h
                  </option>
                ))}
              </select>

              <span className="whitespace-nowrap text-sm text-slate-500">Fin : {endTime}</span>
            </div>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="session-notes">
            Notes <span className="font-normal text-slate-400">(optionnel)</span>
          </label>
          <textarea
            id="session-notes"
            rows="2"
            className="input"
            placeholder="Salle spéciale, matériel, remarque…"
            value={form.notes}
            onChange={(event) => updateField('notes', event.target.value)}
          />
        </div>

        {checking && <p className="text-xs text-slate-500">Vérification des conflits…</p>}

        <ConflictAlert conflicts={conflicts} warnings={warnings} />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {session && !confirmDelete && (
              <button
                type="button"
                className="text-sm font-medium text-danger hover:underline"
                onClick={() => setConfirmDelete(true)}
              >
                Supprimer ce cours
              </button>
            )}

            {session && confirmDelete && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-600">Êtes-vous sûr ?</span>
                <button
                  type="button"
                  className="font-medium text-danger hover:underline"
                  onClick={handleDelete}
                  disabled={saving}
                >
                  Oui, supprimer
                </button>
                <button
                  type="button"
                  className="text-slate-500 hover:underline"
                  onClick={() => setConfirmDelete(false)}
                >
                  Annuler
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={saving || conflicts.length > 0}
            >
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
