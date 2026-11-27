import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    district: { type: String, required: true },
    notes: { type: String, default: '' }
  },
  items: [{
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 }
  }],
  subtotal: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['REGISTRADO', 'PREPARANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'], default: 'REGISTRADO', index: true }
}, { timestamps: true, versionKey: false });

orderSchema.index({ status: 1, createdAt: -1 });
export default mongoose.model('Order', orderSchema);
