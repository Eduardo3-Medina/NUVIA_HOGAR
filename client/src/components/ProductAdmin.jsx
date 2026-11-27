import { useEffect, useState } from 'react';
import { productService } from '../services/api';

const initial = { name: '', category: 'decoracion', categoryLabel: 'Decoración', price: '', image: '', description: '', tag: '' };
const categories = [
  ['decoracion', 'Decoración'], ['cocina', 'Cocina'],
  ['organizacion', 'Organización'], ['dormitorio', 'Dormitorio']
];

export default function ProductAdmin({ onChanged }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initial);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  async function load() {
    try {
      const result = await productService.getAll({ limit: 50, sort: 'name' });
      setItems(result.data);
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  function change(e) {
    const { name, value } = e.target;
    if (name === 'category') {
      const label = categories.find(([key]) => key === value)?.[1] || value;
      setForm((old) => ({ ...old, category: value, categoryLabel: label }));
    } else setForm((old) => ({ ...old, [name]: value }));
  }
  function startEdit(product) {
    setEditing(product.id);
    setForm({ name: product.name, category: product.category, categoryLabel: product.categoryLabel,
      price: String(product.price), image: product.image || '', description: product.description || '', tag: product.tag || '' });
    setNotice('Editando producto #' + product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function reset() { setEditing(null); setForm(initial); }
  async function submit(e) {
    e.preventDefault(); setError(''); setNotice('');
    const payload = { ...form, price: Number(form.price) };
    try {
      if (editing !== null) await productService.update(editing, payload);
      else await productService.create(payload);
      setNotice(editing !== null ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.');
      reset(); await load(); onChanged();
    } catch (e) { setError(e.message); }
  }
  async function remove(product) {
    if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;
    try { await productService.remove(product.id); setNotice('Producto eliminado.'); await load(); onChanged(); }
    catch (e) { setError(e.message); }
  }

  return <section className="section-space"><div className="container">
    <div className="section-heading"><div><span className="eyebrow">ADMINISTRACIÓN</span><h2>Gestión de productos (CRUD)</h2></div></div>
    <p>Esta pantalla permite crear, consultar, actualizar y eliminar productos guardados en MongoDB.</p>
    {notice && <div className="alert alert-success">{notice}</div>}
    {error && <div className="alert alert-danger">{error}</div>}
    <form className="checkout-form mb-5" onSubmit={submit}>
      <h3>{editing !== null ? `Actualizar producto #${editing}` : 'Crear producto'}</h3>
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label">Nombre</label><input className="form-control" name="name" required value={form.name} onChange={change}/></div>
        <div className="col-md-3"><label className="form-label">Categoría</label><select className="form-select" name="category" value={form.category} onChange={change}>{categories.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></div>
        <div className="col-md-3"><label className="form-label">Precio (S/)</label><input className="form-control" type="number" min="0" step="0.01" required name="price" value={form.price} onChange={change}/></div>
        <div className="col-12"><label className="form-label">Imagen (URL)</label><input className="form-control" type="url" name="image" value={form.image} onChange={change}/></div>
        <div className="col-12"><label className="form-label">Descripción</label><textarea className="form-control" rows="2" name="description" value={form.description} onChange={change}/></div>
        <div className="col-md-4"><label className="form-label">Etiqueta</label><input className="form-control" name="tag" value={form.tag} onChange={change}/></div>
      </div>
      <div className="d-flex gap-2 mt-3"><button className="btn btn-brand" type="submit">{editing !== null ? 'Guardar cambios' : 'Crear producto'}</button>{editing !== null && <button className="btn btn-outline-secondary" type="button" onClick={reset}>Cancelar edición</button>}</div>
    </form>
    <h3 className="mb-3">Productos registrados ({items.length})</h3>
    <div className="table-responsive"><table className="table align-middle"><thead><tr><th>ID</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Acciones</th></tr></thead>
      <tbody>{items.map((p)=><tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.categoryLabel}</td><td>S/ {Number(p.price).toFixed(2)}</td><td><div className="d-flex gap-2"><button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(p)}>Editar</button><button className="btn btn-sm btn-outline-danger" onClick={()=>remove(p)}>Eliminar</button></div></td></tr>)}</tbody>
    </table></div>
  </div></section>;
}
