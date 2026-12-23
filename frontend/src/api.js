const call = async (method, url, body, raw) => {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + url, {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && token) { localStorage.removeItem('token'); location.href = '/login'; }
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Request failed');
  return raw ? res.blob() : res.json();
};
export const api = {
  get: (u) => call('GET', u), post: (u, b) => call('POST', u, b), put: (u, b) => call('PUT', u, b),
  patch: (u, b) => call('PATCH', u, b), del: (u) => call('DELETE', u), blob: (u) => call('GET', u, null, true),
};
export const money = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
export const thisMonth = () => new Date().toISOString().slice(0, 7);
