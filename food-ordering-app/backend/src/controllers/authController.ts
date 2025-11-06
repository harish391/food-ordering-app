import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { AuthenticatedRequest, GoogleProfile } from '../types';
import { UserModel } from '../models/User';
import { ApiResponseUtil } from '../utils/apiResponse';
import { ValidationUtil } from '../utils/validation';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export class AuthController {
  // User registration
  static async register(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { email, password, name, phone } = req.body;

      // Validate input
      const validation = ValidationUtil.validateUserRegistration(req.body);
      if (!validation.isValid) {
        ApiResponseUtil.validationError(res, validation.errors);
        return;
      }

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        ApiResponseUtil.conflict(res, 'User with this email already exists');
        return;
      }

      // Create user
      const user = await UserModel.create({
        email,
        password,
        name,
        phone,
      });

      // Generate JWT token
      const token = AuthController.generateToken(user.id, user.email);

      // Return user data without password
      const { password_hash, ...userWithoutPassword } = user;
      
      ApiResponseUtil.created(res, {
        user: userWithoutPassword,
        token,
      }, 'User registered successfully');
    } catch (error) {
      console.error('Registration error:', error);
      ApiResponseUtil.internalError(res, 'Registration failed');
    }
  }

  // User login
  static async login(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        ApiResponseUtil.badRequest(res, 'Email and password are required');
        return;
      }

      if (!ValidationUtil.isValidEmail(email)) {
        ApiResponseUtil.badRequest(res, 'Please provide a valid email address');
        return;
      }

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        ApiResponseUtil.unauthorized(res, 'Invalid credentials');
        return;
      }

      // Verify password
      const isValidPassword = await UserModel.verifyPassword(user, password);
      if (!isValidPassword) {
        ApiResponseUtil.unauthorized(res, 'Invalid credentials');
        return;
      }

      // Generate JWT token
      const token = AuthController.generateToken(user.id, user.email);

      // Return user data without password
      const { password_hash, ...userWithoutPassword } = user;
      
      ApiResponseUtil.success(res, {
        user: userWithoutPassword,
        token,
      }, 'Login successful');
    } catch (error) {
      console.error('Login error:', error);
      ApiResponseUtil.internalError(res, 'Login failed');
    }
  }

  // Google OAuth authentication
  static async googleAuth(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const { credential } = req.body;

      if (!credential) {
        ApiResponseUtil.badRequest(res, 'Google credential is required');
        return;
      }

      // Verify Google token
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID!,
      });

      const payload = ticket.getPayload();
      if (!payload) {
        ApiResponseUtil.unauthorized(res, 'Invalid Google token');
        return;
      }

      const googleProfile: GoogleProfile = {
        id: payload.sub,
        email: payload.email!,
        name: payload.name!,
        picture: payload.picture,
        email_verified: payload.email_verified || false,
      };

      if (!googleProfile.email_verified) {
        ApiResponseUtil.unauthorized(res, 'Google email not verified');
        return;
      }

      // Check if user exists by Google ID
      let user = await UserModel.findByGoogleId(googleProfile.id);
      
      if (!user) {
        // Check if user exists by email
        user = await UserModel.findByEmail(googleProfile.email);
        
        if (user) {
          // Link Google account to existing user
          user = await UserModel.update(user.id, {
            name: user.name,
            phone: user.phone,
            profile_picture: googleProfile.picture || undefined,
          });
        } else {
          // Create new user
          user = await UserModel.create({
            email: googleProfile.email,
            name: googleProfile.name,
            googleId: googleProfile.id,
            profilePicture: googleProfile.picture || undefined,
          });
        }
      }

      if (!user) {
        ApiResponseUtil.internalError(res, 'Failed to create or update user');
        return;
      }

      // Generate JWT token
      const token = AuthController.generateToken(user.id, user.email);

      // Return user data without password
      const { password_hash, ...userWithoutPassword } = user;
      
      ApiResponseUtil.success(res, {
        user: userWithoutPassword,
        token,
      }, 'Google authentication successful');
    } catch (error) {
      console.error('Google auth error:', error);
      ApiResponseUtil.internalError(res, 'Google authentication failed');
    }
  }

  // Get current user
  static async me(req: AuthenticatedRequest, res: Response): Promise<void> {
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
      console.error('Get user error:', error);
      ApiResponseUtil.internalError(res, 'Failed to get user information');
    }
  }

  // Logout (client-side token removal, but we can blacklist tokens if needed)
  static async logout(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // In a JWT-based system, logout is typically handled client-side
      // by removing the token. However, we can implement token blacklisting
      // if needed for enhanced security.
      
      ApiResponseUtil.success(res, null, 'Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      ApiResponseUtil.internalError(res, 'Logout failed');
    }
  }

  // Generate JWT token
  private static generateToken(userId: number, email: string): string {
    const jwtSecret = process.env.JWT_SECRET;
    const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';

    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    return jwt.sign(
      { userId, email },
      jwtSecret,
      { expiresIn: jwtExpiresIn } as jwt.SignOptions
    );
  }

  // Refresh token (if implementing refresh token strategy)
  static async refreshToken(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        ApiResponseUtil.unauthorized(res, 'User not authenticated');
        return;
      }

      // Generate new token
      const token = AuthController.generateToken(req.user.id, req.user.email);
      
      ApiResponseUtil.success(res, { token }, 'Token refreshed successfully');
    } catch (error) {
      console.error('Token refresh error:', error);
      ApiResponseUtil.internalError(res, 'Token refresh failed');
    }
  }
}