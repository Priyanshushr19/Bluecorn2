import mongoose from 'mongoose';
import slugify from 'slugify';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, default: '' },
    publicId: { type: String, trim: true, default: '' },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    format: { type: String, trim: true, default: '' },
    bytes: { type: Number, default: null },
  },
  { _id: false }
);

const specificationsSchema = new mongoose.Schema(
  {
    businessType: { type: String, trim: true, default: '' },
    cultivationType: { type: String, trim: true, default: '' },
    color: { type: String, trim: true, default: '' },
    form: { type: String, trim: true, default: '' },
    application: { type: String, trim: true, default: '' },
    style: { type: String, trim: true, default: '' },
    packagingType: { type: String, trim: true, default: '' },
    countryOfOrigin: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 360,
      default: '',
    },
    fullDescription: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    mainImage: {
      type: imageSchema,
      default: () => ({}),
    },
    gallery: {
      type: [imageSchema],
      default: [],
    },
    specifications: {
      type: specificationsSchema,
      default: () => ({}),
    },
    moq: {
      type: String,
      trim: true,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: '',
    },
  },
  { timestamps: true }
);

productSchema.index({ published: 1, category: 1, createdAt: -1 });
productSchema.index({ featured: 1, published: 1 });
productSchema.index({ name: 'text', shortDescription: 'text', fullDescription: 'text' });

productSchema.pre('validate', function generateSlug(next) {
  if (this.name && (!this.slug || this.isModified('name'))) {
    this.slug = slugify(this.name, { lower: true, strict: true, trim: true });
  }
  next();
});

export default mongoose.model('Product', productSchema);
