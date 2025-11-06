import { Response } from 'express';
import { ApiResponse, PaginatedResponse } from '../types';

export class ApiResponseUtil {
  // Success response
  static success<T>(res: Response, data?: T, message?: string, statusCode: number = 200): void {
    const response: ApiResponse<T> = {
      success: true,
      data,
    };

    if (message) {
      (response as any).message = message;
    }

    res.status(statusCode).json(response);
  }

  // Error response
  static error(
    res: Response,
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR',
    details?: any
  ): void {
    const response: ApiResponse = {
      success: false,
      error: {
        message,
        code,
        details,
      },
    };

    res.status(statusCode).json(response);
  }

  // Paginated response
  static paginated<T>(
    res: Response,
    items: T[],
    total: number,
    page: number,
    limit: number,
    statusCode: number = 200
  ): void {
    const totalPages = Math.ceil(total / limit);
    
    const response: ApiResponse<PaginatedResponse<T>> = {
      success: true,
      data: {
        items,
        total,
        page,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };

    res.status(statusCode).json(response);
  }

  // Created response
  static created<T>(res: Response, data: T, message: string = 'Resource created successfully'): void {
    this.success(res, data, message, 201);
  }

  // No content response
  static noContent(res: Response): void {
    res.status(204).send();
  }

  // Bad request response
  static badRequest(res: Response, message: string = 'Bad request', details?: any): void {
    this.error(res, message, 400, 'BAD_REQUEST', details);
  }

  // Unauthorized response
  static unauthorized(res: Response, message: string = 'Unauthorized'): void {
    this.error(res, message, 401, 'UNAUTHORIZED');
  }

  // Forbidden response
  static forbidden(res: Response, message: string = 'Forbidden'): void {
    this.error(res, message, 403, 'FORBIDDEN');
  }

  // Not found response
  static notFound(res: Response, message: string = 'Resource not found'): void {
    this.error(res, message, 404, 'NOT_FOUND');
  }

  // Conflict response
  static conflict(res: Response, message: string = 'Resource conflict', details?: any): void {
    this.error(res, message, 409, 'CONFLICT', details);
  }

  // Validation error response
  static validationError(res: Response, errors: any[], message: string = 'Validation failed'): void {
    this.error(res, message, 422, 'VALIDATION_ERROR', errors);
  }

  // Too many requests response
  static tooManyRequests(res: Response, message: string = 'Too many requests'): void {
    this.error(res, message, 429, 'TOO_MANY_REQUESTS');
  }

  // Internal server error response
  static internalError(res: Response, message: string = 'Internal server error', details?: any): void {
    this.error(res, message, 500, 'INTERNAL_ERROR', details);
  }

  // Service unavailable response
  static serviceUnavailable(res: Response, message: string = 'Service unavailable'): void {
    this.error(res, message, 503, 'SERVICE_UNAVAILABLE');
  }
}