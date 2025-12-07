import { useState } from 'react';

export const useForm = (initialState) => {
  const [formData, setFormData] = useState(initialState);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    const allFilled = Object.values(formData).every((v) => String(v).trim() !== '');
    if (allFilled) {
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setFormData(initialState);
      }, 3000);
    }
  };

  const resetForm = () => { setFormData(initialState); setFormSubmitted(false); };

  return { formData, formSubmitted, handleChange, handleSubmit, resetForm };
};

