import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, X, Send, Bot, User, Globe, Cpu, Zap, 
  Trash2, Download, Save, ExternalLink, Sparkles, LogIn, 
  RotateCcw, Check, Copy, ChevronDown, ListFilter, Bookmark,
  HardDrive, FileText
} from 'lucide-react';
import { getCodyResponse, ChatOptions } from '../services/geminiService';
import { createDriveTextFile } from '../services/driveService';
import { exportChatToGoogleDoc } from '../services/docsService';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../lib/audio';
import { useTranslation } from 'react-i18next';

export type ChatRole = 'guide' | 'architect' | 'speed' | 'researcher' | 'general';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  roleUsed?: string;
  sources?: Array<{ title: string; url: string }>;
  searchQueries?: string[];
  grounded?: boolean;
  timestamp: string;
}

const AIAssistant = () => {
  const { user, accessToken, loginWithGoogle, saveUserChat, fetchUserChats } = useAuth();
  const { t, i18n } = useTranslation();
  const isVi = i18n.language === 'vi';

  const [isOpen, setIsOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<ChatRole>('guide');
  const [useSearchGrounding, setUseSearchGrounding] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { 
      role: 'assistant', 
      content: isVi 
        ? "Chào bạn! Tôi là Trí Tuệ Bản Địa mạng lưới coDY (Võ Duy Bình). Hãy chọn vai trò của tôi hoặc hỏi bất kỳ điều gì về kiến trúc phần mềm, dự án, hoặc kích hoạt tìm kiếm Google Search trực tiếp!" 
        : "Welcome to the coDY Architecture AI Agent! Ask me anything regarding systems engineering, portfolio achievements, or activate live Google Search Grounding.",
      model: "gemini-3.5-flash",
      roleUsed: "guide",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSavingToDrive, setIsSavingToDrive] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState(false);
  const [isSavingToDocs, setIsSavingToDocs] = useState(false);
  const [docsSuccess, setDocsSuccess] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [savedChatSessions, setSavedChatSessions] = useState<any[]>([]);
  const [showSavedList, setShowSavedList] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Role metadata mappings adhering to system instructions
  const roleMetadata: Record<ChatRole, {
    label: string;
    model: string;
    description: string;
    icon: any;
    color: string;
  }> = {
    guide: {
      label: isVi ? "PORTFOLIO GUIDE" : "PORTFOLIO GUIDE",
      model: "gemini-3.5-flash",
      description: isVi ? "Hỏi đáp tổng thể về coDY & dự án (Mặc định)" : "General questions regarding coDY & projects",
      icon: Bot,
      color: "bg-bauhaus-yellow text-black"
    },
    architect: {
      label: isVi ? "DEEP ARCHITECT" : "DEEP ARCHITECT",
      model: "gemini-3.1-pro-preview",
      description: isVi ? "Tác vụ phức tạp, phân tích kiến trúc mã nguồn & giải thuật" : "Complex tasks, code audits & architectural reasoning",
      icon: Cpu,
      color: "bg-bauhaus-red text-white"
    },
    speed: {
      label: isVi ? "FAST TERMINAL" : "FAST TERMINAL",
      model: "gemini-3.1-flash-lite",
      description: isVi ? "Phản hồi siêu tốc, trả lời tức thì dưới 2 câu" : "Fast execution & low-latency protocol checks",
      icon: Zap,
      color: "bg-bauhaus-blue text-white"
    },
    researcher: {
      label: isVi ? "WEB SEARCH" : "WEB SEARCH",
      model: "gemini-3.5-flash",
      description: isVi ? "Dữ liệu Google Search trực tiếp & trích dẫn nguồn" : "Google Search Grounding with live web citations",
      icon: Globe,
      color: "bg-black text-white"
    },
    general: {
      label: isVi ? "FLASH AGENT" : "FLASH AGENT",
      model: "gemini-3.8-flash",
      description: isVi ? "Mô hình Gemini 3.8 Flash đa nhiệm" : "Gemini 3.8 Flash versatile model",
      icon: Sparkles,
      color: "bg-stone-200 text-black"
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleToggle = () => setIsOpen(prev => !prev);

    window.addEventListener('open-ai-assistant', handleOpen);
    window.addEventListener('toggle-ai-assistant', handleToggle);

    return () => {
      window.removeEventListener('open-ai-assistant', handleOpen);
      window.removeEventListener('toggle-ai-assistant', handleToggle);
    };
  }, []);

  const handleRoleSelect = (role: ChatRole) => {
    playSound('switch');
    setActiveRole(role);
    if (role === 'researcher') {
      setUseSearchGrounding(true);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Add user message to conversation history
    const updatedMessages = [
      ...messages,
      { 
        role: 'user' as const, 
        content: userMsg,
        timestamp: timeStr
      }
    ];
    setMessages(updatedMessages);
    setIsLoading(true);
    playSound('click');

    try {
      const selectedMeta = roleMetadata[activeRole];
      const chatOptions: ChatOptions = {
        role: activeRole,
        model: selectedMeta.model,
        useSearchGrounding: useSearchGrounding || activeRole === 'researcher'
      };

      const result = await getCodyResponse(
        userMsg, 
        messages.map(m => ({ role: m.role, content: m.content })),
        chatOptions
      );

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: result.content,
        model: result.model || selectedMeta.model,
        roleUsed: activeRole,
        sources: result.sources || [],
        searchQueries: result.searchQueries || [],
        grounded: result.grounded || false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
      playSound('success');
    } catch (error) {
      console.error(error);
      playSound('error');
      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: isVi 
            ? "Đã xảy ra gián đoạn giao thức mạng. Khởi động phản hồi ngoại tuyến mô phỏng của coDY." 
            : "Network protocol disruption. Reverting to local offline simulation mode.",
          model: "offline-fallback",
          roleUsed: activeRole,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    playSound('switch');
    setMessages([
      {
        role: 'assistant',
        content: isVi ? "Phiên trò chuyện đã được làm mới. Hãy nhập chỉ thị mới." : "Thread reset. Enter your directive.",
        model: roleMetadata[activeRole].model,
        roleUsed: activeRole,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleSaveToCloud = async () => {
    if (!user) {
      try {
        await loginWithGoogle();
      } catch (e) {
        return;
      }
    }

    try {
      setIsLoading(true);
      const title = messages.find(m => m.role === 'user')?.content.substring(0, 30) || "Chat Session";
      await saveUserChat({
        title,
        role: activeRole,
        model: roleMetadata[activeRole].model,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
          sources: m.sources,
          timestamp: m.timestamp
        }))
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to persist chat session:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToDrive = async () => {
    let token = accessToken;
    if (!token) {
      try {
        token = await loginWithGoogle();
      } catch (e) {
        return;
      }
    }
    if (!token) return;

    try {
      setIsSavingToDrive(true);
      playSound('click');
      const transcript = `# Gemini Chat Transcript - ${new Date().toLocaleDateString()}
Role: ${roleMetadata[activeRole].label} (${roleMetadata[activeRole].model})
Exported from coDY Portfolio Neural Assistant

${messages.map(m => `### ${m.role === 'user' ? 'USER' : 'ASSISTANT'} [${m.timestamp}] (${m.model || ''})\n${m.content}\n`).join('\n---\n\n')}`;

      await createDriveTextFile(
        token, 
        `gemini_chat_${Date.now()}.md`, 
        transcript, 
        'text/markdown'
      );
      setDriveSuccess(true);
      playSound('success');
      setTimeout(() => setDriveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save to Google Drive:', err);
      playSound('error');
    } finally {
      setIsSavingToDrive(false);
    }
  };

  const handleSaveToDocs = async () => {
    let token = accessToken;
    if (!token) {
      try {
        token = await loginWithGoogle();
      } catch (e) {
        return;
      }
    }
    if (!token) return;

    try {
      setIsSavingToDocs(true);
      playSound('click');
      const title = messages.find(m => m.role === 'user')?.content.substring(0, 30) || "Gemini Session";
      await exportChatToGoogleDoc(token, title, messages);
      setDocsSuccess(true);
      playSound('success');
      setTimeout(() => setDocsSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to export transcript to Google Docs:', err);
      playSound('error');
    } finally {
      setIsSavingToDocs(false);
    }
  };

  const handleExportTranscript = () => {
    const transcript = messages.map(m => `[${m.timestamp}] ${m.role.toUpperCase()} (${m.model || 'N/A'}):\n${m.content}\n`).join('\n---\n\n');
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cody-ai-chat-transcript-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    playSound('click');
  };

  const copyMessage = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    playSound('switch');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => {
          playSound('click');
          setIsOpen(true);
        }}
        className="fixed bottom-8 right-8 w-14 h-14 bg-black text-white flex items-center justify-center rounded-none border-4 border-black dark:border-white shadow-[4px_4px_0px_0px_rgba(255,0,0,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all z-50 cursor-pointer"
        id="ai-assistant-toggle"
        title="Open Gemini Architecture Chatbot"
      >
        <MessageSquare size={24} className="text-bauhaus-yellow" />
      </button>

      {/* Main Bauhaus Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-24 right-4 sm:right-8 w-[520px] max-w-[calc(100vw-2rem)] h-[680px] max-h-[calc(100vh-8rem)] bg-white dark:bg-stone-900 border-4 border-black dark:border-white shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] dark:shadow-[10px_10px_0px_0px_rgba(255,255,255,1)] flex flex-col z-50 overflow-hidden"
            id="ai-assistant-modal"
          >
            {/* Top Bauhaus Header */}
            <div className="p-3.5 border-b-4 border-black dark:border-white bg-bauhaus-yellow text-black flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2 font-mono font-black text-xs md:text-sm uppercase tracking-tighter">
                <Bot size={18} className="text-black" />
                <span>CODY GEMINI CHAT MATRIX</span>
                <span className="text-[9px] bg-black text-white px-1.5 py-0.2 tracking-widest hidden sm:inline-block">
                  v4.5 MULTI-TURN
                </span>
              </div>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleSaveToCloud}
                  disabled={isLoading}
                  className="p-1 border border-black bg-white hover:bg-bauhaus-blue hover:text-white transition-colors text-[10px] font-mono font-black uppercase flex items-center gap-1 px-1.5"
                  title={user ? "Sync chat to Firestore" : "Sign in to save chat to Firestore"}
                >
                  {savedSuccess ? <Check size={12} className="text-green-600" /> : <Save size={12} />}
                  <span className="hidden sm:inline">{savedSuccess ? "SYNCED" : "CLOUD"}</span>
                </button>
                <button
                  onClick={handleSaveToDrive}
                  disabled={isSavingToDrive}
                  className="p-1 border border-black bg-white hover:bg-bauhaus-yellow hover:text-black transition-colors text-[10px] font-mono font-black uppercase flex items-center gap-1 px-1.5"
                  title="Export chat transcript directly to Google Drive"
                >
                  {driveSuccess ? <Check size={12} className="text-green-600" /> : <HardDrive size={12} className="text-bauhaus-blue" />}
                  <span className="hidden sm:inline">{driveSuccess ? "DRIVE SAVED" : "DRIVE"}</span>
                </button>
                <button
                  onClick={handleSaveToDocs}
                  disabled={isSavingToDocs}
                  className="p-1 border border-black bg-white hover:bg-bauhaus-blue hover:text-white transition-colors text-[10px] font-mono font-black uppercase flex items-center gap-1 px-1.5"
                  title="Export chat transcript directly to Google Docs"
                >
                  {docsSuccess ? <Check size={12} className="text-green-600" /> : <FileText size={12} className="text-bauhaus-blue" />}
                  <span className="hidden sm:inline">{docsSuccess ? "DOCS SAVED" : "DOCS"}</span>
                </button>
                <button
                  onClick={handleExportTranscript}
                  className="p-1 border border-black bg-white hover:bg-black hover:text-white transition-colors"
                  title="Export Transcript"
                >
                  <Download size={14} />
                </button>
                <button
                  onClick={handleClearHistory}
                  className="p-1 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors"
                  title="Clear Conversation Thread"
                >
                  <RotateCcw size={14} />
                </button>
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="p-1 border border-black bg-black text-white hover:bg-bauhaus-red transition-colors ml-1"
                  title="Close Modal"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Role & Model Switcher Bar */}
            <div className="bg-stone-100 dark:bg-stone-800 border-b-2 border-black dark:border-white p-2 shrink-0">
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="text-[9px] font-mono font-black uppercase text-stone-500 dark:text-stone-400">
                  {isVi ? "CHỌN VAI TRÒ & MÔ HÌNH:" : "SELECT ROLE & MODEL ROUTING:"}
                </span>
                
                {/* Search Grounding Quick Toggle */}
                <button
                  onClick={() => {
                    playSound('switch');
                    setUseSearchGrounding(!useSearchGrounding);
                  }}
                  className={`flex items-center gap-1 text-[9px] font-mono font-black uppercase px-2 py-0.5 border border-black transition-all ${
                    useSearchGrounding 
                      ? 'bg-bauhaus-blue text-white shadow-[2px_2px_0px_black]' 
                      : 'bg-white text-black hover:bg-stone-200'
                  }`}
                  title="Toggle Google Search Grounding with live web facts"
                >
                  <Globe size={10} className={useSearchGrounding ? "animate-spin-slow" : ""} />
                  <span>GOOGLE SEARCH {useSearchGrounding ? "ON" : "OFF"}</span>
                </button>
              </div>

              {/* Segmented Roles */}
              <div className="grid grid-cols-4 gap-1">
                {(['guide', 'architect', 'speed', 'researcher'] as ChatRole[]).map((r) => {
                  const meta = roleMetadata[r];
                  const Icon = meta.icon;
                  const isActive = activeRole === r;
                  return (
                    <button
                      key={r}
                      onClick={() => handleRoleSelect(r)}
                      className={`p-1 text-center font-mono text-[9px] font-black uppercase tracking-tight border border-black transition-all flex flex-col items-center justify-center gap-0.5 ${
                        isActive
                          ? `${meta.color} shadow-[2px_2px_0px_black]`
                          : 'bg-white dark:bg-stone-900 text-black dark:text-white hover:bg-stone-200'
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <Icon size={10} />
                        <span className="truncate">{meta.label}</span>
                      </div>
                      <span className="text-[8px] opacity-75 font-mono truncate max-w-full">
                        {meta.model.replace('-preview', '')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Conversation Messages Thread */}
            <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-bauhaus-off-white dark:bg-stone-950 font-mono text-xs">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] p-3.5 border-2 border-black dark:border-white ${
                    msg.role === 'user' 
                      ? 'bg-bauhaus-blue text-white shadow-[3px_3px_0px_black]' 
                      : 'bg-white dark:bg-stone-900 text-black dark:text-white shadow-[3px_3px_0px_black] dark:shadow-[3px_3px_0px_white]'
                  }`}>
                    {/* Message Header Bar */}
                    <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-black/20 dark:border-white/20 text-[9px] font-black uppercase">
                      <div className="flex items-center gap-1.5">
                        {msg.role === 'user' ? <User size={11} /> : <Bot size={11} className="text-bauhaus-yellow" />}
                        <span>{msg.role === 'user' ? (user?.displayName || 'USER') : 'coDY PROTOCOL'}</span>
                        {msg.model && (
                          <span className="text-[8px] px-1 bg-black/10 dark:bg-white/10 border border-black/30 dark:border-white/30">
                            {msg.model}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="opacity-60">{msg.timestamp}</span>
                        <button
                          onClick={() => copyMessage(msg.content, i)}
                          className="hover:text-bauhaus-yellow transition-colors ml-1 p-0.5"
                          title="Copy text"
                        >
                          {copiedIndex === i ? <Check size={10} /> : <Copy size={10} />}
                        </button>
                      </div>
                    </div>

                    {/* Message Content */}
                    <p className="leading-relaxed whitespace-pre-wrap select-text text-xs">
                      {msg.content}
                    </p>

                    {/* Grounding Sources (if Google Search Grounding was active) */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2 border-t-2 border-dashed border-black/30 dark:border-white/30">
                        <span className="text-[8px] font-black uppercase tracking-widest text-bauhaus-blue dark:text-bauhaus-yellow block mb-1 flex items-center gap-1">
                          <Globe size={9} />
                          GOOGLE SEARCH GROUNDING CITATIONS:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((s, idx) => (
                            <a
                              key={idx}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 bg-black/5 dark:bg-white/10 hover:bg-bauhaus-yellow hover:text-black border border-black/30 dark:border-white/30 transition-all max-w-[200px] truncate"
                            >
                              <ExternalLink size={8} className="shrink-0" />
                              <span className="truncate">{s.title || s.url}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Loading Pulse State */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-stone-900 border-2 border-black dark:border-white p-3 shadow-[3px_3px_0px_black] flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-bauhaus-red animate-ping rounded-none"></div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-black dark:text-white">
                      COMPUTING RESPONSE VIA {roleMetadata[activeRole].model}...
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Prompt Suggestion Pills */}
            <div className="p-2 border-t border-black dark:border-white bg-white dark:bg-stone-900 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0 text-[10px] font-mono">
              {[
                isVi ? "Kiến trúc hệ thống của coDY?" : "coDY system architecture?",
                isVi ? "Google Search: Tin tức AI mới nhất" : "Google Search: Latest AI news",
                isVi ? "Tối ưu hóa mã nguồn TypeScript" : "TypeScript optimization rules",
                isVi ? "Kinh nghiệm tại Reputyze Asia & ViewfinderMedia" : "Reputyze Asia & ViewfinderMedia history"
              ].map((pill, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(pill);
                    playSound('click');
                  }}
                  className="px-2 py-0.5 bg-stone-100 dark:bg-stone-800 hover:bg-bauhaus-yellow hover:text-black border border-black dark:border-stone-600 text-black dark:text-white shrink-0 whitespace-nowrap"
                >
                  + {pill}
                </button>
              ))}
            </div>

            {/* Input Action Bar */}
            <div className="p-3 border-t-4 border-black dark:border-white bg-white dark:bg-stone-900 flex gap-2 shrink-0">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={
                  activeRole === 'architect' 
                    ? (isVi ? "Yêu cầu kiến trúc sư phân tích mã nguồn/hệ thống..." : "Ask architect to audit code or system...")
                    : activeRole === 'researcher'
                    ? (isVi ? "Nhập truy vấn tìm kiếm với Google Search Grounding..." : "Enter live search query with Google Search...")
                    : (isVi ? "Hỏi coDY bất kỳ điều gì..." : "Ask coDY anything...")
                }
                className="flex-grow p-2.5 border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white font-mono text-xs focus:outline-none focus:bg-white dark:focus:bg-stone-700"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-bauhaus-red text-white p-2.5 border-2 border-black dark:border-white hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all shadow-[2px_2px_0px_black] disabled:opacity-50 shrink-0 cursor-pointer flex items-center justify-center"
                title="Send Message"
              >
                <Send size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;
