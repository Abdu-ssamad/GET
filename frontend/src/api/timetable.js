import api from './axios';

let pendingRequest = null;

// One request for the whole "Emploi du temps" page:
// teachers, rooms, groups, subjects, sessions and conflicts.
//
// If the page asks twice while a request is already running (React StrictMode
// does this in development), both calls share the same request.
export function getTimetableData() {
  if (pendingRequest === null) {
    pendingRequest = api
      .get('/timetable')
      .then((response) => response.data)
      .finally(() => {
        pendingRequest = null;
      });
  }

  return pendingRequest;
}
