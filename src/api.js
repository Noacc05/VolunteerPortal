// ---------------------------------------------------------------------------
// API client — thin wrapper around fetch()
// ---------------------------------------------------------------------------
// Every call targets /api/*, which Vite proxies to Express during dev.
// In production you'd serve both from the same origin.
// ---------------------------------------------------------------------------

async function request(method, url, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',            // send session cookie
  };
  if (body !== undefined) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // ---- Auth ----------------------------------------------------------------
  signup(email, password, role, profile) {
    return request('POST', '/api/auth/signup', { email, password, role, profile });
  },

  login(email, password) {
    return request('POST', '/api/auth/login', { email, password });
  },

  logout() {
    return request('POST', '/api/auth/logout');
  },

  getMe() {
    return request('GET', '/api/auth/me');
  },

  updateProfile(profile) {
    return request('PUT', '/api/auth/me', { profile });
  },

  // ---- Opportunities -------------------------------------------------------
  getOpportunities(mine = false) {
    return request('GET', mine ? '/api/opportunities?mine=true' : '/api/opportunities');
  },

  getOpportunity(id) {
    return request('GET', `/api/opportunities/${id}`);
  },

  createOpportunity(payload) {
    return request('POST', '/api/opportunities', payload);
  },

  updateOpportunity(id, payload) {
    return request('PUT', `/api/opportunities/${id}`, payload);
  },

  deleteOpportunity(id) {
    return request('DELETE', `/api/opportunities/${id}`);
  },

  // ---- User Saved & Applied ------------------------------------------------
  toggleSavedOpportunity(id) {
    return request('POST', `/api/opportunities/${id}/save`);
  },

  applyOpportunity(id) {
    return request('POST', `/api/opportunities/${id}/apply`);
  },

  deleteApplication(id) {
    return request('DELETE', `/api/opportunities/${id}/apply`);
  },
};
