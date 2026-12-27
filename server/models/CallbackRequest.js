import mongoose from 'mongoose';

const callbackRequestSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 120 },
    phoneNumber: { type: String, required: true, trim: true, maxlength: 40 },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: { type: String, trim: true, maxlength: 180, default: '' },
    preferredCallbackTime: { type: String, trim: true, maxlength: 120, default: '' },
    message: { type: String, trim: true, maxlength: 1500, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Scheduled', 'Completed', 'No Answer', 'Closed'],
      default: 'Pending',
    },
    internalNotes: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true }
);

callbackRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('CallbackRequest', callbackRequestSchema);
