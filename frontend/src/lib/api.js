async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await response.json().catch(() => ({})) : null;

  if (!response.ok) {
    const error = new Error(body?.message || 'Request failed');
    error.status = response.status;
    throw error;
  }

  return body;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const api = {
  getPublicLinks: () => request('/api/links', { method: 'GET' }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me', { method: 'GET', cache: 'no-store' }),
  getAdminLinks: () => request('/api/admin/links', { method: 'GET', cache: 'no-store' }),
  createLink: (payload) => request('/api/admin/links', { method: 'POST', body: JSON.stringify(payload) }),
  updateLink: (id, payload) => request(`/api/admin/links/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteLink: (id) => request(`/api/admin/links/${id}`, { method: 'DELETE' }),
  uploadIcon: async (file) => {
    const fileData = await fileToDataUrl(file);
    return request('/api/admin/icons/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name || 'icon', fileData })
    });
  }
};
