import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckSquare, Trash2, Edit3, PlusSquare, ListPlus, X } from 'lucide-react';

export type TasksActionType =
  | 'createTask'
  | 'updateTask'
  | 'deleteTask'
  | 'clearCompleted'
  | 'createList'
  | 'renameList'
  | 'deleteList';

interface TasksConfirmationModalProps {
  isOpen: boolean;
  title: string;
  targetTitle: string;
  detailsText?: string;
  actionType: TasksActionType;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const TasksConfirmationModal: React.FC<TasksConfirmationModalProps> = ({
  isOpen,
  title,
  targetTitle,
  detailsText,
  actionType,
  confirmLabel,
  cancelLabel = 'CANCEL',
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const isDestructive =
    actionType === 'deleteTask' ||
    actionType === 'deleteList' ||
    actionType === 'clearCompleted';

  const isUpdate = actionType === 'updateTask' || actionType === 'renameList';

  const headerBg = isDestructive
    ? 'bg-bauhaus-red text-white'
    : isUpdate
      ? 'bg-bauhaus-yellow text-black'
      : 'bg-bauhaus-blue text-white';

  const defaultConfirmLabel = (() => {
    switch (actionType) {
      case 'deleteTask':
        return 'CONFIRM DELETE TASK';
      case 'deleteList':
        return 'CONFIRM DELETE LIST';
      case 'clearCompleted':
        return 'CONFIRM CLEAR COMPLETED';
      case 'updateTask':
        return 'CONFIRM TASK UPDATE';
      case 'renameList':
        return 'CONFIRM RENAME LIST';
      case 'createList':
        return 'CONFIRM CREATE LIST';
      case 'createTask':
      default:
        return 'CONFIRM ADD TASK';
    }
  })();

  const renderIcon = () => {
    if (isDestructive) return <Trash2 size={18} className="text-bauhaus-red" />;
    if (isUpdate) return <Edit3 size={18} className="text-bauhaus-yellow" />;
    if (actionType === 'createList') return <ListPlus size={18} className="text-white" />;
    if (actionType === 'createTask') return <PlusSquare size={18} className="text-white" />;
    return <CheckSquare size={18} className="text-white" />;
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
                {actionType.includes('List') || actionType === 'clearCompleted'
                  ? 'TARGET TASK LIST'
                  : 'TARGET TASK'}
              </span>
              <p className="font-black text-base uppercase text-black leading-tight break-words">
                {targetTitle}
              </p>

              {detailsText && (
                <p className="font-mono text-xs text-stone-700 bg-white border border-black p-2.5 whitespace-pre-wrap break-words mt-2">
                  {detailsText}
                </p>
              )}
            </div>

            {isDestructive ? (
              <div className="p-3 bg-red-50 border-2 border-bauhaus-red flex items-start gap-2.5">
                <AlertTriangle size={18} className="text-bauhaus-red flex-shrink-0 mt-0.5" />
                <p className="text-xs font-mono font-bold text-red-900 leading-relaxed">
                  {actionType === 'deleteList'
                    ? 'CRITICAL: Deleting this TaskList permanently removes the list and all tasks inside it from Google Tasks. This cannot be undone.'
                    : actionType === 'clearCompleted'
                      ? 'CRITICAL: All completed tasks in this list will be permanently cleared and hidden/removed from your active list.'
                      : 'CRITICAL: This task will be permanently deleted from Google Tasks. This cannot be undone.'}
                </p>
              </div>
            ) : (
              <p className="text-xs font-mono text-stone-600">
                Please verify and confirm to synchronize this change with your Google Tasks account.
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
              {isLoading ? 'SYNCHRONIZING...' : (confirmLabel || defaultConfirmLabel)}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
