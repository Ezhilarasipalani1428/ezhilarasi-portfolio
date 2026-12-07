const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
    method: options.method || 'GET',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let payload = null;
  const text = await res.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!res.ok) {
    const error = new Error(payload?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.details = payload?.errors || null;
    throw error;
  }
  return payload;
}

export const api = {
  getPortfolio: () => request('/portfolio'),

  getProjects: () => request('/projects'),

  sendMessage: (body) => request('/contact', { method: 'POST', body }),

  login: (body) => request('/admin/login', { method: 'POST', body }),

  me: (token) => request('/admin/me', { token }),

  listAdminProjects: (token) => request('/admin/projects', { token }),

  createProject: (token, body) => request('/admin/projects', { method: 'POST', body, token }),

  updateProject: (token, id, body) =>
    request(`/admin/projects/${id}`, { method: 'PUT', body, token }),

  deleteProject: (token, id) => request(`/admin/projects/${id}`, { method: 'DELETE', token }),

  listMessages: (token) => request('/admin/messages', { token }),

  markMessage: (token, id, status) =>
    request(`/admin/messages/${id}`, { method: 'PATCH', body: { status }, token }),
};
