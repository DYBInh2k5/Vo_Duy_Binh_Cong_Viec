import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X, Check } from 'lucide-react';

interface DriveConfirmationModalProps {
  isOpen: boolean;
  title: string;
  itemName: string;
  itemId?: string;
  description?: string;
  isDestructive?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const DriveConfirmationModal: React.FC<DriveConfirmationModalProps> = ({
  isOpen,
  title,
  itemName,
  itemId,
  description = 'This operation will permanently remove or modify data in your Google Drive. This action cannot be reversed.',
  isDestructive = true,
  confirmLabel = 'CONFIRM DELETION',
  cancelLabel = 'CANCEL',
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-lg bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden"
        >
          {/* Header Bar */}
          <div className={`p-4 border-b-4 border-black flex items-center justify-between ${
            isDestructive ? 'bg-bauhaus-red text-white' : 'bg-bauhaus-yellow text-black'
          }`}>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 stroke-[2.5]" />
              <h3 className="font-black tracking-tighter text-lg uppercase">
                {title}
              </h3>
            </div>
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="p-1 border-2 border-black bg-white text-black hover:bg-black hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6 space-y-4">
            <div className="border-2 border-black bg-neutral-50 p-4 font-mono text-sm">
              <div className="text-xs uppercase tracking-wider text-neutral-500 font-bold mb-1">Target Object:</div>
              <div className="font-bold text-black break-all text-base">{itemName}</div>
              {itemId && (
                <div className="text-xs text-neutral-500 mt-2">
                  ID: <span className="font-semibold text-neutral-700">{itemId}</span>
                </div>
              )}
            </div>

            <p className="text-sm font-bold text-neutral-800 leading-relaxed">
              {description}
            </p>

            <div className="p-3 bg-red-50 border-2 border-bauhaus-red text-bauhaus-red font-mono text-xs uppercase tracking-tight flex items-center gap-2">
              <span className="font-black px-1.5 py-0.5 bg-bauhaus-red text-white">WARN</span>
              Requires explicit confirmation as mandated by security protocols.
            </div>
          </div>

          {/* Actions */}
          <div className="p-4 bg-neutral-100 border-t-4 border-black flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-2.5 font-bold uppercase text-xs tracking-wider border-2 border-black bg-white hover:bg-neutral-200 transition-colors"
            >
              {cancelLabel}
            </button>

            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`w-full sm:w-auto px-6 py-2.5 font-black uppercase text-xs tracking-wider border-2 border-black text-white flex items-center justify-center gap-2 transition-transform active:translate-x-0.5 active:translate-y-0.5 shadow-[3px_3px_0px_0px_#000000] ${
                isDestructive 
                  ? 'bg-bauhaus-red hover:bg-red-700' 
                  : 'bg-bauhaus-blue hover:bg-blue-800'
              } disabled:opacity-50`}
            >
              {isLoading ? (
                <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              ) : isDestructive ? (
                <Trash2 size={16} />
              ) : (
                <Check size={16} />
              )}
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
