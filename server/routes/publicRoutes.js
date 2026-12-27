import { Router } from 'express';
import {
  createCallbackRequest,
  createContactEnquiry,
  createPriceEnquiry,
  getPublicCategories,
  getPublicProductBySlug,
  getPublicProducts,
  getPublicSettings,
} from '../controllers/publicController.js';
import { publicSubmissionLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/settings/public', getPublicSettings);
router.get('/categories', getPublicCategories);
router.get('/products', getPublicProducts);
router.get('/products/:slug', getPublicProductBySlug);

router.post('/enquiries', publicSubmissionLimiter, createPriceEnquiry);
router.post('/callbacks', publicSubmissionLimiter, createCallbackRequest);
router.post('/contact', publicSubmissionLimiter, createContactEnquiry);

export default router;
