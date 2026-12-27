import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Cloud,
  FileText,
  Table,
  Mail,
  Calendar as CalendarIcon,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { GoogleTasksStudio } from '../components/GoogleTasksStudio';
import { useSEO } from '../hooks/useSEO';

const GoogleTasks: React.FC = () => {
  useSEO({
    title: 'Google Tasks Studio | coDY - Võ Duy Bình',
    description: 'Google Workspace Tasks integration for organizing TaskLists, tracking sprint action items, setting due dates, and managing completion status with confirmed user approval.',
    keywords: ['Google Tasks', 'Tasks API', 'Workspace Integration', 'coDY', 'Võ Duy Bình', 'Action Items', 'TaskLists']
  });

  return (
    <div className="min-h-screen bg-bauhaus-off-white pb-24">
      {/* Hero Section */}
      <section className="border-b-4 border-black bg-white px-4 py-12 sm:py-16 md:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-bauhaus-red text-white border-2 border-black font-mono text-xs font-black uppercase tracking-widest hard-shadow">
            <CheckSquare size={14} className="stroke-[2.5]" />
            WORKSPACE INTEGRATION // NODE 25
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-black leading-none">
                GOOGLE TASKS <br />
                <span className="text-black bg-bauhaus-yellow px-2 inline-block">ACTION PROTOCOL</span>
              </h1>
              <p className="text-lg font-bold text-stone-700 max-w-2xl leading-relaxed">
                Direct client-side integration with Google Tasks API v1. Organize TaskLists, track due dates, toggle completion status, and dispatch or prune action items through strict confirmation dialogs.
              </p>

              {/* Workspace Navigation Matrix */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/drive"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <Cloud size={14} />
                  <span>Google Drive</span>
                </Link>
                <Link
                  to="/docs"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <FileText size={14} />
                  <span>Google Docs</span>
                </Link>
                <Link
                  to="/sheets"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <Table size={14} />
                  <span>Google Sheets</span>
                </Link>
                <Link
                  to="/gmail"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <Mail size={14} />
                  <span>Gmail Dispatch</span>
                </Link>
                <Link
                  to="/calendar"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <CalendarIcon size={14} />
                  <span>Google Calendar</span>
                </Link>
                <Link
                  to="/chat"
                  className="inline-flex items-center gap-2 px-3.5 py-2 border-2 border-black bg-white hover:bg-stone-100 text-black font-black text-xs uppercase tracking-wider hard-shadow"
                >
                  <MessageSquare size={14} />
                  <span>Google Chat</span>
                </Link>
              </div>
            </div>

            {/* Quick Metrics / Bauhaus Badge */}
            <div className="lg:col-span-4 border-4 border-black p-5 bg-stone-50 hard-shadow space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="text-stone-500 font-black uppercase">SERVICE NODE:</span>
                <span className="font-black text-black">TASKS API v1</span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="text-stone-500 font-black uppercase">SECURITY:</span>
                <span className="font-black text-emerald-600 flex items-center gap-1">
                  <ShieldCheck size={14} /> IN-MEMORY TOKEN
                </span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="text-stone-500 font-black uppercase">RESOURCES:</span>
                <span className="font-black text-bauhaus-blue">TASKLISTS & TASKS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-black uppercase">DATA FLOW:</span>
                <span className="font-black text-bauhaus-red">USER-CONFIRMED MUTATIONS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Viewport */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-12">
        <GoogleTasksStudio />
      </main>
    </div>
  );
};

export default GoogleTasks;
