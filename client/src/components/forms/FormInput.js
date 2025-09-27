import React from 'react';
import { useController } from 'react-hook-form';
import Input from '../ui/Input';

const FormInput = ({ 
  name, 
  control, 
  rules = {}, 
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

  return (
    <Input
      {...field}
      {...props}
      error={error?.message}
    />
  );
};

export default FormInput;
