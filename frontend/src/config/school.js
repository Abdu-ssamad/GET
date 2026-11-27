// Same values as backend/config/school.php.
// These values are the ONLY place where the school week is defined on the frontend.
export const SCHOOL = {
  dayStart: '08:00',
  dayEnd: '18:00',
  breakStart: '12:00',
  breakEnd: '14:00',
  days: [1, 2, 3, 4, 5, 6],
  minDuration: 1,
  maxDuration: 4,
};

export const DAYS = [
  { value: 1, label: 'Lundi', short: 'Lun' },
  { value: 2, label: 'Mardi', short: 'Mar' },
  { value: 3, label: 'Mercredi', short: 'Mer' },
  { value: 4, label: 'Jeudi', short: 'Jeu' },
  { value: 5, label: 'Vendredi', short: 'Ven' },
  { value: 6, label: 'Samedi', short: 'Sam' },
];

export const SESSION_TYPES = [
  { value: 'lecture', label: 'Cours' },
  { value: 'tutorial', label: 'TD' },
  { value: 'practical', label: 'TP' },
];

export const ROOM_TYPES = [
  { value: 'classroom', label: 'Salle de cours' },
  { value: 'lab', label: 'Laboratoire' },
  { value: 'amphitheater', label: 'Amphithéâtre' },
];

// "08:00" -> 480
export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// 480 -> "08:00"
export function toTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * All the hours a session can start at: 08:00..11:00 and 14:00..17:00.
 * A session can never start during the lunch break or after 18:00.
 */
export function getValidStartHours() {
  const lunchStart = toMinutes(SCHOOL.breakStart);
  const lunchEnd = toMinutes(SCHOOL.breakEnd);
  const dayEnd = toMinutes(SCHOOL.dayEnd);

  const hours = [];

  for (let time = toMinutes(SCHOOL.dayStart); time < lunchStart; time += 60) {
    hours.push(toTime(time));
  }

  for (let time = lunchEnd; time < dayEnd; time += 60) {
    hours.push(toTime(time));
  }

  return hours;
}

/**
 * Durations available from a given start hour.
 * A session must stay inside its half-day: morning sessions end by 12:00,
 * afternoon sessions by 18:00. That is what keeps the lunch break free.
 */
export function getValidDurations(startTime) {
  const start = toMinutes(startTime);
  const lunchStart = toMinutes(SCHOOL.breakStart);
  const dayEnd = toMinutes(SCHOOL.dayEnd);

  const windowEnd = start < lunchStart ? lunchStart : dayEnd;
  const maxHours = Math.min(SCHOOL.maxDuration, (windowEnd - start) / 60);

  const durations = [];

  for (let hours = SCHOOL.minDuration; hours <= maxHours; hours++) {
    durations.push(hours);
  }

  return durations;
}

/**
 * End time of a session, e.g. getEndTime('08:00', 2) === '10:00'.
 */
export function getEndTime(startTime, duration) {
  return toTime(toMinutes(startTime) + duration * 60);
}

/**
 * Two time ranges overlap when the first starts before the second ends
 * AND the first ends after the second starts (same rule as the backend).
 */
export function rangesOverlap(startA, endA, startB, endB) {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);
}
