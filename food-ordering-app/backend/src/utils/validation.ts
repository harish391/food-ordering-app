import { ValidationError, ValidationResult } from '../types';

export class ValidationUtil {
  // Email validation
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Password validation (simplified for better user experience)
  static isValidPassword(password: string): ValidationResult {
    const errors: ValidationError[] = [];

    if (password.length < 6) {
      errors.push({
        field: 'password',
        message: 'Password must be at least 6 characters long',
        value: password.length,
      });
    }

    // Optional: Add more complex validation only if needed
    // For now, just require minimum length for better UX

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Phone number validation (flexible format)
  static isValidPhone(phone: string): boolean {
    // More flexible phone validation - just check if it has 10+ digits
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 10;
  }

  // Postal code validation (US format)
  static isValidPostalCode(postalCode: string): boolean {
    const postalRegex = /^\d{5}(-\d{4})?$/;
    return postalRegex.test(postalCode);
  }

  // Required field validation
  static isRequired(value: any, fieldName: string): ValidationError | null {
    if (value === undefined || value === null || value === '') {
      return {
        field: fieldName,
        message: `${fieldName} is required`,
        value,
      };
    }
    return null;
  }

  // String length validation
  static validateStringLength(
    value: string,
    fieldName: string,
    minLength?: number,
    maxLength?: number
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (minLength && value.length < minLength) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be at least ${minLength} characters long`,
        value: value.length,
      });
    }

    if (maxLength && value.length > maxLength) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must not exceed ${maxLength} characters`,
        value: value.length,
      });
    }

    return errors;
  }

  // Number range validation
  static validateNumberRange(
    value: number,
    fieldName: string,
    min?: number,
    max?: number
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (min !== undefined && value < min) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must be at least ${min}`,
        value,
      });
    }

    if (max !== undefined && value > max) {
      errors.push({
        field: fieldName,
        message: `${fieldName} must not exceed ${max}`,
        value,
      });
    }

    return errors;
  }

  // URL validation
  static isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Sanitize string input
  static sanitizeString(input: string): string {
    return input.trim().replace(/[<>]/g, '');
  }

  // Validate user registration data
  static validateUserRegistration(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Required fields
    const requiredFields = ['email', 'name'];
    requiredFields.forEach(field => {
      const error = this.isRequired(data[field], field);
      if (error) errors.push(error);
    });

    // Email validation
    if (data.email && !this.isValidEmail(data.email)) {
      errors.push({
        field: 'email',
        message: 'Please provide a valid email address',
        value: data.email,
      });
    }

    // Password validation (if provided)
    if (data.password) {
      const passwordValidation = this.isValidPassword(data.password);
      errors.push(...passwordValidation.errors);
    }

    // Name length validation
    if (data.name) {
      errors.push(...this.validateStringLength(data.name, 'name', 2, 100));
    }

    // Phone validation (if provided)
    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push({
        field: 'phone',
        message: 'Please provide a valid phone number',
        value: data.phone,
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Validate address data
  static validateAddress(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Required fields
    const requiredFields = ['label', 'addressLine1', 'city', 'state', 'postalCode'];
    requiredFields.forEach(field => {
      const error = this.isRequired(data[field], field);
      if (error) errors.push(error);
    });

    // Postal code validation
    if (data.postalCode && !this.isValidPostalCode(data.postalCode)) {
      errors.push({
        field: 'postalCode',
        message: 'Please provide a valid postal code (e.g., 12345 or 12345-6789)',
        value: data.postalCode,
      });
    }

    // String length validations
    if (data.label) {
      errors.push(...this.validateStringLength(data.label, 'label', 1, 100));
    }
    if (data.addressLine1) {
      errors.push(...this.validateStringLength(data.addressLine1, 'addressLine1', 5, 255));
    }
    if (data.addressLine2) {
      errors.push(...this.validateStringLength(data.addressLine2, 'addressLine2', 1, 255));
    }
    if (data.city) {
      errors.push(...this.validateStringLength(data.city, 'city', 2, 100));
    }
    if (data.state) {
      errors.push(...this.validateStringLength(data.state, 'state', 2, 100));
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Validate order data
  static validateOrder(data: any): ValidationResult {
    const errors: ValidationError[] = [];

    // Required fields
    const requiredFields = ['restaurantId', 'deliveryAddress', 'phone', 'items'];
    requiredFields.forEach(field => {
      const error = this.isRequired(data[field], field);
      if (error) errors.push(error);
    });

    // Restaurant ID validation
    if (data.restaurantId && (!Number.isInteger(data.restaurantId) || data.restaurantId <= 0)) {
      errors.push({
        field: 'restaurantId',
        message: 'Please provide a valid restaurant ID',
        value: data.restaurantId,
      });
    }

    // Phone validation
    if (data.phone && !this.isValidPhone(data.phone)) {
      errors.push({
        field: 'phone',
        message: 'Please provide a valid phone number',
        value: data.phone,
      });
    }

    // Items validation
    if (data.items) {
      if (!Array.isArray(data.items) || data.items.length === 0) {
        errors.push({
          field: 'items',
          message: 'Order must contain at least one item',
          value: data.items,
        });
      } else {
        data.items.forEach((item: any, index: number) => {
          if (!item.menuItemId || !Number.isInteger(item.menuItemId) || item.menuItemId <= 0) {
            errors.push({
              field: `items[${index}].menuItemId`,
              message: 'Please provide a valid menu item ID',
              value: item.menuItemId,
            });
          }
          if (!item.quantity || !Number.isInteger(item.quantity) || item.quantity <= 0) {
            errors.push({
              field: `items[${index}].quantity`,
              message: 'Quantity must be a positive integer',
              value: item.quantity,
            });
          }
        });
      }
    }

    // Delivery address validation
    if (data.deliveryAddress) {
      errors.push(...this.validateStringLength(data.deliveryAddress, 'deliveryAddress', 10, 500));
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}