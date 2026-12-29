const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const API_URL = rawBase.replace(/\/+$/, '');

const request = async (path, options = {}) => {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
};

export const getHealth = () => request('/api/health');
export const getTodos = () => request('/api/todos');
export const createTodo = (title) =>
  request('/api/todos', { method: 'POST', body: JSON.stringify({ title }) });
export const updateTodo = (id, updates) =>
  request(`/api/todos/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
export const deleteTodo = (id) =>
  request(`/api/todos/${id}`, { method: 'DELETE' });
