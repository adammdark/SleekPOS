import mongoose, { Schema, Document } from 'mongoose';

export interface ISaleItem {
  productId: mongoose.Types.ObjectId;
  name: string;
  quantity: number;
  price: number; // Unit selling price at transaction time
  cost: number;  // Unit cost at transaction time (for profit calculation)
  total: number; // Unit price * quantity
}

export interface ISale extends Document {
  invoiceNumber: string;
  items: ISaleItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: string;
  customerName?: string;
  customerPhone?: string;
  createdAt: Date;
}

const SaleItemSchema: Schema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
  cost: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
});

const SaleSchema: Schema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    items: [SaleItemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true, enum: ['Cash', 'Card', 'UPI'] },
    customerName: { type: String },
    customerPhone: { type: String },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<ISale>('Sale', SaleSchema);
