import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Edit3,
  RefreshCw,
  Calendar as CalendarIcon,
  Search,
  ListTodo,
  Lock,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  X,
  ListPlus,
  Eraser
} from 'lucide-react';
import {
  googleSignIn,
  initAuth,
  logout
} from '../lib/firebase';
import {
  listTaskLists,
  createTaskList,
  updateTaskList,
  deleteTaskList,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  clearCompletedTasks,
  GoogleTaskList,
  GoogleTaskItem,
  TasksApiError
} from '../services/tasksService';
import { TasksConfirmationModal, TasksActionType } from './TasksConfirmationModal';

export const GoogleTasksStudio: React.FC = () => {
  // Auth state (In-memory cached token)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data state
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedList, setSelectedList] = useState<GoogleTaskList | null>(null);
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);

  // UI & Filter state
  const [loadingLists, setLoadingLists] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'needsAction' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Task Editor Dialog (Add or Edit Task)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<GoogleTaskItem | null>(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskNotes, setTaskNotes] = useState('');
  const [taskDue, setTaskDue] = useState('');

  // List Editor Dialog (New or Rename List)
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [renamingList, setRenamingList] = useState<GoogleTaskList | null>(null);
  const [listTitleInput, setListTitleInput] = useState('');

  // Mandatory Confirmation Dialog state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    targetTitle: string;
    detailsText?: string;
    actionType: TasksActionType;
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    targetTitle: '',
    actionType: 'createTask',
    onConfirm: async () => {},
  });
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleError = (err: unknown) => {
    if (err instanceof TasksApiError) {
      setErrorMsg(err.message);
      if (err.status === 401) {
        setNeedsAuth(true);
      }
    } else if (err instanceof Error) {
      setErrorMsg(err.message);
    } else {
      setErrorMsg('An unexpected error occurred communicating with Google Tasks.');
    }
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const res = await googleSignIn('tasks');
      if (res && res.accessToken) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        setNeedsAuth(false);
        notifySuccess('Connected to Google Tasks API.');
      } else {
        setNeedsAuth(true);
        setErrorMsg('OAuth access token was not granted. Please retry sign-in.');
      }
    } catch (err) {
      handleError(err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setTaskLists([]);
    setSelectedList(null);
    setTasks([]);
    setNeedsAuth(true);
  };

  const fetchTaskLists = useCallback(async () => {
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }
    setLoadingLists(true);
    setErrorMsg(null);
    try {
      const lists = await listTaskLists(accessToken);
      setTaskLists(lists);
      if (lists.length > 0 && !selectedList) {
        setSelectedList(lists[0]);
      } else if (selectedList) {
        const match = lists.find(l => l.id === selectedList.id);
        setSelectedList(match || lists[0] || null);
      }
    } catch (err) {
      handleError(err);
    } finally {
      setLoadingLists(false);
    }
  }, [accessToken, selectedList]);

  const fetchTasksForList = useCallback(async (listId: string) => {
    if (!accessToken) return;
    setLoadingTasks(true);
    setErrorMsg(null);
    try {
      const items = await listTasks(accessToken, listId, true);
      setTasks(items);
    } catch (err) {
      handleError(err);
    } finally {
      setLoadingTasks(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken && !needsAuth) {
      fetchTaskLists();
    }
  }, [accessToken, needsAuth]);

  useEffect(() => {
    if (accessToken && selectedList) {
      fetchTasksForList(selectedList.id);
    }
  }, [accessToken, selectedList?.id]);

  // Filtered tasks & stats
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (q) {
        const inTitle = (t.title || '').toLowerCase().includes(q);
        const inNotes = (t.notes || '').toLowerCase().includes(q);
        return inTitle || inNotes;
      }
      return true;
    });
  }, [tasks, statusFilter, searchQuery]);

  const activeCount = useMemo(
    () => tasks.filter(t => t.status === 'needsAction').length,
    [tasks]
  );
  const completedCount = useMemo(
    () => tasks.filter(t => t.status === 'completed').length,
    [tasks]
  );

  const openCreateTaskModal = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskNotes('');
    setTaskDue('');
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: GoogleTaskItem) => {
    setEditingTask(task);
    setTaskTitle(task.title || '');
    setTaskNotes(task.notes || '');
    setTaskDue(task.due ? task.due.split('T')[0] : '');
    setIsTaskModalOpen(true);
  };

  // Trigger Create or Update Task (with mandatory confirmation dialog)
  const submitTaskForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedList || !accessToken) return;

    const cleanTitle = taskTitle.trim();
    const cleanNotes = taskNotes.trim();
    const isoDue = taskDue ? `${taskDue}T00:00:00.000Z` : undefined;
    const listTarget = selectedList;

    if (editingTask) {
      const targetTask = editingTask;
      setConfirmModal({
        isOpen: true,
        title: 'CONFIRM TASK UPDATE',
        targetTitle: cleanTitle,
        detailsText: `List: ${listTarget.title}${cleanNotes ? `\nNotes: ${cleanNotes}` : ''}${taskDue ? `\nDue: ${taskDue}` : ''}`,
        actionType: 'updateTask',
        onConfirm: async () => {
          setIsConfirmLoading(true);
          try {
            await updateTask(accessToken, listTarget.id, targetTask.id, {
              title: cleanTitle,
              notes: cleanNotes,
              due: isoDue ?? null,
            });
            setIsTaskModalOpen(false);
            setEditingTask(null);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            notifySuccess(`Updated task "${cleanTitle}".`);
            await fetchTasksForList(listTarget.id);
          } catch (err) {
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            handleError(err);
          } finally {
            setIsConfirmLoading(false);
          }
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: 'CONFIRM NEW GOOGLE TASK',
        targetTitle: cleanTitle,
        detailsText: `List: ${listTarget.title}${cleanNotes ? `\nNotes: ${cleanNotes}` : ''}${taskDue ? `\nDue: ${taskDue}` : ''}`,
        actionType: 'createTask',
        onConfirm: async () => {
          setIsConfirmLoading(true);
          try {
            await createTask(accessToken, listTarget.id, {
              title: cleanTitle,
              notes: cleanNotes,
              due: isoDue,
            });
            setIsTaskModalOpen(false);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            notifySuccess(`Added task "${cleanTitle}" to ${listTarget.title}.`);
            await fetchTasksForList(listTarget.id);
          } catch (err) {
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            handleError(err);
          } finally {
            setIsConfirmLoading(false);
          }
        },
      });
    }
  };

  // Toggle status (needsAction <-> completed) with mandatory confirmation
  const requestToggleStatus = (task: GoogleTaskItem) => {
    if (!selectedList || !accessToken) return;
    const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
    const listTarget = selectedList;

    setConfirmModal({
      isOpen: true,
      title: nextStatus === 'completed' ? 'MARK TASK AS COMPLETED' : 'REOPEN TASK',
      targetTitle: task.title,
      detailsText: `List: ${listTarget.title}\nNew Status: ${nextStatus === 'completed' ? 'COMPLETED' : 'NEEDS ACTION'}`,
      actionType: 'updateTask',
      confirmLabel: nextStatus === 'completed' ? 'MARK COMPLETED' : 'REOPEN TASK',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await updateTask(accessToken, listTarget.id, task.id, {
            status: nextStatus,
            completed: nextStatus === 'completed' ? new Date().toISOString() : null,
          });
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(
            nextStatus === 'completed'
              ? `Completed "${task.title}".`
              : `Reopened "${task.title}".`
          );
          await fetchTasksForList(listTarget.id);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Delete task with mandatory confirmation
  const requestDeleteTask = (task: GoogleTaskItem) => {
    if (!selectedList || !accessToken) return;
    const listTarget = selectedList;

    setConfirmModal({
      isOpen: true,
      title: 'DELETE GOOGLE TASK',
      targetTitle: task.title,
      detailsText: `List: ${listTarget.title}${task.notes ? `\nNotes: ${task.notes}` : ''}`,
      actionType: 'deleteTask',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteTask(accessToken, listTarget.id, task.id);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(`Deleted "${task.title}".`);
          await fetchTasksForList(listTarget.id);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Clear completed tasks with mandatory confirmation
  const requestClearCompleted = () => {
    if (!selectedList || !accessToken || completedCount === 0) return;
    const listTarget = selectedList;

    setConfirmModal({
      isOpen: true,
      title: 'CLEAR COMPLETED TASKS',
      targetTitle: listTarget.title,
      detailsText: `${completedCount} completed task(s) in this list will be cleared.`,
      actionType: 'clearCompleted',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await clearCompletedTasks(accessToken, listTarget.id);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(`Cleared completed tasks in "${listTarget.title}".`);
          await fetchTasksForList(listTarget.id);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Create or Rename TaskList with mandatory confirmation
  const submitListForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listTitleInput.trim() || !accessToken) return;
    const cleanTitle = listTitleInput.trim();

    if (renamingList) {
      const listTarget = renamingList;
      setConfirmModal({
        isOpen: true,
        title: 'RENAME TASK LIST',
        targetTitle: `${listTarget.title} -> ${cleanTitle}`,
        actionType: 'renameList',
        onConfirm: async () => {
          setIsConfirmLoading(true);
          try {
            await updateTaskList(accessToken, listTarget.id, cleanTitle);
            setIsListModalOpen(false);
            setRenamingList(null);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            notifySuccess(`Renamed list to "${cleanTitle}".`);
            await fetchTaskLists();
          } catch (err) {
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            handleError(err);
          } finally {
            setIsConfirmLoading(false);
          }
        },
      });
    } else {
      setConfirmModal({
        isOpen: true,
        title: 'CREATE NEW TASK LIST',
        targetTitle: cleanTitle,
        actionType: 'createList',
        onConfirm: async () => {
          setIsConfirmLoading(true);
          try {
            const created = await createTaskList(accessToken, cleanTitle);
            setIsListModalOpen(false);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            notifySuccess(`Created list "${created.title}".`);
            await fetchTaskLists();
            setSelectedList(created);
          } catch (err) {
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
            handleError(err);
          } finally {
            setIsConfirmLoading(false);
          }
        },
      });
    }
  };

  // Delete TaskList with mandatory confirmation
  const requestDeleteList = (list: GoogleTaskList) => {
    if (!accessToken) return;
    setConfirmModal({
      isOpen: true,
      title: 'DELETE TASK LIST',
      targetTitle: list.title,
      detailsText: `List ID: ${list.id}`,
      actionType: 'deleteList',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteTaskList(accessToken, list.id);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(`Deleted TaskList "${list.title}".`);
          if (selectedList?.id === list.id) {
            setSelectedList(null);
            setTasks([]);
          }
          await fetchTaskLists();
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  const formatDueDate = (dueIso?: string) => {
    if (!dueIso) return null;
    try {
      const dateStr = dueIso.split('T')[0];
      const [y, m, d] = dateStr.split('-').map(Number);
      const dueDate = new Date(y, m - 1, d);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const isOverdue = dueDate < today;
      return {
        label: dueDate.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        isOverdue,
      };
    } catch {
      return { label: dueIso, isOverdue: false };
    }
  };

  return (
    <div className="space-y-6">
      {/* Toasts */}
      {successMsg && (
        <div className="border-4 border-black bg-emerald-100 p-4 flex items-center justify-between gap-3 hard-shadow font-mono text-xs font-bold text-emerald-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-700 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="p-1 hover:bg-black/10">
            <X size={14} />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="border-4 border-bauhaus-red bg-red-50 p-4 flex items-start justify-between gap-3 hard-shadow font-mono text-xs font-bold text-red-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-bauhaus-red shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="p-1 hover:bg-red-200">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Auth Gate */}
      {needsAuth || !accessToken ? (
        <div className="border-4 border-black bg-white p-8 sm:p-12 hard-shadow-lg text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-bauhaus-yellow text-black border-4 border-black flex items-center justify-center hard-shadow">
            <Lock size={28} />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              CONNECT GOOGLE TASKS
            </h2>
            <p className="font-mono text-xs sm:text-sm text-stone-600 leading-relaxed">
              Sign in with Google to load your TaskLists, track due dates, create and edit action items, and manage sprint checklists with explicit confirmation gates.
            </p>
          </div>

          <div className="flex justify-center pt-2">
            {/* Official Sign in with Google button */}
            <button
              type="button"
              onClick={handleSignIn}
              disabled={isLoggingIn}
              className="gsi-material-button inline-flex items-center gap-3 px-6 py-3 bg-white border-2 border-black rounded-sm shadow-[4px_4px_0px_0px_#000000] hover:bg-stone-50 active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <div className="gsi-material-button-icon w-5 h-5 shrink-0">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  <path fill="none" d="M0 0h48v48H0z" />
                </svg>
              </div>
              <span className="gsi-material-button-contents font-sans font-bold text-sm text-stone-800">
                {isLoggingIn ? 'Connecting to Google...' : 'Sign in with Google'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        /* Main Tasks Studio */
        <div className="border-4 border-black bg-white hard-shadow-lg overflow-hidden">
          {/* Top Account Bar */}
          <div className="bg-black text-white px-5 py-3.5 border-b-4 border-black flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-bauhaus-red text-white border-2 border-white flex items-center justify-center font-black text-xs">
                {user?.displayName?.[0] || user?.email?.[0] || 'T'}
              </div>
              <div>
                <p className="font-mono text-xs font-black uppercase">
                  {user?.displayName || 'Google Tasks User'}
                </p>
                <p className="font-mono text-[10px] text-stone-400">
                  {user?.email || 'Authenticated Session'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchTaskLists}
                disabled={loadingLists}
                className="px-3 py-1.5 bg-white text-black border-2 border-white font-mono text-xs font-black uppercase hover:bg-bauhaus-yellow transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={13} className={loadingLists ? 'animate-spin' : ''} />
                <span>Sync Lists</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRenamingList(null);
                  setListTitleInput('');
                  setIsListModalOpen(true);
                }}
                className="px-3 py-1.5 bg-bauhaus-blue text-white border-2 border-white font-mono text-xs font-black uppercase hover:bg-bauhaus-red transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ListPlus size={14} />
                <span>New List</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3 py-1.5 bg-stone-800 text-white border-2 border-stone-600 font-mono text-xs font-black uppercase hover:bg-bauhaus-red hover:border-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut size={13} />
                <span>Disconnect</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
            {/* Left Sidebar: TaskLists */}
            <aside className="lg:col-span-4 border-b-4 lg:border-b-0 lg:border-r-4 border-black bg-stone-50 flex flex-col">
              <div className="px-4 py-3 border-b-2 border-black bg-stone-200 flex items-center justify-between font-mono text-xs font-black uppercase">
                <span className="flex items-center gap-2">
                  <ListTodo size={15} />
                  TASK LISTS
                </span>
                <span>{taskLists.length}</span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y-2 divide-black/15">
                {loadingLists && taskLists.length === 0 ? (
                  <div className="p-6 text-center font-mono text-xs text-stone-500 uppercase">
                    Loading task lists...
                  </div>
                ) : taskLists.length === 0 ? (
                  <div className="p-6 text-center font-mono text-xs text-stone-500 uppercase">
                    No TaskLists found. Create one above.
                  </div>
                ) : (
                  taskLists.map((list) => {
                    const isActive = selectedList?.id === list.id;
                    return (
                      <div
                        key={list.id}
                        onClick={() => setSelectedList(list)}
                        className={`p-4 cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                          isActive
                            ? 'bg-bauhaus-yellow text-black'
                            : 'bg-white hover:bg-stone-100 text-black'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-black text-sm uppercase truncate">
                            {list.title}
                          </p>
                          <p className="font-mono text-[10px] text-stone-600 truncate">
                            ID: {list.id}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenamingList(list);
                              setListTitleInput(list.title);
                              setIsListModalOpen(true);
                            }}
                            title="Rename List"
                            className="p-1.5 border border-black bg-white hover:bg-bauhaus-blue hover:text-white transition-colors cursor-pointer"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              requestDeleteList(list);
                            }}
                            title="Delete List"
                            className="p-1.5 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Column: Active List Tasks */}
            <section className="lg:col-span-8 flex flex-col bg-white">
              {selectedList ? (
                <>
                  {/* List Header + Controls */}
                  <div className="p-5 border-b-4 border-black bg-stone-50 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-black text-2xl uppercase tracking-tight">
                          {selectedList.title}
                        </h3>
                        <div className="flex items-center gap-3 font-mono text-[11px] font-bold mt-1">
                          <span className="text-bauhaus-blue uppercase">
                            {activeCount} ACTIVE
                          </span>
                          <span className="text-stone-400">/</span>
                          <span className="text-emerald-700 uppercase">
                            {completedCount} COMPLETED
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fetchTasksForList(selectedList.id)}
                          disabled={loadingTasks}
                          className="px-3 py-2 border-2 border-black bg-white hover:bg-stone-100 font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw size={13} className={loadingTasks ? 'animate-spin' : ''} />
                          <span>Refresh</span>
                        </button>
                        {completedCount > 0 && (
                          <button
                            type="button"
                            onClick={requestClearCompleted}
                            className="px-3 py-2 border-2 border-black bg-white hover:bg-bauhaus-red hover:text-white font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Eraser size={13} />
                            <span>Clear Completed</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={openCreateTaskModal}
                          className="px-4 py-2 border-2 border-black bg-bauhaus-blue text-white hover:bg-black font-mono text-xs font-black uppercase flex items-center gap-1.5 hard-shadow cursor-pointer transition-colors"
                        >
                          <Plus size={14} />
                          <span>Add Task</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter Tabs + Search */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="grid grid-cols-3 border-2 border-black bg-white shrink-0">
                        {(['all', 'needsAction', 'completed'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setStatusFilter(tab)}
                            className={`px-3 py-1.5 font-mono text-[11px] font-black uppercase border-r last:border-r-0 border-black cursor-pointer transition-colors ${
                              statusFilter === tab
                                ? 'bg-black text-white'
                                : 'bg-white hover:bg-stone-100 text-black'
                            }`}
                          >
                            {tab === 'all' ? 'All' : tab === 'needsAction' ? 'Active' : 'Done'}
                          </button>
                        ))}
                      </div>

                      <div className="relative flex-1">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search tasks by title or notes..."
                          className="w-full pl-9 pr-3 py-1.5 border-2 border-black font-mono text-xs bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tasks List Body */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-bauhaus-off-white max-h-[480px]">
                    {loadingTasks && tasks.length === 0 ? (
                      <div className="py-12 text-center font-mono text-xs uppercase text-stone-500">
                        Fetching tasks...
                      </div>
                    ) : filteredTasks.length === 0 ? (
                      <div className="py-12 text-center border-2 border-dashed border-black bg-white p-6 space-y-3">
                        <p className="font-mono text-xs font-bold uppercase text-stone-600">
                          No tasks match the current filter.
                        </p>
                        <button
                          type="button"
                          onClick={openCreateTaskModal}
                          className="px-4 py-2 border-2 border-black bg-bauhaus-yellow text-black font-mono text-xs font-black uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
                        >
                          + Create First Task
                        </button>
                      </div>
                    ) : (
                      filteredTasks.map((task) => {
                        const isDone = task.status === 'completed';
                        const dueMeta = formatDueDate(task.due);

                        return (
                          <div
                            key={task.id}
                            className={`border-2 border-black p-4 hard-shadow flex items-start gap-3 transition-colors ${
                              isDone ? 'bg-stone-100 opacity-80' : 'bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => requestToggleStatus(task)}
                              title={isDone ? 'Mark as Needs Action' : 'Mark as Completed'}
                              className="mt-0.5 text-black hover:text-bauhaus-blue cursor-pointer shrink-0"
                            >
                              {isDone ? (
                                <CheckSquare size={20} className="text-emerald-700" />
                              ) : (
                                <Square size={20} />
                              )}
                            </button>

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4
                                  className={`font-black text-base uppercase leading-snug ${
                                    isDone ? 'line-through text-stone-500' : 'text-black'
                                  }`}
                                >
                                  {task.title}
                                </h4>
                                <span
                                  className={`font-mono text-[9px] font-black uppercase px-1.5 py-0.5 border border-black ${
                                    isDone
                                      ? 'bg-emerald-200 text-emerald-950'
                                      : 'bg-bauhaus-yellow text-black'
                                  }`}
                                >
                                  {isDone ? 'COMPLETED' : 'NEEDS ACTION'}
                                </span>
                              </div>

                              {task.notes && (
                                <p className="font-mono text-xs text-stone-700 whitespace-pre-wrap break-words">
                                  {task.notes}
                                </p>
                              )}

                              {dueMeta && (
                                <div
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 border border-black font-mono text-[10px] font-black uppercase ${
                                    dueMeta.isOverdue && !isDone
                                      ? 'bg-bauhaus-red text-white'
                                      : 'bg-stone-100 text-black'
                                  }`}
                                >
                                  <CalendarIcon size={11} />
                                  <span>
                                    Due: {dueMeta.label}
                                    {dueMeta.isOverdue && !isDone ? ' (OVERDUE)' : ''}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditTaskModal(task)}
                                title="Edit Task"
                                className="p-1.5 border border-black bg-white hover:bg-bauhaus-yellow transition-colors cursor-pointer"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => requestDeleteTask(task)}
                                title="Delete Task"
                                className="p-1.5 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3 bg-stone-50">
                  <ListTodo size={40} className="text-stone-400" />
                  <p className="font-mono text-sm font-black uppercase text-stone-600">
                    Select a TaskList from the left panel or create a new list.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Add / Edit Task Modal */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden">
            <div className="p-4 bg-bauhaus-blue text-white border-b-4 border-black flex items-center justify-between">
              <h3 className="font-mono text-sm font-black uppercase">
                {editingTask ? 'EDIT GOOGLE TASK' : 'NEW GOOGLE TASK'}
              </h3>
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1 bg-black text-white border border-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitTaskForm} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g., Finalize Sprint 4 Milestones"
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  Notes / Details
                </label>
                <textarea
                  rows={3}
                  value={taskNotes}
                  onChange={(e) => setTaskNotes(e.target.value)}
                  placeholder="Checklist items or context..."
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={taskDue}
                  onChange={(e) => setTaskDue(e.target.value)}
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white font-mono text-xs font-black uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 border-2 border-black bg-bauhaus-yellow text-black font-mono text-xs font-black uppercase hover:bg-black hover:text-white transition-colors hard-shadow cursor-pointer"
                >
                  {editingTask ? 'Review & Update' : 'Review & Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Rename TaskList Modal */}
      {isListModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden">
            <div className="p-4 bg-black text-white border-b-4 border-black flex items-center justify-between">
              <h3 className="font-mono text-sm font-black uppercase">
                {renamingList ? 'RENAME TASK LIST' : 'NEW TASK LIST'}
              </h3>
              <button
                type="button"
                onClick={() => setIsListModalOpen(false)}
                className="p-1 bg-white text-black border border-black cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={submitListForm} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  List Title *
                </label>
                <input
                  type="text"
                  required
                  value={listTitleInput}
                  onChange={(e) => setListTitleInput(e.target.value)}
                  placeholder="e.g., Reputyze Asia Deliverables"
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsListModalOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white font-mono text-xs font-black uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 border-2 border-black bg-bauhaus-yellow text-black font-mono text-xs font-black uppercase hover:bg-black hover:text-white transition-colors hard-shadow cursor-pointer"
                >
                  {renamingList ? 'Review & Rename' : 'Review & Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory Confirmation Modal */}
      <TasksConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        targetTitle={confirmModal.targetTitle}
        detailsText={confirmModal.detailsText}
        actionType={confirmModal.actionType}
        confirmLabel={confirmModal.confirmLabel}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        isLoading={isConfirmLoading}
      />
    </div>
  );
};
