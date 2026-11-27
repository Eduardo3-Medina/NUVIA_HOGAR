import Order from '../models/Order.js';
export const list = () => Order.find().sort({ createdAt: -1 }).lean();
export const create = (data) => Order.create(data);
