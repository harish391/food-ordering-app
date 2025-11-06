import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Plus,
  Minus,
  ShoppingCart,
  Search,
} from "lucide-react";
import { useLocation } from "wouter";

// Type definitions
interface Restaurant {
  id: number;
  name: string;
  description: string;
  cuisineType: string;
  rating: number;
  deliveryTimeMin: number;
  deliveryFee: number;
  imageUrl: string;
  address: string;
}

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  restaurantId: number;
  restaurantName: string;
  imageUrl: string;
}

// Mock restaurant data
const mockRestaurants: Restaurant[] = [
  {
    id: 1,
    name: "Pizza Palace",
    description: "Authentic Italian pizzas with fresh ingredients",
    cuisineType: "Italian",
    rating: 4.5,
    deliveryTimeMin: 25,
    deliveryFee: 2.99,
    imageUrl:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
    address: "123 Main St, Downtown",
  },
  {
    id: 2,
    name: "Burger Barn",
    description: "Gourmet burgers and crispy fries",
    cuisineType: "American",
    rating: 4.2,
    deliveryTimeMin: 20,
    deliveryFee: 1.99,
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop",
    address: "456 Oak Ave, Midtown",
  },
  {
    id: 3,
    name: "Sushi Zen",
    description: "Fresh sushi and Japanese cuisine",
    cuisineType: "Japanese",
    rating: 4.8,
    deliveryTimeMin: 35,
    deliveryFee: 3.99,
    imageUrl:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=300&fit=crop",
    address: "789 Pine Rd, Eastside",
  },
  {
    id: 4,
    name: "Taco Fiesta",
    description: "Authentic Mexican tacos and burritos",
    cuisineType: "Mexican",
    rating: 4.3,
    deliveryTimeMin: 15,
    deliveryFee: 1.49,
    imageUrl:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop",
    address: "321 Elm St, Westside",
  },
];

// Mock menu items for each restaurant
const mockMenuItems: Record<number, MenuItem[]> = {
  1: [
    // Pizza Palace
    {
      id: 101,
      name: "Margherita Pizza",
      description: "Fresh mozzarella, basil, and tomato sauce",
      price: 12.99,
      category: "Pizzas",
      imageUrl:
        "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300&h=200&fit=crop",
    },
    {
      id: 102,
      name: "Pepperoni Pizza",
      description: "Classic pepperoni with mozzarella cheese",
      price: 14.99,
      category: "Pizzas",
      imageUrl:
        "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=300&h=200&fit=crop",
    },
    {
      id: 103,
      name: "Vegetarian Pizza",
      description: "Bell peppers, mushrooms, olives, and onions",
      price: 13.99,
      category: "Pizzas",
      imageUrl:
        "https://images.unsplash.com/photo-1511689660979-10d2b1aada49?w=300&h=200&fit=crop",
    },
    {
      id: 104,
      name: "Caesar Salad",
      description: "Romaine lettuce with parmesan and croutons",
      price: 7.99,
      category: "Salads",
      imageUrl:
        "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=300&h=200&fit=crop",
    },
    {
      id: 105,
      name: "Garlic Bread",
      description: "Toasted bread with garlic butter and herbs",
      price: 4.99,
      category: "Sides",
      imageUrl:
        "https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=300&h=200&fit=crop",
    },
    {
      id: 106,
      name: "Tiramisu",
      description: "Classic Italian dessert with coffee and mascarpone",
      price: 6.99,
      category: "Desserts",
      imageUrl:
        "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop",
    },
  ],
  2: [
    // Burger Barn
    {
      id: 201,
      name: "Classic Burger",
      description: "Beef patty with lettuce, tomato, and pickles",
      price: 9.99,
      category: "Burgers",
      imageUrl:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200&fit=crop",
    },
    {
      id: 202,
      name: "Cheese Burger",
      description: "Beef patty with melted cheddar cheese",
      price: 10.99,
      category: "Burgers",
      imageUrl:
        "https://images.unsplash.com/photo-1550547660-d9450f859349?w=300&h=200&fit=crop",
    },
    {
      id: 203,
      name: "Bacon Burger",
      description: "Beef patty with crispy bacon and cheese",
      price: 12.99,
      category: "Burgers",
      imageUrl:
        "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=300&h=200&fit=crop",
    },
    {
      id: 204,
      name: "French Fries",
      description: "Crispy golden fries",
      price: 3.99,
      category: "Sides",
      imageUrl:
        "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300&h=200&fit=crop",
    },
    {
      id: 205,
      name: "Onion Rings",
      description: "Crispy battered onion rings",
      price: 4.99,
      category: "Sides",
      imageUrl:
        "https://images.unsplash.com/photo-1639024471283-03518883512d?w=300&h=200&fit=crop",
    },
    {
      id: 206,
      name: "Milkshake",
      description: "Creamy vanilla milkshake",
      price: 5.99,
      category: "Drinks",
      imageUrl:
        "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=300&h=200&fit=crop",
    },
  ],
  3: [
    // Sushi Zen
    {
      id: 301,
      name: "California Roll",
      description: "Crab, avocado, and cucumber",
      price: 8.99,
      category: "Rolls",
      imageUrl:
        "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300&h=200&fit=crop",
    },
    {
      id: 302,
      name: "Salmon Nigiri",
      description: "Fresh salmon over rice",
      price: 12.99,
      category: "Nigiri",
      imageUrl:
        "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=300&h=200&fit=crop",
    },
    {
      id: 303,
      name: "Spicy Tuna Roll",
      description: "Tuna with spicy mayo",
      price: 10.99,
      category: "Rolls",
      imageUrl:
        "https://images.unsplash.com/photo-1563612116625-3012372fccce?w=300&h=200&fit=crop",
    },
    {
      id: 304,
      name: "Miso Soup",
      description: "Traditional Japanese soup",
      price: 3.99,
      category: "Appetizers",
      imageUrl:
        "https://images.unsplash.com/photo-1624300629298-e9de39c13be5?w=300&h=200&fit=crop",
    },
    {
      id: 305,
      name: "Edamame",
      description: "Steamed soybeans with sea salt",
      price: 4.99,
      category: "Appetizers",
      imageUrl:
        "https://images.unsplash.com/photo-1609501676725-7186f017a4b0?w=300&h=200&fit=crop",
    },
    {
      id: 306,
      name: "Green Tea Ice Cream",
      description: "Traditional Japanese green tea ice cream",
      price: 5.99,
      category: "Desserts",
      imageUrl:
        "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300&h=200&fit=crop",
    },
  ],
  4: [
    // Taco Fiesta
    {
      id: 401,
      name: "Beef Tacos",
      description: "Seasoned beef with fresh toppings",
      price: 8.99,
      category: "Tacos",
      imageUrl:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop",
    },
    {
      id: 402,
      name: "Chicken Burrito",
      description: "Grilled chicken with rice and beans",
      price: 10.99,
      category: "Burritos",
      imageUrl:
        "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300&h=200&fit=crop",
    },
    {
      id: 403,
      name: "Veggie Quesadilla",
      description: "Cheese and vegetables in a grilled tortilla",
      price: 9.99,
      category: "Quesadillas",
      imageUrl:
        "https://images.unsplash.com/photo-1618040996337-2896a6bb2f6c?w=300&h=200&fit=crop",
    },
    {
      id: 404,
      name: "Nachos",
      description: "Tortilla chips with cheese and jalapeños",
      price: 7.99,
      category: "Appetizers",
      imageUrl:
        "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300&h=200&fit=crop",
    },
    {
      id: 405,
      name: "Guacamole & Chips",
      description: "Fresh guacamole with crispy tortilla chips",
      price: 6.99,
      category: "Appetizers",
      imageUrl:
        "https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=300&h=200&fit=crop",
    },
    {
      id: 406,
      name: "Churros",
      description: "Fried dough pastry with cinnamon sugar",
      price: 5.99,
      category: "Desserts",
      imageUrl:
        "https://images.unsplash.com/photo-1630853919106-1e4e2d2a0fc9?w=300&h=200&fit=crop",
    },
  ],
};

export default function RestaurantDetailPage() {
  const [, setLocation] = useLocation();
  const [currentView, setCurrentView] = useState<"home" | "restaurant">("home");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    number | null
  >(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(mockRestaurants);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [itemQuantities, setItemQuantities] = useState<Record<number, number>>(
    {}
  );
  const [addedItems, setAddedItems] = useState<Record<number, boolean>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState<boolean>(false);

  // Initialize restaurant and menu when selected
  useEffect(() => {
    if (selectedRestaurantId && currentView === "restaurant") {
      // Use mock restaurant and menu data (no API needed)
      const foundRestaurant = mockRestaurants.find(
        (r) => r.id === selectedRestaurantId
      );
      const items = mockMenuItems[selectedRestaurantId] || [];

      if (foundRestaurant) {
        setRestaurant(foundRestaurant);
      }
      setMenuItems(items);

      // Initialize quantities
      const quantities: Record<number, number> = {};
      items.forEach((item) => {
        quantities[item.id] = 1;
      });
      setItemQuantities(quantities);
    }
  }, [selectedRestaurantId, currentView]);

  const categories =
    menuItems.length > 0
      ? ["All", ...new Set(menuItems.map((item) => item.category))]
      : ["All"];

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleQuantityChange = (itemId: number, change: number) => {
    setItemQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(1, Math.min(20, prev[itemId] + change)),
    }));
  };

  const handleAddToCart = (item: MenuItem) => {
    if (!restaurant) return;

    const quantity = itemQuantities[item.id];
    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: quantity,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      imageUrl: item.imageUrl,
    };

    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => i.id === item.id);
      if (existingItem) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prevCart, cartItem];
    });

    // Show feedback
    setAddedItems((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [item.id]: false }));
    }, 2000);
  };

  const handleViewMenu = (restaurantId: number) => {
    setSelectedRestaurantId(restaurantId);
    setCurrentView("restaurant");
    setSelectedCategory("All");
    setSearchTerm("");
  };

  const handleBackToHome = () => {
    setCurrentView("home");
    setSelectedRestaurantId(null);
    setRestaurant(null);
  };

  const handleCheckout = () => {
    if (cart.length === 0 || !restaurant) return;

    // Generate order ID
    const orderId = `ORD-${Date.now()}`;

    // Calculate delivery fee (use restaurant's delivery fee)
    const deliveryFee = restaurant.deliveryFee;
    const subtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalAmount = subtotal + deliveryFee;

    // Create order object
    const newOrder = {
      id: orderId,
      restaurantName: restaurant.name,
      restaurantId: restaurant.id,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        imageUrl: item.imageUrl,
      })),
      totalAmount: totalAmount,
      deliveryFee: deliveryFee,
      status: "pending" as const,
      deliveryAddress: "123 Main St, Your City, State 12345", // Default address
      estimatedDeliveryTime: new Date(
        Date.now() + restaurant.deliveryTimeMin * 60000
      ).toLocaleString(),
      createdAt: new Date().toLocaleString(),
    };

    console.log("🛒 Order created:", newOrder);

    // Save order to localStorage
    const existingOrders = JSON.parse(
      localStorage.getItem("userOrders") || "[]"
    );
    const updatedOrders = [newOrder, ...existingOrders];
    localStorage.setItem("userOrders", JSON.stringify(updatedOrders));

    // Clear cart
    setCart([]);
    setShowCart(false);

    // Navigate to orders page
    setLocation("/orders");
  };

  // Fetch restaurants from API and fallback to mock data
  const fetchRestaurants = async () => {
    try {
      const response = await fetch('/api/restaurants');
      if (response.ok) {
        const result = await response.json();
        console.log('🏪 Fetched restaurants from API:', result);
        if (result.success && result.data && result.data.length > 0) {
          // Transform API data to match our interface
          const transformedRestaurants = result.data.map((restaurant: any) => ({
            id: restaurant.id,
            name: restaurant.name,
            description: restaurant.description,
            cuisineType: restaurant.cuisine_type,
            rating: restaurant.rating || 4.5,
            deliveryTimeMin: restaurant.delivery_time_min,
            deliveryFee: restaurant.delivery_fee,
            imageUrl: restaurant.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
            address: restaurant.address
          }));
          setRestaurants([...transformedRestaurants, ...mockRestaurants]);
        } else {
          // Use mock data if no restaurants in database
          setRestaurants(mockRestaurants);
        }
      } else {
        // Use mock data if API fails
        setRestaurants(mockRestaurants);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      // Use mock data as fallback
      setRestaurants(mockRestaurants);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Also refresh when URL changes (for refresh parameter)
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('refresh')) {
      console.log('🔄 Refresh parameter detected, reloading restaurants...');
      fetchRestaurants();
      // Clean up URL
      window.history.replaceState({}, '', '/');
    }
  }, []);

  // Listen for restaurant added event
  useEffect(() => {
    const handleRestaurantAdded = () => {
      console.log('🔄 Restaurant added, refreshing list...');
      fetchRestaurants();
    };

    window.addEventListener('restaurantAdded', handleRestaurantAdded);
    return () => window.removeEventListener('restaurantAdded', handleRestaurantAdded);
  }, []);

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Home View
  if (currentView === "home") {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-4xl font-bold mb-4">Food Delivery Demo</h1>
            <p className="text-indigo-100 text-lg">
              Choose a restaurant to view their menu
            </p>
          </div>
        </div>

        {/* Restaurants Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Available Restaurants
            </h2>
            <button
              onClick={fetchRestaurants}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Refresh
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {restaurants.map((rest) => (
              <div
                key={rest.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <img
                  src={rest.imageUrl}
                  alt={rest.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {rest.name}
                    </h3>
                    <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-full">
                      <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                      <span className="text-sm font-semibold">
                        {rest.rating}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-4">{rest.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{rest.deliveryTimeMin} min</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>${rest.deliveryFee}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full font-medium text-xs">
                      {rest.cuisineType}
                    </span>
                  </div>
                  <button
                    onClick={() => handleViewMenu(rest.id)}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    View Menu
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Restaurant Detail View
  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Restaurant not found
          </h2>
          <button
            onClick={handleBackToHome}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Cart Button */}
      {cartItemCount > 0 && (
        <button
          onClick={() => setShowCart(!showCart)}
          className="fixed bottom-6 right-6 bg-indigo-600 text-white px-6 py-4 rounded-full shadow-lg hover:bg-indigo-700 flex items-center space-x-2 z-50"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className="font-semibold">Cart ({cartItemCount})</span>
          <span className="ml-2">${cartTotal.toFixed(2)}</span>
        </button>
      )}

      {/* Cart Sidebar */}
      {showCart && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => setShowCart(false)}
        >
          <div
            className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Your Cart</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Your cart is empty
                </p>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center space-x-4 border-b pb-4"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.name}</h3>
                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="font-semibold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-xl font-bold mb-4">
                      <span>Total:</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
                    >
                      Checkout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={handleBackToHome}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to restaurants
          </button>

          <div className="flex flex-col md:flex-row gap-6">
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              className="w-full md:w-48 h-48 object-cover rounded-xl"
            />

            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {restaurant.name}
                  </h1>
                  <p className="text-gray-600 mb-3">{restaurant.description}</p>
                </div>
                <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                  <Star className="w-5 h-5 text-yellow-500 fill-current mr-1" />
                  <span className="font-semibold text-gray-900">
                    {restaurant.rating}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  <span>{restaurant.deliveryTimeMin} min delivery</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>${restaurant.deliveryFee} delivery fee</span>
                </div>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full font-medium">
                  {restaurant.cuisineType}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
        {/* Search and Filter */}
        <div className="mb-8">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full font-medium transition-all ${
                  selectedCategory === category
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No items found
            </h3>
            <p className="text-gray-600">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-gray-900">
                      {item.name}
                    </h3>
                    <span className="text-lg font-bold text-indigo-600">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-4">
                    {item.description}
                  </p>
                  <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full mb-4">
                    {item.category}
                  </span>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 border border-gray-300 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(item.id, -1)}
                        className="p-2 hover:bg-gray-100 rounded-l-lg transition-colors"
                        disabled={itemQuantities[item.id] <= 1}
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </button>
                      <span className="px-3 font-semibold">
                        {itemQuantities[item.id]}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, 1)}
                        className="p-2 hover:bg-gray-100 rounded-r-lg transition-colors"
                        disabled={itemQuantities[item.id] >= 20}
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleAddToCart(item)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        addedItems[item.id]
                          ? "bg-green-500 text-white"
                          : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{addedItems[item.id] ? "Added!" : "Add"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
