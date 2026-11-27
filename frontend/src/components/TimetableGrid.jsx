import { SCHOOL, toMinutes } from '../config/school';

const CONFLICT_COLOR = '#dc2626';

const SESSION_TYPE_LABEL = {
  lecture: 'Cours',
  tutorial: 'TD',
  practical: 'TP',
};

/**
 * Weekly grid built with CSS grid only (no calendar library).
 *
 * Rows: 08-09 ... 11-12, the lunch break, 14-15 ... 17-18.
 * A session spans as many rows as its duration.
 */
export default function TimetableGrid({
  hours,
  days,
  sessions,
  conflictIds,
  onEmptyClick,
  onSessionClick,
  readOnly = false,
}) {
  const morningCount = hours.filter((hour) => toMinutes(hour) < toMinutes(SCHOOL.breakStart)).length;

  // Row 1 is the header, then one row per hour, with the lunch band in the middle.
  const gridTemplateRows = [
    'auto',
    ...Array(morningCount).fill('var(--row-height)'),
    'var(--lunch-height)',
    ...Array(hours.length - morningCount).fill('var(--row-height)'),
  ].join(' ');

  // Hour index -> grid row (the lunch band takes one row).
  function rowForIndex(index) {
    return index < morningCount ? index + 2 : index + 3;
  }

  // Which cells are already covered by a session?
  const occupiedCells = new Set();

  const placedSessions = sessions
    .map((session) => {
      const startIndex = hours.indexOf(session.start_time);

      if (startIndex === -1) {
        return null;
      }

      const duration = (toMinutes(session.end_time) - toMinutes(session.start_time)) / 60;
      const row = rowForIndex(startIndex);

      for (let step = 0; step < duration; step++) {
        occupiedCells.add(`${session.day_of_week}-${startIndex + step}`);
      }

      return { session, row, duration };
    })
    .filter(Boolean);

  return (
    <div className="overflow-x-auto print:overflow-visible">
      <div
        className="timetable-grid grid min-w-[900px] gap-1 print:min-w-0"
        style={{
          gridTemplateColumns: '72px repeat(6, minmax(0, 1fr))',
          gridTemplateRows,
        }}
      >
        {/* Header row */}
       
        {days.map((day) => (
          <div
            key={day.value}
            className="px-2 py-2 text-center text-sm font-semibold text-slate-700"
            style={{ gridColumn: day.value + 1, gridRow: 1 }}
          >
            {day.label}
          </div>
        ))}

        {/* Hour labels */}
        {hours.map((hour, index) => (
          <div
            key={hour}
            className="px-2 pt-1 text-right text-xs text-slate-400"
            style={{ gridColumn: 1, gridRow: rowForIndex(index) }}
          >
            {hour}
          </div>
        ))}

        {/* Lunch break band: one thin grey non-clickable row */}
        <div
          className="flex items-center justify-center rounded-md bg-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500"
          style={{
            gridColumn: '1 / -1',
            gridRow: morningCount + 2,
          }}
        >
          Pause déjeuner · 12:00 - 14:00
        </div>

        {/* Empty cells, clickable to create a session */}
        {days.map((day) =>
          hours.map((hour, index) => {
            if (occupiedCells.has(`${day.value}-${index}`)) {
              return null;
            }

            const EmptyCell = readOnly ? 'div' : 'button';

            return (
              <EmptyCell
                key={`empty-${day.value}-${hour}`}
                {...(readOnly
                  ? {}
                  : {
                      type: 'button',
                      onClick: () => onEmptyClick(day.value, hour),
                      'aria-label': `Ajouter un cours le ${day.label} à ${hour}`,
                    })}
                className={`empty-slot rounded-lg border border-dashed border-slate-200 bg-white ${
                  readOnly ? '' : 'group transition hover:border-primary hover:bg-primary-50'
                }`}
                style={{ gridColumn: day.value + 1, gridRow: rowForIndex(index) }}
              >
                {!readOnly && (
                  <span className="text-sm text-transparent group-hover:text-primary">+</span>
                )}
              </EmptyCell>
            );
          }),
        )}

        {/* Session blocks */}
        {placedSessions.map(({ session, row, duration }) => {
          const isConflict = conflictIds.has(session.id);
          const color = session.subject?.color ?? '#64748b';

          const tooltip = [
            session.subject?.name,
            session.teacher?.full_name,
            session.room?.name,
            session.group?.name,
            `${session.start_time} - ${session.end_time}`,
            SESSION_TYPE_LABEL[session.type],
          ]
            .filter(Boolean)
            .join(' · ');

          const Block = readOnly ? 'div' : 'button';

          return (
            <Block
              key={session.id}
              {...(readOnly ? {} : { type: 'button', onClick: () => onSessionClick(session) })}
              title={tooltip}
              className={`session-block z-10 m-0.5 overflow-hidden rounded-lg p-2 text-left text-xs transition hover:brightness-95 ${
                isConflict ? 'border-2' : 'border-l-4'
              }`}
              style={{
                gridColumn: session.day_of_week + 1,
                gridRow: `${row} / span ${duration}`,
                backgroundColor: `${color}22`,
                borderColor: isConflict ? CONFLICT_COLOR : color,
              }}
            >
              <p className="truncate font-semibold text-slate-800">{session.subject?.name}</p>
              <p className="truncate text-slate-600">{session.room?.name}</p>

              {/* 1-hour blocks only show the subject and the room; the rest is in the tooltip. */}
              {duration > 1 && (
                <>
                  <p className="truncate text-slate-500">{session.teacher?.full_name}</p>
                  <p className="truncate text-slate-500">
                    {session.start_time} - {session.end_time} · {SESSION_TYPE_LABEL[session.type]}
                  </p>
                </>
              )}
            </Block>
          );
        })}
      </div>
    </div>
  );
}
