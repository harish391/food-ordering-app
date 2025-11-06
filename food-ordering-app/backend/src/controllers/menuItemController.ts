import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { MenuItemModel } from '../models/MenuItem';
import { ApiResponseUtil } from '../utils/apiResponse';

export class MenuItemController {
  // Create new menu item
  static async createMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      console.log('🍽️ Creating new menu item:', req.body);

      const {
        restaurantId,
        name,
        description,
        price,
        category,
        imageUrl
      } = req.body;

      // Basic validation
      if (!restaurantId || !name || !price || !category) {
        ApiResponseUtil.badRequest(res, 'Missing required fields');
        return;
      }

      if (price <= 0) {
        ApiResponseUtil.badRequest(res, 'Price must be greater than 0');
        return;
      }

      const menuItemData = {
        restaurant_id: restaurantId,
        name,
        description: description || '',
        price: parseFloat(price),
        category,
        image_url: imageUrl || null
      };

      const menuItem = await MenuItemModel.create(menuItemData);
      console.log('✅ Menu item created successfully:', menuItem.id);
      
      ApiResponseUtil.created(res, menuItem, 'Menu item created successfully');
    } catch (error) {
      console.error('Create menu item error:', error);
      ApiResponseUtil.internalError(res, 'Failed to create menu item');
    }
  }

  // Get menu items by restaurant
  static async getMenuItemsByRestaurant(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const restaurantId = parseInt(req.params.restaurantId || '0');
      
      if (!restaurantId || restaurantId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid restaurant ID');
        return;
      }

      const menuItems = await MenuItemModel.findByRestaurantId(restaurantId);
      
      ApiResponseUtil.success(res, menuItems);
    } catch (error) {
      console.error('Get menu items error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch menu items');
    }
  }

  // Update menu item
  static async updateMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const menuItemId = parseInt(req.params.id || '0');
      
      if (!menuItemId || menuItemId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid menu item ID');
        return;
      }

      const {
        name,
        description,
        price,
        category,
        imageUrl,
        isAvailable
      } = req.body;

      const updateData: any = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (price) updateData.price = parseFloat(price);
      if (category) updateData.category = category;
      if (imageUrl !== undefined) updateData.image_url = imageUrl;
      if (isAvailable !== undefined) updateData.is_available = isAvailable;

      const menuItem = await MenuItemModel.update(menuItemId, updateData);
      
      if (!menuItem) {
        ApiResponseUtil.notFound(res, 'Menu item not found');
        return;
      }

      ApiResponseUtil.success(res, menuItem, 'Menu item updated successfully');
    } catch (error) {
      console.error('Update menu item error:', error);
      ApiResponseUtil.internalError(res, 'Failed to update menu item');
    }
  }

  // Delete menu item
  static async deleteMenuItem(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const menuItemId = parseInt(req.params.id || '0');
      
      if (!menuItemId || menuItemId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid menu item ID');
        return;
      }

      const success = await MenuItemModel.delete(menuItemId);
      
      if (!success) {
        ApiResponseUtil.notFound(res, 'Menu item not found');
        return;
      }

      ApiResponseUtil.success(res, null, 'Menu item deleted successfully');
    } catch (error) {
      console.error('Delete menu item error:', error);
      ApiResponseUtil.internalError(res, 'Failed to delete menu item');
    }
  }
}