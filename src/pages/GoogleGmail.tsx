import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Cloud, FileText, Table, Send, ShieldCheck } from 'lucide-react';
import { GmailStudio } from '../components/GmailStudio';
import { useSEO } from '../hooks/useSEO';

const GoogleGmail: React.FC = () => {
  useSEO({
    title: 'Gmail Dispatch Station | coDY - Võ Duy Bình',
    description: 'Google Workspace Gmail integration for reading email threads, inspecting transmissions, and dispatching verified messages directly from coDY digital infrastructure.',
    keywords: ['Gmail', 'Workspace API', 'coDY', 'Võ Duy Bình', 'Gmail Station', 'Email Dispatch']
  });

  return (
    <div className="min-h-screen bg-bauhaus-off-white pb-24">
      {/* Hero Section */}
      <section className="border-b-4 border-black bg-white px-4 py-12 sm:py-16 md:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-bauhaus-red text-white border-2 border-black font-mono text-xs font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_#000000]">
            <Mail size={14} className="stroke-[2.5]" />
            WORKSPACE INTEGRATION // NODE 22
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-black leading-none">
                GMAIL WORKSPACE <br />
                <span className="text-bauhaus-yellow bg-black px-2 inline-block">DISPATCH STATION</span>
              </h1>
              <p className="text-lg font-bold text-neutral-700 max-w-2xl leading-relaxed">
                Direct integration with Gmail API v1. Browse your inbox and labeled threads, read formatted email transmissions, compose messages with pre-built architectural templates, and dispatch transmissions with mandatory user verification gates.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/drive"
                  className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
                >
                  <Cloud size={14} className="stroke-[2.5]" />
                  <span>Google Drive Vault</span>
                </Link>
                <Link
                  to="/docs"
                  className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-white hover:bg-neutral-100 text-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
                >
                  <FileText size={14} className="stroke-[2.5]" />
                  <span>Google Docs Studio</span>
                </Link>
                <Link
                  to="/sheets"
                  className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
                >
                  <Table size={14} className="stroke-[2.5]" />
                  <span>Google Sheets Matrix</span>
                </Link>
              </div>
            </div>

            {/* Quick Metrics / Bauhaus Badge */}
            <div className="lg:col-span-4 border-4 border-black p-5 bg-neutral-50 shadow-[6px_6px_0px_0px_#000000] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="font-bold text-neutral-500 uppercase">Protocol:</span>
                <span className="font-black bg-black text-white px-2 py-0.5">GMAIL V1 API</span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="font-bold text-neutral-500 uppercase">Auth Client:</span>
                <span className="font-black text-bauhaus-blue">FIREBASE OAUTH 2.0</span>
              </div>
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="font-bold text-neutral-500 uppercase">Security Gate:</span>
                <span className="font-black text-emerald-700">IN-MEMORY TOKENS</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-500 uppercase">Destructive Op:</span>
                <span className="font-black text-bauhaus-red">CONFIRMATION MODAL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Interactive Component */}
      <GmailStudio />
    </div>
  );
};

export default GoogleGmail;
