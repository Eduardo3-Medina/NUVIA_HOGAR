import mongoose from 'mongoose';
import { products as seedProducts } from './data/products.js';
import Product from './models/Product.js';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nuvia_hogar';
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(seedProducts);
    console.log(`MongoDB inicializada con ${seedProducts.length} productos de ejemplo.`);
  }
  console.log('Conexión a MongoDB establecida.');
}
