import { useEffect, useState } from 'react';
import { getConflicts } from '../api/dashboard';
import { getMyTimetable } from '../api/sessions';
import PrintHeader from '../components/PrintHeader';
import TimetableGrid from '../components/TimetableGrid';
import { DAYS, getValidStartHours } from '../config/school';
import { useAuth } from '../context/AuthContext';

const HOURS = getValidStartHours();

export default function MyTimetable() {
  const { user } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [conflictIds, setConflictIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [list, conflictsData] = await Promise.all([getMyTimetable(), getConflicts()]);

        if (cancelled) {
          return;
        }

        setSessions(list);
        setConflictIds(
          new Set(
            conflictsData.conflicts.flatMap((conflict) => [
              conflict.session_a.id,
              conflict.session_b.id,
            ]),
          ),
        );
      } catch {
        if (!cancelled) {
          setError('Impossible de charger votre emploi du temps.');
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

  const teacherName = user?.teacher?.full_name ?? user?.name ?? '';

  return (
    <div>
      {/* Printed header: centered logo + school names */}
      <PrintHeader title={`Emploi du temps de ${teacherName}`} />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mon emploi du temps</h1>
        </div>

        <button type="button" className="btn-secondary" onClick={() => window.print()}>
          Imprimer
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger print:hidden">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card py-10 text-center text-slate-500">Chargement de votre emploi du temps…</div>
      ) : (
        <div className="card print:border-0 print:p-0 print:shadow-none">
          <TimetableGrid
            hours={HOURS}
            days={DAYS}
            sessions={sessions}
            conflictIds={conflictIds}
            readOnly
          />
        </div>
      )}

      {!loading && sessions.length === 0 && (
        <p className="mt-3 text-sm text-slate-500">Aucun cours ne vous est attribué pour le moment.</p>
      )}
    </div>
  );
}
