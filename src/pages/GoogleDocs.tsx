import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FileText, Cloud, CheckSquare, Sparkles, BookOpen, Layers, ShieldCheck } from 'lucide-react';
import { GoogleDocsStudio } from '../components/GoogleDocsStudio';
import { useSEO } from '../hooks/useSEO';

const GoogleDocs: React.FC = () => {
  useSEO({
    title: 'Google Docs Studio | coDY - Võ Duy Bình',
    description: 'Google Workspace Docs integration for Bauhaus architectural dossiers, automated document generation, and structural cloud publication.',
    keywords: ['Google Docs', 'Workspace API', 'coDY', 'Võ Duy Bình', 'Docs Studio', 'Bauhaus Architectural Dossier']
  });

  return (
    <div className="min-h-screen bg-bauhaus-off-white pb-24">
      {/* Hero Section */}
      <section className="border-b-4 border-black bg-white px-4 py-12 sm:py-16 md:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-bauhaus-blue text-white border-2 border-black font-mono text-xs font-black uppercase tracking-widest shadow-[3px_3px_0px_0px_#000000]">
            <Cloud size={14} className="stroke-[2.5]" />
            WORKSPACE INTEGRATION // NODE 20
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter text-black leading-none">
                GOOGLE DOCS <br />
                <span className="text-bauhaus-yellow bg-black px-2 inline-block">WORKSPACE STUDIO</span>
              </h1>
              <p className="text-lg font-bold text-neutral-700 max-w-2xl leading-relaxed">
                Direct integration with Google Docs API v1. Inspect document Abstract Syntax Trees, generate standardized architectural project dossiers, dispatch coDY's structural curriculum vitae, and publish live notes to your cloud workspace.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <Link
                  to="/drive"
                  className="inline-flex items-center gap-2 px-4 py-2 border-2 border-black bg-bauhaus-yellow hover:bg-yellow-400 text-black font-black text-xs uppercase tracking-wider shadow-[3px_3px_0px_0px_#000000] active:translate-x-0.5 active:translate-y-0.5"
                >
                  <Cloud size={14} className="stroke-[2.5]" />
                  <span>Switch to Google Drive Vault</span>
                </Link>
              </div>
            </div>

            {/* Quick Metrics / Bauhaus Badge */}
            <div className="lg:col-span-4 border-4 border-black p-5 bg-neutral-50 shadow-[6px_6px_0px_0px_#000000] space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b-2 border-black pb-2">
                <span className="font-bold text-neutral-500 uppercase">Protocol:</span>
                <span className="font-black bg-black text-white px-2 py-0.5">DOCS V1 API</span>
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
            <span className="font-black uppercase">STRUCTURAL AST INSPECTION</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-blue inline-block"></span>
            <span className="font-black uppercase">ARCHITECTURAL DOSSIER EXPORT</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-bauhaus-red inline-block"></span>
            <span className="font-black uppercase">CURRICULUM VITAE DISPATCH</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-white inline-block"></span>
            <span className="font-black uppercase">LIVE TEXT & APPEND STREAM</span>
          </div>
        </div>
      </section>

      {/* Main Studio Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10">
        <GoogleDocsStudio />
      </main>
    </div>
  );
};

export default GoogleDocs;
