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
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Server returned an invalid response (${res.status})`);
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getOrganizations() { return request('GET', '/api/organizations'); },

  // ---- Auth ----------------------------------------------------------------
  signup(email, password, confirmPassword, role, profile) {
    return request('POST', '/api/auth/signup', { email, password, confirmPassword, role, profile });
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

  updateProfile(profile, password, confirmPassword) {
    return request('PUT', '/api/auth/me', { profile, password, confirmPassword });
  },

  getAdminUsers() { return request('GET', '/api/admin/users'); },
  updateAdminUser(id, email, profile, role) { return request('PUT', `/api/admin/users/${id}`, { email, profile, role }); },
  deleteAdminUser(id) { return request('DELETE', `/api/admin/users/${id}`); },
  getAdminOpportunities() { return request('GET', '/api/admin/opportunities'); },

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

  getOpportunityApplicants(id) {
    return request('GET', `/api/opportunities/${id}/applications`);
  },

  // ---- User Saved & Applied ------------------------------------------------
  toggleSavedOpportunity(id) {
    return request('POST', `/api/opportunities/${id}/save`);
  },

  applyOpportunity(id, applicationData) {
    return request('POST', `/api/opportunities/${id}/apply`, { applicationData });
  },

  deleteApplication(id) {
    return request('DELETE', `/api/opportunities/${id}/apply`);
  },

  getMyApplications() { return request('GET', '/api/applications/mine'); },
  updateApplicationStatus(id, status) { return request('PUT', `/api/applications/${id}/status`, { status }); },
};
