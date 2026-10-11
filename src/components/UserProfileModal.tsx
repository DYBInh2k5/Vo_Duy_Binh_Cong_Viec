import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, User, LogOut, Bookmark, MessageSquare, ShieldCheck, 
  Database, RefreshCw, Star, ExternalLink, Sparkles 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { playSound } from '../lib/audio';
import { useTranslation } from 'react-i18next';
import { PROJECTS } from '../constants';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, userProfile, logout, fetchUserChats, deleteUserChat, accessToken } = useAuth();
  const { t, i18n } = useTranslation();
  const isVi = i18n.language === 'vi';

  const [activeTab, setActiveTab] = useState<'profile' | 'starred' | 'chats'>('profile');
  const [chats, setChats] = useState<any[]>([]);
  const [loadingChats, setLoadingChats] = useState(false);

  useEffect(() => {
    if (isOpen && user && activeTab === 'chats') {
      loadChats();
    }
  }, [isOpen, user, activeTab]);

  const loadChats = async () => {
    setLoadingChats(true);
    try {
      const data = await fetchUserChats();
      setChats(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoadingChats(false);
    }
  };

  if (!isOpen || !user) return null;

  const starredProjectsList = PROJECTS.filter(p => userProfile?.starredProjects?.includes(p.id));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-stone-900 border-4 border-black dark:border-white w-full max-w-lg hard-shadow flex flex-col max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-bauhaus-yellow p-4 border-b-4 border-black dark:border-white flex justify-between items-center text-black">
            <div className="flex items-center gap-2 font-mono font-black text-sm uppercase">
              <ShieldCheck size={18} className="text-black" />
              <span>USER CLOUD IDENTITY // FIRESTORE PERSISTENCE</span>
            </div>
            <button
              onClick={() => {
                playSound('click');
                onClose();
              }}
              className="p-1 border-2 border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* User Overview Bar */}
          <div className="p-4 bg-stone-100 dark:bg-stone-800 border-b-2 border-black dark:border-white flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-14 h-14 border-2 border-black dark:border-white object-cover"
              />
            ) : (
              <div className="w-14 h-14 border-2 border-black bg-bauhaus-blue text-white flex items-center justify-center font-black text-xl">
                {user.displayName?.charAt(0) || 'U'}
              </div>
            )}
            <div className="overflow-hidden">
              <h4 className="font-black text-base uppercase text-black dark:text-white truncate">
                {user.displayName || 'Architect Citizen'}
              </h4>
              <p className="text-xs font-mono text-stone-600 dark:text-stone-300 truncate">
                {user.email}
              </p>
              <span className="inline-block mt-1 text-[9px] font-mono font-black uppercase px-2 py-0.5 bg-black text-white dark:bg-white dark:text-black">
                FIREBASE AUTH: VERIFIED
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b-2 border-black dark:border-white bg-white dark:bg-stone-900">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-2.5 font-mono text-xs font-black uppercase border-r-2 border-black dark:border-white transition-colors cursor-pointer ${
                activeTab === 'profile' ? 'bg-bauhaus-red text-white' : 'text-black dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isVi ? "HỒ SƠ" : "PROFILE"}
            </button>
            <button
              onClick={() => setActiveTab('starred')}
              className={`flex-1 py-2.5 font-mono text-xs font-black uppercase border-r-2 border-black dark:border-white transition-colors cursor-pointer ${
                activeTab === 'starred' ? 'bg-bauhaus-blue text-white' : 'text-black dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isVi ? `DỰ ÁN ĐÃ LƯU (${userProfile?.starredProjects?.length || 0})` : `STARRED (${userProfile?.starredProjects?.length || 0})`}
            </button>
            <button
              onClick={() => setActiveTab('chats')}
              className={`flex-1 py-2.5 font-mono text-xs font-black uppercase transition-colors cursor-pointer ${
                activeTab === 'chats' ? 'bg-bauhaus-yellow text-black' : 'text-black dark:text-white hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {isVi ? "LỊCH SỬ CHAT" : "CHATS"}
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto flex-grow font-mono text-xs space-y-4 text-black dark:text-white">
            {activeTab === 'profile' && (
              <div className="space-y-3">
                <div className="border-2 border-black dark:border-white p-3 bg-bauhaus-off-white dark:bg-stone-800">
                  <span className="text-[10px] text-stone-500 uppercase block mb-1">FIRESTORE DOCUMENT PATH:</span>
                  <p className="font-bold">/users/{user.uid}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="border-2 border-black dark:border-white p-3 bg-white dark:bg-stone-800">
                    <span className="text-[10px] text-stone-500 uppercase block mb-1">STARRED WORKS:</span>
                    <p className="text-xl font-black text-bauhaus-red">{userProfile?.starredProjects?.length || 0}</p>
                  </div>
                  <div className="border-2 border-black dark:border-white p-3 bg-white dark:bg-stone-800">
                    <span className="text-[10px] text-stone-500 uppercase block mb-1">PERSISTENCE PROTOCOL:</span>
                    <p className="text-sm font-black text-green-600">ACTIVE SYNC</p>
                  </div>
                </div>

                <div className="border-2 border-black dark:border-white p-3 bg-white dark:bg-stone-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-stone-500 uppercase block font-mono">GOOGLE WORKSPACE DRIVE:</span>
                    <p className="font-black text-xs text-bauhaus-blue uppercase font-mono">
                      {accessToken ? 'CONNECTED & AUTHORIZED' : 'READY TO CONNECT'}
                    </p>
                  </div>
                  <Link
                    to="/drive"
                    onClick={onClose}
                    className="px-3 py-1.5 border-2 border-black bg-bauhaus-yellow text-black font-black uppercase text-[10px] shadow-[2px_2px_0px_black] hover:bg-yellow-400 font-mono"
                  >
                    OPEN DRIVE VAULT
                  </Link>
                </div>

                <div className="pt-2">
                  <p className="text-stone-600 dark:text-stone-400 text-xs leading-relaxed">
                    {isVi
                      ? "Dữ liệu người dùng, sở thích và lịch sử trò chuyện được đồng bộ hóa và lưu trữ bảo mật trên cơ sở dữ liệu Firebase Firestore."
                      : "Your user profile, bookmarked portfolio projects, and chat history are securely persisted in Cloud Firestore."}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'starred' && (
              <div className="space-y-3">
                {starredProjectsList.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-black dark:border-white p-6">
                    <Star size={28} className="mx-auto mb-2 text-bauhaus-yellow" />
                    <p className="font-bold uppercase">
                      {isVi ? "Chưa có dự án nào được gắn sao." : "No starred projects yet."}
                    </p>
                    <p className="text-stone-500 text-[11px] mt-1">
                      {isVi ? "Hãy nhấn nút ⭐ trong trang Dự Án để lưu vào tài khoản!" : "Click ⭐ on any project to bookmark it into Firestore!"}
                    </p>
                  </div>
                ) : (
                  starredProjectsList.map((project) => (
                    <div
                      key={project.id}
                      className="border-2 border-black dark:border-white p-3 bg-white dark:bg-stone-800 flex justify-between items-center hard-shadow-sm"
                    >
                      <div>
                        <h5 className="font-black uppercase text-sm">{project.title}</h5>
                        <p className="text-[10px] text-stone-500 uppercase">{project.category} // {project.tagline}</p>
                      </div>
                      <Link
                        to={`/projects/${project.id}`}
                        onClick={onClose}
                        className="px-2.5 py-1 bg-black text-white text-[10px] font-bold uppercase hover:bg-bauhaus-yellow hover:text-black border border-black transition-colors"
                      >
                        VIEW
                      </Link>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'chats' && (
              <div className="space-y-3">
                {loadingChats ? (
                  <div className="text-center py-8">
                    <RefreshCw size={24} className="animate-spin mx-auto text-bauhaus-yellow" />
                    <p className="mt-2 font-bold uppercase">LOADING PERSISTED SESSIONS...</p>
                  </div>
                ) : chats.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed border-black dark:border-white p-6">
                    <MessageSquare size={28} className="mx-auto mb-2 text-bauhaus-blue" />
                    <p className="font-bold uppercase">
                      {isVi ? "Chưa có phiên chat nào được lưu trên mây." : "No cloud chat sessions found."}
                    </p>
                    <p className="text-stone-500 text-[11px] mt-1">
                      {isVi ? "Nhấn nút 'CLOUD SAVE' trong khung chat để lưu phiên hội thoại!" : "Click 'CLOUD SAVE' in the Gemini chat window to sync to Firestore!"}
                    </p>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <div
                      key={chat.id}
                      className="border-2 border-black dark:border-white p-3 bg-white dark:bg-stone-800 space-y-1.5"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="font-black uppercase text-xs">{chat.title}</h5>
                          <span className="text-[9px] px-1 bg-bauhaus-yellow text-black border border-black font-mono">
                            {chat.model} // {chat.role}
                          </span>
                        </div>
                        <span className="text-[9px] text-stone-500">
                          {new Date(chat.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-stone-300 line-clamp-2">
                        {chat.messages?.[chat.messages.length - 1]?.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-stone-100 dark:bg-stone-800 border-t-4 border-black dark:border-white flex justify-between items-center">
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-bauhaus-red text-white font-black uppercase text-xs border-2 border-black hover:translate-x-0.5 hover:translate-y-0.5 transition-all shadow-[2px_2px_0px_black] cursor-pointer"
            >
              <LogOut size={14} />
              <span>{isVi ? "ĐĂNG XUẤT" : "SIGN OUT"}</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-white dark:bg-stone-700 text-black dark:text-white font-black uppercase text-xs border-2 border-black dark:border-white hover:bg-stone-200 transition-colors cursor-pointer"
            >
              {isVi ? "ĐÓNG" : "CLOSE"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
