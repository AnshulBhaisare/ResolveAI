const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData (browser sets it with boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }

  return data;
}

// ── Auth ──
export const api = {
  getTeamOptions: () => request('/api/auth/team-options'),
  companySignup: (body) => request('/api/auth/company/signup', { method: 'POST', body: JSON.stringify(body) }),
  teamSignup: (body) => request('/api/auth/team/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/api/auth/me'),
  deleteCompany: () => request('/api/auth/company', { method: 'DELETE' }),
  deleteMember: () => request('/api/auth/team-member', { method: 'DELETE' }),

  // ── Tickets ──
  analyzeSingle: (body) => request('/api/tickets/analyze', { method: 'POST', body: JSON.stringify(body) }),
  analyzeBulk: (file, complaintCol, nameCol, emailCol, phoneCol) => {
    const formData = new FormData();
    formData.append('file', file);
    const params = new URLSearchParams({ complaint_col: complaintCol });
    if (nameCol) params.append('name_col', nameCol);
    if (emailCol) params.append('email_col', emailCol);
    if (phoneCol) params.append('phone_col', phoneCol);
    return request(`/api/tickets/analyze/bulk?${params}`, { method: 'POST', body: formData });
  },
  getTickets: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return request(`/api/tickets${params ? '?' + params : ''}`);
  },
  getTicket: (id) => request(`/api/tickets/${id}`),
  updateStatus: (id, status) => request(`/api/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  addComment: (id, content) => request(`/api/tickets/${id}/comments`, { method: 'POST', body: JSON.stringify({ content }) }),
  getComments: (id) => request(`/api/tickets/${id}/comments`),

  // ── Teams ──
  getTeams: () => request('/api/teams/'),
  getTeam: (id) => request(`/api/teams/${id}`),

  // ── Dashboard ──
  getCompanyDashboard: () => request('/api/dashboard/company'),
  getTeamDashboard: () => request('/api/dashboard/team'),
};
