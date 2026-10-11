import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Table, Search, Plus, Trash2, ExternalLink, RefreshCw, 
  Sparkles, Check, AlertCircle, PlusSquare, Layers, 
  Edit3, User, Database, Send, LogOut, FileSpreadsheet,
  ArrowRight, X, ShieldAlert, Cpu, Download, Eye, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { playSound } from '../lib/audio';
import { PROJECTS, SKILLS } from '../constants';
import { 
  listGoogleSheets, 
  getSpreadsheetMetadata, 
  getSheetValues, 
  createSpreadsheet, 
  appendSheetValues, 
  updateSheetValues, 
  renameSpreadsheet, 
  deleteSpreadsheet, 
  exportProjectsToSpreadsheet, 
  exportSkillsToSpreadsheet, 
  GoogleSheetFileItem, 
  GoogleSpreadsheetMetadata, 
  SheetValueRange 
} from '../services/sheetsService';
import { SheetsConfirmationModal } from './SheetsConfirmationModal';

export const GoogleSheetsStudio: React.FC = () => {
  const { user, accessToken, getAccessToken, loginWithGoogle, logout } = useAuth();

  const [sheetsList, setSheetsList] = useState<GoogleSheetFileItem[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string | null>(null);
  const [spreadsheetMetadata, setSpreadsheetMetadata] = useState<GoogleSpreadsheetMetadata | null>(null);
  const [activeTabName, setActiveTabName] = useState<string>('');
  const [gridData, setGridData] = useState<SheetValueRange | null>(null);
  
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [loadingGrid, setLoadingGrid] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Form States
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [newSheetTitle, setNewSheetTitle] = useState<string>('');
  const [newTabTitle, setNewTabTitle] = useState<string>('Ledger');
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Append Row State
  const [isAppendOpen, setIsAppendOpen] = useState<boolean>(false);
  const [appendValuesInput, setAppendValuesInput] = useState<string>('');
  const [isAppending, setIsAppending] = useState<boolean>(false);

  // Rename State
  const [isRenameOpen, setIsRenameOpen] = useState<boolean>(false);
  const [renamedTitle, setRenamedTitle] = useState<string>('');
  const [isRenaming, setIsRenaming] = useState<boolean>(false);

  // Edit Single Cell State
  const [isEditCellOpen, setIsEditCellOpen] = useState<boolean>(false);
  const [editCellCoords, setEditCellCoords] = useState<{ row: number; col: number; cellRef: string }>({ row: 0, col: 0, cellRef: 'A1' });
  const [editCellValue, setEditCellValue] = useState<string>('');
  const [isUpdatingCell, setIsUpdatingCell] = useState<boolean>(false);

  // Export State
  const [isExportingProjects, setIsExportingProjects] = useState<boolean>(false);
  const [isExportingSkills, setIsExportingSkills] = useState<boolean>(false);

  // Mandatory Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'delete' | 'append' | 'update' | 'rename';
    targetSheet: GoogleSheetFileItem | null;
    description: string;
    actionPayload?: any;
  }>({
    isOpen: false,
    type: 'delete',
    targetSheet: null,
    description: '',
  });

  // Clear notice after 4.5 seconds
  useEffect(() => {
    if (successNotice) {
      const timer = setTimeout(() => setSuccessNotice(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [successNotice]);

  // Fetch Spreadsheets List
  const fetchSpreadsheets = useCallback(async (query: string = '') => {
    setError(null);
    setLoadingList(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error('Access token unavailable. Please sign in to Google Workspace.');
      }
      const files = await listGoogleSheets(token, query);
      setSheetsList(files);
      if (files.length > 0 && !selectedSheetId) {
        setSelectedSheetId(files[0].id);
      }
    } catch (err: any) {
      console.error('Error fetching sheets:', err);
      setError(err.message || 'Failed to list spreadsheets');
    } finally {
      setLoadingList(false);
    }
  }, [getAccessToken, selectedSheetId]);

  // Initial Load on Auth
  useEffect(() => {
    if (user) {
      fetchSpreadsheets(searchQuery);
    }
  }, [user, fetchSpreadsheets, searchQuery]);

  // Fetch Spreadsheet Details and Grid when selectedSheetId or activeTabName changes
  const fetchSpreadsheetContent = useCallback(async (sheetId: string, tabNameOverride?: string) => {
    setError(null);
    setLoadingGrid(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      // 1. Fetch Metadata first to get tabs
      const meta = await getSpreadsheetMetadata(token, sheetId);
      setSpreadsheetMetadata(meta);

      // Determine active tab
      const availableSheets = meta.sheets || [];
      const firstTabName = availableSheets[0]?.properties?.title || 'Sheet1';
      const targetTab = tabNameOverride || activeTabName || firstTabName;
      setActiveTabName(targetTab);

      // 2. Fetch Values for the target tab
      const range = `${targetTab}!A1:Z100`;
      const data = await getSheetValues(token, sheetId, range);
      setGridData(data);
    } catch (err: any) {
      console.error('Error fetching spreadsheet content:', err);
      setError(err.message || 'Failed to load spreadsheet contents');
    } finally {
      setLoadingGrid(false);
    }
  }, [getAccessToken, activeTabName]);

  useEffect(() => {
    if (selectedSheetId && user) {
      fetchSpreadsheetContent(selectedSheetId);
    }
  }, [selectedSheetId, user, fetchSpreadsheetContent]);

  // Handle Tab Switch
  const handleTabSwitch = (tabName: string) => {
    playSound('click');
    setActiveTabName(tabName);
    if (selectedSheetId) {
      fetchSpreadsheetContent(selectedSheetId, tabName);
    }
  };

  // Convert column index (0-based) to letter (A, B, C...)
  const getColumnLetter = (colIndex: number): string => {
    return String.fromCharCode(65 + colIndex);
  };

  // -------------------------------------------------------------
  // USER ACTIONS WITH MANDATORY CONFIRMATION GATES
  // -------------------------------------------------------------

  // 1. CREATE SPREADSHEET
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSheetTitle.trim()) return;

    setIsCreating(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const initialHeaders = [
        ['INDEX', 'ITEM_IDENTIFIER', 'CLASSIFICATION', 'TIMESTAMP', 'STATUS'],
        ['1', 'INITIAL_NODE_DATA', 'BAUHAUS_STRUCTURE', new Date().toISOString(), 'ACTIVE']
      ];

      const res = await createSpreadsheet(
        token, 
        newSheetTitle.trim(), 
        newTabTitle.trim() || 'Ledger', 
        initialHeaders
      );

      playSound('success');
      setSuccessNotice(`Created spreadsheet: "${newSheetTitle.trim()}"`);
      setIsCreateOpen(false);
      setNewSheetTitle('');
      
      await fetchSpreadsheets();
      setSelectedSheetId(res.spreadsheetId);
    } catch (err: any) {
      console.error('Create spreadsheet error:', err);
      setError(err.message || 'Failed to create spreadsheet');
    } finally {
      setIsCreating(false);
    }
  };

  // 2. APPEND ROW (Triggers confirmation gate)
  const promptAppendRow = () => {
    playSound('click');
    if (!appendValuesInput.trim() || !selectedSheetId) return;

    const currentFile = sheetsList.find(s => s.id === selectedSheetId) || null;
    const valuesArray = appendValuesInput.split(',').map(s => s.trim());

    setConfirmModal({
      isOpen: true,
      type: 'append',
      targetSheet: currentFile,
      description: `You are about to append a new row containing ${valuesArray.length} cell value(s) into tab "${activeTabName}" of "${currentFile?.name || 'Spreadsheet'}".`,
      actionPayload: { valuesArray }
    });
  };

  const executeConfirmedAppend = async () => {
    if (!selectedSheetId || !confirmModal.actionPayload?.valuesArray) return;
    setIsAppending(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const range = `${activeTabName || 'Sheet1'}!A1`;
      await appendSheetValues(token, selectedSheetId, range, [confirmModal.actionPayload.valuesArray]);

      playSound('success');
      setSuccessNotice('Row appended successfully.');
      setIsAppendOpen(false);
      setAppendValuesInput('');
      setConfirmModal(prev => ({ ...prev, isOpen: false }));
      
      // Refresh grid
      await fetchSpreadsheetContent(selectedSheetId, activeTabName);
    } catch (err: any) {
      console.error('Append row error:', err);
      setError(err.message || 'Failed to append row');
    } finally {
      setIsAppending(false);
    }
  };

  // 3. EDIT CELL (Triggers confirmation gate)
  const openEditCellModal = (rowIndex: number, colIndex: number, currentVal: any) => {
    playSound('click');
    const cellRef = `${getColumnLetter(colIndex)}${rowIndex + 1}`;
    setEditCellCoords({ row: rowIndex, col: colIndex, cellRef });
    setEditCellValue(currentVal !== null && currentVal !== undefined ? String(currentVal) : '');
    setIsEditCellOpen(true);
  };

  const promptUpdateCell = () => {
    playSound('click');
    if (!selectedSheetId) return;

    const currentFile = sheetsList.find(s => s.id === selectedSheetId) || null;
    const fullRange = `${activeTabName || 'Sheet1'}!${editCellCoords.cellRef}`;

    setConfirmModal({
      isOpen: true,
      type: 'update',
      targetSheet: currentFile,
      description: `You are about to update cell ${editCellCoords.cellRef} in tab "${activeTabName}" to value: "${editCellValue}". This modifies spreadsheet data.`,
      actionPayload: { range: fullRange, value: editCellValue }
    });
  };

  const executeConfirmedCellUpdate = async () => {
    if (!selectedSheetId || !confirmModal.actionPayload) return;
    setIsUpdatingCell(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const { range, value } = confirmModal.actionPayload;
      await updateSheetValues(token, selectedSheetId, range, [[value]]);

      playSound('success');
      setSuccessNotice(`Cell ${editCellCoords.cellRef} updated successfully.`);
      setIsEditCellOpen(false);
      setConfirmModal(prev => ({ ...prev, isOpen: false }));

      // Refresh grid
      await fetchSpreadsheetContent(selectedSheetId, activeTabName);
    } catch (err: any) {
      console.error('Update cell error:', err);
      setError(err.message || 'Failed to update cell');
    } finally {
      setIsUpdatingCell(false);
    }
  };

  // 4. RENAME SPREADSHEET (Triggers confirmation gate)
  const promptRename = () => {
    playSound('click');
    if (!renamedTitle.trim() || !selectedSheetId) return;

    const currentFile = sheetsList.find(s => s.id === selectedSheetId) || null;
    setConfirmModal({
      isOpen: true,
      type: 'rename',
      targetSheet: currentFile,
      description: `Rename spreadsheet from "${currentFile?.name}" to "${renamedTitle.trim()}".`,
      actionPayload: { newTitle: renamedTitle.trim() }
    });
  };

  const executeConfirmedRename = async () => {
    if (!selectedSheetId || !confirmModal.actionPayload?.newTitle) return;
    setIsRenaming(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      await renameSpreadsheet(token, selectedSheetId, confirmModal.actionPayload.newTitle);
      playSound('success');
      setSuccessNotice(`Renamed to "${confirmModal.actionPayload.newTitle}".`);
      setIsRenameOpen(false);
      setConfirmModal(prev => ({ ...prev, isOpen: false }));
      
      await fetchSpreadsheets();
      if (selectedSheetId) {
        await fetchSpreadsheetContent(selectedSheetId, activeTabName);
      }
    } catch (err: any) {
      console.error('Rename error:', err);
      setError(err.message || 'Failed to rename spreadsheet');
    } finally {
      setIsRenaming(false);
    }
  };

  // 5. DELETE SPREADSHEET (Triggers confirmation gate)
  const promptDelete = (sheet: GoogleSheetFileItem) => {
    playSound('click');
    setConfirmModal({
      isOpen: true,
      type: 'delete',
      targetSheet: sheet,
      description: `Are you sure you want to move spreadsheet "${sheet.name}" to Google Drive Trash? This operation removes it from active Workspace view.`,
      actionPayload: { sheetId: sheet.id }
    });
  };

  const executeConfirmedDelete = async () => {
    if (!confirmModal.actionPayload?.sheetId) return;
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const targetId = confirmModal.actionPayload.sheetId;
      await deleteSpreadsheet(token, targetId);

      playSound('success');
      setSuccessNotice('Spreadsheet moved to trash.');
      setConfirmModal(prev => ({ ...prev, isOpen: false }));

      if (selectedSheetId === targetId) {
        setSelectedSheetId(null);
        setSpreadsheetMetadata(null);
        setGridData(null);
      }
      await fetchSpreadsheets();
    } catch (err: any) {
      console.error('Delete spreadsheet error:', err);
      setError(err.message || 'Failed to delete spreadsheet');
    }
  };

  // 6. EXPORT TEMPLATES
  const handleExportProjects = async () => {
    playSound('click');
    setIsExportingProjects(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const res = await exportProjectsToSpreadsheet(token, PROJECTS);
      playSound('success');
      setSuccessNotice('Projects Matrix exported to Google Sheets!');
      await fetchSpreadsheets();
      setSelectedSheetId(res.spreadsheetId);
    } catch (err: any) {
      console.error('Export projects error:', err);
      setError(err.message || 'Failed to export projects');
    } finally {
      setIsExportingProjects(false);
    }
  };

  const handleExportSkills = async () => {
    playSound('click');
    setIsExportingSkills(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('Access token unavailable');

      const res = await exportSkillsToSpreadsheet(token, SKILLS);
      playSound('success');
      setSuccessNotice('Skills Competency Ledger exported to Google Sheets!');
      await fetchSpreadsheets();
      setSelectedSheetId(res.spreadsheetId);
    } catch (err: any) {
      console.error('Export skills error:', err);
      setError(err.message || 'Failed to export skills');
    } finally {
      setIsExportingSkills(false);
    }
  };

  // Master confirmation router
  const handleModalConfirm = () => {
    switch (confirmModal.type) {
      case 'delete':
        executeConfirmedDelete();
        break;
      case 'append':
        executeConfirmedAppend();
        break;
      case 'update':
        executeConfirmedCellUpdate();
        break;
      case 'rename':
        executeConfirmedRename();
        break;
    }
  };

  // -------------------------------------------------------------
  // NON-AUTHENTICATED STATE VIEW
  // -------------------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="border-4 border-black bg-white p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000000] text-center space-y-6">
          <div className="w-16 h-16 bg-emerald-600 border-4 border-black text-white flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_#000000]">
            <FileSpreadsheet size={32} />
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter text-black">
              GOOGLE SHEETS WORKSPACE NODE
            </h2>
            <p className="text-sm font-bold text-neutral-600">
              Access and manage your cloud spreadsheets directly within coDY’s Bauhaus Brutalist architecture. Requires Google Workspace OAuth permission.
            </p>
          </div>

          <div className="inline-block p-4 border-2 border-black bg-neutral-50 text-left font-mono text-xs max-w-md space-y-2">
            <div className="font-bold uppercase text-black border-b border-black pb-1">
              Required Workspace Scopes:
            </div>
            <ul className="list-disc list-inside space-y-1 text-neutral-700">
              <li>https://www.googleapis.com/auth/spreadsheets</li>
              <li>https://www.googleapis.com/auth/spreadsheets.readonly</li>
              <li>https://www.googleapis.com/auth/drive.readonly</li>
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

  const selectedFile = sheetsList.find(s => s.id === selectedSheetId);
  const rows = gridData?.values || [];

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

      {/* Top Controls Bar */}
      <div className="border-4 border-black bg-white p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000000] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 border-2 border-black text-white flex items-center justify-center font-black">
            <Table size={20} />
          </div>
          <div>
            <h2 className="font-black text-lg sm:text-xl uppercase tracking-tighter text-black leading-none">
              GOOGLE SHEETS MATRIX
            </h2>
            <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase">
              WORKSPACE INTEGRATION // AUTHENTICATED
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              playSound('click');
              setIsCreateOpen(true);
            }}
            className="px-3.5 py-1.5 border-2 border-black bg-bauhaus-yellow hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} className="stroke-[3]" />
            <span>New Sheet</span>
          </button>

          <button
            onClick={handleExportProjects}
            disabled={isExportingProjects}
            className="px-3 py-1.5 border-2 border-black bg-bauhaus-blue hover:bg-blue-700 text-white font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
            title="Export Projects to a Google Spreadsheet"
          >
            <Sparkles size={14} />
            <span className="hidden sm:inline">Export Projects</span>
          </button>

          <button
            onClick={handleExportSkills}
            disabled={isExportingSkills}
            className="px-3 py-1.5 border-2 border-black bg-black hover:bg-neutral-800 text-white font-black text-xs uppercase tracking-tight shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
            title="Export Skills Matrix to a Google Spreadsheet"
          >
            <Database size={14} />
            <span className="hidden sm:inline">Export Skills</span>
          </button>

          <button
            onClick={() => fetchSpreadsheets(searchQuery)}
            disabled={loadingList}
            className="p-1.5 border-2 border-black bg-neutral-100 hover:bg-neutral-200 text-black cursor-pointer shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
            title="Refresh Spreadsheets"
          >
            <RefreshCw size={15} className={loadingList ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Main Studio Grid: Left Sidebar + Right Grid Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ================= LEFT COLUMN: SPREADSHEETS LIST ================= */}
        <div className="lg:col-span-4 border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] overflow-hidden">
          {/* Search Header */}
          <div className="p-3 border-b-4 border-black bg-neutral-100">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH SPREADSHEETS..."
                className="w-full pl-8 pr-3 py-1.5 border-2 border-black bg-white font-mono text-xs font-bold uppercase placeholder-neutral-400 focus:outline-none focus:bg-yellow-50"
              />
              <Search size={14} className="absolute left-2.5 top-2.5 text-neutral-500" />
            </div>
          </div>

          {/* List Container */}
          <div className="divide-y-2 divide-black max-h-[550px] overflow-y-auto">
            {loadingList && sheetsList.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs font-bold text-neutral-500">
                LOADING SPREADSHEETS...
              </div>
            ) : sheetsList.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs space-y-3">
                <p className="font-bold text-neutral-500">NO SPREADSHEETS DETECTED</p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="px-3 py-1.5 border-2 border-black bg-bauhaus-yellow font-black text-xs uppercase"
                >
                  Create First Sheet
                </button>
              </div>
            ) : (
              sheetsList.map((sheet) => {
                const isSelected = selectedSheetId === sheet.id;
                return (
                  <div
                    key={sheet.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedSheetId(sheet.id);
                    }}
                    className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected 
                        ? 'bg-bauhaus-yellow text-black' 
                        : 'hover:bg-neutral-50 text-black'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <FileSpreadsheet 
                        size={18} 
                        className={isSelected ? 'text-black' : 'text-emerald-700'} 
                      />
                      <div className="min-w-0">
                        <h4 className="font-black text-xs uppercase tracking-tight truncate">
                          {sheet.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-neutral-600">
                          <span>{sheet.modifiedTime ? new Date(sheet.modifiedTime).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          promptDelete(sheet);
                        }}
                        className="p-1 border border-black bg-white hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer"
                        title="Delete spreadsheet (with confirmation)"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT COLUMN: INTERACTIVE GRID VIEWER ================= */}
        <div className="lg:col-span-8 border-4 border-black bg-white shadow-[6px_6px_0px_0px_#000000] overflow-hidden flex flex-col">
          
          {/* Active File Header */}
          {selectedFile ? (
            <div className="p-4 border-b-4 border-black bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-black text-white font-mono text-[10px] font-black uppercase">
                    SPREADSHEET
                  </span>
                  <h3 className="font-black text-base sm:text-lg uppercase tracking-tight text-black truncate">
                    {selectedFile.name}
                  </h3>
                </div>
                <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
                  ID: {selectedFile.id.slice(0, 18)}...
                </div>
              </div>

              {/* Actions on Active File */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playSound('click');
                    setRenamedTitle(selectedFile.name);
                    setIsRenameOpen(true);
                  }}
                  className="px-2.5 py-1 border-2 border-black bg-white hover:bg-neutral-100 font-black text-xs uppercase shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
                  title="Rename Spreadsheet"
                >
                  <Edit3 size={13} />
                  <span>Rename</span>
                </button>

                <button
                  onClick={() => {
                    playSound('click');
                    setIsAppendOpen(true);
                  }}
                  className="px-2.5 py-1 border-2 border-black bg-bauhaus-blue text-white hover:bg-blue-800 font-black text-xs uppercase shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1 cursor-pointer"
                  title="Append New Row"
                >
                  <PlusSquare size={13} />
                  <span>Append Row</span>
                </button>

                {selectedFile.webViewLink && (
                  <a
                    href={selectedFile.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 border-2 border-black bg-bauhaus-yellow hover:bg-yellow-400 text-black shadow-[2px_2px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
                    title="Open in Google Sheets"
                  >
                    <ExternalLink size={16} />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center font-mono text-xs font-bold text-neutral-500">
              NO SPREADSHEET SELECTED
            </div>
          )}

          {/* Sheets Tabs Bar (Tabs within the Spreadsheet) */}
          {spreadsheetMetadata && (
            <div className="border-b-2 border-black bg-neutral-200 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[10px] font-mono font-bold text-neutral-600 uppercase mr-1">
                TABS:
              </span>
              {(spreadsheetMetadata.sheets || []).map((sh) => {
                const tabTitle = sh.properties.title;
                const isTabActive = activeTabName === tabTitle;
                return (
                  <button
                    key={sh.properties.sheetId}
                    onClick={() => handleTabSwitch(tabTitle)}
                    className={`px-3 py-1 font-mono text-xs font-bold uppercase border-2 border-black cursor-pointer transition-all ${
                      isTabActive
                        ? 'bg-white text-black border-b-2 border-b-white -mb-[8px] font-black shadow-[2px_-2px_0px_black]'
                        : 'bg-neutral-100 hover:bg-neutral-300 text-neutral-700'
                    }`}
                  >
                    {tabTitle}
                  </button>
                );
              })}
            </div>
          )}

          {/* Grid Content Viewer */}
          <div className="p-4 flex-grow min-h-[360px] max-h-[560px] overflow-auto bg-neutral-100">
            {loadingGrid ? (
              <div className="h-64 flex flex-col items-center justify-center font-mono text-xs font-bold text-neutral-500 gap-2">
                <div className="w-8 h-8 border-4 border-black border-t-bauhaus-red animate-spin"></div>
                <span>FETCHING CELLS FROM GOOGLE SHEETS API...</span>
              </div>
            ) : rows.length === 0 ? (
              <div className="h-64 border-2 border-dashed border-neutral-400 flex flex-col items-center justify-center font-mono text-xs text-neutral-500 p-6 text-center space-y-2">
                <p className="font-bold">THIS SHEET HAS NO DATA VALUES IN THE FETCHED RANGE.</p>
                <p className="text-[11px] text-neutral-400">
                  Click "Append Row" above to write new rows into this spreadsheet.
                </p>
              </div>
            ) : (
              <div className="border-2 border-black bg-white overflow-x-auto shadow-[4px_4px_0px_0px_#000000]">
                <table className="w-full text-left border-collapse font-mono text-xs">
                  {/* Column Header Letters: Index, A, B, C... */}
                  <thead>
                    <tr className="bg-black text-white border-b-2 border-black">
                      <th className="p-2 border-r border-neutral-700 text-center w-12 font-black text-[10px]">
                        #
                      </th>
                      {Array.from({ length: Math.max(...rows.map(r => r.length), 1) }).map((_, colIdx) => (
                        <th
                          key={colIdx}
                          className="p-2 border-r border-neutral-700 font-black text-center min-w-[120px] text-[11px]"
                        >
                          {getColumnLetter(colIdx)}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  {/* Cell Rows */}
                  <tbody className="divide-y divide-black/20">
                    {rows.map((row, rowIdx) => {
                      const isHeaderRow = rowIdx === 0;
                      return (
                        <tr 
                          key={rowIdx}
                          className={isHeaderRow ? 'bg-amber-100/60 font-black' : 'hover:bg-yellow-50'}
                        >
                          {/* Row Number */}
                          <td className="p-2 border-r border-black/30 bg-neutral-100 text-center font-bold text-neutral-500 select-none text-[10px]">
                            {rowIdx + 1}
                          </td>

                          {/* Columns */}
                          {row.map((cellValue, colIdx) => (
                            <td
                              key={colIdx}
                              onClick={() => openEditCellModal(rowIdx, colIdx, cellValue)}
                              className="p-2 border-r border-black/20 truncate max-w-[200px] cursor-pointer hover:bg-bauhaus-yellow/50 transition-colors"
                              title={`Click to edit cell ${getColumnLetter(colIdx)}${rowIdx + 1}`}
                            >
                              {cellValue !== null && cellValue !== undefined ? String(cellValue) : ''}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Grid Footer / Summary */}
          {rows.length > 0 && (
            <div className="p-2.5 border-t-2 border-black bg-neutral-50 font-mono text-[11px] text-neutral-600 flex items-center justify-between">
              <span>{rows.length} row(s) loaded from "{activeTabName}"</span>
              <span className="text-neutral-400">Click any cell to edit</span>
            </div>
          )}
        </div>
      </div>

      {/* ================= MODAL: CREATE SPREADSHEET ================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000000]">
            <div className="p-4 border-b-4 border-black bg-bauhaus-yellow text-black flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                CREATE NEW SPREADSHEET
              </h3>
              <button 
                onClick={() => setIsCreateOpen(false)}
                className="p-1 border border-black bg-black text-white hover:bg-neutral-800"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  SPREADSHEET TITLE:
                </label>
                <input
                  type="text"
                  required
                  value={newSheetTitle}
                  onChange={(e) => setNewSheetTitle(e.target.value)}
                  placeholder="e.g., Financial Blueprint Q4"
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50 uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  INITIAL TAB NAME:
                </label>
                <input
                  type="text"
                  value={newTabTitle}
                  onChange={(e) => setNewTabTitle(e.target.value)}
                  placeholder="Ledger"
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50 uppercase"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-black uppercase text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 border-2 border-black bg-black hover:bg-neutral-800 text-white font-black uppercase text-xs shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
                >
                  {isCreating ? 'CREATING...' : 'INITIALIZE SHEET'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: APPEND ROW ================= */}
      {isAppendOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000000]">
            <div className="p-4 border-b-4 border-black bg-bauhaus-blue text-white flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                APPEND ROW TO "{activeTabName}"
              </h3>
              <button 
                onClick={() => setIsAppendOpen(false)}
                className="p-1 border border-white bg-black text-white hover:bg-neutral-800"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4 font-mono text-xs">
              <p className="text-neutral-600">
                Enter comma-separated values for the new row. Each comma represents the next column.
              </p>

              <div className="space-y-1">
                <label className="font-bold text-black uppercase">
                  ROW VALUES (COMMA SEPARATED):
                </label>
                <textarea
                  rows={3}
                  value={appendValuesInput}
                  onChange={(e) => setAppendValuesInput(e.target.value)}
                  placeholder="e.g. 2026-10-11, PROTOCOL_ALPHA, READY, 99.8"
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAppendOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-black uppercase text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={promptAppendRow}
                  className="px-5 py-2 border-2 border-black bg-bauhaus-blue hover:bg-blue-800 text-white font-black uppercase text-xs shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
                >
                  PREVIEW & CONFIRM
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT CELL ================= */}
      {isEditCellOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000000]">
            <div className="p-4 border-b-4 border-black bg-neutral-900 text-white flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                EDIT CELL {editCellCoords.cellRef} ({activeTabName})
              </h3>
              <button 
                onClick={() => setIsEditCellOpen(false)}
                className="p-1 border border-white bg-black text-white hover:bg-neutral-800"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  CELL VALUE:
                </label>
                <input
                  type="text"
                  value={editCellValue}
                  onChange={(e) => setEditCellValue(e.target.value)}
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50"
                  autoFocus
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditCellOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-black uppercase text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={promptUpdateCell}
                  className="px-5 py-2 border-2 border-black bg-black hover:bg-neutral-800 text-white font-black uppercase text-xs shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
                >
                  CONFIRM UPDATE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: RENAME SPREADSHEET ================= */}
      {isRenameOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border-4 border-black shadow-[8px_8px_0px_0px_#000000]">
            <div className="p-4 border-b-4 border-black bg-bauhaus-yellow text-black flex items-center justify-between">
              <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                RENAME SPREADSHEET
              </h3>
              <button 
                onClick={() => setIsRenameOpen(false)}
                className="p-1 border border-black bg-black text-white hover:bg-neutral-800"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4 font-mono text-xs">
              <div className="space-y-1">
                <label className="font-bold text-neutral-700 uppercase">
                  NEW TITLE:
                </label>
                <input
                  type="text"
                  value={renamedTitle}
                  onChange={(e) => setRenamedTitle(e.target.value)}
                  className="w-full p-2.5 border-2 border-black font-bold focus:outline-none focus:bg-yellow-50 uppercase"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRenameOpen(false)}
                  className="px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-black uppercase text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={promptRename}
                  className="px-5 py-2 border-2 border-black bg-black hover:bg-neutral-800 text-white font-black uppercase text-xs shadow-[3px_3px_0px_black] active:translate-x-0.5 active:translate-y-0.5"
                >
                  CONFIRM RENAME
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MANDATORY EXPLICIT CONFIRMATION MODAL ================= */}
      <SheetsConfirmationModal
        isOpen={confirmModal.isOpen}
        title={
          confirmModal.type === 'delete'
            ? 'MOVE SPREADSHEET TO TRASH'
            : confirmModal.type === 'append'
              ? 'CONFIRM ROW APPEND'
              : confirmModal.type === 'update'
                ? 'CONFIRM CELL UPDATE'
                : 'RENAME SPREADSHEET'
        }
        sheetTitle={confirmModal.targetSheet?.name || 'Selected Spreadsheet'}
        sheetId={confirmModal.targetSheet?.id}
        description={confirmModal.description}
        actionType={confirmModal.type}
        onConfirm={handleModalConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        isLoading={isAppending || isUpdatingCell || isRenaming}
      />
    </div>
  );
};
