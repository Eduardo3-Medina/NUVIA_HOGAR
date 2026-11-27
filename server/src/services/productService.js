import * as repository from '../repositories/productRepository.js';

export async function getProducts(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 12));
  return repository.list({ search: query.search || '', category: query.category || '',
    sort: query.sort || 'name', page, limit });
}
export const getProductById = (id) => repository.findById(id);

export async function createProduct(payload) {
  const id = await repository.nextId();
  return repository.create({ ...payload, id });
}
export const updateProduct = (id, payload) => repository.update(id, payload);
export const deleteProduct = (id) => repository.remove(id);
