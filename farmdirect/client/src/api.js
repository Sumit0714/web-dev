// const BASE = 'http://localhost:5000/api';
const BASE = import.meta.env.VITE_API_URL || 'https://web-dev-a53t.onrender.com/api';

export async function api(path, { method = 'GET', body } = {}, retry = true) {
  const token = localStorage.getItem('accessToken');
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && retry && localStorage.getItem('refreshToken') && !path.startsWith('/auth/')) {
    const r = await fetch(BASE + '/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refreshToken') }) });
    if (r.ok) {
      const t = await r.json();
      localStorage.setItem('accessToken', t.accessToken); localStorage.setItem('refreshToken', t.refreshToken);
      return api(path, { method, body }, false);
    }
    localStorage.clear(); window.location.href = '/login';
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
