// Application configuration
const config = {
  // API Configuration
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  socketUrl: process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000',
  
  // App Information
  appName: process.env.REACT_APP_NAME || 'GigCampus',
  appVersion: process.env.REACT_APP_VERSION || '1.0.0',
  
  // Feature Flags
  features: {
    analytics: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
    debug: process.env.REACT_APP_ENABLE_DEBUG === 'true' || process.env.NODE_ENV === 'development',
  },
  
  // External Services
  services: {
    stripePublicKey: process.env.REACT_APP_STRIPE_PUBLIC_KEY,
    googleAnalyticsId: process.env.REACT_APP_GOOGLE_ANALYTICS_ID,
  },
  
  // UI Configuration
  ui: {
    defaultPageSize: 10,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
    toastDuration: 3000,
  },
  
  // Validation Rules
  validation: {
    password: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    project: {
      titleMinLength: 5,
      titleMaxLength: 100,
      descriptionMinLength: 20,
      descriptionMaxLength: 2000,
      minBudget: 10,
      maxBudget: 100000,
    },
  },
};

export default config;
