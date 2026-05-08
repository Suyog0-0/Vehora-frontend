import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => {
        onClose();
      }, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-600',
          icon: <CheckCircle size={18} className="text-white" />,
          borderColor: 'border-green-700'
        };
      case 'error':
        return {
          bg: 'bg-red-600',
          icon: <XCircle size={18} className="text-white" />,
          borderColor: 'border-red-700'
        };
      case 'warning':
        return {
          bg: 'bg-orange-600',
          icon: <AlertCircle size={18} className="text-white" />,
          borderColor: 'border-orange-700'
        };
      case 'info':
        return {
          bg: 'bg-indigo-600',
          icon: <AlertCircle size={18} className="text-white" />,
          borderColor: 'border-indigo-700'
        };
      default:
        return {
          bg: 'bg-gray-600',
          icon: <AlertCircle size={18} className="text-white" />,
          borderColor: 'border-gray-700'
        };
    }
  };

  const styles = getToastStyles();

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border ${styles.bg} ${styles.borderColor} text-white transition-all duration-300 transform ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      {styles.icon}
      <span className="text-sm font-medium">{message}</span>
      <button
        onClick={() => {
          setIsVisible(false);
          setTimeout(() => onClose(), 300);
        }}
        className="ml-4 text-white/80 hover:text-white transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
