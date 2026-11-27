const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'No se pudo completar la solicitud.');
  return payload;
}

export const productService = {
  getAll: (params = { limit: 50 }) => {
    const query = new URLSearchParams(params).toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/products/${id}`),
  create: (product) => request('/products', { method: 'POST', body: JSON.stringify(product) }),
  update: (id, product) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  remove: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

export const orderService = {
  create: (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) }),
  getAll: () => request('/orders'),
};
