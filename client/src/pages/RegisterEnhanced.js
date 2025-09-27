import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Lock, Eye, EyeOff, UserCheck, Briefcase } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { FormInput, FormSelect, FormTextarea } from '../components/forms';
import { isValidEmail, validatePassword } from '../utils/validation';

const RegisterEnhanced = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
    setError,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'freelancer',
      skills: '',
      bio: '',
    },
  });

  const password = watch('password');

  const roleOptions = [
    { value: 'freelancer', label: 'Freelancer - I want to work on projects' },
    { value: 'client', label: 'Client - I want to hire freelancers' },
  ];

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        skills: data.skills ? data.skills.split(',').map(skill => skill.trim()) : [],
        bio: data.bio || '',
      };

      const result = await registerUser(userData);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        // Set form-level errors based on the error message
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Join GigCampus
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Create your account to start your freelance journey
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
              name="name"
              control={control}
              rules={{
                required: 'Full name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters long',
                },
                maxLength: {
                  value: 50,
                  message: 'Name must not exceed 50 characters',
                },
              }}
              label="Full Name"
              placeholder="Enter your full name"
              icon={User}
              iconPosition="left"
              required
            />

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
              required
            />

            <FormSelect
              name="role"
              control={control}
              rules={{ required: 'Please select a role' }}
              label="I want to"
              options={roleOptions}
              required
            />

            <div className="relative">
              <FormInput
                name="password"
                control={control}
                rules={{
                  required: 'Password is required',
                  validate: (value) => {
                    const validation = validatePassword(value);
                    return validation.isValid || validation.errors[0];
                  },
                }}
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password"
                icon={Lock}
                iconPosition="left"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="relative">
              <FormInput
                name="confirmPassword"
                control={control}
                rules={{
                  required: 'Please confirm your password',
                  validate: (value) => value === password || 'Passwords do not match',
                }}
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                icon={Lock}
                iconPosition="left"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <FormInput
              name="skills"
              control={control}
              rules={{
                validate: (value) => {
                  if (!value) return true; // Optional field
                  const skills = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
                  return skills.length <= 10 || 'Maximum 10 skills allowed';
                },
              }}
              label="Skills (Optional)"
              placeholder="e.g., JavaScript, React, Node.js (comma-separated)"
              helperText="Add up to 10 skills separated by commas"
            />

            <FormTextarea
              name="bio"
              control={control}
              rules={{
                maxLength: {
                  value: 500,
                  message: 'Bio must not exceed 500 characters',
                },
              }}
              label="Bio (Optional)"
              placeholder="Tell us a bit about yourself..."
              rows={3}
              helperText="Brief description about yourself (max 500 characters)"
            />

            <Button
              type="submit"
              loading={loading}
              disabled={!isValid || loading}
              fullWidth
              size="lg"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-primary-600 hover:text-primary-500 font-medium transition-colors"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </Card>

        {/* Password Requirements */}
        <Card className="p-4 bg-gray-50">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Password Requirements:</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• At least 8 characters long</li>
            <li>• Contains uppercase and lowercase letters</li>
            <li>• Contains at least one number</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default RegisterEnhanced;
