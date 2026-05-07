import React, { useEffect } from 'react';

export const Modal = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-fade-in"
      />

      {/* Content */}
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-midnight-abyss border border-white/20 shadow-2xl animate-scale-in"
        style={{ 
          boxShadow: 'rgba(216, 236, 248, 0.1) 0px 1px 1px 0px inset, rgba(168, 216, 245, 0.03) 0px 24px 48px 0px inset, rgba(0, 0, 0, 0.5) 0px 32px 64px 0px' 
        }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-white/5">
          <h3 className="text-xl font-display font-bold text-comet">{title}</h3>
          <button 
            onClick={onClose}
            className="text-whisper-blue hover:text-ghost-white transition-colors duration-200"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
