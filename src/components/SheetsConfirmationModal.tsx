import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X, Check, Edit3, PlusSquare } from 'lucide-react';

interface SheetsConfirmationModalProps {
  isOpen: boolean;
  title: string;
  sheetTitle: string;
  sheetId?: string;
  description?: string;
  actionType?: 'delete' | 'append' | 'update' | 'rename';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const SheetsConfirmationModal: React.FC<SheetsConfirmationModalProps> = ({
  isOpen,
  title,
  sheetTitle,
  sheetId,
  description = 'This operation will update or modify data in your Google Sheets account. Explicit user permission is required.',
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
      : actionType === 'update'
        ? 'bg-emerald-600 text-white'
        : 'bg-bauhaus-yellow text-black';

  const defaultConfirmLabel = isDestructive
    ? 'CONFIRM PERMANENT REMOVAL'
    : actionType === 'append'
      ? 'CONFIRM APPEND ROW'
      : actionType === 'update'
        ? 'CONFIRM UPDATE CELL'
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
                <div className="p-1.5 bg-black text-white border-2 border-white">
                  <AlertTriangle size={20} className="text-bauhaus-yellow" />
                </div>
              ) : actionType === 'append' ? (
                <div className="p-1.5 bg-black text-white border-2 border-white">
                  <PlusSquare size={20} className="text-white" />
                </div>
              ) : (
                <div className="p-1.5 bg-black text-white border-2 border-white">
                  <Edit3 size={20} className="text-bauhaus-yellow" />
                </div>
              )}
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                {title}
              </h3>
            </div>
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="p-1 bg-black text-white hover:bg-neutral-800 transition-colors cursor-pointer border border-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 space-y-4">
            <div className="border-2 border-black p-4 bg-neutral-50 space-y-2 font-mono text-xs">
              <div className="flex items-start justify-between gap-4 pb-2 border-b border-black/20">
                <span className="font-bold text-neutral-500 uppercase">Target Sheet:</span>
                <span className="font-black text-black text-right max-w-[260px] truncate">
                  {sheetTitle}
                </span>
              </div>
              {sheetId && (
                <div className="flex items-center justify-between text-[11px] text-neutral-600">
                  <span className="font-bold text-neutral-500 uppercase">File ID:</span>
                  <span className="font-mono">{sheetId.slice(0, 16)}...</span>
                </div>
              )}
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-neutral-500 uppercase">Mutation Type:</span>
                <span className="font-black uppercase px-2 py-0.5 bg-black text-white">
                  {actionType.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="text-xs text-neutral-800 font-medium leading-relaxed bg-amber-50 border-2 border-amber-300 p-3">
              <p className="font-bold text-black uppercase text-[11px] mb-1 font-mono">
                Security & Verification Notice:
              </p>
              <p>{description}</p>
            </div>

            {isDestructive && (
              <p className="text-[11px] font-bold text-bauhaus-red font-mono uppercase">
                ⚠️ Warning: Moving this spreadsheet to the trash will remove it from your active Drive view.
              </p>
            )}
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-neutral-100 border-t-4 border-black flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-200 text-black font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-5 py-2 border-2 border-black font-black text-xs uppercase tracking-wider text-white shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer ${
                isDestructive 
                  ? 'bg-bauhaus-red hover:bg-red-700' 
                  : actionType === 'append'
                    ? 'bg-bauhaus-blue hover:bg-blue-800'
                    : 'bg-black hover:bg-neutral-800'
              }`}
            >
              {isLoading ? (
                <span className="animate-pulse">PROCESSING...</span>
              ) : (
                <>
                  <Check size={14} className="stroke-[3]" />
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
