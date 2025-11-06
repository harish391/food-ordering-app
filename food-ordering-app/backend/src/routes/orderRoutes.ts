import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All order routes require authentication
router.use(authenticateToken);

router.post('/', OrderController.createOrder);
router.get('/', OrderController.getUserOrders);
router.get('/stats', OrderController.getUserOrderStats);
router.get('/:id', OrderController.getOrderById);
router.put('/:id/status', OrderController.updateOrderStatus);

export default router;