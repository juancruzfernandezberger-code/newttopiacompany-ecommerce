import { useState, useEffect } from 'react';
import { FiCheckCircle, FiXCircle, FiInfo, FiAlertCircle, FiX } from 'react-icons/fi';
import { create } from 'zustand';

// Store para manejar toasts globalmente
export const useToastStore = create((set) => ({
  toasts: [],
  addToast: (toast) => set((state) => ({ 
    toasts: [...state.toasts, { ...toast, id: Date.now() }] 
  })),
  removeToast: (id) => set((state) => ({ 
    toasts: state.toasts.filter(t => t.id !== id) 
  })),
}));

const Toast = ({ id, type = 'info', message, duration = 3000 }) => {
  const removeToast = useToastStore(state => state.removeToast);

  useEffect(() => {
    const timer = setTimeout(() => {
      removeToast(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, removeToast]);

  const icons = {
    success: FiCheckCircle,
    error: FiXCircle,
    info: FiInfo,
    warning: FiAlertCircle
  };

  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500'
  };

  const Icon = icons[type];

  return (
    <div className="animate-fade-in-right mb-4 flex items-center gap-3 bg-white rounded-xl shadow-2xl p-4 min-w-[300px] max-w-md border-l-4" style={{ borderColor: colors[type].replace('bg-', '') }}>
      <div className={`w-10 h-10 rounded-full ${colors[type]} flex items-center justify-center flex-shrink-0`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="flex-1 text-sm font-medium text-gray-800">{message}</p>
      <button
        onClick={() => removeToast(id)}
        className="text-gray-400 hover:text-gray-600 transition-colors"
      >
        <FiX className="w-5 h-5" />
      </button>
    </div>
  );
};

// Componente contenedor de toasts
export const ToastContainer = () => {
  const toasts = useToastStore(state => state.toasts);

  return (
    <div className="fixed top-24 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <Toast key={toast.id} {...toast} />
      ))}
    </div>
  );
};

export default Toast;