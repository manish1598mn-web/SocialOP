import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';

export type ToastType = 'success' | 'info' | 'warning' | 'danger' | 'xp' | 'dump';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  icon?: string;
  xp?: number;
  duration?: number;
  action?: ToastAction;
}

interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (
    message: string, 
    type?: ToastType, 
    options?: { icon?: string; xp?: number; duration?: number; action?: ToastAction }
  ) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  // Track each toast's auto-dismiss timer so it can be cleared on manual
  // dismissal and on provider unmount (A16).
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const showToast = useCallback((
    message: string, 
    type: ToastType = 'info', 
    options?: { icon?: string; xp?: number; duration?: number; action?: ToastAction }
  ) => {
    const id = `toast_${crypto.randomUUID()}`;
    const duration = options?.duration || (type === 'xp' ? 2400 : 3500);

    const newToast: ToastItem = {
      id,
      message,
      type,
      icon: options?.icon,
      xp: options?.xp,
      duration,
      action: options?.action
    };

    // Cap the visible stack at 5 (newest first); older toasts drop off.
    setToasts(prev => [newToast, ...prev.slice(0, 4)]);

    const timer = setTimeout(() => removeToast(id), duration);
    timersRef.current.set(id, timer);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
