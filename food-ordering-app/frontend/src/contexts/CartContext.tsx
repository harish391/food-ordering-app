import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { CartItem, MenuItem, Cart } from '../types';

// Cart actions
type CartAction =
  | { type: 'ADD_ITEM'; payload: { menuItem: MenuItem; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: number } // menuItemId
  | { type: 'UPDATE_QUANTITY'; payload: { menuItemId: number; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: Cart };

// Cart context type
interface CartContextType extends Cart {
  addItem: (menuItem: MenuItem, quantity?: number) => void;
  removeItem: (menuItemId: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  clearCart: () => void;
  getItemQuantity: (menuItemId: number) => number;
  isFromSameRestaurant: (restaurantId: number) => boolean;
}

// Initial state
const initialState: Cart = {
  items: [],
  restaurantId: undefined,
  restaurantName: undefined,
  subtotal: 0,
  deliveryFee: 0,
  total: 0,
};

// Cart reducer
const cartReducer = (state: Cart, action: CartAction): Cart => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { menuItem, quantity } = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => item.menuItem.id === menuItem.id
      );

      let newItems: CartItem[];
      
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Add new item
        newItems = [...state.items, { menuItem, quantity }];
      }

      const subtotal = newItems.reduce(
        (sum, item) => sum + item.menuItem.price * item.quantity,
        0
      );

      // For now, assume a fixed delivery fee of $2.99 if there are items
      const deliveryFee = newItems.length > 0 ? 2.99 : 0;

      return {
        ...state,
        items: newItems,
        restaurantId: menuItem.restaurantId,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
      };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(
        item => item.menuItem.id !== action.payload
      );

      const subtotal = newItems.reduce(
        (sum, item) => sum + item.menuItem.price * item.quantity,
        0
      );

      const deliveryFee = newItems.length > 0 ? 2.99 : 0;

      return {
        ...state,
        items: newItems,
        restaurantId: newItems.length > 0 ? state.restaurantId : undefined,
        restaurantName: newItems.length > 0 ? state.restaurantName : undefined,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
      };
    }

    case 'UPDATE_QUANTITY': {
      const { menuItemId, quantity } = action.payload;
      
      if (quantity <= 0) {
        return cartReducer(state, { type: 'REMOVE_ITEM', payload: menuItemId });
      }

      const newItems = state.items.map(item =>
        item.menuItem.id === menuItemId
          ? { ...item, quantity }
          : item
      );

      const subtotal = newItems.reduce(
        (sum, item) => sum + item.menuItem.price * item.quantity,
        0
      );

      const deliveryFee = newItems.length > 0 ? 2.99 : 0;

      return {
        ...state,
        items: newItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
      };
    }

    case 'CLEAR_CART':
      return initialState;

    case 'LOAD_CART':
      return action.payload;

    default:
      return state;
  }
};

// Create context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Cart provider component
interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        dispatch({ type: 'LOAD_CART', payload: parsedCart });
      } catch (error) {
        console.error('Failed to load cart from localStorage:', error);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state));
  }, [state]);

  // Add item to cart
  const addItem = (menuItem: MenuItem, quantity: number = 1): void => {
    // Check if adding from different restaurant
    if (state.restaurantId && state.restaurantId !== menuItem.restaurantId) {
      const confirmSwitch = window.confirm(
        'Adding items from a different restaurant will clear your current cart. Continue?'
      );
      if (!confirmSwitch) return;
      
      dispatch({ type: 'CLEAR_CART' });
    }

    dispatch({ type: 'ADD_ITEM', payload: { menuItem, quantity } });
  };

  // Remove item from cart
  const removeItem = (menuItemId: number): void => {
    dispatch({ type: 'REMOVE_ITEM', payload: menuItemId });
  };

  // Update item quantity
  const updateQuantity = (menuItemId: number, quantity: number): void => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { menuItemId, quantity } });
  };

  // Clear cart
  const clearCart = (): void => {
    dispatch({ type: 'CLEAR_CART' });
  };

  // Get quantity of specific item
  const getItemQuantity = (menuItemId: number): number => {
    const item = state.items.find(item => item.menuItem.id === menuItemId);
    return item ? item.quantity : 0;
  };

  // Check if item is from same restaurant
  const isFromSameRestaurant = (restaurantId: number): boolean => {
    return !state.restaurantId || state.restaurantId === restaurantId;
  };

  const value: CartContextType = {
    ...state,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getItemQuantity,
    isFromSameRestaurant,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Custom hook to use cart context
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};