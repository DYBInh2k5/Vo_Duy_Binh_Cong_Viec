import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, MessageSquare, Trash2, Edit3, Send, PlusSquare, X } from 'lucide-react';

export type ChatActionType = 'send' | 'updateMessage' | 'deleteMessage' | 'createSpace' | 'deleteSpace';

interface ChatConfirmationModalProps {
  isOpen: boolean;
  title: string;
  targetName: string;
  previewText?: string;
  actionType: ChatActionType;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ChatConfirmationModal: React.FC<ChatConfirmationModalProps> = ({
  isOpen,
  title,
  targetName,
  previewText,
  actionType,
  confirmLabel,
  cancelLabel = 'CANCEL',
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const isDestructive = actionType === 'deleteMessage' || actionType === 'deleteSpace';
  const isUpdate = actionType === 'updateMessage';

  const headerBg = isDestructive
    ? 'bg-bauhaus-red text-white'
    : isUpdate
      ? 'bg-bauhaus-yellow text-black'
      : 'bg-bauhaus-blue text-white';

  const defaultConfirmLabel = (() => {
    switch (actionType) {
      case 'deleteMessage':
        return 'CONFIRM DELETE MESSAGE';
      case 'deleteSpace':
        return 'CONFIRM DELETE SPACE';
      case 'updateMessage':
        return 'CONFIRM EDIT MESSAGE';
      case 'createSpace':
        return 'CONFIRM CREATE SPACE';
      case 'send':
      default:
        return 'CONFIRM & SEND MESSAGE';
    }
  })();

  const renderIcon = () => {
    if (isDestructive) return <Trash2 size={18} className="text-bauhaus-red" />;
    if (isUpdate) return <Edit3 size={18} className="text-bauhaus-yellow" />;
    if (actionType === 'createSpace') return <PlusSquare size={18} className="text-white" />;
    if (actionType === 'send') return <Send size={18} className="text-white" />;
    return <MessageSquare size={18} className="text-white" />;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 12 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-lg bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden"
        >
          {/* Header */}
          <div className={`p-4 border-b-4 border-black flex items-center justify-between ${headerBg}`}>
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-black text-white border-2 border-white">
                {renderIcon()}
              </div>
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              aria-label="Close confirmation dialog"
              className="p-1 bg-black text-white hover:bg-neutral-800 transition-colors cursor-pointer border border-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6 space-y-4">
            <div className="border-2 border-black p-4 bg-stone-50 space-y-2">
              <span className="text-[10px] font-mono font-black uppercase text-stone-500 block">
                {actionType === 'createSpace' || actionType === 'deleteSpace'
                  ? 'TARGET SPACE'
                  : 'TARGET SPACE / CHANNEL'}
              </span>
              <p className="font-black text-base uppercase text-black leading-tight break-words">
                {targetName}
              </p>

              {previewText && (
                <div className="mt-2 pt-2 border-t border-black/15">
                  <span className="text-[10px] font-mono font-black uppercase text-stone-500 block mb-1">
                    PAYLOAD PREVIEW
                  </span>
                  <p className="font-mono text-xs text-stone-800 bg-white border border-black p-2.5 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                    {previewText}
                  </p>
                </div>
              )}
            </div>

            {isDestructive ? (
              <div className="p-3 bg-red-50 border-2 border-bauhaus-red flex items-start gap-2.5">
                <AlertTriangle size={18} className="text-bauhaus-red flex-shrink-0 mt-0.5" />
                <p className="text-xs font-mono font-bold text-red-900 leading-relaxed">
                  {actionType === 'deleteSpace'
                    ? 'CRITICAL: Deleting this Google Chat space will permanently remove the room and all conversation history for every member. This action cannot be undone.'
                    : 'CRITICAL: This message will be permanently deleted from the Google Chat space. This action cannot be undone.'}
                </p>
              </div>
            ) : (
              <p className="text-xs font-mono text-stone-600">
                Please verify the target space and payload before dispatching this operation to Google Chat.
              </p>
            )}
          </div>

          {/* Footer Controls */}
          <div className="p-4 bg-stone-100 border-t-4 border-black flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="px-4 py-2 border-2 border-black bg-white hover:bg-stone-200 text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-5 py-2 border-2 border-black text-xs font-black uppercase tracking-wider transition-all hard-shadow hover:translate-x-0.5 hover:translate-y-0.5 disabled:opacity-50 cursor-pointer ${
                isDestructive
                  ? 'bg-bauhaus-red text-white hover:bg-black'
                  : isUpdate
                    ? 'bg-bauhaus-yellow text-black hover:bg-black hover:text-white'
                    : 'bg-bauhaus-blue text-white hover:bg-black'
              }`}
            >
              {isLoading ? 'DISPATCHING...' : (confirmLabel || defaultConfirmLabel)}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
