// api.js  (fixed)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// build headers safely
const getAuthHeaders = (isJson = true) => {
  const headers = { Accept: 'application/json' };
  let user = null;
  try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
  } catch (err) {
    user = null;
  }

  if (isJson) headers['Content-Type'] = 'application/json';
  if (user && user.token) {
    headers['Authorization'] = `Bearer ${user.token}`;
  }

  return headers;
};

// Visitors API
export const visitorAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/visitors?${queryString}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getOne: async (id) => {
    const response = await fetch(`${API_URL}/visitors/${id}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // create expects FormData (file uploads), so don't set Content-Type
  create: async (formData) => {
    const response = await fetch(`${API_URL}/visitors`, {
      method: 'POST',
      headers: getAuthHeaders(false),
      body: formData
    });
    return response.json();
  },

  update: async (id, formData) => {
    const response = await fetch(`${API_URL}/visitors/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(false),
      body: formData
    });
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/visitors/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  },

  toggleBlacklist: async (id, data) => {
    const response = await fetch(`${API_URL}/visitors/${id}/blacklist`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_URL}/visitors/stats`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
};

// Appointments API
export const appointmentAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/appointments?${queryString}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // keep both names for compatibility
  getOne: async (id) => {
    const response = await fetch(`${API_URL}/appointments/${id}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getById: async (id) => {
    return appointmentAPI.getOne(id);
  },

  create: async (data) => {
    const response = await fetch(`${API_URL}/appointments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  },

  approve: async (id) => {
    const response = await fetch(`${API_URL}/appointments/${id}/approve`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // backend expects { rejectionReason }
  reject: async (id, rejectionReason) => {
    const body = typeof rejectionReason === 'string'
      ? { rejectionReason }
      : (rejectionReason || {});
    const response = await fetch(`${API_URL}/appointments/${id}/reject`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(body)
    });
    return response.json();
  },

  cancel: async (id) => {
    const response = await fetch(`${API_URL}/appointments/${id}/cancel`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_URL}/appointments/stats`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
};

// Passes API
export const passesAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/passes?${queryString}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getOne: async (id) => {
    const response = await fetch(`${API_URL}/passes/${id}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  issue: async (data) => {
    const response = await fetch(`${API_URL}/passes`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  },

  verify: async (passNumber) => {
    const response = await fetch(`${API_URL}/passes/verify/${passNumber}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  revoke: async (id) => {
    const response = await fetch(`${API_URL}/passes/${id}/revoke`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_URL}/passes/stats`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },
};

// Check logs API
export const checkLogsAPI = {
  getAll: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/checklogs?${queryString}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  checkIn: async (data) => {
    const response = await fetch(`${API_URL}/checklogs/checkin`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return response.json();
  },

  // corrected path to /checklogs/checkout/:id
  checkOut: async (id, notes) => {
    const response = await fetch(`${API_URL}/checklogs/checkout/${id}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ notes })
    });
    return response.json();
  },

  getCurrent: async () => {
    const response = await fetch(`${API_URL}/checklogs/current`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_URL}/checklogs/stats`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  getVisitorHistory: async (visitorId) => {
    const response = await fetch(`${API_URL}/checklogs/visitor/${visitorId}`, {
      headers: getAuthHeaders()
    });
    return response.json();
  }
};

// Users API (Admin)
export const usersAPI = {
  getAll: async () => {
    const response = await fetch(`${API_URL}/auth/users`, {
      headers: getAuthHeaders()
    });
    return response.json();
  },

  // corrected path and method: PUT /auth/users/:id/role
  updateRole: async (userId, role, isActive) => {
    const response = await fetch(`${API_URL}/auth/users/${userId}/role`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ role, isActive })
    });
    return response.json();
  },

  delete: async (id) => {
    const response = await fetch(`${API_URL}/auth/users/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    return response.json();
  },
};
