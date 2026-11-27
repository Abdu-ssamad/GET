import api from './axios';

export async function getDashboard() {
  const { data } = await api.get('/dashboard');
  return data;
}

// GET /conflicts -> { conflicts: [...], count }
export async function getConflicts() {
  const { data } = await api.get('/conflicts');
  return data;
}

// GET /config (the values of config/school.php, from the server)
export async function getConfig() {
  const { data } = await api.get('/config');
  return data;
}
