import { apiClient } from './client';

export async function register({ email, password, full_name }) {
  return apiClient.post('/api/auth/register', { email, password, full_name });
}

export async function login({ email, password }) {
  return apiClient.post('/api/auth/login', { email, password });
}

export async function me() {
  return apiClient.get('/api/auth/me', { auth: true });
}

export async function updateMe({ full_name, email }) {
  return apiClient.patch('/api/auth/me', { full_name, email }, { auth: true });
}

export async function changePassword({ current_password, new_password }) {
  return apiClient.post('/api/auth/change-password', { current_password, new_password }, { auth: true });
}

export async function logout() {
  // server is stateless; client removes token, but we can call endpoint for logging
  try {
    await apiClient.post('/api/auth/logout', {}, { auth: true });
  } catch (_) {}
}