import Enquiry from '../models/Enquiry.js';
import CallbackRequest from '../models/CallbackRequest.js';
import ContactEnquiry from '../models/ContactEnquiry.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { ApiError } from '../middleware/errorHandler.js';
import { parsePagination, sanitizeString } from '../utils/validators.js';

export async function getOverviewStats(req, res, next) {
  try {
    const [
      totalProducts,
      publishedProducts,
      totalCategories,
      totalPriceEnquiries,
      newPriceEnquiries,
      resolvedPriceEnquiries,
      totalCallbacks,
      pendingCallbacks,
      totalContactEnquiries,
      newContactEnquiries,
      resolvedContactEnquiries,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ published: true }),
      Category.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'New' }),
      Enquiry.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
      CallbackRequest.countDocuments(),
      CallbackRequest.countDocuments({ status: { $in: ['Pending', 'Scheduled'] } }),
      ContactEnquiry.countDocuments(),
      ContactEnquiry.countDocuments({ status: 'New' }),
      ContactEnquiry.countDocuments({ status: { $in: ['Resolved', 'Closed'] } }),
    ]);

    res.json({
      success: true,
      data: {
        totalProducts,
        publishedProducts,
        totalCategories,
        totalEnquiries: totalPriceEnquiries + totalContactEnquiries,
        totalPriceEnquiries,
        totalContactEnquiries,
        newEnquiries: newPriceEnquiries + newContactEnquiries,
        pendingCallbacks,
        totalCallbacks,
        resolvedEnquiries: resolvedPriceEnquiries + resolvedContactEnquiries,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { page: 1, limit: 20, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const escaped = sanitizeString(req.query.search, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$or = [
          { fullName: regex },
          { email: regex },
          { phone: regex },
          { productName: regex },
        ];
      }
    }

    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('product', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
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

export async function updateEnquiry(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) throw new ApiError(404, 'Enquiry not found.');

    if (req.body.status !== undefined) enquiry.status = req.body.status;
    if (req.body.internalNotes !== undefined) {
      enquiry.internalNotes = sanitizeString(req.body.internalNotes, 2000);
    }

    await enquiry.save();
    res.json({ success: true, message: 'Enquiry updated.', data: enquiry });
  } catch (err) {
    next(err);
  }
}

export async function listCallbacks(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { page: 1, limit: 20, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const escaped = sanitizeString(req.query.search, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$or = [{ customerName: regex }, { phoneNumber: regex }, { productName: regex }];
      }
    }

    const [items, total] = await Promise.all([
      CallbackRequest.find(filter)
        .populate('product', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CallbackRequest.countDocuments(filter),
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

export async function updateCallback(req, res, next) {
  try {
    const callback = await CallbackRequest.findById(req.params.id);
    if (!callback) throw new ApiError(404, 'Callback request not found.');

    if (req.body.status !== undefined) callback.status = req.body.status;
    if (req.body.internalNotes !== undefined) {
      callback.internalNotes = sanitizeString(req.body.internalNotes, 2000);
    }

    await callback.save();
    res.json({ success: true, message: 'Callback request updated.', data: callback });
  } catch (err) {
    next(err);
  }
}

export async function listContactEnquiries(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query, { page: 1, limit: 20, maxLimit: 100 });
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const escaped = sanitizeString(req.query.search, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (escaped) {
        const regex = new RegExp(escaped, 'i');
        filter.$or = [
          { fullName: regex },
          { email: regex },
          { phone: regex },
          { subject: regex },
        ];
      }
    }

    const [items, total] = await Promise.all([
      ContactEnquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ContactEnquiry.countDocuments(filter),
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

export async function updateContactEnquiry(req, res, next) {
  try {
    const doc = await ContactEnquiry.findById(req.params.id);
    if (!doc) throw new ApiError(404, 'Contact enquiry not found.');

    if (req.body.status !== undefined) doc.status = req.body.status;
    if (req.body.internalNotes !== undefined) {
      doc.internalNotes = sanitizeString(req.body.internalNotes, 2000);
    }

    await doc.save();
    res.json({ success: true, message: 'Contact enquiry updated.', data: doc });
  } catch (err) {
    next(err);
  }
}
