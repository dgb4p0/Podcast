import { useEffect } from 'react';
import Button from './Button';
import Card from './Card';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  closeOnOverlay = true
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={closeOnOverlay ? onClose : undefined}
    >
      <div
        className={`w-full ${sizes[size]}`}
        onClick={(e) => e.stopPropagation()}
      >
        <Card>
          {title && (
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-600">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white text-2xl leading-none"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
          )}

          <div className="mb-4">
            {children}
          </div>

          {footer && (
            <div className="flex gap-2 justify-end pt-4 border-t border-gray-600">
              {footer}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Modal;
