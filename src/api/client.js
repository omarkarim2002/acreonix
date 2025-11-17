const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3001';

function getToken() {
  return localStorage.getItem('auth_token');
}

async function request(path, { method = 'GET', body, auth = false, headers: customHeaders = {} } = {}) {
  const headers = {};
  
  // Detect if body is FormData
  const isFormData = body instanceof FormData;
  
  // Only set Content-Type for JSON, let browser set it for FormData
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  // Add custom headers
  Object.assign(headers, customHeaders);
  
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });
  
  const text = await res.text();
  let data;
  try { 
    data = text ? JSON.parse(text) : null; 
  } catch {
    data = { error: 'Invalid JSON response', raw: text }; 
  }
  if (!res.ok) {
    const err = new Error(data?.error || res.statusText);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const apiClient = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};

export { API_BASE };