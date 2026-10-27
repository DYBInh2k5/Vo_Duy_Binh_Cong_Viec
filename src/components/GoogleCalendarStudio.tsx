import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  Edit3, 
  RefreshCw, 
  ExternalLink, 
  Video, 
  MapPin, 
  Users, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Download,
  Filter,
  Layers,
  CalendarDays,
  List
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { 
  googleSignIn, 
  initAuth, 
  logout 
} from '../lib/firebase';
import { 
  listCalendars, 
  listEvents, 
  createEvent, 
  updateEvent, 
  deleteEvent, 
  quickAddEvent, 
  generateIcsContent,
  GoogleCalendarListItem, 
  GoogleCalendarEvent,
  CreateEventInput 
} from '../services/calendarService';
import { CalendarConfirmationModal } from './CalendarConfirmationModal';

export const GoogleCalendarStudio: React.FC = () => {
  const { t } = useTranslation();
  
  // Auth state (In-memory cached token)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Data state
  const [calendars, setCalendars] = useState<GoogleCalendarListItem[]>([]);
  const [selectedCalendarId, setSelectedCalendarId] = useState<string>('primary');
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters & View Mode
  const [viewMode, setViewMode] = useState<'agenda' | 'week'>('agenda');
  const [timeFilter, setTimeFilter] = useState<'today' | '7days' | '30days' | 'all'>('7days');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddText, setQuickAddText] = useState('');
  const [editingEvent, setEditingEvent] = useState<GoogleCalendarEvent | null>(null);

  // Confirmation modal state (MANDATORY for mutating/destructive operations)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    eventSummary?: string;
    eventTime?: string;
    eventLocation?: string;
    actionType: 'delete' | 'update' | 'create';
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    actionType: 'delete',
    onConfirm: async () => {},
  });
  const [isConfirmLoading, setIsConfirmLoading] = useState(false);

  // Form State for Create / Edit
  const [formData, setFormData] = useState<{
    summary: string;
    description: string;
    location: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    isAllDay: boolean;
    attendees: string;
    createMeetLink: boolean;
    colorTag: string;
  }>({
    summary: '',
    description: '',
    location: '',
    startDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '10:00',
    isAllDay: false,
    attendees: '',
    createMeetLink: true,
    colorTag: 'bauhaus-blue',
  });

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 6000);
  };

  // Auth initialization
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
    setError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        setNeedsAuth(false);
        showSuccess('Connected to Google Calendar API successfully.');
      }
    } catch (err: any) {
      console.error('Sign-in error:', err);
      showError(err.message || 'Google authentication failed.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setEvents([]);
    setCalendars([]);
  };

  // Fetch calendars list
  const fetchCalendarsList = useCallback(async () => {
    if (!accessToken) return;
    try {
      const list = await listCalendars(accessToken);
      setCalendars(list);
      if (list.length > 0 && !list.some(c => c.id === selectedCalendarId)) {
        const primary = list.find(c => c.primary);
        setSelectedCalendarId(primary ? primary.id : list[0].id);
      }
    } catch (err: any) {
      console.error('Error fetching calendar list:', err);
    }
  }, [accessToken, selectedCalendarId]);

  // Fetch events
  const fetchEventsData = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      let timeMin: string | undefined = undefined;
      let timeMax: string | undefined = undefined;

      if (timeFilter === 'today') {
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        timeMin = startOfDay.toISOString();
        timeMax = endOfDay.toISOString();
      } else if (timeFilter === '7days') {
        const start = new Date(now.getTime() - 24 * 60 * 60 * 1000); // include recent
        const end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        timeMin = start.toISOString();
        timeMax = end.toISOString();
      } else if (timeFilter === '30days') {
        const start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        timeMin = start.toISOString();
        timeMax = end.toISOString();
      }

      const items = await listEvents(accessToken, {
        calendarId: selectedCalendarId,
        timeMin,
        timeMax,
        maxResults: 100,
        orderBy: 'startTime',
      });
      setEvents(items);
    } catch (err: any) {
      console.error('Error fetching events:', err);
      showError(err.message || 'Failed to retrieve calendar events.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, selectedCalendarId, timeFilter]);

  useEffect(() => {
    if (accessToken) {
      fetchCalendarsList();
      fetchEventsData();
    }
  }, [accessToken, selectedCalendarId, timeFilter, fetchCalendarsList, fetchEventsData]);

  // Filtered Events
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase().trim();
    return events.filter(e => 
      e.summary?.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.location?.toLowerCase().includes(q) ||
      e.attendees?.some(a => a.email.toLowerCase().includes(q))
    );
  }, [events, searchQuery]);

  // Stats calculation
  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const todayCount = events.filter(e => {
      const start = e.start.date || e.start.dateTime?.split('T')[0];
      return start === todayStr;
    }).length;

    const meetCount = events.filter(e => !!e.hangoutLink).length;
    return {
      total: events.length,
      today: todayCount,
      meet: meetCount,
      calendarName: calendars.find(c => c.id === selectedCalendarId)?.summary || 'Primary'
    };
  }, [events, calendars, selectedCalendarId]);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    const now = new Date();
    const roundHour = new Date(now.getTime() + 60 * 60 * 1000);
    roundHour.setMinutes(0, 0, 0);
    const roundEnd = new Date(roundHour.getTime() + 60 * 60 * 1000);

    const pad = (n: number) => n.toString().padStart(2, '0');
    const startIsoDate = `${roundHour.getFullYear()}-${pad(roundHour.getMonth() + 1)}-${pad(roundHour.getDate())}`;
    const startIsoTime = `${pad(roundHour.getHours())}:${pad(roundHour.getMinutes())}`;
    const endIsoDate = `${roundEnd.getFullYear()}-${pad(roundEnd.getMonth() + 1)}-${pad(roundEnd.getDate())}`;
    const endIsoTime = `${pad(roundEnd.getHours())}:${pad(roundEnd.getMinutes())}`;

    setEditingEvent(null);
    setFormData({
      summary: '',
      description: '',
      location: '',
      startDate: startIsoDate,
      startTime: startIsoTime,
      endDate: endIsoDate,
      endTime: endIsoTime,
      isAllDay: false,
      attendees: '',
      createMeetLink: true,
      colorTag: 'bauhaus-blue',
    });
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (event: GoogleCalendarEvent) => {
    setEditingEvent(event);
    
    let startDate = '';
    let startTime = '09:00';
    let endDate = '';
    let endTime = '10:00';
    const isAllDay = !!event.start.date && !event.start.dateTime;

    if (isAllDay) {
      startDate = event.start.date || '';
      endDate = event.end.date || startDate;
    } else if (event.start.dateTime && event.end.dateTime) {
      const s = new Date(event.start.dateTime);
      const e = new Date(event.end.dateTime);
      const pad = (n: number) => n.toString().padStart(2, '0');
      startDate = `${s.getFullYear()}-${pad(s.getMonth() + 1)}-${pad(s.getDate())}`;
      startTime = `${pad(s.getHours())}:${pad(s.getMinutes())}`;
      endDate = `${e.getFullYear()}-${pad(e.getMonth() + 1)}-${pad(e.getDate())}`;
      endTime = `${pad(e.getHours())}:${pad(e.getMinutes())}`;
    }

    const attendeeEmails = event.attendees?.map(a => a.email).join(', ') || '';

    setFormData({
      summary: event.summary || '',
      description: event.description || '',
      location: event.location || '',
      startDate,
      startTime,
      endDate,
      endTime,
      isAllDay,
      attendees: attendeeEmails,
      createMeetLink: !!event.hangoutLink,
      colorTag: event.colorId === '11' ? 'bauhaus-red' : event.colorId === '5' ? 'bauhaus-yellow' : 'bauhaus-blue',
    });
    setIsCreateModalOpen(true);
  };

  // Submit Form (triggers confirmation modal for update or creates directly)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    if (!formData.summary.trim()) {
      showError('Event title is required.');
      return;
    }

    const startDateTime = `${formData.startDate}T${formData.startTime}:00`;
    const endDateTime = `${formData.endDate}T${formData.endTime}:00`;

    const inputData: CreateEventInput = {
      summary: formData.summary.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      startDateTime: new Date(startDateTime).toISOString(),
      endDateTime: new Date(endDateTime).toISOString(),
      isAllDay: formData.isAllDay,
      startDate: formData.startDate,
      endDate: formData.endDate,
      attendees: formData.attendees.split(',').map(s => s.trim()).filter(Boolean),
      createMeetLink: formData.createMeetLink,
      colorId: formData.colorTag === 'bauhaus-red' ? '11' : formData.colorTag === 'bauhaus-yellow' ? '5' : '9'
    };

    if (editingEvent) {
      // MANDATORY CONFIRMATION for update
      setConfirmModal({
        isOpen: true,
        title: 'CONFIRM PROTOCOL UPDATE',
        eventSummary: formData.summary,
        eventTime: `${formData.startDate} (${formData.startTime} - ${formData.endTime})`,
        eventLocation: formData.location,
        actionType: 'update',
        confirmLabel: 'SAVE MODIFICATIONS',
        onConfirm: async () => {
          setIsConfirmLoading(true);
          try {
            await updateEvent(accessToken, selectedCalendarId, editingEvent.id, inputData);
            showSuccess(`Event "${formData.summary}" updated successfully.`);
            setIsCreateModalOpen(false);
            setEditingEvent(null);
            fetchEventsData();
          } catch (err: any) {
            showError(err.message || 'Failed to update event.');
          } finally {
            setIsConfirmLoading(false);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
          }
        }
      });
    } else {
      // Direct create
      setLoading(true);
      try {
        await createEvent(accessToken, selectedCalendarId, inputData);
        showSuccess(`Event "${formData.summary}" scheduled in Google Calendar.`);
        setIsCreateModalOpen(false);
        fetchEventsData();
      } catch (err: any) {
        showError(err.message || 'Failed to create event.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Delete Event with Mandatory Confirmation Dialog
  const handleDeleteTrigger = (event: GoogleCalendarEvent) => {
    if (!accessToken) return;
    const timeFormatted = event.start.dateTime 
      ? new Date(event.start.dateTime).toLocaleString()
      : event.start.date || 'All Day';

    setConfirmModal({
      isOpen: true,
      title: 'CONFIRM PERMANENT REMOVAL',
      eventSummary: event.summary,
      eventTime: timeFormatted,
      eventLocation: event.location,
      actionType: 'delete',
      confirmLabel: 'DELETE FROM CALENDAR',
      onConfirm: async () => {
        setIsConfirmLoading(true);
        try {
          await deleteEvent(accessToken, selectedCalendarId, event.id);
          showSuccess(`Event "${event.summary || 'Untitled'}" deleted from Google Calendar.`);
          fetchEventsData();
        } catch (err: any) {
          showError(err.message || 'Failed to delete event.');
        } finally {
          setIsConfirmLoading(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  // Quick Add Event
  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !quickAddText.trim()) return;

    setLoading(true);
    try {
      const created = await quickAddEvent(accessToken, selectedCalendarId, quickAddText.trim());
      showSuccess(`Created: "${created.summary || quickAddText}"`);
      setQuickAddText('');
      setIsQuickAddOpen(false);
      fetchEventsData();
    } catch (err: any) {
      showError(err.message || 'Failed to quick add event.');
    } finally {
      setLoading(false);
    }
  };

  // Download .ics
  const handleDownloadIcs = (event: GoogleCalendarEvent) => {
    const icsData = generateIcsContent(event);
    const blob = new Blob([icsData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${(event.summary || 'event').replace(/[^a-zA-Z0-9]/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showSuccess('iCalendar (.ics) file exported.');
  };

  return (
    <div className="w-full">
      {/* Toast notifications */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 p-4 bg-emerald-50 border-4 border-black hard-shadow flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} className="text-emerald-600 flex-shrink-0" />
              <p className="font-mono text-sm font-black uppercase text-emerald-950">
                {successMsg}
              </p>
            </div>
            <button onClick={() => setSuccessMsg(null)} className="text-xs font-black uppercase underline">
              DISMISS
            </button>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 p-4 bg-red-50 border-4 border-bauhaus-red hard-shadow flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <AlertCircle size={20} className="text-bauhaus-red flex-shrink-0" />
              <p className="font-mono text-sm font-black uppercase text-red-950">
                {error}
              </p>
            </div>
            <button onClick={() => setError(null)} className="text-xs font-black uppercase underline">
              DISMISS
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Banner if not authenticated */}
      {(!accessToken || needsAuth) && (
        <div className="border-4 border-black bg-white p-8 md:p-12 hard-shadow mb-10 text-center">
          <div className="w-20 h-20 mx-auto bg-bauhaus-yellow border-4 border-black flex items-center justify-center mb-6">
            <CalendarIcon size={40} className="text-black" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight mb-4">
            GOOGLE CALENDAR AUTHENTICATION REQUIRED
          </h2>
          <p className="text-stone-600 max-w-xl mx-auto font-mono text-sm mb-8 leading-relaxed">
            Connect your Google Workspace identity with permission to inspect scheduled protocols, sync sprint meetings, add deadlines, and manage events directly from this Bauhaus control console.
          </p>

          {/* Official Google Sign In Button */}
          <button
            onClick={handleSignIn}
            disabled={isLoggingIn}
            className="inline-flex items-center gap-4 px-8 py-4 bg-white hover:bg-stone-50 border-4 border-black hard-shadow font-black uppercase text-sm tracking-wider cursor-pointer hover:translate-x-1 hover:translate-y-1 transition-all disabled:opacity-50"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-6 h-6">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>{isLoggingIn ? 'AUTHENTICATING PROTOCOL...' : 'Sign in with Google'}</span>
          </button>
        </div>
      )}

      {/* Main Console when logged in */}
      {accessToken && (
        <div className="space-y-8">
          {/* Top Telemetry & Control Matrix */}
          <div className="border-4 border-black bg-white p-6 hard-shadow">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between pb-6 border-b-2 border-black/10">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-black uppercase text-bauhaus-red mb-1">
                  <span className="w-2.5 h-2.5 bg-bauhaus-red inline-block"></span>
                  AUTHENTICATED AS {user?.email || 'USER'}
                </div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black">
                  CALENDAR CONTROL MATRIX
                </h2>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={handleOpenCreateModal}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-bauhaus-blue text-white border-2 border-black font-black uppercase text-xs tracking-wider hard-shadow hover:bg-black transition-colors"
                >
                  <Plus size={16} /> SCHEDULE DISPATCH
                </button>
                <button
                  onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-bauhaus-yellow text-black border-2 border-black font-black uppercase text-xs tracking-wider hard-shadow hover:bg-black hover:text-white transition-colors"
                >
                  <Sparkles size={16} /> QUICK ADD
                </button>
                <button
                  onClick={fetchEventsData}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-white border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-stone-100 transition-colors disabled:opacity-50"
                  title="Synchronize events"
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
                <button
                  onClick={handleSignOut}
                  className="px-3.5 py-2.5 bg-stone-100 hover:bg-bauhaus-red hover:text-white border-2 border-black font-black uppercase text-xs tracking-wider transition-colors"
                >
                  DISCONNECT
                </button>
              </div>
            </div>

            {/* Quick Add Bar Drawer */}
            <AnimatePresence>
              {isQuickAddOpen && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleQuickAdd}
                  className="pt-6 border-b-2 border-black/10 overflow-hidden"
                >
                  <div className="p-4 bg-stone-50 border-2 border-black flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={quickAddText}
                      onChange={(e) => setQuickAddText(e.target.value)}
                      placeholder="e.g. Sprint meeting with Reputyze Asia tomorrow at 2pm"
                      className="flex-grow px-3 py-2 bg-white border-2 border-black font-mono text-sm uppercase placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-bauhaus-blue"
                    />
                    <button
                      type="submit"
                      disabled={loading || !quickAddText.trim()}
                      className="px-6 py-2 bg-black text-white border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-bauhaus-yellow hover:text-black transition-colors disabled:opacity-50 flex-shrink-0"
                    >
                      EXECUTE PARSE
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Telemetry Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 font-mono text-xs font-black uppercase">
              <div className="border-r-2 border-black/20 pr-4">
                <span className="text-stone-500 block">ACTIVE CALENDAR</span>
                <span className="text-lg font-black text-black truncate block">
                  {stats.calendarName}
                </span>
              </div>
              <div className="border-r-2 border-black/20 pr-4">
                <span className="text-stone-500 block">TOTAL SCHEDULED</span>
                <span className="text-lg font-black text-bauhaus-blue">{stats.total} EVENTS</span>
              </div>
              <div className="border-r-2 border-black/20 pr-4">
                <span className="text-stone-500 block">TODAY'S PROTOCOL</span>
                <span className="text-lg font-black text-bauhaus-red">{stats.today} ACTIVE</span>
              </div>
              <div>
                <span className="text-stone-500 block">MEET CONFERENCES</span>
                <span className="text-lg font-black text-emerald-600">{stats.meet} LINKED</span>
              </div>
            </div>
          </div>

          {/* Filters & Calendar Selection Bar */}
          <div className="border-4 border-black bg-white p-6 hard-shadow flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-grow max-w-md">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-black pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="FILTER BY TITLE, LOCATION, ATTENDEE..."
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border-2 border-black font-mono text-xs uppercase focus:outline-none focus:bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-bauhaus-red"
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Calendar Selector Dropdown */}
            {calendars.length > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase">CALENDAR:</span>
                <select
                  value={selectedCalendarId}
                  onChange={(e) => setSelectedCalendarId(e.target.value)}
                  className="px-3 py-2 bg-white border-2 border-black font-mono text-xs font-bold uppercase focus:outline-none"
                >
                  {calendars.map(cal => (
                    <option key={cal.id} value={cal.id}>
                      {cal.summary} {cal.primary ? '(Primary)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Time Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(['today', '7days', '30days', 'all'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeFilter(tf)}
                  className={`px-3 py-1.5 border-2 border-black text-xs font-black uppercase tracking-wider transition-all ${
                    timeFilter === tf
                      ? 'bg-black text-white hard-shadow'
                      : 'bg-white hover:bg-bauhaus-yellow'
                  }`}
                >
                  {tf === 'today' ? 'TODAY' : tf === '7days' ? '7 DAYS' : tf === '30days' ? '30 DAYS' : 'ALL'}
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center border-2 border-black">
              <button
                onClick={() => setViewMode('agenda')}
                className={`p-2 transition-colors ${viewMode === 'agenda' ? 'bg-black text-white' : 'bg-white hover:bg-stone-100'}`}
                title="Agenda List View"
              >
                <List size={16} />
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`p-2 transition-colors ${viewMode === 'week' ? 'bg-black text-white' : 'bg-white hover:bg-stone-100'}`}
                title="Matrix View"
              >
                <CalendarDays size={16} />
              </button>
            </div>
          </div>

          {/* Events List / Matrix View */}
          {loading && events.length === 0 ? (
            <div className="border-4 border-black bg-white p-20 flex flex-col items-center justify-center hard-shadow">
              <div className="w-12 h-12 border-4 border-black border-t-bauhaus-blue animate-spin mb-4"></div>
              <p className="font-mono text-xs font-black uppercase tracking-wider">
                SYNCHRONIZING CALENDAR EVENT NODES...
              </p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="border-4 border-dashed border-black bg-white p-16 text-center hard-shadow">
              <CalendarIcon size={44} className="mx-auto text-bauhaus-blue mb-4" />
              <h3 className="text-2xl font-black uppercase tracking-tight mb-2">
                NO EVENTS FOUND
              </h3>
              <p className="font-mono text-xs text-stone-600 max-w-md mx-auto mb-6">
                No events match current filter window "{timeFilter}". You can schedule a new dispatch or use Quick Add.
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="px-6 py-2.5 bg-bauhaus-blue text-white border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-black transition-colors"
              >
                SCHEDULE NEW EVENT
              </button>
            </div>
          ) : viewMode === 'agenda' ? (
            /* AGENDA LIST VIEW */
            <div className="space-y-4">
              {filteredEvents.map((event) => {
                const isAllDay = !event.start.dateTime && !!event.start.date;
                const startDateObj = event.start.dateTime ? new Date(event.start.dateTime) : new Date(event.start.date || '');
                const endDateObj = event.end.dateTime ? new Date(event.end.dateTime) : new Date(event.end.date || '');

                const dateStr = startDateObj.toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });

                const timeStr = isAllDay
                  ? 'ALL DAY'
                  : `${startDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${endDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

                const accentColor = 
                  event.colorId === '11' ? 'border-l-8 border-l-bauhaus-red' :
                  event.colorId === '5' ? 'border-l-8 border-l-bauhaus-yellow' : 'border-l-8 border-l-bauhaus-blue';

                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-white border-4 border-black p-5 hard-shadow hover:translate-x-0.5 hover:translate-y-0.5 transition-all ${accentColor}`}
                  >
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                      {/* Left: Event Details */}
                      <div className="space-y-2 flex-grow">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 bg-stone-100 border border-black font-mono text-[11px] font-black uppercase text-stone-700 flex items-center gap-1">
                            <Clock size={11} className="text-black" /> {timeStr}
                          </span>
                          <span className="font-mono text-xs font-black text-stone-500 uppercase">
                            {dateStr}
                          </span>
                          {event.status === 'tentative' && (
                            <span className="px-1.5 py-0.5 bg-amber-100 border border-black text-[10px] font-black uppercase text-amber-900">
                              TENTATIVE
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-black uppercase tracking-tight text-black">
                          {event.summary || 'Untitled Event'}
                        </h3>

                        {event.description && (
                          <p className="text-xs text-stone-600 line-clamp-2 font-mono">
                            {event.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-stone-600 pt-1">
                          {event.location && (
                            <span className="flex items-center gap-1 text-black font-bold">
                              <MapPin size={13} className="text-bauhaus-red flex-shrink-0" />
                              <span className="truncate max-w-xs">{event.location}</span>
                            </span>
                          )}

                          {event.attendees && event.attendees.length > 0 && (
                            <span className="flex items-center gap-1">
                              <Users size={13} className="text-bauhaus-blue flex-shrink-0" />
                              <span>{event.attendees.length} Attendees</span>
                            </span>
                          )}

                          {event.hangoutLink && (
                            <a
                              href={event.hangoutLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 border border-black text-emerald-950 font-black text-[11px] hover:bg-emerald-200 transition-colors"
                            >
                              <Video size={12} className="text-emerald-700" />
                              <span>JOIN GOOGLE MEET</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 md:pt-0 border-t-2 md:border-t-0 border-black/10 w-full md:w-auto justify-end">
                        {event.htmlLink && (
                          <a
                            href={event.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-stone-50 hover:bg-stone-200 border-2 border-black transition-colors"
                            title="Open in Google Calendar web"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}

                        <button
                          onClick={() => handleDownloadIcs(event)}
                          className="p-2 bg-stone-50 hover:bg-stone-200 border-2 border-black transition-colors"
                          title="Export iCalendar (.ics)"
                        >
                          <Download size={14} />
                        </button>

                        <button
                          onClick={() => handleOpenEditModal(event)}
                          className="p-2 bg-stone-50 hover:bg-bauhaus-yellow border-2 border-black transition-colors"
                          title="Edit Event"
                        >
                          <Edit3 size={14} />
                        </button>

                        <button
                          onClick={() => handleDeleteTrigger(event)}
                          className="p-2 bg-stone-50 hover:bg-bauhaus-red hover:text-white border-2 border-black transition-colors"
                          title="Delete Event"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* MATRIX VIEW (Weekly Grid) */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
              {Array.from({ length: 7 }).map((_, dayIndex) => {
                const targetDay = new Date();
                targetDay.setDate(targetDay.getDate() + dayIndex);
                const dayStr = targetDay.toISOString().split('T')[0];
                const dayEvents = filteredEvents.filter(e => {
                  const s = e.start.date || e.start.dateTime?.split('T')[0];
                  return s === dayStr;
                });

                const isToday = dayIndex === 0;

                return (
                  <div
                    key={dayStr}
                    className={`border-4 border-black p-3 bg-white flex flex-col justify-between min-h-[220px] hard-shadow ${
                      isToday ? 'ring-2 ring-bauhaus-red' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-2 font-mono">
                        <span className="text-xs font-black uppercase text-stone-500">
                          {targetDay.toLocaleDateString(undefined, { weekday: 'short' })}
                        </span>
                        <span className={`text-xs font-black px-1.5 py-0.5 border border-black ${isToday ? 'bg-bauhaus-red text-white' : 'bg-stone-100'}`}>
                          {targetDay.getDate()}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {dayEvents.map(e => (
                          <div
                            key={e.id}
                            onClick={() => handleOpenEditModal(e)}
                            className="p-1.5 bg-stone-50 hover:bg-bauhaus-yellow border border-black cursor-pointer text-left transition-colors"
                          >
                            <p className="text-[11px] font-black uppercase truncate leading-tight">
                              {e.summary || 'Event'}
                            </p>
                            <span className="text-[9px] font-mono text-stone-600 block">
                              {e.start.dateTime ? new Date(e.start.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'All Day'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 mt-auto text-right">
                      <span className="text-[10px] font-mono font-bold text-stone-400 uppercase">
                        {dayEvents.length} items
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT EVENT MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="w-full max-w-xl bg-white border-4 border-black hard-shadow overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-4 bg-bauhaus-blue text-white border-b-4 border-black flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon size={20} />
                  <h3 className="font-black text-sm uppercase tracking-wider font-mono">
                    {editingEvent ? 'MODIFY PROTOCOL EVENT' : 'SCHEDULE NEW PROTOCOL EVENT'}
                  </h3>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-1 bg-black text-white hover:bg-stone-800 transition-colors border border-white"
                >
                  ✕
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmitForm} className="p-6 overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-mono font-black uppercase mb-1">
                    EVENT SUMMARY / TITLE *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    placeholder="e.g. SPRINT REVIEW & AGENT ARCHITECTURE ALIGNMENT"
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-black uppercase mb-1">
                      START DATE
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-black uppercase mb-1">
                      START TIME
                    </label>
                    <input
                      type="time"
                      disabled={formData.isAllDay}
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white disabled:opacity-40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-black uppercase mb-1">
                      END DATE
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-black uppercase mb-1">
                      END TIME
                    </label>
                    <input
                      type="time"
                      disabled={formData.isAllDay}
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white disabled:opacity-40"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 py-1">
                  <label className="flex items-center gap-2 cursor-pointer font-mono text-xs font-black uppercase">
                    <input
                      type="checkbox"
                      checked={formData.isAllDay}
                      onChange={(e) => setFormData({ ...formData, isAllDay: e.target.checked })}
                      className="w-4 h-4 accent-black"
                    />
                    ALL-DAY DISPATCH
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer font-mono text-xs font-black uppercase ml-4">
                    <input
                      type="checkbox"
                      checked={formData.createMeetLink}
                      onChange={(e) => setFormData({ ...formData, createMeetLink: e.target.checked })}
                      className="w-4 h-4 accent-black"
                    />
                    ATTACH GOOGLE MEET
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase mb-1">
                    LOCATION / PHYSICAL NODE
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Reputyze Asia HQ or Online"
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm uppercase focus:outline-none focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase mb-1">
                    INVITED ATTENDEES (COMMA SEPARATED EMAILS)
                  </label>
                  <input
                    type="text"
                    value={formData.attendees}
                    onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
                    placeholder="teammate@example.com, manager@reputyze.asia"
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-sm focus:outline-none focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase mb-1">
                    DESCRIPTION / AGENDA SPEC
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Notes, agenda milestones, deliverables..."
                    className="w-full px-3 py-2 bg-stone-50 border-2 border-black font-mono text-xs focus:outline-none focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-black uppercase mb-2">
                    BAUHAUS COLOR ACCENT
                  </label>
                  <div className="flex gap-4">
                    {[
                      { id: 'bauhaus-blue', bg: 'bg-bauhaus-blue', label: 'BLUE' },
                      { id: 'bauhaus-red', bg: 'bg-bauhaus-red', label: 'RED' },
                      { id: 'bauhaus-yellow', bg: 'bg-bauhaus-yellow', label: 'YELLOW' }
                    ].map(col => (
                      <label key={col.id} className="flex items-center gap-2 cursor-pointer font-mono text-xs font-black">
                        <input
                          type="radio"
                          name="colorTag"
                          value={col.id}
                          checked={formData.colorTag === col.id}
                          onChange={(e) => setFormData({ ...formData, colorTag: e.target.value })}
                          className="accent-black"
                        />
                        <span className={`w-3 h-3 ${col.bg} border border-black inline-block`}></span>
                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="pt-4 border-t-2 border-black flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 border-2 border-black bg-stone-100 hover:bg-stone-200 text-xs font-black uppercase tracking-wider"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 border-2 border-black bg-black text-white hover:bg-bauhaus-blue text-xs font-black uppercase tracking-wider transition-colors hard-shadow"
                  >
                    {editingEvent ? 'CONTINUE TO CONFIRMATION' : 'DISPATCH EVENT'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mandatory User Confirmation Modal for Destructive/Mutating Operations */}
      <CalendarConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        eventSummary={confirmModal.eventSummary}
        eventTime={confirmModal.eventTime}
        eventLocation={confirmModal.eventLocation}
        actionType={confirmModal.actionType}
        confirmLabel={confirmModal.confirmLabel}
        isLoading={isConfirmLoading}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
