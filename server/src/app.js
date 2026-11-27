import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import mongoose from 'mongoose';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { connectDatabase } from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({
  success: true, message: 'API Nuvia Hogar operativa.',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  timestamp: new Date().toISOString()
}));
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use((req, res) => res.status(404).json({ success: false, message: 'Ruta no encontrada.' }));
app.use((error, req, res, next) => {
  console.error(error);
  if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Ya existe un registro con ese identificador.' });
  if (error?.name === 'ValidationError' || error?.name === 'CastError')
    return res.status(400).json({ success: false, message: 'Los datos enviados no son válidos.' });
  return res.status(500).json({ success: false, message: 'Error interno del servidor.' });
});

connectDatabase()
  .then(() => app.listen(PORT, () => console.log(`Servidor Nuvia Hogar activo en http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('No se pudo conectar con MongoDB. Verifica que MongoDB esté activo y MONGODB_URI sea correcto.', error.message);
    process.exit(1);
  });
