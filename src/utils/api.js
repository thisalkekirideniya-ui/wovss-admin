const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001';

async function handleResponse(response) {
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'API request failed');
  }
  return response.json();
}

export function fetchSolutions() {
  return fetch(`${API_BASE}/api/solutions`).then(handleResponse);
}

export function fetchReleases() {
  return fetch(`${API_BASE}/api/releases`).then(handleResponse);
}

export function fetchClients() {
  return fetch(`${API_BASE}/api/clients`).then(handleResponse);
}

export function createSolution(payload) {
  return fetch(`${API_BASE}/api/solutions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}

export function updateSolution(id, payload) {
  return fetch(`${API_BASE}/api/solutions/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}

export function deleteSolution(id) {
  return fetch(`${API_BASE}/api/solutions/${id}`, {
    method: 'DELETE'
  }).then((response) => {
    if (!response.ok) throw new Error('Failed to delete solution');
  });
}

export function createRelease(payload) {
  return fetch(`${API_BASE}/api/releases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}

export function deleteRelease(id) {
  return fetch(`${API_BASE}/api/releases/${id}`, {
    method: 'DELETE'
  }).then((response) => {
    if (!response.ok) throw new Error('Failed to delete release');
  });
}

export function createClient(payload) {
  return fetch(`${API_BASE}/api/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}

export function deleteClient(id) {
  return fetch(`${API_BASE}/api/clients/${id}`, {
    method: 'DELETE'
  }).then((response) => {
    if (!response.ok) throw new Error('Failed to delete client');
  });
}

export function fetchHomeProjects() {
  return fetch(`${API_BASE}/api/home-projects`).then(handleResponse);
}

export function createHomeProject(payload) {
  return fetch(`${API_BASE}/api/home-projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}

export function deleteHomeProject(id) {
  return fetch(`${API_BASE}/api/home-projects/${id}`, {
    method: 'DELETE'
  }).then((response) => {
    if (!response.ok) throw new Error('Failed to delete project');
  });
}

export function fetchSettings() {
  return fetch(`${API_BASE}/api/settings`).then(handleResponse);
}

export function updateSettings(payload) {
  return fetch(`${API_BASE}/api/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(handleResponse);
}
