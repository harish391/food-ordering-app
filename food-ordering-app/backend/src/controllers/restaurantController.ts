import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { RestaurantModel } from '../models/Restaurant';
import { MenuItemModel } from '../models/MenuItem';
import { ApiResponseUtil } from '../utils/apiResponse';

export class RestaurantController {
  // Get all restaurants
  static async getAllRestaurants(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      console.log('🍽️ Getting all restaurants...');
      const page = parseInt((req.query.page as string) || '1') || 1;
      const limit = parseInt((req.query.limit as string) || '10') || 10;

      const result = await RestaurantModel.findWithPagination(page, limit);
      console.log(`📊 Found ${result.total} restaurants`);
      
      ApiResponseUtil.paginated(res, result.restaurants, result.total, result.page, limit);
    } catch (error) {
      console.error('Get restaurants error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch restaurants');
    }
  }

  // Get restaurant by ID
  static async getRestaurantById(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const restaurantId = parseInt(req.params.id || '0');
      
      if (!restaurantId || restaurantId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid restaurant ID');
        return;
      }

      const restaurant = await RestaurantModel.findById(restaurantId);
      
      if (!restaurant) {
        ApiResponseUtil.notFound(res, 'Restaurant not found');
        return;
      }

      ApiResponseUtil.success(res, restaurant);
    } catch (error) {
      console.error('Get restaurant error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch restaurant');
    }
  }

  // Search restaurants
  static async searchRestaurants(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const searchTerm = req.query.q as string | undefined;
      const cuisineType = req.query.cuisine as string | undefined;

      if (!searchTerm && !cuisineType) {
        ApiResponseUtil.badRequest(res, 'Search term or cuisine type is required');
        return;
      }

      let restaurants: any[] = [];
      
      if (cuisineType) {
        restaurants = await RestaurantModel.findByCuisineType(cuisineType);
      } else if (searchTerm) {
        restaurants = await RestaurantModel.search(searchTerm);
      }

      ApiResponseUtil.success(res, restaurants);
    } catch (error) {
      console.error('Search restaurants error:', error);
      ApiResponseUtil.internalError(res, 'Failed to search restaurants');
    }
  }

  // Get restaurant menu
  static async getRestaurantMenu(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const restaurantId = parseInt(req.params.id || '0');
      console.log(`🍽️ Getting menu for restaurant ID: ${restaurantId}`);
      
      if (!restaurantId || restaurantId <= 0) {
        console.log('❌ Invalid restaurant ID');
        ApiResponseUtil.badRequest(res, 'Invalid restaurant ID');
        return;
      }

      // Check if restaurant exists
      const restaurant = await RestaurantModel.findById(restaurantId);
      if (!restaurant) {
        console.log('❌ Restaurant not found');
        ApiResponseUtil.notFound(res, 'Restaurant not found');
        return;
      }

      const menuItems = await MenuItemModel.findByRestaurantIdGrouped(restaurantId);
      console.log(`📊 Found menu categories:`, Object.keys(menuItems));
      
      ApiResponseUtil.success(res, {
        restaurant,
        menu: menuItems,
      });
    } catch (error) {
      console.error('Get restaurant menu error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch restaurant menu');
    }
  }

  // Get cuisine types
  static async getCuisineTypes(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const cuisineTypes = await RestaurantModel.getCuisineTypes();
      ApiResponseUtil.success(res, cuisineTypes);
    } catch (error) {
      console.error('Get cuisine types error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch cuisine types');
    }
  }

  // Create new restaurant
  static async createRestaurant(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      console.log('🏪 Creating new restaurant:', req.body);

      const {
        name,
        description,
        cuisineType,
        address,
        phone,
        imageUrl,
        deliveryTimeMin,
        deliveryFee
      } = req.body;

      // Basic validation
      if (!name || !description || !cuisineType || !address || !phone) {
        ApiResponseUtil.badRequest(res, 'Missing required fields');
        return;
      }

      const restaurantData = {
        name,
        description,
        cuisine_type: cuisineType,
        address,
        phone,
        image_url: imageUrl || null,
        delivery_time_min: deliveryTimeMin || 30,
        delivery_fee: deliveryFee || 2.99
      };

      const restaurant = await RestaurantModel.create(restaurantData);
      console.log('✅ Restaurant created successfully:', restaurant.id);
      
      ApiResponseUtil.created(res, restaurant, 'Restaurant created successfully');
    } catch (error) {
      console.error('Create restaurant error:', error);
      ApiResponseUtil.internalError(res, 'Failed to create restaurant');
    }
  }
}