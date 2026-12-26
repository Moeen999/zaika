import { Router } from 'express';
import {
  listAllItems,
  createItem,
  updateItem,
  deleteItem,
  listAllOrders,
  updateOrderStatus,
  getStats,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.use(protect, adminOnly); // every /api/admin route is admin-only

// Menu CRUD
router.get('/menu', listAllItems);
router.post('/menu', createItem);
router.put('/menu/:id', updateItem);
router.delete('/menu/:id', deleteItem);

// Orders + dashboard
router.get('/orders', listAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/stats', getStats);

export default router;
