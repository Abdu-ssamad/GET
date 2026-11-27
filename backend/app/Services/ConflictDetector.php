<?php

namespace App\Services;

use App\Models\Group;
use App\Models\Room;
use App\Models\Session;

/**
 * Every timetable rule lives here.
 *
 * check()            validates a session that is about to be saved.
 * findAllConflicts() scans the sessions already stored in the database.
 *
 * Times are handled as "minutes since midnight" (08:00 = 480) because
 * comparing integers is simpler and safer than comparing time strings.
 * All schedule values come from config/school.php.
 */
class ConflictDetector
{
    /**
     * Validate a proposed session.
     *
     * @param  array  $data  subject_id, teacher_id, room_id, group_id, day_of_week, start_time, end_time, type, notes
     * @param  int|null  $ignoreSessionId  the session being updated (it must not conflict with itself)
     * @return array{conflicts: string[], warnings: string[]}
     */
    public function check(array $data, ?int $ignoreSessionId = null): array
    {
        $warnings = $this->capacityWarnings($data);

        $start = $this->toMinutes($data['start_time'] ?? null);
        $end = $this->toMinutes($data['end_time'] ?? null);

        if ($start === null || $end === null) {
            return [
                'conflicts' => ["Les horaires doivent être au format HH:MM (ex : 08:00)."],
                'warnings' => $warnings,
            ];
        }

        $conflicts = $this->scheduleErrors((int) ($data['day_of_week'] ?? 0), $start, $end);

        // An invalid schedule is refused before looking at overlaps:
        // the user first has to fix the times, then the conflicts make sense.
        if ($conflicts === []) {
            $conflicts = $this->overlapConflicts($data, $start, $end, $ignoreSessionId);
        }

        return [
            'conflicts' => $conflicts,
            'warnings' => $warnings,
        ];
    }

    /**
     * Find every pair of existing sessions that clash.
     *
     * @return array<int, array{type: string, session_a: array, session_b: array, day_of_week: int, start_time: string, end_time: string}>
     */
    public function findAllConflicts(): array
    {
        $sessions = Session::with(['subject', 'teacher', 'room', 'group'])
            ->orderBy('day_of_week')
            ->orderBy('start_time')
            ->get();

        $conflicts = [];
        $count = $sessions->count();

        // Compare each session only with the sessions that come after it (i < j).
        // A pair is therefore tested once: (A, B) and never again as (B, A).
        for ($i = 0; $i < $count; $i++) {
            for ($j = $i + 1; $j < $count; $j++) {
                $a = $sessions[$i];
                $b = $sessions[$j];

                if ((int) $a->day_of_week !== (int) $b->day_of_week) {
                    continue;
                }

                if (! $this->overlaps($a->start_time, $a->end_time, $b->start_time, $b->end_time)) {
                    continue;
                }

                $type = $this->sharedResourceType($a, $b);

                if ($type === null) {
                    continue;
                }

                // The real clash interval: from the later start to the earlier end.
                $start = max($this->minutes($a->start_time), $this->minutes($b->start_time));
                $end = min($this->minutes($a->end_time), $this->minutes($b->end_time));

                $conflicts[] = [
                    'type' => $type,
                    'session_a' => $this->sessionData($a),
                    'session_b' => $this->sessionData($b),
                    'day_of_week' => (int) $a->day_of_week,
                    'start_time' => $this->formatMinutes($start),
                    'end_time' => $this->formatMinutes($end),
                ];
            }
        }

        return $conflicts;
    }

    /**
     * All the schedule rules that do not depend on the other sessions.
     *
     * @return string[] French error messages
     */
    private function scheduleErrors(int $day, int $start, int $end): array
    {
        if ($end <= $start) {
            return ["L'heure de fin doit être après l'heure de début."];
        }

        // Start and end must sit exactly on the hour: 08:00, 09:00... (60 minutes = 1 hour).
        if ($start % 60 !== 0 || $end % 60 !== 0) {
            return ["Les horaires doivent être des heures pleines (ex : 08:00, 10:00)."];
        }

        $errors = [];

        $minDuration = (int) config('school.min_duration');
        $maxDuration = (int) config('school.max_duration');
        $duration = intdiv($end - $start, 60);

        if ($duration < $minDuration || $duration > $maxDuration) {
            $errors[] = sprintf(
                "La durée d'un cours doit être comprise entre %d et %d heures.",
                $minDuration,
                $maxDuration
            );
        }

        if (! in_array($day, config('school.days'), true)) {
            $errors[] = "Le jour sélectionné n'est pas un jour ouvrable.";
        }

        $dayStart = (string) config('school.day_start');
        $dayEnd = (string) config('school.day_end');

        if ($start < $this->minutes($dayStart) || $end > $this->minutes($dayEnd)) {
            $errors[] = sprintf('Les cours doivent se dérouler entre %s et %s.', $dayStart, $dayEnd);
        }

        // The lunch break is free: no session may overlap it, even partially.
        $breakStart = (string) config('school.break_start');
        $breakEnd = (string) config('school.break_end');

        if ($this->overlaps($start, $end, $breakStart, $breakEnd)) {
            $errors[] = sprintf(
                'Les cours ne peuvent pas être planifiés pendant la pause déjeuner (%s - %s).',
                str_replace(':', 'h', $breakStart),
                str_replace(':', 'h', $breakEnd)
            );
        }

        return $errors;
    }

    /**
     * Teacher, room and group clashes with the sessions already scheduled.
     *
     * @return string[] French error messages
     */
    private function overlapConflicts(array $data, int $start, int $end, ?int $ignoreSessionId): array
    {
        $sessions = Session::with(['subject', 'teacher', 'room', 'group'])
            ->where('day_of_week', (int) $data['day_of_week'])
            ->when($ignoreSessionId !== null, fn ($query) => $query->where('id', '!=', $ignoreSessionId))
            ->get();

        $conflicts = [];

        foreach ($sessions as $session) {
            if (! $this->overlaps($start, $end, $session->start_time, $session->end_time)) {
                continue;
            }

            $slot = $this->formatTime($session->start_time).'-'.$this->formatTime($session->end_time);

            if ((int) $session->teacher_id === (int) ($data['teacher_id'] ?? 0)) {
                $conflicts[] = sprintf(
                    'Conflit : le professeur %s a déjà un cours (%s, %s) à ce créneau.',
                    $session->teacher->full_name,
                    $session->subject->name,
                    $slot
                );
            }

            if ((int) $session->room_id === (int) ($data['room_id'] ?? 0)) {
                $conflicts[] = sprintf(
                    'Conflit : %s n\'est pas disponible (%s, %s) à ce créneau.',
                    $session->room->name,
                    $session->subject->name,
                    $slot
                );
            }

            if ((int) $session->group_id === (int) ($data['group_id'] ?? 0)) {
                $conflicts[] = sprintf(
                    'Conflit : le groupe %s a déjà un cours (%s, %s) à ce créneau.',
                    $session->group->name,
                    $session->subject->name,
                    $slot
                );
            }
        }

        return $conflicts;
    }

    /**
     * Non-blocking warning when the room is too small for the group.
     *
     * @return string[]
     */
    private function capacityWarnings(array $data): array
    {
        $room = isset($data['room_id']) ? Room::find($data['room_id']) : null;
        $group = isset($data['group_id']) ? Group::find($data['group_id']) : null;

        if ($room === null || $group === null || $room->capacity >= $group->student_count) {
            return [];
        }

        return [sprintf(
            'Attention : la capacité de %s (%d places) est inférieure aux %d étudiants du groupe %s.',
            $room->name,
            $room->capacity,
            $group->student_count,
            $group->name
        )];
    }

    /**
     * Two time ranges overlap when the first one starts before the second one ends
     * AND the first one ends after the second one starts.
     *
     * Ranges that only touch are NOT overlapping: with 10:00-12:00 and 12:00-14:00,
     * "12:00 < 12:00" is false, so the result is false.
     */
    private function overlaps(int|string $startA, int|string $endA, int|string $startB, int|string $endB): bool
    {
        $startA = $this->toMinutes($startA);
        $endA = $this->toMinutes($endA);
        $startB = $this->toMinutes($startB);
        $endB = $this->toMinutes($endB);

        if ($startA === null || $endA === null || $startB === null || $endB === null) {
            return false;
        }

        return $startA < $endB && $endA > $startB;
    }

    /**
     * Which resource do two sessions share? Used to label a conflict pair.
     */
    private function sharedResourceType(Session $a, Session $b): ?string
    {
        if ((int) $a->teacher_id === (int) $b->teacher_id) {
            return 'teacher';
        }

        if ((int) $a->room_id === (int) $b->room_id) {
            return 'room';
        }

        if ((int) $a->group_id === (int) $b->group_id) {
            return 'group';
        }

        return null;
    }

    /**
     * Small array used by findAllConflicts() so the frontend has everything it needs.
     */
    private function sessionData(Session $session): array
    {
        return [
            'id' => $session->id,
            'subject' => $session->subject->name,
            'teacher' => $session->teacher->full_name,
            'room' => $session->room->name,
            'group' => $session->group->name,
            'day_of_week' => (int) $session->day_of_week,
            'start_time' => $this->formatTime($session->start_time),
            'end_time' => $this->formatTime($session->end_time),
            'type' => $session->type,
        ];
    }

    /**
     * "10:00", "10:00:00" or minutes -> minutes since midnight (null if invalid).
     */
    private function toMinutes(int|string|null $time): ?int
    {
        if (is_int($time)) {
            return $time;
        }

        if (! is_string($time) || ! preg_match('/^(\d{1,2}):(\d{2})(?::\d{2})?$/', trim($time), $matches)) {
            return null;
        }

        $hours = (int) $matches[1];
        $minutes = (int) $matches[2];

        if ($hours > 23 || $minutes > 59) {
            return null;
        }

        return $hours * 60 + $minutes;
    }

    /**
     * Same as toMinutes() but times coming from the database are always valid.
     */
    private function minutes(string $time): int
    {
        return $this->toMinutes($time) ?? 0;
    }

    /**
     * "10:00:00" -> "10:00"
     */
    private function formatTime(string $time): string
    {
        return substr($time, 0, 5);
    }

    /**
     * 600 -> "10:00"
     */
    private function formatMinutes(int $minutes): string
    {
        return sprintf('%02d:%02d', intdiv($minutes, 60), $minutes % 60);
    }
}
