import { Router } from 'express';
import { MenuItemController } from '../controllers/menuItemController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', MenuItemController.createMenuItem);
router.get('/restaurant/:restaurantId', MenuItemController.getMenuItemsByRestaurant);
router.put('/:id', MenuItemController.updateMenuItem);
router.delete('/:id', MenuItemController.deleteMenuItem);

export default router;