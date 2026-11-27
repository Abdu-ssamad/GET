import api from './axios';

export async function getGroups(params = {}) {
  const { data } = await api.get('/groups', { params });
  return data.data;
}

export async function createGroup(payload) {
  const { data } = await api.post('/groups', payload);
  return data.data;
}

export async function updateGroup(id, payload) {
  const { data } = await api.put(`/groups/${id}`, payload);
  return data.data;
}

export async function deleteGroup(id) {
  const { data } = await api.delete(`/groups/${id}`);
  return data;
}
