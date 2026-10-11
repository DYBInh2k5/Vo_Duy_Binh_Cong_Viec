import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Folder, FileText, FileSpreadsheet, Presentation, Image as ImageIcon, 
  Video, Music, FileCode, File, HardDrive, Search, Plus, Upload, 
  Trash2, Star, ExternalLink, RefreshCw, FolderPlus, Grid, List, 
  ChevronRight, ArrowLeft, Download, Check, AlertCircle, Sparkles, 
  LogOut, ShieldAlert, FilePlus2, Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../lib/audio';
import { 
  listDriveFiles, 
  getDriveAbout, 
  createDriveFolder, 
  uploadDriveFile, 
  createDriveTextFile, 
  deleteDriveFile, 
  trashDriveFile, 
  toggleStarDriveFile, 
  formatBytes,
  DriveFileItem, 
  DriveAboutInfo 
} from '../services/driveService';
import { DriveConfirmationModal } from './DriveConfirmationModal';

export const GoogleDriveExplorer: React.FC = () => {
  const { user, accessToken, getAccessToken, loginWithGoogle, logout } = useAuth();

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [aboutInfo, setAboutInfo] = useState<DriveAboutInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Navigation state
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined);
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id?: string; name: string }>>([
    { name: 'My Drive' }
  ]);

  // Filters & display
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Modals & destructive confirmation
  const [isNewFolderOpen, setIsNewFolderOpen] = useState<boolean>(false);
  const [newFolderName, setNewFolderName] = useState<string>('');
  const [isExportingDossier, setIsExportingDossier] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  // Destructive delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear notice after 4 seconds
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Load Drive files and about info
  const loadDriveData = useCallback(async (tokenToUse?: string) => {
    const token = tokenToUse || accessToken || await getAccessToken();
    if (!token) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Parallel fetch files and about info
      const [filesRes, aboutRes] = await Promise.allSettled([
        listDriveFiles(token, {
          folderId: currentFolderId,
          searchQuery: searchQuery.trim() || undefined,
          mimeTypeFilter: filterType,
        }),
        getDriveAbout(token)
      ]);

      if (filesRes.status === 'fulfilled') {
        setFiles(filesRes.value.files);
      } else {
        console.error('Files fetch error:', filesRes.reason);
        throw filesRes.reason;
      }

      if (aboutRes.status === 'fulfilled') {
        setAboutInfo(aboutRes.value);
      }
    } catch (err: any) {
      console.error('Failed to load Google Drive content:', err);
      const msg = err?.message || 'Failed to authenticate with Google Drive. Please reconnect.';
      setError(msg);
      playSound('error');
    } finally {
      setLoading(false);
    }
  }, [accessToken, getAccessToken, currentFolderId, searchQuery, filterType]);

  useEffect(() => {
    if (accessToken) {
      loadDriveData(accessToken);
    }
  }, [accessToken, currentFolderId, filterType, loadDriveData]);

  // Connect Google Drive handler
  const handleConnectDrive = async () => {
    try {
      playSound('click');
      const token = await loginWithGoogle();
      if (token) {
        playSound('success');
        setSuccessNotice('Google Drive successfully authorized!');
        loadDriveData(token);
      }
    } catch (err: any) {
      console.error('Failed to sign in with Google Drive:', err);
      setError('Google Sign-in failed. Please verify popup permissions.');
    }
  };

  // Navigate into folder
  const handleOpenFolder = (folder: DriveFileItem) => {
    playSound('click');
    setCurrentFolderId(folder.id);
    setBreadcrumbs(prev => [...prev, { id: folder.id, name: folder.name }]);
  };

  // Navigate breadcrumb
  const handleNavigateBreadcrumb = (index: number) => {
    playSound('click');
    const target = breadcrumbs[index];
    setCurrentFolderId(target.id);
    setBreadcrumbs(prev => prev.slice(0, index + 1));
  };

  // Create new folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const token = accessToken || await getAccessToken();
    if (!token) return;

    try {
      setLoading(true);
      playSound('click');
      await createDriveFolder(token, newFolderName, currentFolderId);
      playSound('success');
      setNewFolderName('');
      setIsNewFolderOpen(false);
      setSuccessNotice(`Folder "${newFolderName}" created successfully!`);
      await loadDriveData();
    } catch (err: any) {
      playSound('error');
      setError(err?.message || 'Could not create folder.');
    } finally {
      setLoading(false);
    }
  };

  // Upload file handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const token = accessToken || await getAccessToken();
    if (!token) return;

    try {
      setUploadProgress(`Uploading ${selectedFile.name}...`);
      playSound('click');
      await uploadDriveFile(token, selectedFile, currentFolderId);
      playSound('success');
      setSuccessNotice(`File "${selectedFile.name}" uploaded to Google Drive!`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      await loadDriveData();
    } catch (err: any) {
      playSound('error');
      setError(err?.message || 'File upload failed.');
    } finally {
      setUploadProgress(null);
    }
  };

  // Export Portfolio Dossier to Drive
  const handleExportDossier = async () => {
    const token = accessToken || await getAccessToken();
    if (!token) return;

    try {
      setIsExportingDossier(true);
      playSound('click');

      const dossierContent = `# cody_portfolio_dossier.md
# ARCHITECTURAL DOSSIER // VO DUY BINH (coDY)
**Generated Date:** ${new Date().toISOString()}
**Protocol:** Bauhaus Brutalism Neural Infrastructure
**System Identity:** Full-Stack AI Engineer & Creative Media Technologist

---

## 🏛️ CORE PROFILE
- **Full Name:** Võ Duy Bình (coDY)
- **Role:** Full-Stack Engineer / Creative Technologist
- **Mission:** Merging Bauhaus design principles with modern AI infrastructure and high-res media workflows.
- **Affiliation:** Cty CP Truyền Thông Ống Nghe & Independent Digital Studio

## ⚡ TECHNICAL CAPABILITIES
- **Architectural Stack:** React 19, TypeScript, Tailwind CSS, Vite, Express Node.js
- **Intelligence Core:** Google Gemini 3.5 Flash, Gemini 3.1 Pro, Search Grounding
- **Cloud Infrastructure:** Firebase Firestore, Firebase Auth, Google Workspace Drive APIs
- **Design Paradigm:** Bauhaus Brutalism (Zero-pill, rigid grid, primary palette)

---
*Created automatically by coDY Portfolio Workspace Integration with Google Drive.*
`;

      await createDriveTextFile(
        token, 
        `cody_portfolio_dossier_${Date.now()}.md`, 
        dossierContent, 
        'text/markdown',
        currentFolderId
      );

      playSound('success');
      setSuccessNotice('Bauhaus Portfolio Dossier exported directly to your Google Drive!');
      await loadDriveData();
    } catch (err: any) {
      playSound('error');
      setError(err?.message || 'Failed to export dossier to Google Drive.');
    } finally {
      setIsExportingDossier(false);
    }
  };

  // Star / unstar file
  const handleToggleStar = async (file: DriveFileItem) => {
    const token = accessToken || await getAccessToken();
    if (!token) return;

    try {
      playSound('switch');
      await toggleStarDriveFile(token, file.id, !!file.starred);
      setFiles(prev => prev.map(f => f.id === file.id ? { ...f, starred: !f.starred } : f));
    } catch (err: any) {
      console.warn('Star toggle error:', err);
    }
  };

  // Confirm and execute destructive file deletion
  const handleExecuteDelete = async () => {
    if (!deleteTarget) return;

    const token = accessToken || await getAccessToken();
    if (!token) return;

    try {
      setIsDeleting(true);
      playSound('click');
      // Execute permanent delete or trash
      await deleteDriveFile(token, deleteTarget.id);
      playSound('success');
      setSuccessNotice(`Item "${deleteTarget.name}" deleted from Google Drive.`);
      setDeleteTarget(null);
      await loadDriveData();
    } catch (err: any) {
      playSound('error');
      setError(err?.message || 'Failed to delete item from Google Drive.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper icon for mimeType
  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-6 h-6 text-bauhaus-yellow fill-bauhaus-yellow/30 stroke-[2.5]" />;
    }
    if (mimeType.includes('document') || mimeType.includes('word') || mimeType.includes('text/')) {
      return <FileText className="w-6 h-6 text-bauhaus-blue stroke-[2.5]" />;
    }
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) {
      return <FileSpreadsheet className="w-6 h-6 text-emerald-600 stroke-[2.5]" />;
    }
    if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
      return <Presentation className="w-6 h-6 text-bauhaus-red stroke-[2.5]" />;
    }
    if (mimeType.includes('image/')) {
      return <ImageIcon className="w-6 h-6 text-purple-600 stroke-[2.5]" />;
    }
    if (mimeType.includes('video/')) {
      return <Video className="w-6 h-6 text-rose-600 stroke-[2.5]" />;
    }
    if (mimeType.includes('audio/')) {
      return <Music className="w-6 h-6 text-amber-600 stroke-[2.5]" />;
    }
    if (mimeType.includes('json') || mimeType.includes('javascript') || mimeType.includes('typescript')) {
      return <FileCode className="w-6 h-6 text-neutral-800 stroke-[2.5]" />;
    }
    return <File className="w-6 h-6 text-neutral-600 stroke-[2.5]" />;
  };

  // Quota percentage
  const quotaLimit = aboutInfo?.storageQuota?.limit ? parseInt(aboutInfo.storageQuota.limit, 10) : 0;
  const quotaUsage = aboutInfo?.storageQuota?.usage ? parseInt(aboutInfo.storageQuota.usage, 10) : 0;
  const quotaPercent = quotaLimit > 0 ? Math.min(100, Math.round((quotaUsage / quotaLimit) * 100)) : 0;

  // Unauthenticated view with official Sign in with Google styling
  if (!accessToken) {
    return (
      <div className="border-4 border-black bg-white p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000000]">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center justify-center p-4 bg-bauhaus-yellow border-4 border-black shadow-[4px_4px_0px_0px_#000000]">
            <HardDrive className="w-12 h-12 text-black stroke-[2.5]" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter">
            GOOGLE DRIVE // WORKSPACE VAULT
          </h2>

          <p className="text-base text-neutral-700 font-bold leading-relaxed">
            Connect your Google Drive account to browse files, upload digital assets, manage documents, 
            and export portfolio artifacts directly into your cloud repository with full authorization.
          </p>

          <div className="p-4 bg-neutral-100 border-2 border-black text-left font-mono text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold uppercase text-neutral-600">
              <span className="w-2.5 h-2.5 bg-bauhaus-red inline-block"></span>
              Workspace Authorized Scopes:
            </div>
            <ul className="list-disc list-inside text-neutral-700 space-y-1 pl-2">
              <li>Read & list Google Drive files and folders</li>
              <li>Upload and create portfolio dossiers & reports</li>
              <li>Safe deletion with strict confirmation modal protocols</li>
            </ul>
          </div>

          {/* Official Google Sign-In Button */}
          <div className="pt-4 flex flex-col items-center gap-3">
            <button
              onClick={handleConnectDrive}
              className="gsi-material-button inline-flex items-center gap-3 px-6 py-3 border-4 border-black bg-white text-black font-black uppercase tracking-tight text-sm shadow-[6px_6px_0px_0px_#000000] hover:bg-neutral-50 hover:shadow-[8px_8px_0px_0px_#000000] active:translate-x-1 active:translate-y-1 transition-all"
            >
              <div className="gsi-material-button-icon">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-6 h-6 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents">Sign in with Google to Connect Drive</span>
            </button>
            <p className="text-xs text-neutral-500 font-mono">
              Tokens are cached in-memory and guarded under strict security policies.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notifications */}
      <AnimatePresence>
        {successNotice && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-emerald-100 border-2 border-black text-emerald-900 font-bold text-xs uppercase tracking-wider flex items-center justify-between shadow-[4px_4px_0px_0px_#000000]"
          >
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700" />
              <span>{successNotice}</span>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-red-100 border-2 border-black text-bauhaus-red font-bold text-xs uppercase tracking-wider flex items-center justify-between shadow-[4px_4px_0px_0px_#000000]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-bauhaus-red" />
              <span>{error}</span>
            </div>
            <button 
              onClick={() => setError(null)}
              className="text-xs uppercase font-black px-2 py-0.5 border border-black bg-white"
            >
              DISMISS
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Drive Workspace Panel */}
      <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_#000000]">
        {/* Top Header Bar */}
        <div className="p-4 sm:p-6 bg-bauhaus-yellow border-b-4 border-black flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-black text-white border-2 border-black">
              <HardDrive className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <div className="text-xs font-mono font-black uppercase tracking-widest text-black/70">
                GOOGLE WORKSPACE // NODE 19
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-black">
                GOOGLE DRIVE EXPLORER
              </h2>
            </div>
          </div>

          {/* User & Quota status */}
          <div className="flex items-center gap-3">
            {aboutInfo?.user && (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 border-2 border-black">
                {aboutInfo.user.photoLink ? (
                  <img src={aboutInfo.user.photoLink} alt="Drive User" className="w-6 h-6 border border-black" />
                ) : (
                  <div className="w-6 h-6 bg-bauhaus-blue text-white flex items-center justify-center font-bold text-xs">
                    G
                  </div>
                )}
                <div className="text-left font-mono">
                  <div className="text-xs font-black text-black leading-none truncate max-w-[140px]">
                    {aboutInfo.user.displayName || 'Authorized User'}
                  </div>
                  <div className="text-[10px] text-neutral-500 truncate max-w-[140px]">
                    {aboutInfo.user.emailAddress}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => loadDriveData()}
              disabled={loading}
              title="Refresh Google Drive"
              className="p-2 bg-white border-2 border-black hover:bg-neutral-100 transition-colors"
            >
              <RefreshCw className={`w-5 h-5 text-black ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quota Progress Bar (Bauhaus Style) */}
        {aboutInfo?.storageQuota && (
          <div className="px-4 py-3 bg-neutral-100 border-b-2 border-black font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-black uppercase">Storage Quota:</span>
              <span className="font-semibold text-neutral-700">
                {formatBytes(aboutInfo.storageQuota.usage)} / {formatBytes(aboutInfo.storageQuota.limit)} ({quotaPercent}%)
              </span>
            </div>
            <div className="w-full sm:w-48 h-3 border-2 border-black bg-white overflow-hidden">
              <div 
                className="h-full bg-bauhaus-red transition-all duration-300"
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Toolbar & Action Bar */}
        <div className="p-4 border-b-4 border-black bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsNewFolderOpen(true)}
              className="px-3.5 py-2 border-2 border-black bg-bauhaus-yellow hover:bg-yellow-400 font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-transform active:translate-x-0.5 active:translate-y-0.5 shadow-[2px_2px_0px_0px_#000000]"
            >
              <FolderPlus size={16} />
              <span>New Folder</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={!!uploadProgress}
              className="px-3.5 py-2 border-2 border-black bg-bauhaus-blue text-white hover:bg-blue-700 font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-transform active:translate-x-0.5 active:translate-y-0.5 shadow-[2px_2px_0px_0px_#000000]"
            >
              <Upload size={16} />
              <span>{uploadProgress || 'Upload File'}</span>
            </button>
            <input 
              ref={fileInputRef} 
              type="file" 
              onChange={handleFileUpload} 
              className="hidden" 
            />

            <button
              onClick={handleExportDossier}
              disabled={isExportingDossier}
              className="px-3.5 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-bold uppercase text-xs tracking-wider flex items-center gap-2 transition-transform active:translate-x-0.5 active:translate-y-0.5 shadow-[2px_2px_0px_0px_#000000]"
            >
              <FilePlus2 size={16} className="text-bauhaus-red" />
              <span>{isExportingDossier ? 'Exporting...' : 'Export Dossier'}</span>
            </button>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 border-2 border-black bg-white p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 transition-colors ${viewMode === 'grid' ? 'bg-black text-white' : 'text-black hover:bg-neutral-200'}`}
              title="Grid View"
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 transition-colors ${viewMode === 'list' ? 'bg-black text-white' : 'text-black hover:bg-neutral-200'}`}
              title="List View"
            >
              <List size={16} />
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b-2 border-black bg-white flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files in Google Drive..."
              className="w-full pl-9 pr-3 py-2 border-2 border-black font-mono text-xs focus:outline-none focus:bg-yellow-50"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-neutral-500 hover:text-black"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            {[
              { id: 'all', label: 'ALL' },
              { id: 'folder', label: 'FOLDERS' },
              { id: 'document', label: 'DOCS' },
              { id: 'spreadsheet', label: 'SHEETS' },
              { id: 'presentation', label: 'SLIDES' },
              { id: 'image', label: 'MEDIA' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`px-2.5 py-1 font-bold border-2 border-black transition-all ${
                  filterType === tab.id 
                    ? 'bg-black text-white shadow-[2px_2px_0px_0px_#0000FF]' 
                    : 'bg-neutral-100 text-black hover:bg-neutral-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Breadcrumb Navigation Bar */}
        <div className="px-4 py-2.5 bg-neutral-100 border-b-2 border-black flex items-center gap-2 overflow-x-auto font-mono text-xs">
          <span className="font-bold uppercase text-neutral-500">Location:</span>
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <ChevronRight size={14} className="text-neutral-400 shrink-0" />}
                <button
                  onClick={() => handleNavigateBreadcrumb(idx)}
                  className={`px-2 py-0.5 border border-black font-bold uppercase transition-colors shrink-0 ${
                    isLast 
                      ? 'bg-white text-black border-2' 
                      : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* File Content Area */}
        <div className="p-4 sm:p-6 min-h-[360px]">
          {loading ? (
            <div className="h-64 flex flex-col items-center justify-center space-y-3 font-mono text-sm">
              <div className="w-10 h-10 border-4 border-black border-t-bauhaus-red animate-spin" />
              <div className="font-black uppercase tracking-wider">CONNECTING TO GOOGLE DRIVE...</div>
            </div>
          ) : files.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 p-8 border-2 border-dashed border-neutral-300">
              <HardDrive className="w-12 h-12 text-neutral-400 stroke-1" />
              <div className="font-black text-lg uppercase tracking-tight">No Files Found</div>
              <p className="text-xs text-neutral-500 max-w-sm font-mono">
                {searchQuery 
                  ? `No matching objects for "${searchQuery}". Try adjusting your query.` 
                  : 'This folder is currently empty. Upload files or create a new folder above.'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            /* Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {files.map(file => {
                const isFolder = file.mimeType === 'application/vnd.google-apps.folder';

                return (
                  <div
                    key={file.id}
                    className="group border-2 border-black bg-white hover:border-black hover:shadow-[5px_5px_0px_0px_#000000] transition-all flex flex-col justify-between"
                  >
                    {/* Card Top */}
                    <div 
                      onClick={() => isFolder && handleOpenFolder(file)}
                      className={`p-4 flex items-start gap-3 border-b-2 border-black ${
                        isFolder ? 'cursor-pointer bg-neutral-50 hover:bg-yellow-50/50' : ''
                      }`}
                    >
                      <div className="p-2 border border-black bg-white shrink-0">
                        {getFileIcon(file.mimeType)}
                      </div>
                      <div className="overflow-hidden flex-grow">
                        <h4 
                          className="font-bold text-sm text-black truncate uppercase tracking-tight" 
                          title={file.name}
                        >
                          {file.name}
                        </h4>
                        <div className="text-[10px] font-mono text-neutral-500 mt-0.5">
                          {isFolder ? 'Folder' : formatBytes(file.size)}
                        </div>
                      </div>
                    </div>

                    {/* Card Bottom Meta & Actions */}
                    <div className="p-3 bg-neutral-50 flex items-center justify-between gap-1 font-mono text-[10px]">
                      <div className="text-neutral-500 truncate">
                        {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : ''}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleStar(file)}
                          className="p-1 border border-black bg-white hover:bg-neutral-100 transition-colors"
                          title={file.starred ? 'Starred' : 'Star file'}
                        >
                          <Star 
                            size={12} 
                            className={file.starred ? 'text-bauhaus-yellow fill-bauhaus-yellow' : 'text-neutral-400'} 
                          />
                        </button>

                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 border border-black bg-white hover:bg-neutral-100 transition-colors"
                            title="Open in Google Drive"
                          >
                            <ExternalLink size={12} className="text-black" />
                          </a>
                        )}

                        <button
                          onClick={() => setDeleteTarget(file)}
                          className="p-1 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors text-neutral-700"
                          title="Delete file"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="border-2 border-black overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead className="bg-black text-white uppercase text-[11px]">
                  <tr>
                    <th className="p-3 border-r border-neutral-700">Name</th>
                    <th className="p-3 border-r border-neutral-700 w-32">Type</th>
                    <th className="p-3 border-r border-neutral-700 w-28">Size</th>
                    <th className="p-3 border-r border-neutral-700 w-36">Modified</th>
                    <th className="p-3 text-right w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black bg-white">
                  {files.map(file => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';

                    return (
                      <tr key={file.id} className="hover:bg-yellow-50 transition-colors">
                        <td className="p-3 border-r border-black font-sans font-bold">
                          <div 
                            onClick={() => isFolder && handleOpenFolder(file)}
                            className={`flex items-center gap-3 ${isFolder ? 'cursor-pointer hover:underline' : ''}`}
                          >
                            {getFileIcon(file.mimeType)}
                            <span className="truncate max-w-xs sm:max-w-md">{file.name}</span>
                          </div>
                        </td>
                        <td className="p-3 border-r border-black text-neutral-600 truncate">
                          {isFolder ? 'Folder' : file.mimeType.split('/').pop()}
                        </td>
                        <td className="p-3 border-r border-black text-neutral-600">
                          {isFolder ? '—' : formatBytes(file.size)}
                        </td>
                        <td className="p-3 border-r border-black text-neutral-600">
                          {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : '—'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleToggleStar(file)}
                              className="p-1 border border-black bg-white hover:bg-neutral-100"
                            >
                              <Star 
                                size={12} 
                                className={file.starred ? 'text-bauhaus-yellow fill-bauhaus-yellow' : 'text-neutral-400'} 
                              />
                            </button>

                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 border border-black bg-white hover:bg-neutral-100"
                              >
                                <ExternalLink size={12} />
                              </a>
                            )}

                            <button
                              onClick={() => setDeleteTarget(file)}
                              className="p-1 border border-black bg-white hover:bg-bauhaus-red hover:text-white"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* New Folder Modal */}
      {isNewFolderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_#000000]">
            <h3 className="text-xl font-black uppercase tracking-tight mb-4 flex items-center gap-2">
              <FolderPlus className="text-bauhaus-yellow" />
              CREATE NEW FOLDER
            </h3>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase mb-1">
                  Folder Name
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Bauhaus_Assets_2026"
                  className="w-full p-2.5 border-2 border-black font-mono text-sm focus:outline-none focus:bg-yellow-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewFolderOpen(false)}
                  className="px-4 py-2 border-2 border-black text-xs font-bold uppercase hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !newFolderName.trim()}
                  className="px-5 py-2 border-2 border-black bg-black text-white text-xs font-black uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-50"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mandatory Destructive Operation Confirmation Modal */}
      <DriveConfirmationModal
        isOpen={!!deleteTarget}
        title="Confirm Google Drive Deletion"
        itemName={deleteTarget?.name || ''}
        itemId={deleteTarget?.id}
        description={`Are you sure you want to delete "${deleteTarget?.name}" from your Google Drive? This will remove the object from cloud storage.`}
        isDestructive={true}
        confirmLabel="YES, DELETE OBJECT"
        cancelLabel="ABORT ACTION"
        isLoading={isDeleting}
        onConfirm={handleExecuteDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
