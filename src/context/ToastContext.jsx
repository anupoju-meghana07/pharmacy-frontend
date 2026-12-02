import React, { createContext, useContext } from 'react';
import { toast } from 'react-toastify';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const showToast = (message, type = 'info') => {
    if (type === 'success') toast.success(message);
    else if (type === 'error') toast.error(message);
    else if (type === 'warning') toast.warning(message);
    else toast.info(message);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: (msg, type = 'info') => toast[type]?.(msg) || toast.info(msg)
    };
  }
  return ctx;
}
