import 'dotenv/config';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nuvia_hogar';
const filter = { category: 'decoracion', price: { $gte: 20, $lte: 150 } };

try {
  await mongoose.connect(uri);
  await Product.collection.createIndex({ category: 1, price: 1 });
  const before = await Product.find(filter).hint({ $natural: 1 }).explain('executionStats');
  const after = await Product.find(filter).hint('category_1_price_1').explain('executionStats');
  const result = {
    query: filter,
    baseline_collection_scan: {
      executionTimeMillis: before.executionStats.executionTimeMillis,
      totalDocsExamined: before.executionStats.totalDocsExamined,
      totalKeysExamined: before.executionStats.totalKeysExamined,
      nReturned: before.executionStats.nReturned,
      stage: before.executionStats.executionStages?.stage
    },
    optimized_compound_index: {
      executionTimeMillis: after.executionStats.executionTimeMillis,
      totalDocsExamined: after.executionStats.totalDocsExamined,
      totalKeysExamined: after.executionStats.totalKeysExamined,
      nReturned: after.executionStats.nReturned,
      stage: after.executionStats.executionStages?.stage
    },
    note: 'Los tiempos dependen del hardware, tamaño de la colección y caché. Ejecuta varias veces y compara también documentos examinados.'
  };
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error('No se pudo ejecutar el benchmark:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
