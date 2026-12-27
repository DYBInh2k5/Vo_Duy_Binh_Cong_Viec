import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, Send, Search, Trash2, Star, RefreshCw, 
  Plus, ExternalLink, Check, AlertCircle, X, 
  CornerUpLeft, FileText, Sparkles, Inbox, Clock,
  ArrowRight, ShieldCheck, User, Reply
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../lib/audio';
import { 
  listGmailMessages, 
  getGmailMessage, 
  sendGmailMessage, 
  createGmailDraft, 
  trashGmailMessage, 
  toggleMessageLabel, 
  GmailMessageSummary, 
  GmailMessageDetail 
} from '../services/gmailService';
import { GmailConfirmationModal } from './GmailConfirmationModal';

export const GmailStudio: React.FC = () => {
  const { user, accessToken, getAccessToken, loginWithGoogle } = useAuth();

  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [selectedMessageDetail, setSelectedMessageDetail] = useState<GmailMessageDetail | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>('INBOX');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Composer State
  const [isComposeOpen, setIsComposeOpen] = useState<boolean>(false);
  const [composeTo, setComposeTo] = useState<string>('');
  const [composeSubject, setComposeSubject] = useState<string>('');
  const [composeBody, setComposeBody] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Mandatory Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'send' | 'trash' | 'draft';
    recipient?: string;
    subject?: string;
    previewText?: string;
    messageId?: string;
  }>({
    isOpen: false,
    type: 'send',
  });

  // Auto-dismiss notice
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Fetch Messages List
  const fetchMessages = useCallback(async (label: string = activeLabel, query: string = searchQuery) => {
    setError(null);
    setLoadingList(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const labelIds = label !== 'ALL' ? [label] : undefined;
      const res = await listGmailMessages(token, {
        labelIds,
        query: query.trim() || undefined,
        maxResults: 20,
      });

      setMessages(res.messages || []);
      if (res.messages.length > 0 && !selectedMessageId) {
        setSelectedMessageId(res.messages[0].id);
      }
    } catch (err: any) {
      console.error('Error fetching Gmail messages:', err);
      setError(err.message || 'Failed to list emails');
    } finally {
      setLoadingList(false);
    }
  }, [getAccessToken, activeLabel, searchQuery, selectedMessageId]);

  // Initial Load on Auth
  useEffect(() => {
    if (user) {
      fetchMessages(activeLabel, searchQuery);
    }
  }, [user, fetchMessages, activeLabel]);

  // Fetch Message Detail when selectedMessageId changes
  useEffect(() => {
    if (!selectedMessageId || !user) return;

    let isMounted = true;
    const loadDetail = async () => {
      setLoadingDetail(true);
      try {
        const token = await getAccessToken();
        if (!token) return;

        const detail = await getGmailMessage(token, selectedMessageId);
        if (isMounted) {
          setSelectedMessageDetail(detail);
        }
      } catch (err: any) {
        console.error('Error fetching message detail:', err);
        if (isMounted) setError(err.message || 'Failed to read email content');
      } finally {
        if (isMounted) setLoadingDetail(false);
      }
    };

    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [selectedMessageId, user, getAccessToken]);

  // Handle Tab Switch
  const handleLabelChange = (label: string) => {
    playSound('click');
    setActiveLabel(label);
    setSelectedMessageId(null);
    setSelectedMessageDetail(null);
    fetchMessages(label, searchQuery);
  };

  // -------------------------------------------------------------
  // USER ACTIONS WITH MANDATORY CONFIRMATION GATES
  // -------------------------------------------------------------

  // Prompt Send Email (triggers confirmation modal)
  const promptSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    if (!composeTo.trim() || !composeSubject.trim() || !composeBody.trim()) {
      setError('Please fill in Recipient, Subject, and Message Body.');
      return;
    }

    setConfirmModal({
      isOpen: true,
      type: 'send',
      recipient: composeTo.trim(),
      subject: composeSubject.trim(),
      previewText: composeBody.trim(),
    });
  };

  const executeConfirmedSend = async () => {
    if (!confirmModal.recipient || !confirmModal.subject || !confirmModal.previewText) return;

    setIsSending(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      await sendGmailMessage(
        token,
        confirmModal.recipient,
        confirmModal.subject,
        confirmModal.previewText
      );

      playSound('success');
      setSuccessNotice(`Transmission dispatched to ${confirmModal.recipient}!`);
      setIsComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setConfirmModal(prev => ({ ...prev, isOpen: false }));

      // Refresh list
      await fetchMessages(activeLabel, searchQuery);
    } catch (err: any) {
      console.error('Send email error:', err);
      setError(err.message || 'Failed to dispatch email');
    } finally {
      setIsSending(false);
    }
  };

  // Prompt Trash Message (triggers confirmation modal)
  const promptTrashMessage = (msg: GmailMessageSummary) => {
    playSound('click');
    setConfirmModal({
      isOpen: true,
      type: 'trash',
      recipient: msg.from,
      subject: msg.subject,
      messageId: msg.id,
    });
  };

  const executeConfirmedTrash = async () => {
    if (!confirmModal.messageId) return;

    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const targetId = confirmModal.messageId;
      await trashGmailMessage(token, targetId);

      playSound('success');
      setSuccessNotice('Email moved to Trash.');
      setConfirmModal(prev => ({ ...prev, isOpen: false }));

      if (selectedMessageId === targetId) {
        setSelectedMessageId(null);
        setSelectedMessageDetail(null);
      }
      await fetchMessages(activeLabel, searchQuery);
    } catch (err: any) {
      console.error('Trash email error:', err);
      setError(err.message || 'Failed to trash email');
    }
  };

  // Toggle Star
  const handleToggleStar = async (msg: GmailMessageSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('click');
    const isStarred = msg.labelIds?.includes('STARRED');
    try {
      const token = await getAccessToken();
      if (!token) return;

      if (isStarred) {
        await toggleMessageLabel(token, msg.id, [], ['STARRED']);
      } else {
        await toggleMessageLabel(token, msg.id, ['STARRED'], []);
      }

      setMessages(prev => prev.map(m => {
        if (m.id === msg.id) {
          const currentLabels = m.labelIds || [];
          return {
            ...m,
            labelIds: isStarred ? currentLabels.filter(l => l !== 'STARRED') : [...currentLabels, 'STARRED']
          };
        }
        return m;
      }));
    } catch (err) {
      console.error('Toggle star error:', err);
    }
  };

  // Quick Reply
  const handleQuickReply = () => {
    playSound('click');
    if (!selectedMessageDetail) return;
    setComposeTo(selectedMessageDetail.from || '');
    setComposeSubject(
      selectedMessageDetail.subject?.startsWith('Re:')
        ? selectedMessageDetail.subject
        : `Re: ${selectedMessageDetail.subject || ''}`
    );
    setComposeBody(`\n\n--- In reply to: ---\n${selectedMessageDetail.snippet || ''}`);
    setIsComposeOpen(true);
  };

  // Template Quick Inserter
  const applyTemplate = (type: 'recruiter' | 'collab' | 'inquiry') => {
    playSound('click');
    if (type === 'recruiter') {
      setComposeSubject('[coDY Dossier] Software Engineer & Architectural AI Developer');
      setComposeBody(
        `Greetings,\n\nI am reaching out regarding IT PM/BA/PO, Software Engineering, or AI Automation opportunities. I am a final-year Software Engineering student at Hoa Sen University (GPA 3.2/4.0, IELTS 6.0, MOS).\n\nPortfolio: https://www.voduybinh272005.me/\nCV Hub: https://dybinh2k5.github.io/CV-IT-/\nGitHub: https://github.com/DYBInh2k5\n\nLooking forward to connecting.\n\nBest regards,\nVõ Duy Bình (coDY)`
      );
    } else if (type === 'collab') {
      setComposeSubject('[Technical Protocol] Architectural Collaboration Inquiry');
      setComposeBody(
        `Hello,\n\nI reviewed your system requirements and would like to propose a technical collaboration around zero-fluff software design, server-side Gemini grounding, and high-performance frontend interfaces.\n\nLet me know a convenient time to discuss.\n\nBest,\ncoDY`
      );
    } else {
      setComposeSubject('[coDY Node] System Verification Protocol');
      setComposeBody(
        `Attention,\n\nThis transmission verifies operational connectivity across the coDY digital infrastructure.\n\nProtocol Status: VERIFIED\nForm follows function.\n\n-- coDY System Dispatch`
      );
    }
  };

  // -------------------------------------------------------------
  // NON-AUTHENTICATED STATE VIEW
  // -------------------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="border-4 border-black bg-white p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000000] text-center space-y-6">
          <div className="w-16 h-16 bg-bauhaus-red border-4 border-black text-white flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_#000000]">
            <Mail size={32} />
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-black">
              GMAIL WORKSPACE DISPATCH NODE
            </h2>
            <p className="text-sm font-bold text-neutral-600">
              Read inboxes, inspect email threads, and dispatch verified transmissions directly via your Google Workspace account.
            </p>
          </div>

          <div className="inline-block p-4 border-2 border-black bg-neutral-50 text-left font-mono text-xs max-w-md space-y-2">
            <div className="font-bold uppercase text-black border-b border-black pb-1">
              Required Workspace Scopes:
            </div>
            <ul className="list-disc list-inside space-y-1 text-neutral-700">
              <li>https://mail.google.com/</li>
              <li>https://www.googleapis.com/auth/gmail.send</li>
              <li>https://www.googleapis.com/auth/gmail.readonly</li>
            </ul>
          </div>

          <div>
            <button
              onClick={() => {
                playSound('click');
                loginWithGoogle();
              }}
              className="px-8 py-3.5 bg-black hover:bg-neutral-800 text-white font-black text-sm uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_#FF0000] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer inline-flex items-center gap-3 transition-all"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      
      {/* Notifications */}
      {error && (
        <div className="border-4 border-black p-4 bg-bauhaus-red text-white font-mono text-xs font-bold flex items-center justify-between shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            <span>ERROR: {error}</span>
          </div>
          <button onClick={() => setError(null)} className="p-1 hover:bg-black/20">
            <X size={16} />
          </button>
        </div>
      )}

      {successNotice && (
        <div className="border-4 border-black p-4 bg-bauhaus-yellow text-black font-mono text-xs font-black flex items-center justify-between shadow-[4px_4px_0px_0px_#000000]">
          <div className="flex items-center gap-2">
            <Check size={18} className="stroke-[3]" />
            <span>{successNotice}</span>
          </div>
          <button onClick={() => setSuccessNotice(null)} className="p-1 hover:bg-black/10">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Top Header Controls Bar */}
      <div className="border-4 border-black bg-white p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000000] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-bauhaus-red border-2 border-black text-white flex items-center justify-center font-black">
            <Mail size={20} />
          </div>
          <div>
            <h2 className="font-black text-lg sm:text-xl uppercase tracking-tighter text-black leading-none">
              GMAIL DISPATCH STATION
            </h2>
            <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase">
              WORKSPACE INTEGRATION // NODE 22
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              playSound('click');
              setIsComposeOpen(true);
            }}
            className="px-4 py-2 border-2 border-black bg-bauhaus-red hover:bg-red-700 text-white font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
          >
            <Send size={14} className="stroke-[2.5]" />
            <span>Compose Email</span>
          </button>

          <a
            href="https://mail.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-black font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
            title="Open official Gmail in web browser"
          >
            <ExternalLink size={14} />
            <span className="hidden sm:inline">Gmail Web</span>
          </a>

          <button
            onClick={() => fetchMessages(activeLabel, searchQuery)}
            disabled={loadingList}
            className="p-2 border-2 border-black bg-neutral-100 hover:bg-neutral-200 text-black cursor-pointer shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
            title="Refresh Inbox"
          >
            <RefreshCw size={15} className={loadingList ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Main Studio Grid: Left Message List + Right Email Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= LEFT COLUMN: INBOX & MESSAGE LIST ================= */}
        <div className="lg:col-span-5 border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] overflow-hidden flex flex-col">
          
          {/* Label Tabs */}
          <div className="grid grid-cols-4 border-b-4 border-black bg-neutral-100 divide-x-2 divide-black text-center font-mono text-xs font-black">
            {[
              { id: 'INBOX', label: 'INBOX', icon: Inbox },
              { id: 'SENT', label: 'SENT', icon: Send },
              { id: 'STARRED', label: 'STARRED', icon: Star },
              { id: 'TRASH', label: 'TRASH', icon: Trash2 },
            ].map(tab => {
              const isActive = activeLabel === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleLabelChange(tab.id)}
                  className={`py-2 px-1 flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    isActive 
                      ? 'bg-bauhaus-yellow text-black' 
                      : 'hover:bg-neutral-200 text-neutral-700'
                  }`}
                >
                  <Icon size={12} />
                  <span className="text-[11px] truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="p-3 border-b-2 border-black bg-white">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchMessages(activeLabel, searchQuery)}
                placeholder="SEARCH TRANSMISSIONS..."
                className="w-full pl-8 pr-3 py-1.5 border-2 border-black font-mono text-xs font-bold uppercase placeholder-neutral-400 focus:outline-none focus:bg-yellow-50"
              />
              <Search size={14} className="absolute left-2.5 top-2.5 text-neutral-500" />
            </div>
          </div>

          {/* Messages List Container */}
          <div className="divide-y-2 divide-black max-h-[580px] overflow-y-auto">
            {loadingList && messages.length === 0 ? (
              <div className="p-10 text-center font-mono text-xs font-bold text-neutral-500">
                LOADING GMAIL MESSAGES...
              </div>
            ) : messages.length === 0 ? (
              <div className="p-10 text-center font-mono text-xs space-y-3">
                <p className="font-bold text-neutral-500">NO MESSAGES IN THIS FOLDER</p>
                <button
                  onClick={() => setIsComposeOpen(true)}
                  className="px-3 py-1.5 border-2 border-black bg-bauhaus-yellow font-black text-xs uppercase"
                >
                  Compose First Message
                </button>
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMessageId === msg.id;
                const isStarred = msg.labelIds?.includes('STARRED');
                const isUnread = msg.labelIds?.includes('UNREAD');

                return (
                  <div
                    key={msg.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedMessageId(msg.id);
                    }}
                    className={`p-3.5 flex items-start justify-between cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-amber-100 text-black border-l-8 border-l-black' 
                        : isUnread 
                          ? 'bg-neutral-50 font-black' 
                          : 'hover:bg-neutral-50 text-neutral-800'
                    }`}
                  >
                    <div className="min-w-0 pr-2 space-y-1 flex-grow">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-xs uppercase tracking-tight truncate max-w-[180px]">
                          {msg.from?.replace(/<.*>/, '').trim() || 'Unknown Sender'}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-500 flex-shrink-0">
                          {msg.date ? new Date(msg.date).toLocaleDateString() : ''}
                        </span>
                      </div>
                      
                      <h4 className="font-bold text-xs uppercase tracking-tight truncate">
                        {msg.subject || '(No Subject)'}
                      </h4>

                      <p className="text-[11px] font-sans text-neutral-600 line-clamp-1 opacity-80">
                        {msg.snippet || ''}
                      </p>
                    </div>

                    {/* Actions: Star / Trash */}
                    <div className="flex items-center gap-1 flex-shrink-0 pt-0.5">
                      <button
                        onClick={(e) => handleToggleStar(msg, e)}
                        className={`p-1 border border-black hover:bg-bauhaus-yellow cursor-pointer ${
                          isStarred ? 'bg-bauhaus-yellow text-black' : 'bg-white text-neutral-400'
                        }`}
                        title="Star message"
                      >
                        <Star size={12} className={isStarred ? 'fill-black' : ''} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          promptTrashMessage(msg);
                        }}
                        className="p-1 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
                        title="Move to trash (with confirmation)"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT COLUMN: EMAIL READER ================= */}
        <div className="lg:col-span-7 border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] overflow-hidden flex flex-col min-h-[480px]">
          {selectedMessageDetail ? (
            <>
              {/* Header Box */}
              <div className="p-5 border-b-4 border-black bg-neutral-50 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-black text-base sm:text-xl uppercase tracking-tight text-black leading-tight">
                    {selectedMessageDetail.subject}
                  </h3>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={handleQuickReply}
                      className="px-3 py-1 border-2 border-black bg-bauhaus-blue text-white font-black text-xs uppercase shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
                      title="Quick reply to sender"
                    >
                      <Reply size={13} />
                      <span>Reply</span>
                    </button>

                    <button
                      onClick={() => promptTrashMessage(selectedMessageDetail)}
                      className="p-1.5 border-2 border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
                      title="Move email to Trash"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Metadata Details */}
                <div className="border-2 border-black p-3 bg-white font-mono text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-neutral-500 uppercase">FROM:</span>
                    <span className="font-black text-black select-all">
                      {selectedMessageDetail.from}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-neutral-500 uppercase">TO:</span>
                    <span className="text-neutral-700 select-all">
                      {selectedMessageDetail.to || 'Me'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-neutral-500 uppercase">DATE:</span>
                    <span className="text-neutral-600">
                      {selectedMessageDetail.date || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Email Body Content */}
              <div className="p-6 flex-grow bg-white overflow-y-auto max-h-[500px]">
                {loadingDetail ? (
                  <div className="h-48 flex items-center justify-center font-mono text-xs font-bold text-neutral-500">
                    DECODING EMAIL BODY...
                  </div>
                ) : (
                  <div className="prose max-w-none text-xs sm:text-sm font-sans text-neutral-900 whitespace-pre-wrap leading-relaxed">
                    {selectedMessageDetail.decodedBody || selectedMessageDetail.snippet || '(No content body available)'}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center font-mono text-xs font-bold text-neutral-500 space-y-2 p-8 text-center">
              <Mail size={32} className="text-neutral-400 stroke-[1.5]" />
              <span>SELECT AN EMAIL FROM THE LIST TO READ</span>
            </div>
          )}
        </div>
      </div>

      {/* ================= COMPOSER MODAL ================= */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b-4 border-black bg-bauhaus-red text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Send size={18} />
                <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                  DISPATCH EMAIL // GMAIL API
                </h3>
              </div>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="p-1 border border-white bg-black text-white hover:bg-neutral-800"
              >
                <X size={16} />
              </button>
            </div>

            {/* Quick Templates Bar */}
            <div className="px-5 py-2.5 bg-neutral-100 border-b-2 border-black flex flex-wrap items-center gap-2 font-mono text-xs">
              <span className="font-bold text-neutral-600 uppercase text-[10px]">
                ARCHITECTURAL TEMPLATES:
              </span>
              <button
                type="button"
                onClick={() => applyTemplate('recruiter')}
                className="px-2 py-1 border border-black bg-white hover:bg-bauhaus-yellow font-black text-[10px] uppercase cursor-pointer"
              >
                Recruiter Dossier
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('collab')}
                className="px-2 py-1 border border-black bg-white hover:bg-bauhaus-blue hover:text-white font-black text-[10px] uppercase cursor-pointer"
              >
                Collaboration Inquiry
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('inquiry')}
                className="px-2 py-1 border border-black bg-white hover:bg-emerald-600 hover:text-white font-black text-[10px] uppercase cursor-pointer"
              >
                Verification Protocol
              </button>
            </div>

            {/* Compose Form */}
            <form onSubmit={promptSendEmail} className="p-6 space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  RECIPIENT EMAIL (TO):
                </label>
                <input
                  type="email"
                  required
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="e.g., recruiter@company.com"
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  SUBJECT LINE:
                </label>
                <input
                  type="text"
                  required
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="e.g., [coDY Dossier] Technical Architecture Proposal"
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50 uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  MESSAGE BODY:
                </label>
                <textarea
                  required
                  rows={8}
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  placeholder="Write your email transmission..."
                  className="w-full p-2.5 border-2 border-black font-medium font-sans text-xs focus:outline-none focus:bg-yellow-50 leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t-2 border-black flex items-center justify-between gap-3">
                <span className="text-[10px] text-neutral-500 font-mono">
                  * Triggers explicit confirmation gate prior to dispatch.
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsComposeOpen(false)}
                    className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-black uppercase text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSending}
                    className="px-6 py-2 border-2 border-black bg-bauhaus-red hover:bg-red-700 text-white font-black uppercase text-xs shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-2 cursor-pointer"
                  >
                    <Send size={14} />
                    <span>PREVIEW & DISPATCH</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MANDATORY EXPLICIT CONFIRMATION MODAL ================= */}
      <GmailConfirmationModal
        isOpen={confirmModal.isOpen}
        title={
          confirmModal.type === 'trash'
            ? 'CONFIRM MOVE TO TRASH'
            : 'CONFIRM EMAIL DISPATCH'
        }
        recipient={confirmModal.recipient}
        subject={confirmModal.subject}
        previewText={confirmModal.previewText}
        messageId={confirmModal.messageId}
        actionType={confirmModal.type}
        onConfirm={
          confirmModal.type === 'trash'
            ? executeConfirmedTrash
            : executeConfirmedSend
        }
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        isLoading={isSending}
      />
    </div>
  );
};
