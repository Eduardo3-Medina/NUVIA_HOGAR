import { randomUUID } from 'node:crypto';
import * as productRepository from '../repositories/productRepository.js';
import * as orderRepository from '../repositories/orderRepository.js';

export async function createOrder({ customer, items }) {
  const normalized = [];
  for (const item of items) {
    const product = await productRepository.findById(item.productId);
    const quantity = Number(item.quantity);
    if (!product) throw new Error(`El producto ${item.productId} no existe.`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20)
      throw new Error('La cantidad debe estar entre 1 y 20.');
    normalized.push({ productId: product.id, name: product.name, price: product.price, quantity });
  }
  const subtotal = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return orderRepository.create({
    orderNumber: randomUUID().slice(0, 8).toUpperCase(),
    customer, items: normalized, subtotal, total: subtotal, status: 'REGISTRADO'
  });
}
export const findAllOrders = () => orderRepository.list();
