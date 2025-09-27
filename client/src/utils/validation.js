import config from '../config';

// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation
export const validatePassword = (password) => {
  const { validation } = config;
  const errors = [];

  if (password.length < validation.password.minLength) {
    errors.push(`Password must be at least ${validation.password.minLength} characters long`);
  }

  if (validation.password.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (validation.password.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (validation.password.requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (validation.password.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Project validation
export const validateProject = (project) => {
  const { validation } = config;
  const errors = {};

  // Title validation
  if (!project.title || project.title.trim().length < validation.project.titleMinLength) {
    errors.title = `Title must be at least ${validation.project.titleMinLength} characters long`;
  } else if (project.title.length > validation.project.titleMaxLength) {
    errors.title = `Title must not exceed ${validation.project.titleMaxLength} characters`;
  }

  // Description validation
  if (!project.description || project.description.trim().length < validation.project.descriptionMinLength) {
    errors.description = `Description must be at least ${validation.project.descriptionMinLength} characters long`;
  } else if (project.description.length > validation.project.descriptionMaxLength) {
    errors.description = `Description must not exceed ${validation.project.descriptionMaxLength} characters`;
  }

  // Budget validation
  if (!project.budget || project.budget < validation.project.minBudget) {
    errors.budget = `Budget must be at least $${validation.project.minBudget}`;
  } else if (project.budget > validation.project.maxBudget) {
    errors.budget = `Budget must not exceed $${validation.project.maxBudget}`;
  }

  // Deadline validation
  if (!project.deadline) {
    errors.deadline = 'Deadline is required';
  } else if (new Date(project.deadline) <= new Date()) {
    errors.deadline = 'Deadline must be in the future';
  }

  // Skills validation
  if (!project.skills || project.skills.length === 0) {
    errors.skills = 'At least one skill is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// File validation
export const validateFile = (file) => {
  const { ui } = config;
  const errors = [];

  if (file.size > ui.maxFileSize) {
    errors.push(`File size must not exceed ${formatFileSize(ui.maxFileSize)}`);
  }

  if (!ui.allowedFileTypes.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Helper function to format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Form validation helper
export const createValidator = (rules) => {
  return (values) => {
    const errors = {};
    
    Object.keys(rules).forEach(field => {
      const rule = rules[field];
      const value = values[field];
      
      if (rule.required && (!value || (typeof value === 'string' && !value.trim()))) {
        errors[field] = `${field} is required`;
        return;
      }
      
      if (value && rule.validate) {
        const result = rule.validate(value);
        if (!result.isValid) {
          errors[field] = result.errors[0] || `Invalid ${field}`;
        }
      }
    });
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };
};
