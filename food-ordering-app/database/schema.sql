-- Food Ordering App Database Schema
-- MySQL 8.0+

-- Create database
CREATE DATABASE IF NOT EXISTS food_ordering_app;
USE food_ordering_app;

-- Users table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    google_id VARCHAR(255) UNIQUE,
    profile_picture VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_google_id (google_id)
);

-- Restaurants table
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_cuisine_type (cuisine_type),
    INDEX idx_is_active (is_active),
    INDEX idx_rating (rating)
);

-- Menu items table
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
    
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    INDEX idx_restaurant_id (restaurant_id),
    INDEX idx_category (category),
    INDEX idx_is_available (is_available)
);

-- Orders table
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
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_restaurant_id (restaurant_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Order items table
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_menu_item_id (menu_item_id)
);

-- User addresses table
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
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_is_default (is_default)
);

-- Insert sample data for development
INSERT INTO restaurants (name, description, cuisine_type, address, phone, image_url, rating, delivery_time_min, delivery_fee) VALUES
('Pizza Palace', 'Authentic Italian pizzas with fresh ingredients', 'Italian', '123 Main St, City, State 12345', '555-0101', 'https://example.com/pizza-palace.jpg', 4.5, 25, 2.99),
('Burger Barn', 'Gourmet burgers and crispy fries', 'American', '456 Oak Ave, City, State 12345', '555-0102', 'https://example.com/burger-barn.jpg', 4.2, 20, 1.99),
('Sushi Zen', 'Fresh sushi and Japanese cuisine', 'Japanese', '789 Pine St, City, State 12345', '555-0103', 'https://example.com/sushi-zen.jpg', 4.8, 35, 3.99),
('Taco Fiesta', 'Authentic Mexican tacos and burritos', 'Mexican', '321 Elm St, City, State 12345', '555-0104', 'https://example.com/taco-fiesta.jpg', 4.3, 15, 1.49);

INSERT INTO menu_items (restaurant_id, name, description, price, category, image_url) VALUES
-- Pizza Palace items
(1, 'Margherita Pizza', 'Classic pizza with tomato sauce, mozzarella, and fresh basil', 14.99, 'Pizza', 'https://example.com/margherita.jpg'),
(1, 'Pepperoni Pizza', 'Traditional pepperoni pizza with mozzarella cheese', 16.99, 'Pizza', 'https://example.com/pepperoni.jpg'),
(1, 'Caesar Salad', 'Fresh romaine lettuce with Caesar dressing and croutons', 8.99, 'Salad', 'https://example.com/caesar-salad.jpg'),

-- Burger Barn items
(2, 'Classic Cheeseburger', 'Beef patty with cheese, lettuce, tomato, and pickles', 12.99, 'Burger', 'https://example.com/cheeseburger.jpg'),
(2, 'BBQ Bacon Burger', 'Beef patty with BBQ sauce, bacon, and onion rings', 15.99, 'Burger', 'https://example.com/bbq-burger.jpg'),
(2, 'Crispy Fries', 'Golden crispy french fries', 4.99, 'Sides', 'https://example.com/fries.jpg'),

-- Sushi Zen items
(3, 'California Roll', 'Crab, avocado, and cucumber roll', 8.99, 'Sushi', 'https://example.com/california-roll.jpg'),
(3, 'Salmon Nigiri', 'Fresh salmon over seasoned rice (2 pieces)', 6.99, 'Sushi', 'https://example.com/salmon-nigiri.jpg'),
(3, 'Miso Soup', 'Traditional Japanese soup with tofu and seaweed', 3.99, 'Soup', 'https://example.com/miso-soup.jpg'),

-- Taco Fiesta items
(4, 'Beef Tacos', 'Three soft tacos with seasoned beef, lettuce, and cheese', 9.99, 'Tacos', 'https://example.com/beef-tacos.jpg'),
(4, 'Chicken Burrito', 'Large burrito with grilled chicken, rice, beans, and salsa', 11.99, 'Burrito', 'https://example.com/chicken-burrito.jpg'),
(4, 'Guacamole & Chips', 'Fresh guacamole with crispy tortilla chips', 6.99, 'Appetizer', 'https://example.com/guacamole.jpg');