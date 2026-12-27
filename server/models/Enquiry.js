import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 180 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: { type: String, trim: true, maxlength: 180, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unit: {
      type: String,
      trim: true,
      enum: ['Kg', 'Grams', 'Ton', 'Quintal', 'Packs', 'Units', 'Litre', 'Other'],
      default: 'Kg',
    },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    status: {
      type: String,
      enum: ['New', 'In Progress', 'Quoted', 'Resolved', 'Closed'],
      default: 'New',
    },
    internalNotes: { type: String, trim: true, maxlength: 2000, default: '' },
    submissionFingerprint: { type: String, index: true, default: '' },
  },
  { timestamps: true }
);

enquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
