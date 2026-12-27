import crypto from 'crypto';
import CompanySettings from '../models/CompanySettings.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Enquiry from '../models/Enquiry.js';
import CallbackRequest from '../models/CallbackRequest.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import { ApiError } from '../middleware/errorHandler.js';
import { isValidEmail, parsePagination, sanitizeString } from '../utils/validators.js';

export async function getPublicSettings(req, res, next) {
  try {
    const settings = await CompanySettings.getSingleton();
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json({ success: true, data: settings.toPublicJSON() });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCategories(req, res, next) {
  try {
    const categories = await Category.find({ published: { $ne: false } })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
}

export async function getPublicProducts(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { page: 1, limit: 12, maxLimit: 48 });
    const filter = { published: { $ne: false } };

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    if (req.query.category) {
      const catSlugOrId = String(req.query.category).trim();
      const category = await Category.findOne({
        published: { $ne: false },
        $or: [
          { slug: catSlugOrId.toLowerCase() },
          ...(catSlugOrId.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: catSlugOrId }] : []),
        ],
      }).lean();

      if (!category) {
        return res.json({
          success: true,
          data: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        });
      }
      filter.category = category._id;
    }

    if (req.query.search) {
      const term = sanitizeString(req.query.search, 120);
      if (term) {
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escaped, 'i');
        filter.$or = [
          { name: regex },
          { shortDescription: regex },
          { fullDescription: regex },
          { 'specifications.application': regex },
          { 'specifications.form': regex },
        ];
      }
    }

    let sort = { featured: -1, createdAt: -1 };
    switch (req.query.sort) {
      case 'name_asc':
        sort = { name: 1 };
        break;
      case 'name_desc':
        sort = { name: -1 };
        break;
      case 'oldest':
        sort = { createdAt: 1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      default:
        break;
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProductBySlug(req, res, next) {
  try {
    const slug = sanitizeString(req.params.slug, 180).toLowerCase();
    const product = await Product.findOne({ slug, published: { $ne: false } })
      .populate('category', 'name slug description')
      .lean();

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const related = await Product.find({
      published: { $ne: false },
      category: product.category?._id || product.category,
      _id: { $ne: product._id },
    })
      .populate('category', 'name slug')
      .limit(4)
      .lean();

    return res.json({
      success: true,
      data: product,
      related,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createPriceEnquiry(req, res, next) {
  try {
    const fullName = sanitizeString(req.body.fullName, 120);
    const email = sanitizeString(req.body.email, 180).toLowerCase();
    const phone = sanitizeString(req.body.phone, 40);
    const productNameInput = sanitizeString(req.body.productName, 180);
    const productId = req.body.productId || null;
    const quantity = Number(req.body.quantity);
    const unit = sanitizeString(req.body.unit || 'Kg', 30);
    const message = sanitizeString(req.body.message, 2000);

    if (!fullName || !email || !phone) {
      throw new ApiError(400, 'Full name, email, and phone number are required.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please enter a valid email address.');
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new ApiError(400, 'Please provide a valid required quantity.');
    }

    let productRef = null;
    let resolvedProductName = productNameInput;
    if (productId && String(productId).match(/^[0-9a-fA-F]{24}$/)) {
      const product = await Product.findById(productId).select('name').lean();
      if (product) {
        productRef = product._id;
        resolvedProductName = product.name;
      }
    }

    // Prevent accidental duplicate submissions within 2 minutes
    const fingerprint = crypto
      .createHash('sha256')
      .update(`${email}|${phone}|${resolvedProductName}|${quantity}|${unit}|${message}`)
      .digest('hex');

    const recentDuplicate = await Enquiry.findOne({
      submissionFingerprint: fingerprint,
      createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) },
    }).lean();

    if (recentDuplicate) {
      throw new ApiError(
        409,
        'This enquiry was already received moments ago. Our team will reach out to you shortly.'
      );
    }

    const enquiry = await Enquiry.create({
      fullName,
      email,
      phone,
      product: productRef,
      productName: resolvedProductName,
      quantity,
      unit,
      message,
      submissionFingerprint: fingerprint,
    });

    return res.status(201).json({
      success: true,
      message: 'Your enquiry has been submitted successfully. Our team will contact you soon.',
      data: { id: enquiry._id },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createCallbackRequest(req, res, next) {
  try {
    const customerName = sanitizeString(req.body.customerName, 120);
    const phoneNumber = sanitizeString(req.body.phoneNumber, 40);
    const productNameInput = sanitizeString(req.body.productName, 180);
    const productId = req.body.productId || null;
    const preferredCallbackTime = sanitizeString(req.body.preferredCallbackTime, 120);
    const message = sanitizeString(req.body.message, 1500);

    if (!customerName || !phoneNumber) {
      throw new ApiError(400, 'Customer name and phone number are required.');
    }

    let productRef = null;
    let resolvedProductName = productNameInput;
    if (productId && String(productId).match(/^[0-9a-fA-F]{24}$/)) {
      const product = await Product.findById(productId).select('name').lean();
      if (product) {
        productRef = product._id;
        resolvedProductName = product.name;
      }
    }

    const callback = await CallbackRequest.create({
      customerName,
      phoneNumber,
      product: productRef,
      productName: resolvedProductName,
      preferredCallbackTime,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Callback request received. We will call you at your preferred time.',
      data: { id: callback._id },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createContactEnquiry(req, res, next) {
  try {
    const fullName = sanitizeString(req.body.fullName, 120);
    const email = sanitizeString(req.body.email, 180).toLowerCase();
    const phone = sanitizeString(req.body.phone, 40);
    const subject = sanitizeString(req.body.subject, 200);
    const message = sanitizeString(req.body.message, 3000);

    if (!fullName || !email || !subject || !message) {
      throw new ApiError(400, 'Name, email, subject, and message are required.');
    }
    if (!isValidEmail(email)) {
      throw new ApiError(400, 'Please enter a valid email address.');
    }

    const doc = await ContactEnquiry.create({
      fullName,
      email,
      phone,
      subject,
      message,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for reaching out. Your message has been saved.',
      data: { id: doc._id },
    });
  } catch (err) {
    return next(err);
  }
}
