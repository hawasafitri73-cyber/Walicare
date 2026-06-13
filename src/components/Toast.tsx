/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastType {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastItemProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

export const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const iconMap = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
    error: <AlertTriangle className="w-5 h-5 text-rose-500" />,
    info: <Info className="w-5 h-5 text-sky-400" />
  };

  const borderColors = {
    success: 'border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10',
    error: 'border-rose-500/30 bg-rose-500/5 dark:bg-rose-500/10',
    info: 'border-sky-500/30 bg-sky-500/5 dark:bg-sky-500/10'
  };

  return (
    <div className={`p-4 rounded-xl border ${borderColors[toast.type]} backdrop-blur-md shadow-lg flex items-center justify-between gap-3 animate-slide-up hover:scale-[1.02] transition-transform duration-200 pointer-events-auto max-w-sm w-full z-50`}>
      <div className="flex items-center gap-3">
        {iconMap[toast.type]}
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {toast.message}
        </p>
      </div>
      <button
        onClick={() => onClose(toast.id)}
        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed bottom-5 right-5 space-y-2 pointer-events-none z-50 flex flex-col items-end max-w-sm w-full">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onClose={onRemove} />
      ))}
    </div>
  );
};
