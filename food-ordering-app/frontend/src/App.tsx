import React from 'react';
import { Router, Route, Switch } from 'wouter';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/Header';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import HomePage from './pages/HomePage';
import OrdersPage from './pages/OrdersPage';
import AddRestaurantPage from './pages/AddRestaurantPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Switch>
              <Route path="/signin" component={SignInPage} />
              <Route path="/signup" component={SignUpPage} />
              <Route path="/add-restaurant">
                <Header />
                <AddRestaurantPage />
              </Route>
              <Route path="/orders">
                <Header />
                <OrdersPage />
              </Route>
              <Route path="/">
                <Header />
                <HomePage />
              </Route>
              <Route>
                <Header />
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">Page Not Found</h1>
                    <p className="text-gray-600">The page you're looking for doesn't exist.</p>
                  </div>
                </div>
              </Route>
            </Switch>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;