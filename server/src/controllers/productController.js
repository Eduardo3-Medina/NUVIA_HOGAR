import * as service from '../services/productService.js';

const allowed = ['name', 'category', 'categoryLabel', 'price', 'image', 'description', 'tag'];
function cleanPayload(body) {
  return Object.fromEntries(allowed.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]));
}
function validate(payload, partial = false) {
  if (!partial && (!payload.name || !payload.category || !payload.categoryLabel || payload.price === undefined))
    return 'Nombre, categoría, etiqueta de categoría y precio son obligatorios.';
  if (payload.price !== undefined && (!Number.isFinite(Number(payload.price)) || Number(payload.price) < 0))
    return 'El precio debe ser un número mayor o igual a cero.';
  return null;
}
export async function getProducts(req, res, next) {
  try { const result = await service.getProducts(req.query); res.json({ success: true, ...result }); }
  catch (error) { next(error); }
}
export async function getProduct(req, res, next) {
  try {
    const product = await service.getProductById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Producto no encontrado.' });
    return res.json({ success: true, data: product });
  } catch (error) { next(error); }
}
export async function createProduct(req, res, next) {
  try {
    const payload = cleanPayload(req.body);
    const problem = validate(payload);
    if (problem) return res.status(400).json({ success: false, message: problem });
    const data = await service.createProduct({ ...payload, price: Number(payload.price) });
    return res.status(201).json({ success: true, message: 'Producto creado.', data });
  } catch (error) { next(error); }
}
export async function updateProduct(req, res, next) {
  try {
    const payload = cleanPayload(req.body);
    const problem = validate(payload, true);
    if (problem) return res.status(400).json({ success: false, message: problem });
    if (payload.price !== undefined) payload.price = Number(payload.price);
    const data = await service.updateProduct(req.params.id, payload);
    if (!data) return res.status(404).json({ success: false, message: 'Producto no encontrado.' });
    return res.json({ success: true, message: 'Producto actualizado.', data });
  } catch (error) { next(error); }
}
export async function deleteProduct(req, res, next) {
  try {
    const data = await service.deleteProduct(req.params.id);
    if (!data) return res.status(404).json({ success: false, message: 'Producto no encontrado.' });
    return res.json({ success: true, message: 'Producto eliminado.', data });
  } catch (error) { next(error); }
}
