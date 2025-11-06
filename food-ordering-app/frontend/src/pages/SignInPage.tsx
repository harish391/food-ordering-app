import React, { useState, useEffect } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useLocation } from 'wouter';
import { useAuth } from '../contexts/AuthContext';
import { GoogleCredentialResponse } from '../types';

// Extend Window interface to include Google
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (parent: HTMLElement, config: any) => void;
          prompt?: () => void;
        };
      };
    };
  }
}

export default function SignInPage() {
  const { login, googleAuth, isAuthenticated, isLoading, error, clearError } = useAuth();
  const [, setLocation] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [gsiReady, setGsiReady] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isAuthenticated) {
      setLocation('/');
      return;
    }

    let cancelled = false;

    const loadGoogleScript = () => {
      if (document.querySelector('script[src="https://accounts.google.com/gsi/client"]')) {
        initializeGoogle();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.head.appendChild(script);
    };

    const initializeGoogle = () => {
      if (!window.google) {
        setTimeout(initializeGoogle, 100);
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '19094603379-giuh4heaq1so1ctvutd9cukqg7ja9m81.apps.googleusercontent.com',
          callback: handleCredentialResponse,
          auto_select: false,
        });

        const parent = document.getElementById('googleSignInButton');
        if (parent) {
          window.google.accounts.id.renderButton(parent, {
            theme: 'outline',
            size: 'large',
            text: 'signin_with',
            shape: 'rectangular',
            width: 320,
          });
        }

        setGsiReady(true);
      } catch (err) {
        console.error('Google initialization error:', err);
      }
    };

    const handleCredentialResponse = async (response: GoogleCredentialResponse): Promise<void> => {
      try {
        await googleAuth(response.credential);
      } catch (err) {
        console.error('Google authentication error:', err);
      }
    };

    loadGoogleScript();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, setLocation, googleAuth]);

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!validateForm()) {
      return;
    }

    try {
      await login(formData.email, formData.password);
    } catch (err) {
      console.error('Login error:', err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const manualSignIn = () => {
    if (!gsiReady || !window.google) {
      return;
    }

    try {
      if (window.google.accounts.id.prompt) {
        window.google.accounts.id.prompt();
      }
    } catch (err) {
      console.error('Prompt error', err);
    }
  };

  if (isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-indigo-50 flex items-center justify-center p-6">
      <div className="w-full max-w-5xl bg-white shadow-xl rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Illustration & marketing */}
        <div className="p-10 bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex flex-col justify-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L20 7v6c0 5-4 9-8 11-4-2-8-6-8-11V7l8-5z" fill="currentColor"/>
              </svg>
            </div>
            <h2 className="text-xl font-semibold">FoodOrder</h2>
          </div>
          <h3 className="text-3xl font-bold">Welcome back to great food</h3>
          <p className="text-white/90 max-w-md">
            Sign in to your account and continue exploring amazing restaurants and delicious meals.
          </p>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="inline-block mt-1 w-3 h-3 bg-white rounded-full" />
              <span className="text-white/90">Access your order history</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-block mt-1 w-3 h-3 bg-white rounded-full" />
              <span className="text-white/90">Save your favorite restaurants</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-block mt-1 w-3 h-3 bg-white rounded-full" />
              <span className="text-white/90">Faster checkout with saved addresses</span>
            </li>
          </ul>
        </div>

        {/* Right: Sign-in form */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800">Welcome back</h1>
              <p className="text-sm text-gray-500">Sign in to continue to your account</p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-100 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    formErrors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your email"
                />
                {formErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 pr-10 ${
                      formErrors.password ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6">
              <div className="flex items-center gap-3">
                <div className="h-px bg-gray-200 flex-1" />
                <div className="text-xs text-gray-400">or</div>
                <div className="h-px bg-gray-200 flex-1" />
              </div>

              <div className="mt-4 space-y-3">
                <div id="googleSignInButton" className="mx-auto w-full" />
                
                <button
                  onClick={manualSignIn}
                  className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
                  aria-label="Sign in with Google (fallback)"
                >
                  <img src="/google-g.svg" alt="Google" className="w-5 h-5" />
                  <span className="text-sm font-medium text-gray-700">Continue with Google</span>
                </button>
              </div>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <button
                  onClick={() => setLocation('/signup')}
                  className="text-indigo-600 hover:text-indigo-500 font-medium"
                >
                  Sign up
                </button>
              </p>
            </div>

            <div className="mt-4 text-center text-xs text-gray-400">
              By signing in you agree to our{' '}
              <a className="underline" href="/terms">Terms</a> and{' '}
              <a className="underline" href="/privacy">Privacy Policy</a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}