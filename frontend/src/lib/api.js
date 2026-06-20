const BASE = '/api';

async function request(path, options = {}) {
  const { headers: optHeaders, ...rest } = options;
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...optHeaders },
    ...rest,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export function login(name, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name, password }),
  });
}

export function fetchUsers() {
  return request('/users');
}

export function fetchTransactions() {
  return request('/transactions');
}

export function createTransaction(data) {
  return request('/transactions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteTransaction(id, userId) {
  return request(`/transactions/${id}`, {
    method: 'DELETE',
    headers: { 'x-user-id': userId },
  });
}

export function fetchDebts() {
  return request('/debts');
}

export function fetchRentPrepayments() {
  return request('/rent');
}

export function createRentPrepayment(data, userId) {
  return request('/rent', {
    method: 'POST',
    body: JSON.stringify(data),
    headers: { 'x-user-id': userId },
  });
}

export function deleteRentPrepayment(id, userId) {
  return request(`/rent/${id}`, {
    method: 'DELETE',
    headers: { 'x-user-id': userId },
  });
}

export function updateUserRole(id, role, userId) {
  return request(`/users/${id}/role`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
    headers: { 'x-user-id': userId },
  });
}

export function updateUserPassword(id, password, userId) {
  return request(`/users/${id}/password`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
    headers: { 'x-user-id': userId },
  });
}

export function uploadUserQR(id, qrImage, userId) {
  return request(`/users/${id}/qr`, {
    method: 'PUT',
    body: JSON.stringify({ qrImage }),
    headers: { 'x-user-id': userId },
  });
}
