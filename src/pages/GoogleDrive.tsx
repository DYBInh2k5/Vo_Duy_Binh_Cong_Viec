import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HardDrive, Cloud, FileText, FileCode, Sparkles, ArrowRight, ShieldCheck, Database, Layers } from 'lucide-react';
import { GoogleDriveExplorer } from '../components/GoogleDriveExplorer';
import { useSEO } from '../hooks/useSEO';

const GoogleDrive: React.FC = () => {
  useSEO({
    title: 'Google Drive Vault | coDY - Võ Duy Bình',
    description: 'Google Workspace Drive integration with Bauhaus architectural digital vault. Browse, upload, manage and export assets to Google Drive.',
    keywords: ['Google Drive', 'Workspace API', 'coDY', 'Võ Duy Bình', 'Cloud Vault', 'Bauhaus']
  });

  return (
    <div className="min-h-screen bg-bauhaus-off-white pb-24">

      {/* Hero Section */}
      <section className="border-b-4 border-black bg-white px-4 py-12 sm:py-16 md:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-bauhaus-yellow border-2 border-black font-mono text-xs font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_#000000]">
            <Cloud size={14} className="stroke-[2.5]" />
            WORKSPACE INTEGRATION // NODE 19
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-black leading-none">
                GOOGLE DRIVE <br />
                <span className="text-bauhaus-blue">WORKSPACE VAULT</span>
              </h1>
              <p className="text-lg font-bold text-neutral-700 max-w-2xl leading-relaxed">
                Seamlessly integrated cloud storage infrastructure. Connect with Google Drive to explore personal repositories, manage creative assets, and export architectural project dossiers directly into your cloud drive.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <Link
                  to="/docs"
                  className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-bauhaus-blue hover:bg-blue-800 text-white font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
                >
                  <FileText size={14} className="stroke-[2.5]" />
                  <span>Switch to Google Docs Studio</span>
                </Link>
              </div>
            </div>

            {/* Quick Metrics / Bauhaus Badge */}
            <div className="lg:col-span-4 border-4 border-black p-5 bg-neutral-50 shadow-[6px_6px_0px_0px_#000000] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="font-bold text-neutral-500 uppercase">Protocol:</span>
                <span className="font-black bg-black text-white px-2 py-0.5">DRIVE V3 API</span>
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
                <span className="font-black text-bauhaus-red">CONFIRM DIALOG</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Pillar Badges */}
      <section className="border-b-4 border-black bg-black text-white px-4 py-4 md:px-8 font-mono text-xs overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6 whitespace-nowrap">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-yellow inline-block"></span>
            <span className="font-black uppercase">MULTI-TYPE SEARCH & FILTER</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-blue inline-block"></span>
            <span className="font-black uppercase">MULTIPART FILE UPLOAD</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-red inline-block"></span>
            <span className="font-black uppercase">PORTFOLIO DOSSIER EXPORT</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-white inline-block"></span>
            <span className="font-black uppercase">STORAGE QUOTA TELEMETRY</span>
          </div>
        </div>
      </section>

      {/* Main Drive Explorer Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10">
        <GoogleDriveExplorer />
      </main>
    </div>
  );
};

export default GoogleDrive;
