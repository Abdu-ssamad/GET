import api from './axios';

export async function getRooms(params = {}) {
  const { data } = await api.get('/rooms', { params });
  return data.data;
}

export async function createRoom(payload) {
  const { data } = await api.post('/rooms', payload);
  return data.data;
}

export async function updateRoom(id, payload) {
  const { data } = await api.put(`/rooms/${id}`, payload);
  return data.data;
}

export async function deleteRoom(id) {
  const { data } = await api.delete(`/rooms/${id}`);
  return data;
}

// GET /rooms/available?day_of_week=&start_time=&end_time=
export async function getAvailableRooms(params) {
  const { data } = await api.get('/rooms/available', { params });
  return data.data;
}
