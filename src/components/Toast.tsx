import React, { useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export default function Toast({ message, isVisible, onClose }: ToastProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 50, x: '-50%' }}
          className="fixed bottom-8 left-1/2 z-[100] bg-[#161b22] border border-[#00d4ff]/30 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[320px]"
        >
          <div className="w-10 h-10 bg-[#00d4ff]/10 rounded-full flex items-center justify-center text-[#00d4ff]">
            <CheckCircle2 size={24} />
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm">Success</p>
            <p className="text-gray-400 text-xs">{message}</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
