import mongoose from 'mongoose';

const imageAssetSchema = new mongoose.Schema(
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

const companySettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'BLUECORN_COMPANY_SETTINGS',
      unique: true,
      immutable: true,
    },
    companyName: { type: String, trim: true, default: 'BLUECORN Botanicals' },
    brandName: { type: String, trim: true, default: 'BLUECORN' },
    tagline: { type: String, trim: true, default: 'Nature, In Its Purest Form.' },
    logo: { type: imageAssetSchema, default: () => ({}) },
    favicon: { type: imageAssetSchema, default: () => ({}) },

    // Contact Details
    primaryPhone: { type: String, trim: true, default: '' },
    secondaryPhone: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    alternateEmail: { type: String, trim: true, lowercase: true, default: '' },
    whatsappNumber: { type: String, trim: true, default: '' },

    // Address & Maps
    address: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    postalCode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    googleMapsDestination: { type: String, trim: true, default: '' },
    googleMapsEmbedUrl: { type: String, trim: true, default: '' },

    // Social Media
    facebookUrl: { type: String, trim: true, default: '' },
    instagramUrl: { type: String, trim: true, default: '' },
    linkedinUrl: { type: String, trim: true, default: '' },
    youtubeUrl: { type: String, trim: true, default: '' },

    // About & Company Info
    aboutShort: {
      type: String,
      trim: true,
      default:
        'Bluecorn curates natural herbs, botanical ingredients, and timeless floral essences shaped by thoughtful sourcing and respect for nature.',
    },
    aboutFull: {
      type: String,
      trim: true,
      default:
        'Update this section from the Admin Dashboard with your verified company story, sourcing principles, and botanical philosophy. Bluecorn focuses on presenting pure natural herbs, roots, seeds, leaves, flowers, and powders in an elevated editorial catalogue.',
    },
    founderName: { type: String, trim: true, default: '' },
    establishmentYear: { type: String, trim: true, default: '' },
    businessType: { type: String, trim: true, default: '' },
    gstNumber: { type: String, trim: true, default: '' },
    footerDescription: {
      type: String,
      trim: true,
      default:
        'Natural herbs, botanical ingredients, and thoughtfully curated herbal collections.',
    },

    // Homepage Content
    heroLabel: { type: String, trim: true, default: 'THE ART OF BOTANICAL WELLNESS' },
    heroHeading: { type: String, trim: true, default: 'BLUECORN' },
    heroSubheading: { type: String, trim: true, default: "Nature's Finest, Naturally." },
    heroDescription: {
      type: String,
      trim: true,
      default:
        'Explore the timeless beauty of natural herbs, botanical ingredients and thoughtfully curated herbal collections.',
    },
    heroBannerImage: { type: imageAssetSchema, default: () => ({}) },

    // SEO Settings
    seoTitle: { type: String, trim: true, default: 'BLUECORN — Nature, In Its Purest Form.' },
    seoDescription: {
      type: String,
      trim: true,
      default:
        'Explore natural herbs, herbal seeds, dried roots, flowers, leaves, and botanical powders curated by BLUECORN.',
    },
  },
  { timestamps: true }
);

companySettingsSchema.statics.getSingleton = async function getSingleton() {
  let doc = await this.findOne({ singletonKey: 'BLUECORN_COMPANY_SETTINGS' });
  if (!doc) {
    doc = await this.create({ singletonKey: 'BLUECORN_COMPANY_SETTINGS' });
  }
  return doc;
};

companySettingsSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    companyName: this.companyName,
    brandName: this.brandName,
    tagline: this.tagline,
    logo: this.logo,
    favicon: this.favicon,
    primaryPhone: this.primaryPhone,
    secondaryPhone: this.secondaryPhone,
    email: this.email,
    alternateEmail: this.alternateEmail,
    whatsappNumber: this.whatsappNumber,
    address: this.address,
    city: this.city,
    state: this.state,
    postalCode: this.postalCode,
    country: this.country,
    googleMapsDestination: this.googleMapsDestination,
    googleMapsEmbedUrl: this.googleMapsEmbedUrl,
    facebookUrl: this.facebookUrl,
    instagramUrl: this.instagramUrl,
    linkedinUrl: this.linkedinUrl,
    youtubeUrl: this.youtubeUrl,
    aboutShort: this.aboutShort,
    aboutFull: this.aboutFull,
    founderName: this.founderName,
    establishmentYear: this.establishmentYear,
    businessType: this.businessType,
    footerDescription: this.footerDescription,
    heroLabel: this.heroLabel,
    heroHeading: this.heroHeading,
    heroSubheading: this.heroSubheading,
    heroDescription: this.heroDescription,
    heroBannerImage: this.heroBannerImage,
    seoTitle: this.seoTitle,
    seoDescription: this.seoDescription,
    updatedAt: this.updatedAt,
  };
};

export default mongoose.model('CompanySettings', companySettingsSchema);
