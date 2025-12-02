import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, Trash2, ShieldAlert, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type AlertType = 'delete' | 'warning' | 'info' | 'success' | 'danger' | 'confirm';

interface AlertConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  type?: AlertType;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  showCancel?: boolean;
  details?: React.ReactNode;
}

const AlertConfirm: React.FC<AlertConfirmProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'info',
  confirmText,
  cancelText = 'Cancel',
  isLoading = false,
  showCancel = true,
  details,
}) => {
  // Define color schemes based on action type
  const colorSchemes = {
    delete: {
      gradient: 'from-red-600 via-red-500 to-orange-500',
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      text: 'text-red-800 dark:text-red-200',
      button: 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600',
      icon: Trash2,
      iconBg: 'bg-red-100 dark:bg-red-900/40',
    },
    warning: {
      gradient: 'from-yellow-500 via-orange-500 to-red-500',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      text: 'text-yellow-800 dark:text-yellow-200',
      button: 'bg-gradient-to-r from-yellow-600 to-orange-500 hover:from-yellow-700 hover:to-orange-600',
      icon: AlertTriangle,
      iconBg: 'bg-yellow-100 dark:bg-yellow-900/40',
    },
    danger: {
      gradient: 'from-red-700 via-red-600 to-red-500',
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-300 dark:border-red-800',
      text: 'text-red-900 dark:text-red-200',
      button: 'bg-gradient-to-r from-red-700 to-red-600 hover:from-red-800 hover:to-red-700',
      icon: Ban,
      iconBg: 'bg-red-100 dark:bg-red-900/40',
    },
    info: {
      gradient: 'from-blue-600 via-blue-500 to-cyan-500',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      border: 'border-blue-200 dark:border-blue-800',
      text: 'text-blue-800 dark:text-blue-200',
      button: 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600',
      icon: Info,
      iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    },
    success: {
      gradient: 'from-green-600 via-emerald-500 to-teal-500',
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-200 dark:border-green-800',
      text: 'text-green-800 dark:text-green-200',
      button: 'bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600',
      icon: CheckCircle2,
      iconBg: 'bg-green-100 dark:bg-green-900/40',
    },
    confirm: {
      gradient: 'from-indigo-600 via-purple-500 to-pink-500',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-200 dark:border-indigo-800',
      text: 'text-indigo-800 dark:text-indigo-200',
      button: 'bg-gradient-to-r from-indigo-600 to-purple-500 hover:from-indigo-700 hover:to-purple-600',
      icon: ShieldAlert,
      iconBg: 'bg-indigo-100 dark:bg-indigo-900/40',
    },
  };

  const scheme = colorSchemes[type];
  const Icon = scheme.icon;

  const getConfirmButtonText = () => {
    if (confirmText) return confirmText;
    switch (type) {
      case 'delete':
        return 'Delete';
      case 'warning':
        return 'Continue';
      case 'danger':
        return 'Proceed';
      case 'success':
        return 'OK';
      case 'info':
        return 'OK';
      case 'confirm':
        return 'Confirm';
      default:
        return 'Confirm';
    }
  };

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch (error) {
      console.error('Alert confirm error:', error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md z-50"
            onClick={onClose}
          />

          {/* Alert Box */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 300,
                duration: 0.3
              }}
              className="relative w-full max-w-md"
            >
              {/* Glow effect */}
              <div className={`absolute -inset-1 bg-gradient-to-r ${scheme.gradient} rounded-2xl blur-xl opacity-50 animate-pulse`} />

              {/* Main content */}
              <div className={`relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border ${scheme.border}`}>
                {/* Header gradient */}
                <div className={`relative h-24 bg-gradient-to-br ${scheme.gradient} p-6`}>
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAzNGMwIDMuMzE0LTIuNjg2IDYtNiA2cy02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNiA2IDIuNjg2IDYgNnoiIGZpbGw9IiNmZmYiIG9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-20" />

                  {/* Close button */}
                  <button
                    onClick={onClose}
                    disabled={isLoading}
                    className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-200 group disabled:opacity-50"
                  >
                    <X className="w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200" />
                  </button>

                  {/* Icon */}
                  <div className="relative flex items-center justify-center h-full">
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                      className="relative"
                    >
                      <div className="absolute inset-0 bg-white/30 rounded-full blur-xl" />
                      <div className={`relative ${scheme.iconBg} backdrop-blur-md p-3 rounded-full border-2 border-white/30`}>
                        <Icon className="w-8 h-8 text-white drop-shadow-lg" />
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  {/* Title */}
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
                    {title}
                  </h3>

                  {/* Message */}
                  <div className={`${scheme.bg} ${scheme.border} border rounded-xl p-4`}>
                    <p className={`text-sm font-medium ${scheme.text} text-center`}>
                      {message}
                    </p>
                  </div>

                  {/* Additional details */}
                  {details && (
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                      {details}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                  {showCancel && (
                    <Button
                      variant="outline"
                      onClick={onClose}
                      disabled={isLoading}
                      className="flex-1 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                    >
                      {cancelText}
                    </Button>
                  )}
                  <Button
                    onClick={handleConfirm}
                    disabled={isLoading}
                    className={`flex-1 ${scheme.button} text-white shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                        <span>Processing...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{getConfirmButtonText()}</span>
                      </div>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AlertConfirm;

