import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTimetableData } from '../api/timetable';
import { DAYS, SESSION_TYPES } from '../config/school';
import { useAuth } from '../context/AuthContext';

const TYPE_LABELS = Object.fromEntries(SESSION_TYPES.map((type) => [type.value, type.label]));

const TYPE_BADGES = {
  lecture: 'bg-primary-50 text-primary-700',
  tutorial: 'bg-amber-50 text-amber-700',
  practical: 'bg-emerald-50 text-emerald-700',
};

const CONFLICT_LABELS = {
  teacher: 'Professeur',
  room: 'Salle',
  group: 'Groupe',
};

// What differs between the two sessions: the rooms for a teacher clash,
// the teachers for a room or group clash.
function conflictDetail(conflict) {
  if (conflict.type === 'teacher') {
    return `${conflict.session_a.room} ↔ ${conflict.session_b.room}`;
  }

  return `${conflict.session_a.teacher} ↔ ${conflict.session_b.teacher}`;
}

function UsersIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 11a4 4 0 100-8 4 4 0 000 8zM5 21a7 7 0 0114 0" />
    </svg>
  );
}

function DoorIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21V5a1 1 0 011-1h9a1 1 0 011 1v16M15 9h4a1 1 0 011 1v11M8 9h3M8 13h3M8 17h3" />
    </svg>
  );
}

function GroupIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 20a6 6 0 0112 0M17 10.5a2.5 2.5 0 100-5M21 20a5 5 0 00-4-4.9" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM19 19H6" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className="h-4 w-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getTimetableData()
      .then(setData)
      .catch(() => setError('Impossible de charger le tableau de bord. Vérifiez que le serveur est démarré.'))
      .finally(() => setLoading(false));
  }, []);

  const sessions = data?.sessions ?? [];
  const conflicts = data?.conflicts ?? [];

  // JS: 0 = Sunday, 1 = Monday ... 6 = Saturday (same values as day_of_week).
  const today = new Date().getDay();
  const todaySessions = sessions
    .filter((session) => session.day_of_week === today)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const todayHours = todaySessions.reduce((total, session) => {
    const [startHour, startMinute] = session.start_time.split(':').map(Number);
    const [endHour, endMinute] = session.end_time.split(':').map(Number);

    return total + (endHour * 60 + endMinute - (startHour * 60 + startMinute)) / 60;
  }, 0);

  // Next sessions after today, in the weekly order (Monday..Saturday, then wrap).
  const upcoming = sessions
    .filter((session) => session.day_of_week !== today)
    .sort((a, b) => {
      const distanceA = (a.day_of_week - today + 6) % 6;
      const distanceB = (b.day_of_week - today + 6) % 6;

      return distanceA - distanceB || a.start_time.localeCompare(b.start_time);
    })
    .slice(0, 4);

  const weekHours = sessions.reduce((total, session) => {
    const [startHour, startMinute] = session.start_time.split(':').map(Number);
    const [endHour, endMinute] = session.end_time.split(':').map(Number);

    return total + (endHour * 60 + endMinute - (startHour * 60 + startMinute)) / 60;
  }, 0);

  const weekCounts = DAYS.map((day) => ({
    ...day,
    count: sessions.filter((session) => session.day_of_week === day.value).length,
  }));

  const dateLabel = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const quickLinks = data
    ? [
        { to: '/teachers', label: 'Enseignants', count: data.teachers.length, Icon: UsersIcon },
        { to: '/rooms', label: 'Salles', count: data.rooms.length, Icon: DoorIcon },
        { to: '/groups', label: 'Groupes', count: data.groups.length, Icon: GroupIcon },
        { to: '/subjects', label: 'Matières', count: data.subjects.length, Icon: BookIcon },
      ]
    : [];

  return (
    <div className="space-y-4">
      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 p-6 text-white shadow-lg shadow-primary-900/10 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-200">
              {dateLabel}
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Bonjour, {user?.name?.split(' ')[0] ?? ''}
            </h1>
            <p className="mt-1 text-sm text-primary-100">
              Voici votre journée à l’EST Agadir.
            </p>
          </div>

          <div className="flex items-end gap-6 sm:gap-8">
            <div>
              <p className="text-3xl font-bold">{todaySessions.length}</p>
              <p className="text-xs text-primary-200">cours aujourd’hui</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-3xl font-bold">{todayHours}</p>
              <p className="text-xs text-primary-200">heures</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className={`text-3xl font-bold ${conflicts.length > 0 ? 'text-amber-300' : ''}`}>
                {conflicts.length}
              </p>
              <p className="text-xs text-primary-200">conflits</p>
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link
            to="/timetable"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-primary-800 transition hover:bg-primary-50"
          >
            Ouvrir l’emploi du temps
          </Link>
          <Link
            to="/conflicts"
            className="rounded-lg border border-white/30 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Voir les conflits
          </Link>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card py-12 text-center text-slate-500">Chargement du tableau de bord…</div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Timeline of today */}
            <section className="card flex flex-col lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Programme du jour
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                  {todaySessions.length} cours
                </span>
              </div>

              {todaySessions.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-2xl">☕</p>
                  <p className="mt-2 text-sm text-slate-500">
                    Aucun cours aujourd’hui. Profitez-en !
                  </p>
                </div>
              ) : (
                <ol className="mt-5">
                  {todaySessions.map((session, index) => (
                    <li key={session.id} className="flex gap-3">
                      <div className="w-14 shrink-0 pt-1 text-right">
                        <p className="text-sm font-semibold text-slate-700">{session.start_time}</p>
                        <p className="text-[11px] text-slate-400">{session.end_time}</p>
                      </div>

                      <div className="flex flex-col items-center">
                        <span
                          className="mt-2 h-2.5 w-2.5 rounded-full ring-4 ring-white"
                          style={{ backgroundColor: session.subject?.color ?? '#64748b' }}
                        />
                        {index < todaySessions.length - 1 && (
                          <span className="w-px flex-1 bg-slate-200" />
                        )}
                      </div>

                      <div className="mb-4 flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {session.subject?.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {session.teacher?.full_name} · {session.room?.name}
                            </p>
                            <p className="truncate text-xs text-slate-400">{session.group?.name}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                              TYPE_BADGES[session.type] ?? 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {TYPE_LABELS[session.type] ?? session.type}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-2 border-t border-slate-100 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  À venir
                </p>

                {upcoming.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-400">Aucun autre cours cette semaine.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {upcoming.map((session) => (
                      <li key={session.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                        <span className="w-9 text-[11px] font-semibold uppercase text-slate-400">
                          {DAYS.find((day) => day.value === session.day_of_week)?.short}
                        </span>
                        <span className="w-24 shrink-0 text-xs text-slate-500">
                          {session.start_time} - {session.end_time}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-slate-700">
                          {session.subject?.name}
                        </span>
                        <span className="hidden w-36 truncate text-xs text-slate-400 sm:block">
                          {session.room?.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>
                  {sessions.length} cours · {weekHours} h planifiées cette semaine
                </span>
                <Link to="/timetable" className="font-medium text-primary hover:underline">
                  Voir la semaine →
                </Link>
              </div>
            </section>

            {/* Right column */}
            <div className="space-y-4">
              <section className={`card ${conflicts.length > 0 ? 'border-red-200' : 'border-emerald-200'}`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Conflits
                  </h2>
                  {conflicts.length > 0 && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-danger">
                      {conflicts.length}
                    </span>
                  )}
                </div>

                {conflicts.length === 0 ? (
                  <p className="mt-4 flex items-center gap-2 text-sm text-success">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-xs">
                      ✓
                    </span>
                    Aucun conflit détecté.
                  </p>
                ) : (
                  <>
                    <ul className="mt-3 space-y-2">
                      {conflicts.slice(0, 2).map((conflict, index) => (
                        <li
                          key={`${conflict.session_a.id}-${conflict.session_b.id}-${index}`}
                          className="rounded-lg bg-red-50/70 px-3 py-2"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-danger">
                            {CONFLICT_LABELS[conflict.type] ?? conflict.type} ·{' '}
                            {DAYS.find((day) => day.value === conflict.day_of_week)?.short}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-600" title={conflictDetail(conflict)}>
                            {conflictDetail(conflict)}
                          </p>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to="/conflicts"
                      className="mt-3 inline-block text-xs font-semibold text-danger hover:underline"
                    >
                      Corriger les conflits →
                    </Link>
                  </>
                )}
              </section>

              <section className="card">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Accès rapide
                </h2>

                <div className="mt-2">
                  {quickLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition hover:bg-slate-50"
                    >
                      <span className="rounded-lg bg-primary-50 p-2 text-primary-600">
                        <link.Icon />
                      </span>
                      <span className="flex-1 text-sm font-medium text-slate-700">{link.label}</span>
                      <span className="text-sm text-slate-400">{link.count}</span>
                      <ChevronIcon />
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Week strip */}
          <section className="card">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Cette semaine
              </h2>
              <span className="text-xs text-slate-400">{sessions.length} cours planifiés</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {weekCounts.map((day) => {
                const isToday = day.value === today;

                return (
                  <div
                    key={day.value}
                    className={`rounded-xl p-3 text-center ${
                      isToday
                        ? 'bg-primary-50 ring-1 ring-primary-200'
                        : 'bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-wide ${
                        isToday ? 'text-primary-700' : 'text-slate-400'
                      }`}
                    >
                      {day.short}
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-800">{day.count}</p>
                    <p className="text-[10px] text-slate-400">cours</p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
