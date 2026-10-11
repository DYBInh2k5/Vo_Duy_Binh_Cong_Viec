import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X, Check, FileEdit } from 'lucide-react';

interface DocsConfirmationModalProps {
  isOpen: boolean;
  title: string;
  docTitle: string;
  docId?: string;
  description?: string;
  actionType?: 'delete' | 'append' | 'rename';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const DocsConfirmationModal: React.FC<DocsConfirmationModalProps> = ({
  isOpen,
  title,
  docTitle,
  docId,
  description = 'This operation will update or remove data in your Google Docs account. Explicit user permission is required.',
  actionType = 'delete',
  confirmLabel,
  cancelLabel = 'CANCEL',
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const isDestructive = actionType === 'delete';
  const headerBg = isDestructive 
    ? 'bg-bauhaus-red text-white' 
    : actionType === 'append' 
      ? 'bg-bauhaus-blue text-white' 
      : 'bg-bauhaus-yellow text-black';

  const defaultConfirmLabel = isDestructive
    ? 'CONFIRM PERMANENT REMOVAL'
    : actionType === 'append'
      ? 'CONFIRM APPEND TEXT'
      : 'CONFIRM RENAME';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 12 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-lg bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden"
        >
          {/* Header Bar */}
          <div className={`p-4 border-b-4 border-black flex items-center justify-between ${headerBg}`}>
            <div className="flex items-center gap-3">
              {isDestructive ? (
                <Trash2 className="w-6 h-6 stroke-[2.5]" />
              ) : (
                <FileEdit className="w-6 h-6 stroke-[2.5]" />
              )}
              <h3 className="font-black tracking-tighter text-lg uppercase">
                {title}
              </h3>
            </div>
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="p-1 border-2 border-black bg-white text-black hover:bg-black hover:text-white transition-colors"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            <div className="border-2 border-black bg-neutral-50 p-4 font-mono text-sm">
              <div className="text-xs uppercase tracking-wider text-neutral-500 font-bold mb-1">Target Document:</div>
              <div className="font-bold text-black break-all text-base">{docTitle}</div>
              {docId && (
                <div className="text-xs text-neutral-500 mt-2">
                  Document ID: <span className="font-semibold text-neutral-700">{docId}</span>
                </div>
              )}
            </div>

            <p className="text-sm font-bold text-neutral-800 leading-relaxed">
              {description}
            </p>

            <div className={`p-3 border-2 font-mono text-xs uppercase tracking-tight flex items-center gap-2 ${
              isDestructive 
                ? 'bg-red-50 border-bauhaus-red text-bauhaus-red' 
                : 'bg-yellow-50 border-black text-black'
            }`}>
              <span className={`font-black px-1.5 py-0.5 text-white ${isDestructive ? 'bg-bauhaus-red' : 'bg-black'}`}>
                MANDATE
              </span>
              <span>Explicit operator authorization required before dispatching Workspace API.</span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="p-4 bg-neutral-100 border-t-4 border-black flex flex-col sm:flex-row gap-3 justify-end">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="px-5 py-2.5 bg-white border-2 border-black text-black font-black uppercase text-xs tracking-wider hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-5 py-2.5 border-2 border-black font-black uppercase text-xs tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 ${
                isDestructive
                  ? 'bg-bauhaus-red text-white hover:bg-red-700'
                  : 'bg-bauhaus-blue text-white hover:bg-blue-800'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin"></div>
                  <span>PROCESSING...</span>
                </>
              ) : (
                <>
                  <Check size={16} className="stroke-[3]" />
                  <span>{confirmLabel || defaultConfirmLabel}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
