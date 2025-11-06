# Food Ordering App

A comprehensive food ordering application built with React frontend and Node.js backend, featuring user authentication (including Google OAuth), restaurant browsing, order management, and MySQL database integration.

## Features

- 🔐 User authentication (email/password + Google OAuth)
- 🍕 Restaurant browsing and menu viewing
- 🛒 Shopping cart functionality
- 📦 Order placement and tracking
- 👤 User profile and address management
- 💾 MySQL database for data persistence
- 📱 Responsive design with Tailwind CSS

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Wouter for routing
- Lucide React for icons

### Backend
- Node.js with Express.js
- TypeScript
- MySQL with mysql2 driver
- JWT for authentication
- Google OAuth 2.0
- bcrypt for password hashing

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd food-ordering-app
```

2. Install dependencies:
```bash
npm install
cd frontend && npm install
cd ../backend && npm install
```

3. Set up the database:
```bash
# Create MySQL database and run schema
mysql -u root -p < database/schema.sql
```

4. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials and Google OAuth settings
```

5. Start the development servers:
```bash
# From the root directory
npm run dev
```

This will start:
- Frontend on http://localhost:3000
- Backend on http://localhost:5000

## Project Structure

```
food-ordering-app/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (auth, cart)
│   │   ├── pages/           # Page components
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   └── ...
├── backend/                  # Node.js backend API
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Express middleware
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── config/          # Configuration files
│   │   └── utils/           # Utility functions
│   └── ...
├── database/                 # Database schema and migrations
└── ...
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth authentication
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Restaurants
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant details
- `GET /api/restaurants/:id/menu` - Get restaurant menu
- `GET /api/restaurants/search` - Search restaurants

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/addresses` - Add delivery address
- `GET /api/users/addresses` - Get user addresses

## Development

### Running Tests
```bash
# Frontend tests
cd frontend && npm test

# Backend tests
cd backend && npm test

# All tests
npm test
```

### Building for Production
```bash
npm run build
```

## Environment Variables

See `.env.example` for all required environment variables.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.