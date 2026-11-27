import { createOrder, findAllOrders } from '../services/orderService.js';
export async function postOrder(req, res, next) {
  const { customer, items } = req.body;
  if (!customer || !customer.name || !customer.email || !customer.phone || !customer.address || !customer.district)
    return res.status(400).json({ success: false, message: 'Completa todos los datos obligatorios del cliente.' });
  if (!Array.isArray(items) || items.length === 0)
    return res.status(400).json({ success: false, message: 'El pedido debe incluir al menos un producto.' });
  if (!/^\S+@\S+\.\S+$/.test(customer.email))
    return res.status(400).json({ success: false, message: 'El correo electrónico no tiene un formato válido.' });
  if (!/^\d{9}$/.test(customer.phone))
    return res.status(400).json({ success: false, message: 'El teléfono debe contener 9 dígitos.' });
  try {
    const data = await createOrder({ customer, items });
    return res.status(201).json({ success: true, message: 'Pedido registrado correctamente.', data });
  } catch (error) {
    if (error.message) return res.status(400).json({ success: false, message: error.message });
    return next(error);
  }
}
export async function getOrders(req, res, next) {
  try { const data = await findAllOrders(); res.json({ success: true, count: data.length, data }); }
  catch (error) { next(error); }
}
