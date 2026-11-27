import api from './axios';

export async function getTeachers(params = {}) {
  const { data } = await api.get('/teachers', { params });
  return data.data;
}

export async function createTeacher(payload) {
  const { data } = await api.post('/teachers', payload);
  return data.data;
}

export async function updateTeacher(id, payload) {
  const { data } = await api.put(`/teachers/${id}`, payload);
  return data.data;
}

export async function deleteTeacher(id) {
  const { data } = await api.delete(`/teachers/${id}`);
  return data;
}

// PATCH /teachers/{id}/toggle-account
export async function toggleTeacherAccount(id) {
  const { data } = await api.patch(`/teachers/${id}/toggle-account`);
  return data.data;
}
