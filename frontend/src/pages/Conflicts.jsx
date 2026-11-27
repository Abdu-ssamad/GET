import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConflicts } from '../api/dashboard';
import { DAYS } from '../config/school';

const TYPE_LABELS = {
  teacher: 'Professeur',
  room: 'Salle',
  group: 'Groupe',
};

function SessionDetails({ session }) {
  return (
    <div className="space-y-0.5 text-sm">
      <p className="font-medium text-slate-800">{session.subject}</p>
      <p className="text-slate-600">{session.teacher}</p>
      <p className="text-slate-500">
        {session.room} · {session.group}
      </p>
      <p className="text-slate-500">
        {session.start_time} - {session.end_time}
      </p>
    </div>
  );
}

export default function Conflicts() {
  const [conflicts, setConflicts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getConflicts()
      .then((data) => setConflicts(data.conflicts))
      .catch(() => setError('Impossible de charger les conflits. Vérifiez que le serveur est démarré.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Conflits</h1>
        <p className="text-sm text-slate-500">
          Séances qui se chevauchent pour un professeur, une salle ou un groupe.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card py-10 text-center text-slate-500">Chargement des conflits…</div>
      ) : conflicts.length === 0 ? (
        <div className="card border-green-200 bg-green-50 py-10 text-center text-success">
          Aucun conflit détecté dans l’emploi du temps.
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-2 font-semibold">Type</th>
                <th className="px-3 py-2 font-semibold">Séance A</th>
                <th className="px-3 py-2 font-semibold">Séance B</th>
                <th className="px-3 py-2 font-semibold">Jour</th>
                <th className="px-3 py-2 font-semibold">Créneau</th>
                <th className="px-3 py-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {conflicts.map((conflict, index) => (
                <tr
                  key={`${conflict.session_a.id}-${conflict.session_b.id}-${index}`}
                  className="border-b border-slate-100 align-top last:border-0"
                >
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-danger">
                      {TYPE_LABELS[conflict.type] ?? conflict.type}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <SessionDetails session={conflict.session_a} />
                  </td>
                  <td className="px-3 py-3">
                    <SessionDetails session={conflict.session_b} />
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    {DAYS.find((day) => day.value === conflict.day_of_week)?.label ??
                      conflict.day_of_week}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                    {conflict.start_time} - {conflict.end_time}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      <Link
                        to={`/timetable?session=${conflict.session_a.id}`}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Modifier A
                      </Link>
                      <Link
                        to={`/timetable?session=${conflict.session_b.id}`}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        Modifier B
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
