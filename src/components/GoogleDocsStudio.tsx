import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Search, Plus, Trash2, ExternalLink, RefreshCw, 
  Sparkles, Check, AlertCircle, FilePlus2, Layers, BookOpen, 
  FileEdit, Calendar, User, AlignLeft, Hash, Send, LogOut,
  FolderSync, ArrowRight, X, ShieldAlert, Cpu, Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../lib/audio';
import { PROJECTS, PERSONAL_INFO, SKILLS, EXPERIENCE } from '../constants';
import { 
  listGoogleDocs, 
  getGoogleDoc, 
  createGoogleDoc, 
  appendTextToGoogleDoc, 
  renameGoogleDoc, 
  deleteGoogleDoc, 
  exportProjectToGoogleDoc, 
  exportResumeToGoogleDoc, 
  extractDocContentText, 
  GoogleDocItem, 
  GoogleDocDetail 
} from '../services/docsService';
import { DocsConfirmationModal } from './DocsConfirmationModal';

export const GoogleDocsStudio: React.FC = () => {
  const { user, accessToken, getAccessToken, loginWithGoogle, logout } = useAuth();

  const [docs, setDocs] = useState<GoogleDocItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedDocDetail, setSelectedDocDetail] = useState<GoogleDocDetail | null>(null);
  const [loadingDocs, setLoadingDocs] = useState<boolean>(false);
  const [loadingDocDetail, setLoadingDocDetail] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & form state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [newDocTitle, setNewDocTitle] = useState<string>('');
  const [newDocContent, setNewDocContent] = useState<string>('');
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Append text state
  const [isAppendOpen, setIsAppendOpen] = useState<boolean>(false);
  const [textToAppend, setTextToAppend] = useState<string>('');
  const [isAppending, setIsAppending] = useState<boolean>(false);

  // Rename state
  const [isRenameOpen, setIsRenameOpen] = useState<boolean>(false);
  const [renamedTitle, setRenamedTitle] = useState<string>('');
  const [isRenaming, setIsRenaming] = useState<boolean>(false);

  // Destructive / Mutating Confirmation Modal states
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'delete' | 'append' | 'rename';
    targetDoc: GoogleDocItem | GoogleDocDetail | null;
    description: string;
  }>({
    isOpen: false,
    type: 'delete',
    targetDoc: null,
    description: ''
  });

  // Export Project state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(PROJECTS[0]?.id || '1');
  const [isExportingProject, setIsExportingProject] = useState<boolean>(false);
  const [isExportingResume, setIsExportingResume] = useState<boolean>(false);

  // Clear notice after 4.5 seconds
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Load documents list
  const loadDocuments = useCallback(async (tokenToUse?: string) => {
    const token = tokenToUse || accessToken || (await getAccessToken());
    if (!token) return;

    setLoadingDocs(true);
    setError(null);

    try {
      const res = await listGoogleDocs(token, {
        searchQuery: searchQuery.trim() || undefined,
        pageSize: 40
      });
      setDocs(res.docs);
    } catch (err: any) {
      console.error('Failed to load Google Docs:', err);
      setError(err.message || 'Failed to connect to Google Docs. Please check permissions.');
    } finally {
      setLoadingDocs(false);
    }
  }, [accessToken, getAccessToken, searchQuery]);

  // Initial fetch on mount or auth change
  useEffect(() => {
    if (user && accessToken) {
      loadDocuments(accessToken);
    }
  }, [user, accessToken, loadDocuments]);

  // Fetch full document details when selected
  const handleSelectDoc = async (docItem: GoogleDocItem) => {
    playSound('click');
    setSelectedDocId(docItem.id);
    setSelectedDocDetail(null);
    setLoadingDocDetail(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');
      const detail = await getGoogleDoc(token, docItem.id);
      setSelectedDocDetail(detail);
      playSound('switch');
    } catch (err: any) {
      console.error('Failed to retrieve Google Doc:', err);
      setError(`Failed to read document: ${err.message}`);
    } finally {
      setLoadingDocDetail(false);
    }
  };

  // Create new blank or custom document
  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTitle.trim()) return;

    setIsCreating(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      const created = await createGoogleDoc(token, newDocTitle.trim(), newDocContent.trim() || undefined);
      playSound('success');
      setSuccessNotice(`Document "${created.title}" successfully created on Google Docs!`);
      setIsCreateOpen(false);
      setNewDocTitle('');
      setNewDocContent('');
      await loadDocuments();
      setSelectedDocId(created.documentId);
      const detail = await getGoogleDoc(token, created.documentId);
      setSelectedDocDetail(detail);
    } catch (err: any) {
      console.error('Error creating document:', err);
      setError(err.message || 'Creation failed');
      playSound('error');
    } finally {
      setIsCreating(false);
    }
  };

  // Open confirmation for appending text
  const triggerAppendConfirmation = () => {
    if (!selectedDocDetail || !textToAppend.trim()) return;
    setConfirmModal({
      isOpen: true,
      type: 'append',
      targetDoc: selectedDocDetail,
      description: `This will append ${textToAppend.length} characters of structured text to the end of "${selectedDocDetail.title}".`
    });
  };

  // Execute appending text
  const executeAppendText = async () => {
    if (!selectedDocDetail || !textToAppend.trim()) return;
    setIsAppending(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      await appendTextToGoogleDoc(token, selectedDocDetail.documentId, textToAppend.trim());
      playSound('success');
      setSuccessNotice(`Successfully appended text to "${selectedDocDetail.title}"!`);
      setIsAppendOpen(false);
      setTextToAppend('');
      setConfirmModal({ isOpen: false, type: 'append', targetDoc: null, description: '' });

      // Refresh doc detail
      const refreshed = await getGoogleDoc(token, selectedDocDetail.documentId);
      setSelectedDocDetail(refreshed);
    } catch (err: any) {
      console.error('Append error:', err);
      setError(`Append operation failed: ${err.message}`);
      playSound('error');
    } finally {
      setIsAppending(false);
    }
  };

  // Open confirmation for renaming
  const triggerRenameConfirmation = () => {
    if (!selectedDocDetail || !renamedTitle.trim()) return;
    setConfirmModal({
      isOpen: true,
      type: 'rename',
      targetDoc: selectedDocDetail,
      description: `Change document title from "${selectedDocDetail.title}" to "${renamedTitle.trim()}".`
    });
  };

  // Execute renaming
  const executeRename = async () => {
    if (!selectedDocDetail || !renamedTitle.trim()) return;
    setIsRenaming(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      await renameGoogleDoc(token, selectedDocDetail.documentId, renamedTitle.trim());
      playSound('success');
      setSuccessNotice(`Document renamed to "${renamedTitle.trim()}"!`);
      setIsRenameOpen(false);
      setConfirmModal({ isOpen: false, type: 'rename', targetDoc: null, description: '' });

      // Refresh list & detail
      await loadDocuments();
      const refreshed = await getGoogleDoc(token, selectedDocDetail.documentId);
      setSelectedDocDetail(refreshed);
    } catch (err: any) {
      console.error('Rename error:', err);
      setError(`Rename failed: ${err.message}`);
      playSound('error');
    } finally {
      setIsRenaming(false);
    }
  };

  // Open confirmation for deleting
  const triggerDeleteConfirmation = (docItem: GoogleDocItem | GoogleDocDetail, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      targetDoc: docItem,
      description: `Are you sure you want to delete "${'title' in docItem ? docItem.title : docItem.name}"? This file will be removed from your Google Drive/Docs repository.`
    });
  };

  // Execute deletion
  const executeDeleteDoc = async () => {
    const target = confirmModal.targetDoc;
    if (!target) return;
    const docId = 'documentId' in target ? target.documentId : target.id;
    const docName = 'title' in target ? target.title : target.name;

    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      await deleteGoogleDoc(token, docId);
      playSound('node');
      setSuccessNotice(`Document "${docName}" successfully deleted.`);

      if (selectedDocId === docId) {
        setSelectedDocId(null);
        setSelectedDocDetail(null);
      }

      setConfirmModal({ isOpen: false, type: 'delete', targetDoc: null, description: '' });
      await loadDocuments();
    } catch (err: any) {
      console.error('Delete error:', err);
      setError(`Deletion failed: ${err.message}`);
      playSound('error');
    }
  };

  // Export Project Dossier to Google Doc
  const handleExportProjectDossier = async () => {
    const project = PROJECTS.find((p) => p.id === selectedProjectId) || PROJECTS[0];
    if (!project) return;

    setIsExportingProject(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      const created = await exportProjectToGoogleDoc(token, project);
      playSound('success');
      setSuccessNotice(`Dossier for "${project.title}" created on Google Docs!`);
      await loadDocuments();
      setSelectedDocId(created.documentId);
      const detail = await getGoogleDoc(token, created.documentId);
      setSelectedDocDetail(detail);
    } catch (err: any) {
      console.error('Export project error:', err);
      setError(`Export failed: ${err.message}`);
      playSound('error');
    } finally {
      setIsExportingProject(false);
    }
  };

  // Export CV to Google Doc
  const handleExportResume = async () => {
    setIsExportingResume(true);
    setError(null);

    try {
      const token = accessToken || (await getAccessToken());
      if (!token) throw new Error('Missing authentication token');

      const created = await exportResumeToGoogleDoc(token, PERSONAL_INFO, SKILLS, EXPERIENCE);
      playSound('success');
      setSuccessNotice(`Structural CV exported to Google Docs as "${created.title}"!`);
      await loadDocuments();
      setSelectedDocId(created.documentId);
      const detail = await getGoogleDoc(token, created.documentId);
      setSelectedDocDetail(detail);
    } catch (err: any) {
      console.error('Export CV error:', err);
      setError(`Export failed: ${err.message}`);
      playSound('error');
    } finally {
      setIsExportingResume(false);
    }
  };

  // Authenticate user via Google OAuth
  const handleSignIn = async () => {
    try {
      playSound('click');
      await loginWithGoogle();
      playSound('success');
    } catch (err: any) {
      console.error('Sign-in error:', err);
      setError('Google Sign-In failed. Please ensure third-party popups are enabled.');
      playSound('error');
    }
  };

  // Render Unauthenticated State with official Google Sign-In button
  if (!user || !accessToken) {
    return (
      <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_#000000] p-6 sm:p-12 space-y-8">
        <div className="border-b-4 border-black pb-6 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-bauhaus-blue text-white font-mono text-xs font-black uppercase tracking-widest">
            <Cpu size={14} />
            WORKSPACE AUTHENTICATION // REQUIRED
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter text-black">
            CONNECT GOOGLE DOCS REPOSITORY
          </h2>
          <p className="text-neutral-700 font-bold max-w-2xl leading-relaxed">
            Grant permission to integrate with Google Docs API v1. Browse existing documents, inspect structural element ASTs, generate architectural project dossiers, and publish structural briefs directly to your Google Workspace account.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border-2 border-black p-5 bg-neutral-50 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="w-10 h-10 bg-bauhaus-blue text-white flex items-center justify-center font-black">
              <FileText size={20} />
            </div>
            <h4 className="font-black text-sm uppercase tracking-tight">Full AST Inspection</h4>
            <p className="text-xs font-bold text-neutral-600">
              Read Google Docs structural elements, paragraphs, headings, word counts, and metadata.
            </p>
          </div>

          <div className="border-2 border-black p-5 bg-neutral-50 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="w-10 h-10 bg-bauhaus-yellow text-black flex items-center justify-center font-black">
              <Sparkles size={20} />
            </div>
            <h4 className="font-black text-sm uppercase tracking-tight">Dossier & CV Generator</h4>
            <p className="text-xs font-bold text-neutral-600">
              Export Bauhaus architectural dossiers and CVs directly to formatted Google Docs.
            </p>
          </div>

          <div className="border-2 border-black p-5 bg-neutral-50 shadow-[4px_4px_0px_0px_#000000] space-y-2">
            <div className="w-10 h-10 bg-bauhaus-red text-white flex items-center justify-center font-black">
              <ShieldAlert size={20} />
            </div>
            <h4 className="font-black text-sm uppercase tracking-tight">Operator Confirmation</h4>
            <p className="text-xs font-bold text-neutral-600">
              In-memory token security and mandatory operator confirmation on mutations and deletions.
            </p>
          </div>
        </div>

        {/* Official Google Sign-In Button */}
        <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <button
            onClick={handleSignIn}
            className="gsi-material-button group cursor-pointer inline-flex items-center justify-center border-2 border-black bg-white hover:bg-neutral-100 transition-all shadow-[4px_4px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 px-6 py-3 font-black text-sm tracking-tight text-black"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper flex items-center gap-3">
              <div className="gsi-material-button-icon">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents font-black uppercase text-sm">
                Sign in with Google to Connect Docs
              </span>
            </div>
          </button>

          <span className="text-xs font-mono font-bold text-neutral-500 uppercase">
            OAuth 2.0 // Read & Write Scopes Enabled
          </span>
        </div>
      </div>
    );
  }

  // Extracted content metrics for selected doc
  const docMetrics = selectedDocDetail ? extractDocContentText(selectedDocDetail) : null;

  return (
    <div className="space-y-8">
      {/* Notifications / Alerts */}
      <AnimatePresence>
        {successNotice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 border-4 border-black bg-bauhaus-yellow font-mono text-sm font-black text-black shadow-[6px_6px_0px_0px_#000000] flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Check className="stroke-[3] text-black" size={20} />
              <span>{successNotice}</span>
            </div>
            <button onClick={() => setSuccessNotice(null)} className="p-1 hover:bg-black hover:text-white">
              <X size={16} />
            </button>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-4 border-4 border-black bg-bauhaus-red font-mono text-sm font-black text-white shadow-[6px_6px_0px_0px_#000000] flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="p-1 hover:bg-black text-white">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Operations Bar */}
      <div className="border-4 border-black bg-white p-5 shadow-[6px_6px_0px_0px_#000000] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* User Telemetry */}
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Operator'}
              className="w-12 h-12 border-2 border-black object-cover"
            />
          ) : (
            <div className="w-12 h-12 bg-bauhaus-blue text-white border-2 border-black flex items-center justify-center font-black">
              {user.displayName?.charAt(0) || 'U'}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black uppercase text-sm tracking-tight text-black">
                {user.displayName || 'Authorized User'}
              </span>
              <span className="px-2 py-0.5 bg-emerald-500 text-white font-mono text-[10px] font-black uppercase">
                DOCS CONNECTED
              </span>
            </div>
            <p className="font-mono text-xs text-neutral-500 font-bold">{user.email}</p>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadDocuments()}
            disabled={loadingDocs}
            className="px-3 py-2 border-2 border-black bg-white text-black font-black text-xs uppercase flex items-center gap-2 hover:bg-neutral-100 shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
            title="Refresh documents list"
          >
            <RefreshCw size={14} className={loadingDocs ? 'animate-spin' : ''} />
            <span>SYNC</span>
          </button>

          <button
            onClick={() => {
              playSound('click');
              setIsCreateOpen(true);
            }}
            className="px-4 py-2 border-2 border-black bg-bauhaus-yellow text-black font-black text-xs uppercase flex items-center gap-2 hover:bg-yellow-400 shadow-[2px_2px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer"
          >
            <Plus size={16} className="stroke-[3]" />
            <span>NEW DOC</span>
          </button>

          <button
            onClick={() => {
              playSound('click');
              logout();
            }}
            className="px-3 py-2 border-2 border-black bg-neutral-200 text-black font-black text-xs uppercase hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Document Index (col-span-5) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Search Header */}
          <div className="border-4 border-black bg-white p-4 shadow-[6px_6px_0px_0px_#000000] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-black uppercase tracking-wider text-neutral-500">
                GOOGLE DOCS REPOSITORY ({docs.length})
              </span>
              <span className="font-mono text-xs bg-black text-white px-2 py-0.5 font-bold">
                MIME: DOCX/GDOC
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents by title..."
                className="w-full pl-9 pr-4 py-2 border-2 border-black font-mono text-xs font-bold uppercase focus:outline-none focus:bg-yellow-50"
              />
            </div>
          </div>

          {/* Document List View */}
          <div className="border-4 border-black bg-neutral-100 p-3 shadow-[6px_6px_0px_0px_#000000] space-y-2 max-h-[640px] overflow-y-auto">
            {loadingDocs ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-black border-t-bauhaus-blue animate-spin mx-auto"></div>
                <p className="font-mono text-xs font-black uppercase text-neutral-600">
                  Retrieving Google Docs Index...
                </p>
              </div>
            ) : docs.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-black bg-white text-center space-y-4">
                <FileText className="mx-auto text-neutral-400 stroke-[1.5]" size={40} />
                <div>
                  <h4 className="font-black uppercase text-sm">No Google Docs Found</h4>
                  <p className="font-mono text-xs text-neutral-500 mt-1">
                    Create a new document or generate a Project Dossier using the studio tools.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="px-4 py-2 border-2 border-black bg-bauhaus-yellow font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000000]"
                >
                  Create First Document
                </button>
              </div>
            ) : (
              docs.map((docItem) => {
                const isSelected = selectedDocId === docItem.id;
                const formattedDate = docItem.modifiedTime
                  ? new Date(docItem.modifiedTime).toLocaleDateString()
                  : 'N/A';

                return (
                  <div
                    key={docItem.id}
                    onClick={() => handleSelectDoc(docItem)}
                    className={`p-3 border-2 border-black transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-bauhaus-blue text-white shadow-[4px_4px_0px_0px_#000000] translate-x-1'
                        : 'bg-white hover:bg-neutral-50 shadow-[2px_2px_0px_0px_#000000]'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div
                        className={`p-2 border border-black shrink-0 ${
                          isSelected ? 'bg-white text-bauhaus-blue' : 'bg-neutral-100 text-bauhaus-blue'
                        }`}
                      >
                        <FileText size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-black text-xs uppercase tracking-tight truncate leading-snug">
                          {docItem.name}
                        </h4>
                        <div
                          className={`flex items-center gap-2 font-mono text-[10px] mt-1 ${
                            isSelected ? 'text-white/80' : 'text-neutral-500'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <Calendar size={10} />
                            {formattedDate}
                          </span>
                          {docItem.owners?.[0]?.displayName && (
                            <span className="truncate">• {docItem.owners[0].displayName}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {docItem.webViewLink && (
                        <a
                          href={docItem.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`p-1.5 border border-black transition-colors ${
                            isSelected ? 'bg-white text-black hover:bg-neutral-200' : 'bg-neutral-100 hover:bg-black hover:text-white'
                          }`}
                          title="Open directly in Google Docs"
                        >
                          <ExternalLink size={12} />
                        </a>
                      )}
                      <button
                        onClick={(e) => triggerDeleteConfirmation(docItem, e)}
                        className={`p-1.5 border border-black transition-colors ${
                          isSelected ? 'bg-bauhaus-red text-white hover:bg-red-700' : 'bg-neutral-100 text-bauhaus-red hover:bg-bauhaus-red hover:text-white'
                        }`}
                        title="Delete document"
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

        {/* Right Column: Document Studio / Inspector / Quick Tools (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* If a Document is Selected */}
          {selectedDocId ? (
            <div className="border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] p-6 space-y-6">
              {loadingDocDetail ? (
                <div className="p-16 text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-black border-t-bauhaus-yellow animate-spin mx-auto"></div>
                  <p className="font-mono text-xs font-black uppercase text-neutral-600">
                    Inspecting Document Structural Elements...
                  </p>
                </div>
              ) : selectedDocDetail ? (
                <>
                  {/* Doc Header & Action Controls */}
                  <div className="border-b-4 border-black pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="inline-flex items-center gap-2 px-2 py-0.5 bg-black text-white font-mono text-[10px] font-black uppercase">
                        DOC ID: {selectedDocDetail.documentId.substring(0, 14)}...
                      </div>
                      <h3 className="text-2xl font-black uppercase tracking-tight text-black break-words">
                        {selectedDocDetail.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          playSound('click');
                          setRenamedTitle(selectedDocDetail.title);
                          setIsRenameOpen(true);
                        }}
                        className="px-3 py-1.5 border-2 border-black bg-white hover:bg-neutral-100 text-black font-black text-xs uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
                      >
                        <FileEdit size={13} />
                        <span>RENAME</span>
                      </button>

                      <button
                        onClick={() => {
                          playSound('click');
                          setIsAppendOpen(true);
                        }}
                        className="px-3 py-1.5 border-2 border-black bg-bauhaus-yellow hover:bg-yellow-400 text-black font-black text-xs uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_#000000] cursor-pointer"
                      >
                        <Plus size={13} className="stroke-[3]" />
                        <span>APPEND TEXT</span>
                      </button>

                      <a
                        href={`https://docs.google.com/document/d/${selectedDocDetail.documentId}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 border-2 border-black bg-bauhaus-blue text-white font-black text-xs uppercase flex items-center gap-1 shadow-[2px_2px_0px_0px_#000000] hover:bg-blue-800 cursor-pointer"
                      >
                        <ExternalLink size={13} />
                        <span>OPEN IN DOCS</span>
                      </a>
                    </div>
                  </div>

                  {/* Structural Telemetry Badge Matrix */}
                  {docMetrics && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="border-2 border-black p-3 bg-neutral-50 shadow-[2px_2px_0px_0px_#000000]">
                        <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold block">WORDS</span>
                        <span className="text-xl font-black text-black">{docMetrics.wordCount}</span>
                      </div>
                      <div className="border-2 border-black p-3 bg-neutral-50 shadow-[2px_2px_0px_0px_#000000]">
                        <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold block">CHARACTERS</span>
                        <span className="text-xl font-black text-black">{docMetrics.characterCount}</span>
                      </div>
                      <div className="border-2 border-black p-3 bg-neutral-50 shadow-[2px_2px_0px_0px_#000000]">
                        <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold block">PARAGRAPHS</span>
                        <span className="text-xl font-black text-black">{docMetrics.paragraphCount}</span>
                      </div>
                      <div className="border-2 border-black p-3 bg-neutral-50 shadow-[2px_2px_0px_0px_#000000]">
                        <span className="font-mono text-[10px] text-neutral-500 uppercase font-bold block">HEADINGS</span>
                        <span className="text-xl font-black text-black">{docMetrics.headings.length}</span>
                      </div>
                    </div>
                  )}

                  {/* Append Drawer */}
                  <AnimatePresence>
                    {isAppendOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-2 border-black bg-yellow-50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-xs uppercase tracking-wider flex items-center gap-2 text-black">
                            <Plus size={14} className="stroke-[3]" />
                            APPEND TEXT TO GOOGLE DOCUMENT
                          </h4>
                          <button onClick={() => setIsAppendOpen(false)} className="p-1 hover:bg-black hover:text-white">
                            <X size={14} />
                          </button>
                        </div>
                        <textarea
                          rows={4}
                          value={textToAppend}
                          onChange={(e) => setTextToAppend(e.target.value)}
                          placeholder="Type or paste text to append to the end of this document..."
                          className="w-full p-3 border-2 border-black font-mono text-xs font-bold focus:outline-none bg-white"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsAppendOpen(false)}
                            className="px-3 py-1.5 border border-black bg-white text-xs font-black uppercase hover:bg-neutral-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={triggerAppendConfirmation}
                            disabled={!textToAppend.trim()}
                            className="px-4 py-1.5 border-2 border-black bg-bauhaus-blue text-white text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000000] hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
                          >
                            Proceed to Append
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {isRenameOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-2 border-black bg-neutral-50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-xs uppercase tracking-wider flex items-center gap-2 text-black">
                            <FileEdit size={14} />
                            RENAME DOCUMENT TITLE
                          </h4>
                          <button onClick={() => setIsRenameOpen(false)} className="p-1 hover:bg-black hover:text-white">
                            <X size={14} />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={renamedTitle}
                          onChange={(e) => setRenamedTitle(e.target.value)}
                          placeholder="New Document Title"
                          className="w-full p-2 border-2 border-black font-mono text-xs font-bold bg-white focus:outline-none"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setIsRenameOpen(false)}
                            className="px-3 py-1.5 border border-black bg-white text-xs font-black uppercase hover:bg-neutral-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={triggerRenameConfirmation}
                            disabled={!renamedTitle.trim() || renamedTitle.trim() === selectedDocDetail.title}
                            className="px-4 py-1.5 border-2 border-black bg-bauhaus-yellow text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000000] hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
                          >
                            Save Title
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Document Body Preview */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-black uppercase tracking-wider text-neutral-500">
                        LIVE TEXT STREAM PREVIEW
                      </span>
                      <button
                        onClick={() => handleSelectDoc(selectedDocDetail as any)}
                        className="font-mono text-[10px] text-bauhaus-blue font-black uppercase hover:underline flex items-center gap-1"
                      >
                        <RefreshCw size={10} />
                        RE-FETCH AST
                      </button>
                    </div>

                    <div className="border-2 border-black bg-neutral-50 p-4 font-mono text-xs leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap selection:bg-bauhaus-yellow">
                      {docMetrics?.plainText ? (
                        docMetrics.plainText
                      ) : (
                        <span className="italic text-neutral-400 font-bold">
                          Document is currently empty. Use the Append tool or open in Google Docs to begin writing.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Destructive Delete Action for Selected Doc */}
                  <div className="pt-2 border-t-2 border-black flex items-center justify-between">
                    <span className="font-mono text-xs text-neutral-500 font-bold uppercase">
                      Destructive Operation
                    </span>
                    <button
                      onClick={() => triggerDeleteConfirmation(selectedDocDetail)}
                      className="px-3 py-1.5 border-2 border-black bg-white hover:bg-bauhaus-red hover:text-white text-bauhaus-red font-black text-xs uppercase flex items-center gap-1.5 transition-colors cursor-pointer shadow-[2px_2px_0px_0px_#000000]"
                    >
                      <Trash2 size={13} />
                      <span>REMOVE THIS DOCUMENT</span>
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            /* Quick Creation / Workspace Publishing Matrix */
            <div className="border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] p-6 space-y-6">
              <div className="border-b-4 border-black pb-4 space-y-2">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-bauhaus-yellow text-black font-mono text-xs font-black uppercase">
                  <Sparkles size={14} />
                  GOOGLE WORKSPACE PUBLISHING PROTOCOL
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight text-black">
                  BAUHAUS AUTOMATED DISPATCH MATRIX
                </h3>
                <p className="text-sm font-bold text-neutral-600 leading-relaxed">
                  Select a document from the left directory to read or edit its contents, or dispatch one of the automated publication templates below to instantly generate structural documents in your Google Docs repository.
                </p>
              </div>

              {/* Template Generator 1: Architectural Project Dossier */}
              <div className="border-2 border-black p-5 bg-neutral-50 space-y-4 shadow-[4px_4px_0px_0px_#000000]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-bauhaus-blue text-white flex items-center justify-center font-black">
                      <Layers size={16} />
                    </div>
                    <h4 className="font-black text-sm uppercase tracking-tight">
                      Architectural Project Dossier
                    </h4>
                  </div>
                  <span className="font-mono text-[10px] bg-black text-white px-2 py-0.5 font-bold">
                    AUTOMATED AST
                  </span>
                </div>

                <p className="text-xs font-bold text-neutral-600">
                  Compiles full technical specifications, Bauhaus execution metrics, and architecture diagrams for any of coDY's projects into a publication-ready Google Document.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div className="sm:col-span-2">
                    <select
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="w-full p-2 border-2 border-black font-mono text-xs font-bold bg-white focus:outline-none"
                    >
                      {PROJECTS.map((proj) => (
                        <option key={proj.id} value={proj.id}>
                          {proj.title} ({proj.category})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleExportProjectDossier}
                    disabled={isExportingProject}
                    className="w-full py-2 px-3 border-2 border-black bg-bauhaus-blue text-white font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000000] hover:bg-blue-800 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isExportingProject ? (
                      <RefreshCw size={13} className="animate-spin" />
                    ) : (
                      <Send size={13} />
                    )}
                    <span>{isExportingProject ? 'GENERATING...' : 'EXPORT TO DOC'}</span>
                  </button>
                </div>
              </div>

              {/* Template Generator 2: Structural Resume / CV */}
              <div className="border-2 border-black p-5 bg-neutral-50 space-y-4 shadow-[4px_4px_0px_0px_#000000]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-bauhaus-yellow text-black flex items-center justify-center font-black">
                      <BookOpen size={16} />
                    </div>
                    <h4 className="font-black text-sm uppercase tracking-tight">
                      Structural Curriculum Vitae (CV)
                    </h4>
                  </div>
                  <span className="font-mono text-[10px] bg-black text-white px-2 py-0.5 font-bold">
                    SSoT VERIFIED
                  </span>
                </div>

                <p className="text-xs font-bold text-neutral-600">
                  Exports Võ Duy Bình's software engineering background, full technical spectrum, education, and career chronology into an editable Google Doc.
                </p>

                <button
                  onClick={handleExportResume}
                  disabled={isExportingResume}
                  className="py-2.5 px-4 border-2 border-black bg-bauhaus-yellow text-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000000] hover:bg-yellow-400 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  {isExportingResume ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Download size={14} className="stroke-[2.5]" />
                  )}
                  <span>{isExportingResume ? 'EXPORTING...' : 'DISPATCH CV TO GOOGLE DOCS'}</span>
                </button>
              </div>

              {/* Template Generator 3: Blank Canvas Document */}
              <div className="border-2 border-black p-5 bg-neutral-50 space-y-3 shadow-[4px_4px_0px_0px_#000000]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-black text-white flex items-center justify-center font-black">
                    <FilePlus2 size={16} />
                  </div>
                  <h4 className="font-black text-sm uppercase tracking-tight">
                    Blank Document Canvas
                  </h4>
                </div>
                <p className="text-xs font-bold text-neutral-600">
                  Create a custom titled Google Document directly from this terminal with custom initial content.
                </p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="py-2 px-4 border-2 border-black bg-white text-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000000] hover:bg-neutral-100 cursor-pointer flex items-center gap-2"
                >
                  <Plus size={14} className="stroke-[3]" />
                  <span>INITIALIZE NEW DOCUMENT</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Document */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="w-full max-w-lg bg-white border-4 border-black shadow-[10px_10px_0px_0px_#000000] overflow-hidden"
            >
              <div className="p-4 bg-bauhaus-yellow border-b-4 border-black flex items-center justify-between text-black">
                <div className="flex items-center gap-2 font-black uppercase tracking-tight text-lg">
                  <FilePlus2 size={20} />
                  <span>CREATE GOOGLE DOCUMENT</span>
                </div>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1 border border-black bg-white hover:bg-black hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateDocument} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="font-mono text-xs font-black uppercase text-neutral-600 block">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newDocTitle}
                    onChange={(e) => setNewDocTitle(e.target.value)}
                    placeholder="e.g. Bauhaus Architecture Blueprint 2026"
                    className="w-full p-2.5 border-2 border-black font-mono text-xs font-bold focus:outline-none focus:bg-yellow-50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-xs font-black uppercase text-neutral-600 block">
                    Initial Content (Optional)
                  </label>
                  <textarea
                    rows={4}
                    value={newDocContent}
                    onChange={(e) => setNewDocContent(e.target.value)}
                    placeholder="Provide initial paragraphs or structural briefing notes..."
                    className="w-full p-2.5 border-2 border-black font-mono text-xs font-bold focus:outline-none focus:bg-yellow-50"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2 border-2 border-black bg-white text-xs font-black uppercase hover:bg-neutral-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreating || !newDocTitle.trim()}
                    className="px-5 py-2 border-2 border-black bg-bauhaus-yellow text-black text-xs font-black uppercase shadow-[3px_3px_0px_0px_#000000] hover:bg-yellow-400 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    {isCreating ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Check size={14} className="stroke-[3]" />
                    )}
                    <span>{isCreating ? 'CREATING...' : 'DISPATCH DOCUMENT'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Destructive & Mutating Confirmation Modal */}
      <DocsConfirmationModal
        isOpen={confirmModal.isOpen}
        title={
          confirmModal.type === 'delete'
            ? 'DELETE GOOGLE DOCUMENT'
            : confirmModal.type === 'append'
            ? 'CONFIRM APPEND TEXT TO DOCUMENT'
            : 'CONFIRM DOCUMENT RENAME'
        }
        docTitle={
          confirmModal.targetDoc
            ? 'title' in confirmModal.targetDoc
              ? confirmModal.targetDoc.title
              : confirmModal.targetDoc.name
            : ''
        }
        docId={
          confirmModal.targetDoc
            ? 'documentId' in confirmModal.targetDoc
              ? confirmModal.targetDoc.documentId
              : confirmModal.targetDoc.id
            : undefined
        }
        description={confirmModal.description}
        actionType={confirmModal.type}
        isLoading={isAppending || isRenaming}
        onConfirm={
          confirmModal.type === 'delete'
            ? executeDeleteDoc
            : confirmModal.type === 'append'
            ? executeAppendText
            : executeRename
        }
        onCancel={() =>
          setConfirmModal({ isOpen: false, type: 'delete', targetDoc: null, description: '' })
        }
      />
    </div>
  );
};
