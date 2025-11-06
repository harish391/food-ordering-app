# Food Ordering App Design Document

## Overview

The food ordering application is a full-stack web application built with React frontend and Node.js/Express backend, using MySQL for data persistence. The system supports both traditional email/password authentication and Google OAuth integration, providing a seamless user experience for browsing restaurants, managing orders, and tracking deliveries.

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph "Frontend (React)"
        A[Authentication Pages] --> B[Restaurant Browsing]
        B --> C[Menu & Cart]
        C --> D[Checkout & Orders]
        D --> E[User Profile]
    end
    
    subgraph "Backend (Node.js/Express)"
        F[Auth Controller] --> G[Restaurant Controller]
        G --> H[Order Controller]
        H --> I[User Controller]
    end
    
    subgraph "External Services"
        J[Google OAuth API]
    end
    
    subgraph "Database (MySQL)"
        K[Users Table]
        L[Restaurants Table]
        M[Menu Items Table]
        N[Orders Table]
        O[Order Items Table]
    end
    
    A --> F
    B --> G
    C --> H
    D --> H
    E --> I
    F --> J
    F --> K
    G --> L
    G --> M
    H --> N
    H --> O
    I --> K
```

### Technology Stack

**Frontend:**
- React 18 with TypeScript
- Wouter for routing
- Tailwind CSS for styling
- Lucide React for icons
- Context API for state management

**Backend:**
- Node.js with Express.js
- TypeScript for type safety
- JWT for session management
- bcrypt for password hashing
- Google OAuth 2.0 client library

**Database:**
- MySQL 8.0
- mysql2 driver for Node.js
- Connection pooling for performance

## Components and Interfaces

### Frontend Components

#### Authentication Components
- `SignInPage`: Handles user login with email/password and Google OAuth
- `SignUpPage`: User registration with form validation and Google OAuth
- `AuthContext`: React context for managing authentication state
- `ProtectedRoute`: Route wrapper for authenticated pages

#### Core Application Components
- `HomePage`: Restaurant listing and search functionality
- `RestaurantPage`: Individual restaurant details and menu display
- `CartComponent`: Shopping cart management and item modification
- `CheckoutPage`: Order placement and delivery information
- `OrderHistoryPage`: Past and current order tracking
- `ProfilePage`: User account management

#### Shared Components
- `Header`: Navigation with user menu and cart indicator
- `RestaurantCard`: Restaurant display component for listings
- `MenuItemCard`: Individual menu item with add to cart functionality
- `OrderCard`: Order summary display component

### Backend API Endpoints

#### Authentication Routes
```
POST /api/auth/register - User registration
POST /api/auth/login - User login
POST /api/auth/google - Google OAuth authentication
POST /api/auth/logout - User logout
GET /api/auth/me - Get current user info
```

#### Restaurant Routes
```
GET /api/restaurants - Get all restaurants
GET /api/restaurants/:id - Get restaurant details
GET /api/restaurants/:id/menu - Get restaurant menu items
GET /api/restaurants/search - Search restaurants
```

#### Order Routes
```
POST /api/orders - Create new order
GET /api/orders - Get user's orders
GET /api/orders/:id - Get specific order details
PUT /api/orders/:id/status - Update order status
```

#### User Routes
```
GET /api/users/profile - Get user profile
PUT /api/users/profile - Update user profile
POST /api/users/addresses - Add delivery address
GET /api/users/addresses - Get user addresses
```

## Data Models

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    google_id VARCHAR(255) UNIQUE,
    profile_picture VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Restaurants Table
```sql
CREATE TABLE restaurants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cuisine_type VARCHAR(100),
    address TEXT NOT NULL,
    phone VARCHAR(20),
    image_url VARCHAR(500),
    rating DECIMAL(2,1) DEFAULT 0,
    delivery_time_min INT DEFAULT 30,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Menu Items Table
```sql
CREATE TABLE menu_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    restaurant_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100),
    image_url VARCHAR(500),
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

#### Orders Table
```sql
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    restaurant_id INT NOT NULL,
    status ENUM('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) DEFAULT 0,
    delivery_address TEXT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    special_instructions TEXT,
    estimated_delivery_time TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
);
```

#### Order Items Table
```sql
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE
);
```

#### User Addresses Table
```sql
CREATE TABLE user_addresses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    label VARCHAR(100) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### TypeScript Interfaces

#### Frontend Types
```typescript
interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  profilePicture?: string;
  googleId?: string;
}

interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisineType: string;
  address: string;
  phone: string;
  imageUrl?: string;
  rating: number;
  deliveryTimeMin: number;
  deliveryFee: number;
  isActive: boolean;
}

interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
}

interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface Order {
  id: number;
  userId: number;
  restaurantId: number;
  restaurant: Restaurant;
  status: OrderStatus;
  totalAmount: number;
  deliveryFee: number;
  deliveryAddress: string;
  phone: string;
  specialInstructions?: string;
  estimatedDeliveryTime?: Date;
  items: OrderItem[];
  createdAt: Date;
}

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
```

## Error Handling

### Frontend Error Handling
- Global error boundary for React component errors
- API error interceptors with user-friendly messages
- Form validation with real-time feedback
- Network error handling with retry mechanisms
- Authentication error handling with automatic logout

### Backend Error Handling
- Centralized error middleware for consistent responses
- Input validation using express-validator
- Database error handling with appropriate HTTP status codes
- Authentication middleware with JWT verification
- Rate limiting to prevent abuse

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: any;
  };
}
```

## Testing Strategy

### Frontend Testing
- Unit tests for utility functions and hooks using Jest
- Component testing with React Testing Library
- Integration tests for user flows
- E2E tests for critical paths using Cypress

### Backend Testing
- Unit tests for controllers and services using Jest
- Integration tests for API endpoints
- Database testing with test database
- Authentication flow testing

### Test Coverage Goals
- Minimum 80% code coverage for critical business logic
- 100% coverage for authentication and payment flows
- Performance testing for database queries
- Security testing for authentication endpoints

## Security Considerations

### Authentication Security
- Password hashing using bcrypt with salt rounds
- JWT tokens with appropriate expiration times
- Secure HTTP-only cookies for token storage
- Google OAuth integration with proper scope validation

### Data Security
- SQL injection prevention using prepared statements
- Input sanitization and validation
- CORS configuration for API endpoints
- Rate limiting on authentication endpoints

### Privacy Protection
- User data encryption for sensitive information
- Secure password reset functionality
- GDPR compliance for user data handling
- Audit logging for sensitive operations

## Performance Optimization

### Frontend Optimization
- Code splitting for route-based chunks
- Image optimization and lazy loading
- Memoization for expensive calculations
- Virtual scrolling for large lists

### Backend Optimization
- Database connection pooling
- Query optimization with proper indexing
- Caching for frequently accessed data
- API response compression

### Database Optimization
- Proper indexing on frequently queried columns
- Query optimization for complex joins
- Connection pooling for concurrent requests
- Regular database maintenance and monitoring