import api from './axios';

// POST /login -> { token, user }
export async function login(credentials) {
  const { data } = await api.post('/login', credentials);
  return data;
}

export async function logout() {
  await api.post('/logout');
}

// GET /me -> the logged-in user (with the teacher profile when there is one)
export async function getMe() {
  const { data } = await api.get('/me');
  return data.data;
}

export async function changePassword(payload) {
  const { data } = await api.post('/change-password', payload);
  return data;
}
