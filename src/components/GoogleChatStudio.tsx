import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  MessageSquare,
  Send,
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
  Users,
  Search,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Hash,
  User,
  Lock,
  LogOut,
  SmilePlus,
  CornerDownRight,
  X,
  Info
} from 'lucide-react';
import {
  googleSignIn,
  initAuth,
  logout
} from '../lib/firebase';
import {
  listSpaces,
  createSpace,
  deleteSpace,
  listMessages,
  sendMessage,
  updateMessage,
  deleteMessage,
  listMembers,
  addReaction,
  ChatSpace,
  ChatMessage,
  ChatMember,
  ChatApiError,
  CHAT_CONSOLE_CONFIG_URL,
  CHAT_PROJECT_ID
} from '../services/chatService';
import { ChatConfirmationModal, ChatActionType } from './ChatConfirmationModal';

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '🚀', '✅'];

export const GoogleChatStudio: React.FC = () => {
  // Auth state (In-memory cached token)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data state
  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ChatSpace | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [members, setMembers] = useState<ChatMember[]>([]);
  const [showMembers, setShowMembers] = useState(false);

  // Loading & Error states
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{
    message: string;
    code?: ChatApiError['code'];
    consoleUrl?: string;
  } | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search & Compose state
  const [spaceFilter, setSpaceFilter] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [replyThread, setReplyThread] = useState<{ name: string; preview: string } | null>(null);
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [editMessageText, setEditMessageText] = useState('');

  // Create Space modal
  const [isCreateSpaceOpen, setIsCreateSpaceOpen] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');

  // Mandatory User Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    targetName: string;
    previewText?: string;
    actionType: ChatActionType;
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    targetName: '',
    actionType: 'send',
    onConfirm: async () => {},
  });
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleApiError = (err: unknown) => {
    if (err instanceof ChatApiError) {
      setErrorInfo({
        message: err.message,
        code: err.code,
        consoleUrl: err.consoleUrl,
      });
      if (err.code === 'UNAUTHORIZED') {
        setNeedsAuth(true);
      }
    } else if (err instanceof Error) {
      setErrorInfo({ message: err.message, code: 'API_ERROR' });
    } else {
      setErrorInfo({ message: 'Unknown Google Chat error occurred.', code: 'API_ERROR' });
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
    setErrorInfo(null);
    try {
      const res = await googleSignIn(true);
      if (res && res.accessToken) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        setNeedsAuth(false);
        notifySuccess('Authenticated with Google Workspace Chat.');
      } else {
        setNeedsAuth(true);
        setErrorInfo({
          message: 'Access token was not returned by Google Sign-In. Please retry.',
          code: 'UNAUTHORIZED',
        });
      }
    } catch (err: any) {
      handleApiError(err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setSpaces([]);
    setSelectedSpace(null);
    setMessages([]);
    setMembers([]);
    setNeedsAuth(true);
  };

  const fetchSpaces = useCallback(async () => {
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }
    setLoadingSpaces(true);
    setErrorInfo(null);
    try {
      const list = await listSpaces(accessToken);
      setSpaces(list);
      if (list.length > 0 && !selectedSpace) {
        setSelectedSpace(list[0]);
      } else if (selectedSpace) {
        const updated = list.find(s => s.name === selectedSpace.name);
        if (updated) setSelectedSpace(updated);
      }
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoadingSpaces(false);
    }
  }, [accessToken, selectedSpace]);

  const fetchSpaceDetails = useCallback(async (space: ChatSpace) => {
    if (!accessToken) return;
    setLoadingMessages(true);
    setErrorInfo(null);
    try {
      const [msgs, mbrs] = await Promise.all([
        listMessages(accessToken, space.name),
        listMembers(accessToken, space.name).catch(() => []),
      ]);
      setMessages(msgs);
      setMembers(mbrs);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoadingMessages(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken && !needsAuth) {
      fetchSpaces();
    }
  }, [accessToken, needsAuth]);

  useEffect(() => {
    if (accessToken && selectedSpace) {
      fetchSpaceDetails(selectedSpace);
    }
  }, [accessToken, selectedSpace?.name]);

  const filteredSpaces = useMemo(() => {
    const q = spaceFilter.trim().toLowerCase();
    if (!q) return spaces;
    return spaces.filter(
      s =>
        (s.displayName || '').toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.spaceType || s.type || '').toLowerCase().includes(q)
    );
  }, [spaces, spaceFilter]);

  const getSpaceLabel = (space: ChatSpace) => {
    if (space.displayName) return space.displayName;
    if (space.spaceType === 'DIRECT_MESSAGE' || space.type === 'DM') {
      return `Direct Message (${space.name.split('/').pop()})`;
    }
    return space.name;
  };

  // Trigger Send Message (with mandatory confirmation modal)
  const requestSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpace || !messageInput.trim() || !accessToken) return;

    const textToSend = messageInput.trim();
    const spaceTarget = selectedSpace;
    const threadTarget = replyThread?.name;

    setConfirmModal({
      isOpen: true,
      title: 'CONFIRM MESSAGE DISPATCH',
      targetName: getSpaceLabel(spaceTarget),
      previewText: textToSend,
      actionType: 'send',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await sendMessage(accessToken, spaceTarget.name, textToSend, threadTarget);
          setMessageInput('');
          setReplyThread(null);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess('Message dispatched to Google Chat.');
          await fetchSpaceDetails(spaceTarget);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleApiError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Trigger Update Message (with mandatory confirmation modal)
  const requestUpdateMessage = (msg: ChatMessage) => {
    if (!editMessageText.trim() || !accessToken || !selectedSpace) return;
    const updatedText = editMessageText.trim();
    const spaceTarget = selectedSpace;

    setConfirmModal({
      isOpen: true,
      title: 'CONFIRM MESSAGE EDIT',
      targetName: getSpaceLabel(spaceTarget),
      previewText: updatedText,
      actionType: 'updateMessage',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await updateMessage(accessToken, msg.name, updatedText);
          setEditingMessage(null);
          setEditMessageText('');
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess('Message updated.');
          await fetchSpaceDetails(spaceTarget);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleApiError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Trigger Delete Message (with mandatory confirmation modal)
  const requestDeleteMessage = (msg: ChatMessage) => {
    if (!accessToken || !selectedSpace) return;
    const spaceTarget = selectedSpace;

    setConfirmModal({
      isOpen: true,
      title: 'DELETE CHAT MESSAGE',
      targetName: getSpaceLabel(spaceTarget),
      previewText: msg.text || '[Attachment / Card Message]',
      actionType: 'deleteMessage',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteMessage(accessToken, msg.name);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess('Message deleted permanently.');
          await fetchSpaceDetails(spaceTarget);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleApiError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Trigger Create Space (with mandatory confirmation modal)
  const requestCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceName.trim() || !accessToken) return;
    const nameCopy = newSpaceName.trim();
    const descCopy = newSpaceDesc.trim();

    setConfirmModal({
      isOpen: true,
      title: 'CREATE GOOGLE CHAT SPACE',
      targetName: nameCopy,
      previewText: descCopy || 'New Workspace Collaboration Space',
      actionType: 'createSpace',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          const created = await createSpace(accessToken, nameCopy, descCopy);
          setNewSpaceName('');
          setNewSpaceDesc('');
          setIsCreateSpaceOpen(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(`Space "${created.displayName || nameCopy}" created.`);
          await fetchSpaces();
          setSelectedSpace(created);
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleApiError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  // Trigger Delete Space (with mandatory confirmation modal)
  const requestDeleteSpace = (space: ChatSpace) => {
    if (!accessToken) return;
    setConfirmModal({
      isOpen: true,
      title: 'DELETE GOOGLE CHAT SPACE',
      targetName: getSpaceLabel(space),
      previewText: `Resource ID: ${space.name}`,
      actionType: 'deleteSpace',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteSpace(accessToken, space.name);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          notifySuccess(`Space "${getSpaceLabel(space)}" deleted.`);
          if (selectedSpace?.name === space.name) {
            setSelectedSpace(null);
            setMessages([]);
            setMembers([]);
          }
          await fetchSpaces();
        } catch (err) {
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
          handleApiError(err);
        } finally {
          setIsConfirmLoading(false);
        }
      },
    });
  };

  const handleQuickReaction = async (msg: ChatMessage, emoji: string) => {
    if (!accessToken || !selectedSpace) return;
    try {
      await addReaction(accessToken, msg.name, emoji);
      await fetchSpaceDetails(selectedSpace);
    } catch (err) {
      handleApiError(err);
    }
  };

  const formatTimestamp = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Prerequisites Notice Banner (Required by Google Chat API Guidelines) */}
      <div className="border-4 border-black bg-yellow-50 p-5 hard-shadow">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs font-black uppercase text-black">
              <Info size={16} className="text-bauhaus-red shrink-0" />
              <span>GOOGLE CHAT API PREREQUISITES (WORKSPACE ACCOUNT & APP CONFIG)</span>
            </div>
            <ul className="text-xs font-mono text-stone-800 space-y-1.5 list-disc pl-5">
              <li>
                <strong>Business / Enterprise Google Workspace Account Required:</strong> Google Chat API user authentication is supported only for Google Workspace Business/Enterprise accounts. Consumer <code className="bg-white border border-black px-1">@gmail.com</code> accounts cannot access <code className="bg-white border border-black px-1">chat.googleapis.com</code>.
              </li>
              <li>
                <strong>One-Time Cloud Console App Configuration:</strong> Before calling Chat endpoints, configure the Chat App info (App name, Avatar URL, Description) in Google Cloud Console for project <code className="bg-white border border-black px-1">{CHAT_PROJECT_ID}</code>.
              </li>
            </ul>
          </div>
          <a
            href={CHAT_CONSOLE_CONFIG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 bg-black text-white border-2 border-black font-mono text-xs font-black uppercase hover:bg-bauhaus-blue transition-colors hard-shadow"
          >
            <span>Configure Chat App</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Status Toasts */}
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

      {/* Detailed API / Setup Error Banner */}
      {errorInfo && (
        <div className="border-4 border-bauhaus-red bg-red-50 p-5 hard-shadow space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-bauhaus-red shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h4 className="font-mono text-xs font-black uppercase text-bauhaus-red">
                  {errorInfo.code === 'CHAT_APP_NOT_CONFIGURED'
                    ? 'HTTP 404 // GOOGLE CHAT APP NOT CONFIGURED IN CLOUD CONSOLE'
                    : errorInfo.code === 'WORKSPACE_REQUIRED'
                      ? 'HTTP 403 // GOOGLE WORKSPACE ACCOUNT OR PERMISSION REQUIRED'
                      : 'GOOGLE CHAT API ERROR'}
                </h4>
                <p className="font-mono text-xs font-bold text-red-950 leading-relaxed">
                  {errorInfo.message}
                </p>
                {errorInfo.code === 'CHAT_APP_NOT_CONFIGURED' && (
                  <p className="font-mono text-xs text-red-900">
                    To enable Google Chat API calls, open the Google Chat API Configuration page in Google Cloud Console, fill in the App Name, Avatar URL, and Description, save it, and then retry.
                  </p>
                )}
              </div>
            </div>
            <button onClick={() => setErrorInfo(null)} className="p-1 hover:bg-red-200 text-red-900">
              <X size={16} />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {(errorInfo.consoleUrl || errorInfo.code === 'CHAT_APP_NOT_CONFIGURED') && (
              <a
                href={errorInfo.consoleUrl || CHAT_CONSOLE_CONFIG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-bauhaus-red text-white border-2 border-black font-mono text-xs font-black uppercase hover:bg-black transition-colors"
              >
                <span>Open Google Chat Configuration in Console</span>
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              onClick={fetchSpaces}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black border-2 border-black font-mono text-xs font-black uppercase hover:bg-bauhaus-yellow transition-colors cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* Authentication Gate (Sign in with Google button) */}
      {needsAuth || !accessToken ? (
        <div className="border-4 border-black bg-white p-8 sm:p-12 hard-shadow-lg text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-bauhaus-blue text-white border-4 border-black flex items-center justify-center hard-shadow">
            <Lock size={28} />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              CONNECT GOOGLE WORKSPACE CHAT
            </h2>
            <p className="font-mono text-xs sm:text-sm text-stone-600 leading-relaxed">
              Authenticate with your Google Workspace account to inspect Chat spaces, read message threads, add emoji reactions, and dispatch messages with strict confirmation dialogs.
            </p>
          </div>

          <div className="flex justify-center pt-2">
            {/* Official Sign in with Google button styling */}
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
        /* Main Google Chat Studio Workspace */
        <div className="border-4 border-black bg-white hard-shadow-lg overflow-hidden">
          {/* Top Account & Action Bar */}
          <div className="bg-black text-white px-5 py-3.5 border-b-4 border-black flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-bauhaus-yellow text-black border-2 border-white flex items-center justify-center font-black text-xs">
                {user?.displayName?.[0] || user?.email?.[0] || 'G'}
              </div>
              <div>
                <p className="font-mono text-xs font-black uppercase">
                  {user?.displayName || 'Workspace User'}
                </p>
                <p className="font-mono text-[10px] text-stone-400">
                  {user?.email || 'Authenticated Session'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchSpaces}
                disabled={loadingSpaces}
                className="px-3 py-1.5 bg-white text-black border-2 border-white font-mono text-xs font-black uppercase hover:bg-bauhaus-yellow transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={13} className={loadingSpaces ? 'animate-spin' : ''} />
                <span>Sync Spaces</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreateSpaceOpen(true)}
                className="px-3 py-1.5 bg-bauhaus-blue text-white border-2 border-white font-mono text-xs font-black uppercase hover:bg-bauhaus-red transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                <span>New Space</span>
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

          {/* 2-Column Chat Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
            {/* Left Column: Spaces List */}
            <aside className="lg:col-span-4 border-b-4 lg:border-b-0 lg:border-r-4 border-black bg-stone-50 flex flex-col">
              <div className="p-3 border-b-2 border-black bg-white">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
                  <input
                    type="text"
                    value={spaceFilter}
                    onChange={(e) => setSpaceFilter(e.target.value)}
                    placeholder="Filter spaces or DMs..."
                    className="w-full pl-9 pr-3 py-2 border-2 border-black font-mono text-xs bg-stone-50 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="px-4 py-2 border-b-2 border-black bg-stone-200 flex items-center justify-between font-mono text-[10px] font-black uppercase">
                <span>SPACES & CHANNELS</span>
                <span>{filteredSpaces.length} FOUND</span>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[420px] lg:max-h-[540px] divide-y-2 divide-black/15">
                {loadingSpaces && spaces.length === 0 ? (
                  <div className="p-6 text-center font-mono text-xs text-stone-500 uppercase">
                    Loading Google Chat spaces...
                  </div>
                ) : filteredSpaces.length === 0 ? (
                  <div className="p-6 text-center font-mono text-xs text-stone-500 space-y-2">
                    <p className="uppercase font-bold">No spaces loaded.</p>
                    <p>Ensure you are signed in with a Google Workspace account and the Chat app is configured.</p>
                  </div>
                ) : (
                  filteredSpaces.map((space) => {
                    const isActive = selectedSpace?.name === space.name;
                    const typeTag = space.spaceType || space.type || 'SPACE';
                    return (
                      <div
                        key={space.name}
                        onClick={() => {
                          setSelectedSpace(space);
                          setShowMembers(false);
                          setReplyThread(null);
                          setEditingMessage(null);
                        }}
                        className={`p-4 cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                          isActive
                            ? 'bg-bauhaus-yellow text-black'
                            : 'bg-white hover:bg-stone-100 text-black'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            {typeTag === 'DIRECT_MESSAGE' || typeTag === 'DM' ? (
                              <User size={14} className="shrink-0" />
                            ) : (
                              <Hash size={14} className="shrink-0" />
                            )}
                            <p className="font-black text-sm uppercase truncate">
                              {getSpaceLabel(space)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[10px]">
                            <span className="px-1.5 py-0.5 bg-black text-white font-bold uppercase">
                              {typeTag}
                            </span>
                            <span className="text-stone-600 truncate">{space.name}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            requestDeleteSpace(space);
                          }}
                          title="Delete Space"
                          className="p-1.5 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Column: Active Space Messages & Composer */}
            <section className="lg:col-span-8 flex flex-col bg-white">
              {selectedSpace ? (
                <>
                  {/* Space Header */}
                  <div className="p-4 border-b-4 border-black bg-stone-50 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MessageSquare size={18} className="text-bauhaus-blue" />
                        <h3 className="font-black text-lg uppercase tracking-tight">
                          {getSpaceLabel(selectedSpace)}
                        </h3>
                      </div>
                      <p className="font-mono text-[10px] text-stone-500 mt-0.5">
                        {selectedSpace.spaceDetails?.description || selectedSpace.name}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowMembers(!showMembers)}
                        className={`px-3 py-1.5 border-2 border-black font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                          showMembers ? 'bg-black text-white' : 'bg-white hover:bg-stone-100'
                        }`}
                      >
                        <Users size={14} />
                        <span>Members ({members.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchSpaceDetails(selectedSpace)}
                        disabled={loadingMessages}
                        className="px-3 py-1.5 border-2 border-black bg-white hover:bg-bauhaus-yellow font-mono text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <RefreshCw size={13} className={loadingMessages ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>

                  {/* Optional Members Panel */}
                  {showMembers && (
                    <div className="p-4 border-b-4 border-black bg-yellow-50 max-h-48 overflow-y-auto">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-black uppercase">
                          SPACE MEMBERSHIPS ({members.length})
                        </span>
                        <button onClick={() => setShowMembers(false)} className="p-0.5 hover:bg-black/10">
                          <X size={14} />
                        </button>
                      </div>
                      {members.length === 0 ? (
                        <p className="font-mono text-xs text-stone-600">No membership details returned.</p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {members.map((m) => (
                            <div
                              key={m.name}
                              className="px-2.5 py-1 bg-white border-2 border-black font-mono text-[11px] flex items-center gap-2"
                            >
                              <span className="font-black">
                                {m.member?.displayName || m.member?.name || m.name}
                              </span>
                              {m.role && (
                                <span className="text-[9px] bg-black text-white px-1 uppercase">
                                  {m.role.replace('ROLE_', '')}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Stream */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[420px] bg-bauhaus-off-white">
                    {loadingMessages && messages.length === 0 ? (
                      <div className="py-12 text-center font-mono text-xs uppercase text-stone-500">
                        Fetching messages from Google Chat...
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="py-12 text-center border-2 border-dashed border-black bg-white p-6">
                        <p className="font-mono text-xs font-bold uppercase text-stone-500">
                          No messages in this space yet. Compose the first message below.
                        </p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isEditing = editingMessage?.name === msg.name;
                        const senderName =
                          msg.sender?.displayName || msg.sender?.name || 'Workspace Member';

                        return (
                          <div
                            key={msg.name}
                            className="bg-white border-2 border-black p-4 hard-shadow space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-black uppercase text-bauhaus-blue">
                                  {senderName}
                                </span>
                                {msg.sender?.type === 'BOT' && (
                                  <span className="px-1.5 py-0.5 bg-black text-white font-mono text-[9px] font-black uppercase">
                                    APP
                                  </span>
                                )}
                                <span className="font-mono text-[10px] text-stone-500">
                                  {formatTimestamp(msg.createTime)}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReplyThread({
                                      name: msg.thread?.name || '',
                                      preview: (msg.text || '').slice(0, 60),
                                    })
                                  }
                                  title="Reply in Thread"
                                  className="p-1 border border-black hover:bg-bauhaus-yellow text-xs cursor-pointer"
                                >
                                  <CornerDownRight size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMessage(msg);
                                    setEditMessageText(msg.text || '');
                                  }}
                                  title="Edit Message"
                                  className="p-1 border border-black hover:bg-bauhaus-yellow text-xs cursor-pointer"
                                >
                                  <Edit3 size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => requestDeleteMessage(msg)}
                                  title="Delete Message"
                                  className="p-1 border border-black hover:bg-bauhaus-red hover:text-white text-xs cursor-pointer"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>

                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea
                                  value={editMessageText}
                                  onChange={(e) => setEditMessageText(e.target.value)}
                                  rows={2}
                                  className="w-full p-2 border-2 border-black font-mono text-xs focus:outline-none"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => requestUpdateMessage(msg)}
                                    className="px-3 py-1 bg-bauhaus-yellow border-2 border-black font-mono text-[10px] font-black uppercase cursor-pointer"
                                  >
                                    Save Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingMessage(null);
                                      setEditMessageText('');
                                    }}
                                    className="px-3 py-1 bg-white border-2 border-black font-mono text-[10px] font-black uppercase cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm font-medium text-stone-900 whitespace-pre-wrap break-words">
                                {msg.text || '[Structured Card / Attachment]'}
                              </p>
                            )}

                            {/* Reactions Bar */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                              {msg.emojiReactionSummaries?.map((r, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 border border-black bg-stone-100 font-mono text-[11px] font-bold"
                                >
                                  <span>{r.emoji?.unicode || '✨'}</span>
                                  <span>{r.reactionCount || 1}</span>
                                </span>
                              ))}
                              <div className="flex items-center gap-1 ml-auto">
                                <SmilePlus size={12} className="text-stone-400 mr-0.5" />
                                {QUICK_EMOJIS.map((emoji) => (
                                  <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => handleQuickReaction(msg, emoji)}
                                    className="px-1.5 py-0.5 border border-black/30 hover:border-black bg-white hover:bg-bauhaus-yellow text-xs transition-colors cursor-pointer"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Composer */}
                  <form onSubmit={requestSendMessage} className="p-4 border-t-4 border-black bg-white space-y-3">
                    {replyThread && replyThread.name && (
                      <div className="flex items-center justify-between px-3 py-1.5 bg-yellow-50 border-2 border-black font-mono text-[11px]">
                        <span className="truncate">
                          <strong>Replying to thread:</strong> {replyThread.preview}...
                        </span>
                        <button
                          type="button"
                          onClick={() => setReplyThread(null)}
                          className="p-0.5 hover:bg-black/10"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder={`Message ${getSpaceLabel(selectedSpace)}...`}
                        className="flex-1 px-4 py-3 border-2 border-black font-mono text-xs sm:text-sm focus:outline-none focus:bg-stone-50"
                      />
                      <button
                        type="submit"
                        disabled={!messageInput.trim()}
                        className="px-5 py-3 bg-bauhaus-blue text-white border-2 border-black font-mono text-xs font-black uppercase tracking-wider hover:bg-black transition-colors disabled:opacity-40 flex items-center gap-2 hard-shadow cursor-pointer"
                      >
                        <Send size={15} />
                        <span className="hidden sm:inline">Send</span>
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3 bg-stone-50">
                  <MessageSquare size={40} className="text-stone-400" />
                  <p className="font-mono text-sm font-black uppercase text-stone-600">
                    Select a Google Chat space from the left sidebar or create a new space.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Create New Space Input Dialog */}
      {isCreateSpaceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden">
            <div className="p-4 bg-bauhaus-blue text-white border-b-4 border-black flex items-center justify-between">
              <h3 className="font-mono text-sm font-black uppercase">NEW GOOGLE CHAT SPACE</h3>
              <button
                type="button"
                onClick={() => setIsCreateSpaceOpen(false)}
                className="p-1 bg-black text-white border border-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={requestCreateSpace} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  Space Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  placeholder="e.g., Sprint Coordination"
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-xs font-black uppercase mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={newSpaceDesc}
                  onChange={(e) => setNewSpaceDesc(e.target.value)}
                  placeholder="Purpose or team guidelines..."
                  className="w-full px-3 py-2.5 border-2 border-black font-mono text-xs focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateSpaceOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white font-mono text-xs font-black uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 border-2 border-black bg-bauhaus-yellow text-black font-mono text-xs font-black uppercase hover:bg-black hover:text-white transition-colors hard-shadow cursor-pointer"
                >
                  Review & Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory User Confirmation Dialog for all Chat Mutations */}
      <ChatConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        targetName={confirmModal.targetName}
        previewText={confirmModal.previewText}
        actionType={confirmModal.actionType}
        confirmLabel={confirmModal.confirmLabel}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        isLoading={isConfirmLoading}
      />
    </div>
  );
};
