import Product from '../models/Product.js';

export async function list({ search = '', category = '', sort = 'name', page = 1, limit = 12 } = {}) {
  const filter = {};
  if (category && category !== 'todos') filter.category = category;
  if (search.trim()) filter.$text = { $search: search.trim() };

  const sortOptions = {
    name: { name: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 }
  };
  const safeSort = sortOptions[sort] || sortOptions.name;
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    Product.find(filter).select('id name category categoryLabel price image description tag')
      .sort(safeSort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter)
  ]);
  return { data, total, page, limit, pages: Math.ceil(total / limit) };
}

export const findById = (id) => Product.findOne({ id: Number(id) })
  .select('id name category categoryLabel price image description tag').lean();

export const create = (data) => Product.create(data);

export const update = (id, data) => Product.findOneAndUpdate(
  { id: Number(id) }, data, { new: true, runValidators: true }
).lean();

export const remove = (id) => Product.findOneAndDelete({ id: Number(id) }).lean();

export const nextId = async () => {
  const last = await Product.findOne().sort({ id: -1 }).select('id').lean();
  return (last?.id || 0) + 1;
};
