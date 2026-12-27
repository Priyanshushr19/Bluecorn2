import slugify from 'slugify';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { ApiError } from '../middleware/errorHandler.js';
import { sanitizeImageAsset, sanitizeString } from '../utils/validators.js';
import { deleteFromCloudinary } from '../services/cloudinaryService.js';

export async function listAdminCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ displayOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const data = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const name = sanitizeString(req.body.name, 100);
    if (!name) throw new ApiError(400, 'Category name is required.');

    const rawSlug = sanitizeString(req.body.slug, 120);
    const slug = slugify(rawSlug || name, {
      lower: true,
      strict: true,
      trim: true,
    });

    const category = await Category.create({
      name,
      slug,
      description: sanitizeString(req.body.description, 500),
      image: sanitizeImageAsset(req.body.image) || {},
      displayOrder: Number.isFinite(Number(req.body.displayOrder))
        ? Number(req.body.displayOrder)
        : 0,
      published: req.body.published !== undefined ? Boolean(req.body.published) : true,
    });

    res.status(201).json({ success: true, message: 'Category created.', data: category });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) throw new ApiError(404, 'Category not found.');

    if (req.body.name !== undefined) {
      const name = sanitizeString(req.body.name, 100);
      if (!name) throw new ApiError(400, 'Category name cannot be empty.');
      category.name = name;
    }
    if (req.body.slug !== undefined) {
      const rawSlug = sanitizeString(req.body.slug, 120);
      if (rawSlug) {
        category.slug = slugify(rawSlug, {
          lower: true,
          strict: true,
          trim: true,
        });
      }
    }
    if (req.body.description !== undefined) {
      category.description = sanitizeString(req.body.description, 500);
    }
    if (req.body.image !== undefined) {
      category.image = sanitizeImageAsset(req.body.image) || {};
    }
    if (req.body.displayOrder !== undefined && Number.isFinite(Number(req.body.displayOrder))) {
      category.displayOrder = Number(req.body.displayOrder);
    }
    if (req.body.published !== undefined) {
      category.published = Boolean(req.body.published);
    }

    await category.save();
    res.json({ success: true, message: 'Category updated.', data: category });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const linkedProducts = await Product.countDocuments({ category: req.params.id });
    if (linkedProducts > 0) {
      throw new ApiError(
        409,
        `Cannot delete this category because ${linkedProducts} product(s) are assigned to it. Reassign or remove those products first.`
      );
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw new ApiError(404, 'Category not found.');

    if (category.image?.publicId) {
      await deleteFromCloudinary(category.image.publicId);
    }

    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}
