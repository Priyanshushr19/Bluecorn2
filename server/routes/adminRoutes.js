import { Router } from 'express';
import {
  blockRegistration,
  getAdminMe,
  loginAdmin,
  logoutAdmin,
} from '../controllers/adminAuthController.js';
import {
  createProduct,
  deleteProduct,
  listAdminProducts,
  updateProduct,
} from '../controllers/adminProductController.js';
import {
  createCategory,
  deleteCategory,
  listAdminCategories,
  updateCategory,
} from '../controllers/adminCategoryController.js';
import {
  getOverviewStats,
  listCallbacks,
  listContactEnquiries,
  listEnquiries,
  updateCallback,
  updateContactEnquiry,
  updateEnquiry,
} from '../controllers/adminEnquiryController.js';
import {
  getAdminSettings,
  updateAdminSettings,
} from '../controllers/adminSettingsController.js';
import {
  getUploadStatus,
  removeImage,
  uploadImage,
} from '../controllers/adminUploadController.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { uploadSingleImage } from '../middleware/upload.js';

const router = Router();

// Public Auth endpoints (single admin only)
router.post('/auth/login', loginLimiter, loginAdmin);
router.post('/auth/logout', logoutAdmin);
router.post('/auth/register', blockRegistration);
router.get('/auth/me', requireAdmin, getAdminMe);

// All routes below require authenticated ADMIN session
router.use(requireAdmin);

router.get('/overview', getOverviewStats);

router.get('/products', listAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/categories', listAdminCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/enquiries', listEnquiries);
router.put('/enquiries/:id', updateEnquiry);

router.get('/callbacks', listCallbacks);
router.put('/callbacks/:id', updateCallback);

router.get('/contact-enquiries', listContactEnquiries);
router.put('/contact-enquiries/:id', updateContactEnquiry);

router.get('/settings', getAdminSettings);
router.put('/settings', updateAdminSettings);

router.get('/uploads/status', getUploadStatus);
router.post('/uploads', uploadSingleImage, uploadImage);
router.delete('/uploads', removeImage);

export default router;
