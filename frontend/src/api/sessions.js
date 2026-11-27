import api from './axios';

// GET /sessions?group_id=&teacher_id=&room_id=
export async function getSessions(params = {}) {
  const { data } = await api.get('/sessions', { params });
  return data.data;
}

export async function getSession(id) {
  const { data } = await api.get(`/sessions/${id}`);
  return data.data;
}

// The API returns { data: session, warnings: [...] }.
export async function createSession(payload) {
  const { data } = await api.post('/sessions', payload);
  return { session: data.data, warnings: data.warnings ?? [] };
}

export async function updateSession(id, payload) {
  const { data } = await api.put(`/sessions/${id}`, payload);
  return { session: data.data, warnings: data.warnings ?? [] };
}

export async function deleteSession(id) {
  const { data } = await api.delete(`/sessions/${id}`);
  return data;
}

// POST /sessions/check
// A 422 answer is a normal result here ("this slot is refused"), not a bug.
export async function checkSession(payload) {
  try {
    const { data } = await api.post('/sessions/check', payload);
    return { conflicts: data.conflicts ?? [], warnings: data.warnings ?? [] };
  } catch (error) {
    if (error.response?.status === 422) {
      const responseData = error.response.data;
      return {
        conflicts: responseData.errors?.session ?? [responseData.message],
        warnings: [],
      };
    }

    throw error;
  }
}

// GET /my-timetable (teacher only)
export async function getMyTimetable() {
  const { data } = await api.get('/my-timetable');
  return data.data;
}
