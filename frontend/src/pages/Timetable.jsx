import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getTimetableData } from '../api/timetable';
import ConflictAlert from '../components/ConflictAlert';
import PrintHeader from '../components/PrintHeader';
import SessionForm from '../components/SessionForm';
import TimetableGrid from '../components/TimetableGrid';
import { DAYS, getValidStartHours } from '../config/school';

const HOURS = getValidStartHours();

const VIEW_LABELS = {
  group: 'Groupe',
  teacher: 'Professeur',
  room: 'Salle',
};

export default function Timetable() {
  const [sessions, setSessions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [groups, setGroups] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [conflictIds, setConflictIds] = useState(new Set());

  const [viewType, setViewType] = useState('group');
  const [selectedId, setSelectedId] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savedWarnings, setSavedWarnings] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [preset, setPreset] = useState(null);

  // Used by the Conflicts page: /timetable?session=12 opens that session.
  const [searchParams, setSearchParams] = useSearchParams();

  function applyData(data) {
    setTeachers(data.teachers);
    setRooms(data.rooms);
    setGroups(data.groups);
    setSubjects(data.subjects);
    setSessions(data.sessions);
    setConflictIds(
      new Set(
        data.conflicts.flatMap((conflict) => [conflict.session_a.id, conflict.session_b.id]),
      ),
    );
  }

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);

      try {
        // One request for references, sessions and conflicts.
        const data = await getTimetableData();

        if (cancelled) {
          return;
        }

        applyData(data);
        setError('');
      } catch {
        if (!cancelled) {
          setError('Impossible de charger l’emploi du temps. Vérifiez que le serveur est démarré.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadData() {
    applyData(await getTimetableData());
  }

  const itemsByView = { group: groups, teacher: teachers, room: rooms };
  const items = itemsByView[viewType];

  // Keep a valid selection when the view changes.
  useEffect(() => {
    const currentItems = viewType === 'group' ? groups : viewType === 'teacher' ? teachers : rooms;

    if (currentItems.length === 0) {
      setSelectedId('');
      return;
    }

    const stillExists = currentItems.some((item) => String(item.id) === String(selectedId));

    if (!stillExists) {
      setSelectedId(String(currentItems[0].id));
    }
  }, [viewType, groups, teachers, rooms, selectedId]);

  // Open the session asked by the URL (?session=...), then clean the URL.
  useEffect(() => {
    const sessionId = searchParams.get('session');

    if (!sessionId || sessions.length === 0) {
      return;
    }

    const found = sessions.find((session) => String(session.id) === sessionId);

    if (found) {
      openEdit(found);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, sessions, setSearchParams]);

  const selectedItem = items.find((item) => String(item.id) === String(selectedId));
  const selectedName = viewType === 'teacher' ? selectedItem?.full_name : selectedItem?.name;

  const visibleSessions = sessions.filter((session) => {
    if (!selectedId) {
      return false;
    }

    if (viewType === 'group') {
      return String(session.group_id) === String(selectedId);
    }

    if (viewType === 'teacher') {
      return String(session.teacher_id) === String(selectedId);
    }

    return String(session.room_id) === String(selectedId);
  });

  function openCreate(day = 1, start = '08:00') {
    setMessage('');
    setSavedWarnings([]);
    setEditingSession(null);
    setPreset({ day_of_week: day, start_time: start });
    setFormOpen(true);
  }

  function openEdit(session) {
    setMessage('');
    setSavedWarnings([]);
    setEditingSession(session);
    setPreset(null);
    setFormOpen(true);
  }

  async function handleSaved(warnings, successMessage) {
    setFormOpen(false);
    setMessage(successMessage);
    setSavedWarnings(warnings ?? []);

    try {
      await loadData();
    } catch {
      setError('La séance est enregistrée, mais la grille n’a pas pu être rechargée.');
    }
  }

  return (
    <div>
      {/* Printed header: centered logo + school names + current view */}
      <PrintHeader
        title={`Emploi du temps — ${VIEW_LABELS[viewType]} : ${selectedName ?? ''}`}
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Emploi du temps</h1>
          <p className="text-sm text-slate-500">
            Cliquez sur un créneau libre pour ajouter un cours, sur un cours pour le modifier.
          </p>
        </div>

        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={() => window.print()}>
            Imprimer
          </button>
          <button type="button" className="btn-primary" onClick={() => openCreate()}>
            + Ajouter un cours
          </button>
        </div>
      </div>

      <div className="card mb-4 flex flex-col gap-3 sm:flex-row sm:items-end print:hidden">
        <div className="sm:w-44">
          <label className="label" htmlFor="view-type">
            Vue
          </label>
          <select
            id="view-type"
            className="input"
            value={viewType}
            onChange={(event) => {
              setViewType(event.target.value);
              setSelectedId('');
            }}
          >
            <option value="group">Groupe</option>
            <option value="teacher">Professeur</option>
            <option value="room">Salle</option>
          </select>
        </div>

        <div className="sm:w-72">
          <label className="label" htmlFor="view-item">
            {VIEW_LABELS[viewType]}
          </label>
          <select
            id="view-item"
            className="input"
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {viewType === 'teacher' ? item.full_name : item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger print:hidden">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-4 space-y-2 print:hidden">
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-success">
            {message}
          </div>
          <ConflictAlert warnings={savedWarnings} />
        </div>
      )}

      {loading ? (
        <div className="card py-10 text-center text-slate-500">Chargement de l’emploi du temps…</div>
      ) : (
        <div className="card print:border-0 print:p-0 print:shadow-none">
          <TimetableGrid
            hours={HOURS}
            days={DAYS}
            sessions={visibleSessions}
            conflictIds={conflictIds}
            onEmptyClick={(day, start) => openCreate(day, start)}
            onSessionClick={openEdit}
          />
        </div>
      )}

      {!loading && conflictIds.size > 0 && (
        <p className="mt-3 text-xs text-slate-500 print:hidden">
          Les séances encadrées en rouge sont en conflit.
        </p>
      )}

      <SessionForm
        open={formOpen}
        session={editingSession}
        preset={preset}
        teachers={teachers}
        rooms={rooms}
        groups={groups}
        subjects={subjects}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
