import slugify from 'slugify';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { ApiError } from '../middleware/errorHandler.js';
import { parsePagination, sanitizeImageAsset, sanitizeString } from '../utils/validators.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';

function pickSpecifications(raw = {}) {
  return {
    businessType: sanitizeString(raw.businessType || '', 160),
    cultivationType: sanitizeString(raw.cultivationType || '', 160),
    color: sanitizeString(raw.color || '', 120),
    form: sanitizeString(raw.form || '', 120),
    application: sanitizeString(raw.application || '', 240),
    style: sanitizeString(raw.style || '', 120),
    packagingType: sanitizeString(raw.packagingType || '', 160),
    countryOfOrigin: sanitizeString(raw.countryOfOrigin || '', 120),
  };
}

export async function listAdminProducts(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { page: 1, limit: 20, maxLimit: 100 });
    const filter = {};

    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.published === 'true') filter.published = true;
    if (req.query.published === 'false') filter.published = false;
    if (req.query.featured === 'true') filter.featured = true;

    if (req.query.search) {
      const escaped = sanitizeString(req.query.search, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$or = [{ name: regex }, { shortDescription: regex }];
      }
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const name = sanitizeString(req.body.name, 160);
    if (!name) throw new ApiError(400, 'Product name is required.');

    const category = await Category.findById(req.body.category);
    if (!category) throw new ApiError(400, 'Please select a valid category.');

    const rawSlug = sanitizeString(req.body.slug, 180);
    const slug = slugify(rawSlug || name, {
      lower: true,
      strict: true,
      trim: true,
    });

    const gallery = Array.isArray(req.body.gallery)
      ? req.body.gallery.map(sanitizeImageAsset).filter((img) => img && img.url)
      : [];

    const product = await Product.create({
      name,
      slug,
      shortDescription: sanitizeString(req.body.shortDescription, 360),
      fullDescription: sanitizeString(req.body.fullDescription, 4000),
      category: category._id,
      mainImage: sanitizeImageAsset(req.body.mainImage) || {},
      gallery,
      specifications: pickSpecifications(req.body.specifications),
      moq: sanitizeString(req.body.moq, 80),
      featured: Boolean(req.body.featured),
      published: req.body.published !== undefined ? Boolean(req.body.published) : true,
      seoTitle: sanitizeString(req.body.seoTitle, 160),
      seoDescription: sanitizeString(req.body.seoDescription, 320),
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ success: true, message: 'Product created.', data: populated });
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found.');

    if (req.body.name !== undefined) {
      const name = sanitizeString(req.body.name, 160);
      if (!name) throw new ApiError(400, 'Product name cannot be empty.');
      product.name = name;
    }

    if (req.body.slug !== undefined) {
      const rawSlug = sanitizeString(req.body.slug, 180);
      if (rawSlug) {
        product.slug = slugify(rawSlug, {
          lower: true,
          strict: true,
          trim: true,
        });
      }
    }

    if (req.body.category !== undefined) {
      const category = await Category.findById(req.body.category);
      if (!category) throw new ApiError(400, 'Invalid category selected.');
      product.category = category._id;
    }

    if (req.body.shortDescription !== undefined) {
      product.shortDescription = sanitizeString(req.body.shortDescription, 360);
    }
    if (req.body.fullDescription !== undefined) {
      product.fullDescription = sanitizeString(req.body.fullDescription, 4000);
    }
    if (req.body.mainImage !== undefined) {
      product.mainImage = sanitizeImageAsset(req.body.mainImage) || {};
    }
    if (Array.isArray(req.body.gallery)) {
      product.gallery = req.body.gallery.map(sanitizeImageAsset).filter((img) => img && img.url);
    }
    if (req.body.specifications !== undefined) {
      product.specifications = pickSpecifications(req.body.specifications);
    }
    if (req.body.moq !== undefined) {
      product.moq = sanitizeString(req.body.moq, 80);
    }
    if (req.body.featured !== undefined) {
      product.featured = Boolean(req.body.featured);
    }
    if (req.body.published !== undefined) {
      product.published = Boolean(req.body.published);
    }
    if (req.body.seoTitle !== undefined) {
      product.seoTitle = sanitizeString(req.body.seoTitle, 160);
    }
    if (req.body.seoDescription !== undefined) {
      product.seoDescription = sanitizeString(req.body.seoDescription, 320);
    }

    await product.save();
    const populated = await product.populate('category', 'name slug');
    res.json({ success: true, message: 'Product updated.', data: populated });
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found.');

    if (product.mainImage?.publicId) {
      await deleteFromCloudinary(product.mainImage.publicId);
    }
    if (Array.isArray(product.gallery)) {
      await Promise.all(
        product.gallery
          .filter((img) => img?.publicId)
          .map((img) => deleteFromCloudinary(img.publicId))
      );
    }

    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}
