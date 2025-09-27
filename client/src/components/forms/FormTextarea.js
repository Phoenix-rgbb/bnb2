import React from 'react';
import { useController } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';

const FormTextarea = ({ 
  name, 
  control, 
  rules = {},
  label,
  placeholder,
  rows = 4,
  className = '',
  required = false,
  ...props 
}) => {
  const {
    field,
    fieldState: { error }
  } = useController({
    name,
    control,
    rules,
  });

  const baseClasses = 'block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:bg-gray-50 disabled:text-gray-500 transition-colors duration-200 resize-vertical';
  
  const errorClasses = error 
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
    : '';

  const textareaClasses = `${baseClasses} ${errorClasses} ${className}`.trim();

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        <textarea
          {...field}
          {...props}
          rows={rows}
          placeholder={placeholder}
          className={textareaClasses}
        />
        
        {error && (
          <div className="absolute top-2 right-2 pointer-events-none">
            <AlertCircle className="h-5 w-5 text-red-500" />
          </div>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-600">{error.message}</p>
      )}
    </div>
  );
};

export default FormTextarea;
