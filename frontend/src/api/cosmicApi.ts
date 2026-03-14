const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_URL}/api${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || 'API request failed');
  }
  
  return response.json();
};

// Alter API
export const alterApi = {
  getAll: () => fetchApi('/alters'),
  get: (id: string) => fetchApi(`/alters/${id}`),
  create: (data: any) => fetchApi('/alters', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => fetchApi(`/alters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => fetchApi(`/alters/${id}`, { method: 'DELETE' }),
};

// Fronting API
export const frontingApi = {
  getCurrent: () => fetchApi('/fronting'),
  setFronting: (alterId: string, coFronting: boolean = false) =>
    fetchApi(`/fronting/${alterId}?co_fronting=${coFronting}`, { method: 'POST' }),
  clearFronting: (alterId: string) => fetchApi(`/fronting/${alterId}`, { method: 'DELETE' }),
  getHistory: (limit: number = 50) => fetchApi(`/fronting/history?limit=${limit}`),
};

// Connection API
export const connectionApi = {
  getAll: () => fetchApi('/connections'),
  create: (data: { alter1_id: string; alter2_id: string; strength?: number }) =>
    fetchApi('/connections', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { strength: number }) =>
    fetchApi(`/connections/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => fetchApi(`/connections/${id}`, { method: 'DELETE' }),
};

// Message API
export const messageApi = {
  getAll: (alterId?: string, limit: number = 100) => {
    const params = new URLSearchParams();
    if (alterId) params.append('alter_id', alterId);
    params.append('limit', limit.toString());
    return fetchApi(`/messages?${params}`);
  },
  create: (data: {
    from_alter_id?: string;
    to_alter_id?: string;
    content: string;
    is_system_wide?: boolean;
  }) => fetchApi('/messages', { method: 'POST', body: JSON.stringify(data) }),
  markRead: (id: string) => fetchApi(`/messages/${id}/read`, { method: 'PUT' }),
  delete: (id: string) => fetchApi(`/messages/${id}`, { method: 'DELETE' }),
};

// Memory API
export const memoryApi = {
  getAll: (limit: number = 100) => fetchApi(`/memories?limit=${limit}`),
  create: (data: {
    title: string;
    content: string;
    mood?: string;
    clarity?: number;
    tagged_alter_ids?: string[];
    event_type?: string;
  }) => fetchApi('/memories', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) => fetchApi(`/memories/${id}`, { method: 'DELETE' }),
};

// System Mood API
export const systemMoodApi = {
  get: () => fetchApi('/system-mood'),
  update: (data: { weather: string; notes?: string }) =>
    fetchApi('/system-mood', { method: 'PUT', body: JSON.stringify(data) }),
};

// Health check
export const healthCheck = () => fetchApi('/health');
