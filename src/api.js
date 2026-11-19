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
};
