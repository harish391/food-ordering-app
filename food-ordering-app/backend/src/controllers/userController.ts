import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
import { UserModel } from '../models/User';
import { UserAddressModel } from '../models/UserAddress';
import { ApiResponseUtil } from '../utils/apiResponse';
import { ValidationUtil } from '../utils/validation';

export class UserController {
  // Get user profile
  static async getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const user = await UserModel.findById(req.user.id);
      
      if (!user) {
        ApiResponseUtil.notFound(res, 'User not found');
        return;
      }

      // Return user data without password
      const { password_hash, ...userWithoutPassword } = user;
      
      ApiResponseUtil.success(res, userWithoutPassword);
    } catch (error) {
      console.error('Get profile error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch profile');
    }
  }

  // Update user profile
  static async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const { name, phone, profilePicture } = req.body;

      // Validate input
      const errors: any[] = [];
      
      if (name !== undefined) {
        const nameErrors = ValidationUtil.validateStringLength(name, 'name', 2, 100);
        errors.push(...nameErrors);
      }

      if (phone !== undefined && phone !== '' && !ValidationUtil.isValidPhone(phone)) {
        errors.push({
          field: 'phone',
          message: 'Please provide a valid phone number',
          value: phone,
        });
      }

      if (profilePicture !== undefined && profilePicture !== '' && !ValidationUtil.isValidUrl(profilePicture)) {
        errors.push({
          field: 'profilePicture',
          message: 'Please provide a valid URL for profile picture',
          value: profilePicture,
        });
      }

      if (errors.length > 0) {
        ApiResponseUtil.validationError(res, errors);
        return;
      }

      const updateData: any = {};
      if (name !== undefined) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone || null;
      if (profilePicture !== undefined) updateData.profile_picture = profilePicture || null;

      const updatedUser = await UserModel.update(req.user.id, updateData);
      
      if (!updatedUser) {
        ApiResponseUtil.notFound(res, 'User not found');
        return;
      }

      // Return user data without password
      const { password_hash, ...userWithoutPassword } = updatedUser;
      
      ApiResponseUtil.success(res, userWithoutPassword, 'Profile updated successfully');
    } catch (error) {
      console.error('Update profile error:', error);
      ApiResponseUtil.internalError(res, 'Failed to update profile');
    }
  }

  // Get user addresses
  static async getAddresses(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const addresses = await UserAddressModel.findByUserId(req.user.id);
      
      ApiResponseUtil.success(res, addresses);
    } catch (error) {
      console.error('Get addresses error:', error);
      ApiResponseUtil.internalError(res, 'Failed to fetch addresses');
    }
  }

  // Add new address
  static async addAddress(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      // Validate address data
      const validation = ValidationUtil.validateAddress(req.body);
      if (!validation.isValid) {
        ApiResponseUtil.validationError(res, validation.errors);
        return;
      }

      const { label, addressLine1, addressLine2, city, state, postalCode, isDefault } = req.body;

      const addressData = {
        user_id: req.user.id,
        label,
        address_line1: addressLine1,
        address_line2: addressLine2,
        city,
        state,
        postal_code: postalCode,
        is_default: isDefault || false,
      };

      const address = await UserAddressModel.create(addressData);
      
      ApiResponseUtil.created(res, address, 'Address added successfully');
    } catch (error) {
      console.error('Add address error:', error);
      ApiResponseUtil.internalError(res, 'Failed to add address');
    }
  }

  // Update address
  static async updateAddress(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const addressId = parseInt(req.params.id || '0');
      
      if (!addressId || addressId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid address ID');
        return;
      }

      // Check if address belongs to user
      const belongsToUser = await UserAddressModel.belongsToUser(addressId, req.user.id);
      if (!belongsToUser) {
        ApiResponseUtil.forbidden(res, 'Access denied');
        return;
      }

      // Validate address data
      const validation = ValidationUtil.validateAddress(req.body);
      if (!validation.isValid) {
        ApiResponseUtil.validationError(res, validation.errors);
        return;
      }

      const { label, addressLine1, addressLine2, city, state, postalCode, isDefault } = req.body;

      const updateData: any = {};
      if (label !== undefined) updateData.label = label;
      if (addressLine1 !== undefined) updateData.address_line1 = addressLine1;
      if (addressLine2 !== undefined) updateData.address_line2 = addressLine2;
      if (city !== undefined) updateData.city = city;
      if (state !== undefined) updateData.state = state;
      if (postalCode !== undefined) updateData.postal_code = postalCode;
      if (isDefault !== undefined) updateData.is_default = isDefault;

      const updatedAddress = await UserAddressModel.update(addressId, updateData);
      
      if (!updatedAddress) {
        ApiResponseUtil.notFound(res, 'Address not found');
        return;
      }

      ApiResponseUtil.success(res, updatedAddress, 'Address updated successfully');
    } catch (error) {
      console.error('Update address error:', error);
      ApiResponseUtil.internalError(res, 'Failed to update address');
    }
  }

  // Delete address
  static async deleteAddress(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const addressId = parseInt(req.params.id || '0');
      
      if (!addressId || addressId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid address ID');
        return;
      }

      // Check if address belongs to user
      const belongsToUser = await UserAddressModel.belongsToUser(addressId, req.user.id);
      if (!belongsToUser) {
        ApiResponseUtil.forbidden(res, 'Access denied');
        return;
      }

      const deleted = await UserAddressModel.delete(addressId);
      
      if (!deleted) {
        ApiResponseUtil.notFound(res, 'Address not found');
        return;
      }

      ApiResponseUtil.success(res, null, 'Address deleted successfully');
    } catch (error) {
      console.error('Delete address error:', error);
      ApiResponseUtil.internalError(res, 'Failed to delete address');
    }
  }

  // Set default address
  static async setDefaultAddress(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      const addressId = parseInt(req.params.id || '0');
      
      if (!addressId || addressId <= 0) {
        ApiResponseUtil.badRequest(res, 'Invalid address ID');
        return;
      }

      // Check if address belongs to user
      const belongsToUser = await UserAddressModel.belongsToUser(addressId, req.user.id);
      if (!belongsToUser) {
        ApiResponseUtil.forbidden(res, 'Access denied');
        return;
      }

      const updatedAddress = await UserAddressModel.setAsDefault(addressId);
      
      if (!updatedAddress) {
        ApiResponseUtil.notFound(res, 'Address not found');
        return;
      }

      ApiResponseUtil.success(res, updatedAddress, 'Default address updated successfully');
    } catch (error) {
      console.error('Set default address error:', error);
      ApiResponseUtil.internalError(res, 'Failed to set default address');
    }
  }
}