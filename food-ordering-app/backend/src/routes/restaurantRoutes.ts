import { Router } from 'express';
import { RestaurantController } from '../controllers/restaurantController';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Public routes (no authentication required)
router.get('/', optionalAuth, RestaurantController.getAllRestaurants);
router.get('/search', optionalAuth, RestaurantController.searchRestaurants);
router.get('/cuisine-types', optionalAuth, RestaurantController.getCuisineTypes);
router.get('/:id', optionalAuth, RestaurantController.getRestaurantById);
router.get('/:id/menu', optionalAuth, RestaurantController.getRestaurantMenu);

// Protected routes (require authentication)
import { authenticateToken } from '../middleware/auth';
router.post('/', authenticateToken, RestaurantController.createRestaurant);

export default router;