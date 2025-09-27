import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { FormInput } from '../components/forms';
import { isValidEmail } from '../utils/validation';

const LoginEnhanced = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    setError,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const result = await login(data.email, data.password);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        // Set form-level errors
        if (result.message.toLowerCase().includes('email')) {
          setError('email', { message: result.message });
        } else if (result.message.toLowerCase().includes('password')) {
          setError('password', { message: result.message });
        } else {
          setError('root', { message: result.message });
        }
      }
    } catch (error) {
      setError('root', { message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (type) => {
    const demoAccounts = {
      client: { email: 'client@demo.com', password: 'password123' },
      freelancer: { email: 'freelancer@demo.com', password: 'password123' },
    };
    
    const account = demoAccounts[type];
    if (account) {
      // We'll need to use setValue from react-hook-form
      // For now, let's create a simple demo fill function
      document.getElementById('email').value = account.email;
      document.getElementById('password').value = account.password;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Welcome back to GigCampus
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your account to continue
          </p>
        </div>
        
        <Card className="p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {errors.root && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-600">{errors.root.message}</p>
              </div>
            )}

            <FormInput
              name="email"
              control={control}
              rules={{
                required: 'Email is required',
                validate: (value) => isValidEmail(value) || 'Please enter a valid email address',
              }}
              label="Email Address"
              type="email"
              placeholder="Enter your email"
              icon={Mail}
              iconPosition="left"
            />

            <div className="space-y-1">
              <FormInput
                name="password"
                control={control}
                rules={{
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters long',
                  },
                }}
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                icon={Lock}
                iconPosition="left"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
                style={{ marginTop: '1.5rem' }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <Button
              type="submit"
              loading={loading}
              disabled={!isValid || loading}
              fullWidth
              size="lg"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link 
                  to="/register" 
                  className="text-primary-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          </form>
        </Card>

        {/* Demo Accounts */}
        <Card className="p-4 bg-blue-50 border-blue-200">
          <h3 className="text-sm font-medium text-blue-900 mb-3">Demo Accounts:</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs text-blue-700">
                <p><strong>Client:</strong> client@demo.com</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => fillDemoAccount('client')}
                className="text-xs"
              >
                Use
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-blue-700">
                <p><strong>Freelancer:</strong> freelancer@demo.com</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => fillDemoAccount('freelancer')}
                className="text-xs"
              >
                Use
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginEnhanced;
