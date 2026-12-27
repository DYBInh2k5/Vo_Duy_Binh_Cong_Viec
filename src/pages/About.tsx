import React from 'react';
import { motion } from 'motion/react';
import { PERSONAL_INFO, EXPERIENCE, PROJECTS } from '../constants';
import { Terminal, Layout, Zap, Database, Brush, Accessibility, DraftingCompass, Brain, Shield, Rocket, Globe, FileText, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BauhausGraphic } from '../components/BauhausGraphic';
import { generateResumePDF } from '../services/resumeService';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto px-8 pt-24 pb-24 relative">
      {/* Resume Download Action */}
      <div className="flex justify-end mb-8 no-print">
        <button
          onClick={generateResumePDF}
          className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest border-4 border-black hard-shadow hover:bg-bauhaus-red hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2"
        >
          <FileText size={20} /> Generate PDF Resume
        </button>
      </div>

      {/* Hero Section */}
      <header className="mb-16 md:mb-24">
        <h1 className="text-5xl sm:text-7xl md:text-9xl lg:text-[120px] leading-[0.9] font-black text-black uppercase mb-8 tracking-[-0.04em]">
          {t('about.hero').split('\n')[0]}<br />{t('about.hero').split('\n')[1]}
        </h1>
        <div className="md:col-span-7 flex justify-end">
           <BauhausGraphic className="w-full h-8 mb-8" seed="divider" />
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-16 items-start">
        {/* Left: Portrait */}
        <div className="md:col-span-5 relative">
          <div className="relative z-10 border-[16px] border-bauhaus-red p-0 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] bg-black">
            <img 
              alt="Võ Duy Bình (coDY) Portrait" 
              className="w-full grayscale contrast-125 block hover:grayscale-0 transition-all duration-700" 
              src={PERSONAL_INFO.profileImage}
            />
          </div>
          {/* Bauhaus Geometric Element */}
          <BauhausGraphic className="absolute -bottom-12 -left-12 w-48 h-48 z-0 rotate-12" seed="portrait-bk" />
        </div>

        {/* Right: Content Panels */}
        <div className="md:col-span-7 flex flex-col gap-12">
          {/* Intro Section */}
          <section className="bg-bauhaus-off-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-8 h-8 bg-bauhaus-red border-2 border-black"></div>
              <h2 className="text-3xl font-black uppercase tracking-tighter">{t('about.profileProtocol')}</h2>
            </div>
            <div className="space-y-4">
              <p className="text-xl font-bold leading-relaxed">
                {t('about.intro')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-black uppercase tracking-widest pt-4">
                <div className="border-l-4 border-bauhaus-blue pl-4">
                  <span className="text-bauhaus-black/40">{t('about.location')}:</span><br />{PERSONAL_INFO.location}
                </div>
                <div className="border-l-4 border-bauhaus-red pl-4">
                  <span className="text-bauhaus-black/40">{t('about.birth')}:</span><br />{PERSONAL_INFO.birthday}
                </div>
                <div className="border-l-4 border-bauhaus-yellow pl-4">
                  <span className="text-bauhaus-black/40">GPA / Graduation:</span><br />{PERSONAL_INFO.gpa} • Expected {PERSONAL_INFO.expectedGraduation}
                </div>
                <div className="border-l-4 border-black pl-4">
                  <span className="text-bauhaus-black/40">Languages & Certs:</span><br />IELTS 6.0 • MOS
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-4">
                <a
                  href={PERSONAL_INFO.socials.portfolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-black text-white px-4 py-2 border-2 border-black font-black uppercase text-xs tracking-widest hover:bg-bauhaus-yellow hover:text-black transition-all"
                >
                  voduybinh272005.me
                </a>
                <a
                  href={PERSONAL_INFO.socials.cvHub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white text-black px-4 py-2 border-2 border-black font-black uppercase text-xs tracking-widest hover:bg-bauhaus-red hover:text-white transition-all"
                >
                  CV Hub (GitHub Pages)
                </a>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Philosophy */}
            <section className="bg-bauhaus-yellow border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="font-black uppercase border-b-2 border-black pb-2 mb-4 tracking-widest text-xs">{t('about.philosophyTitle')}</h3>
              <p className="text-md font-bold uppercase tracking-tight">
                {t('about.philosophy')}
              </p>
            </section>
            {/* Goals */}
            <section className="bg-bauhaus-blue text-white border-4 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              <h3 className="font-black uppercase border-b-2 border-white pb-2 mb-4 tracking-widest text-xs">{t('about.goalsTitle')}</h3>
              <p className="text-md italic font-bold uppercase">
                {t('about.goals')}
              </p>
            </section>
          </div>
        </div>
      </div>

      {/* Expertise Section */}
      <div className="mt-32 border-4 border-black p-12 bg-bauhaus-black text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-bauhaus-red/20 -mr-32 -mt-32 rounded-full blur-3xl"></div>
        <h2 className="text-5xl font-black uppercase mb-12 tracking-tighter relative z-10">{t('about.stackTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 relative z-10">
          <div className="space-y-4">
            <h4 className="text-bauhaus-yellow font-black uppercase tracking-[0.2em] text-sm">PM / BA / PO</h4>
            <ul className="space-y-2 font-bold uppercase text-xs tracking-widest">
              <li>Product Discovery</li>
              <li>BRD / PRD / SRS & Stories</li>
              <li>MoSCoW / RICE</li>
              <li>Agile/Scrum & UAT</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-bauhaus-red font-black uppercase tracking-[0.2em] text-sm">Web & Mobile Dev</h4>
            <ul className="space-y-2 font-bold uppercase text-xs tracking-widest">
              <li>React / Next.js / TypeScript</li>
              <li>Node.js / Express / REST API</li>
              <li>Neon PostgreSQL / Supabase</li>
              <li>Flutter / Dart (Android & iOS)</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-bauhaus-blue font-black uppercase tracking-[0.2em] text-sm">AI & Automation</h4>
            <ul className="space-y-2 font-bold uppercase text-xs tracking-widest">
              <li>n8n Workflow Automation</li>
              <li>RAG (OpenAI + Pinecone)</li>
              <li>Python / Deep Learning</li>
              <li>Cursor / Copilot / Prompting</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-black uppercase tracking-[0.2em] text-sm">Data / QA / Support</h4>
            <ul className="space-y-2 font-bold uppercase text-xs tracking-widest">
              <li>SQL & Advanced Excel (MOS)</li>
              <li>Test Case & UAT Coordination</li>
              <li>Playwright / Postman CLI</li>
              <li>M365 / LAN-WAN / SLA</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Horizontal Divider */}
      <div className="my-32 border-b-4 border-black flex justify-between items-end pb-4">
        <span className="text-6xl font-black uppercase tracking-tighter">Capabilities</span>
        <div className="w-12 h-12 bg-bauhaus-red border-4 border-black"></div>
      </div>

      {/* The Stack: Grid of Tech Labels */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "UI Architecture", icon: DraftingCompass },
          { label: "AI Integration", icon: Brain },
          { label: "System Logic", icon: Terminal },
          { label: "Data Flow", icon: Database },
          { label: "Cybersecurity", icon: Shield },
          { label: "Marketing", icon: Rocket },
          { label: "Content Creation", icon: Zap },
          { label: "Global Reach", icon: Globe }
        ].map((item, i) => (
          <div 
            key={i} 
            className={`border-4 border-black p-6 flex flex-col gap-4 transition-none active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer
              ${i % 4 === 1 ? 'hover:bg-bauhaus-red hover:text-white' : ''}
              ${i % 4 === 2 ? 'hover:bg-bauhaus-blue hover:text-white' : ''}
              ${i % 4 === 3 ? 'hover:bg-bauhaus-yellow' : ''}
              ${i % 4 === 0 ? 'hover:bg-bauhaus-yellow' : ''}
            `}
          >
            <item.icon size={48} strokeWidth={2.5} />
            <span className="font-black text-sm uppercase tracking-widest">{item.label}</span>
          </div>
        ))}
      </div>

      {/* PRINT-ONLY RESUME STRUCTURE */}
      <div className="print-only p-8 font-serif">
        <div className="border-b-8 border-black pb-4 mb-8">
          <h1 className="text-6xl font-black uppercase text-black">{PERSONAL_INFO.fullName}</h1>
          <p className="text-xl font-bold uppercase tracking-widest mt-2">
            {PERSONAL_INFO.education} • GPA {PERSONAL_INFO.gpa} • Expected {PERSONAL_INFO.expectedGraduation}
          </p>
          <div className="flex flex-wrap gap-4 text-sm mt-4">
             <span>{PERSONAL_INFO.email}</span>
             <span>{PERSONAL_INFO.phone}</span>
             <span>{PERSONAL_INFO.location}</span>
             <span>{PERSONAL_INFO.socials.portfolio}</span>
          </div>
        </div>

        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase border-b-4 border-black mb-4">Experience Path</h2>
          {EXPERIENCE.map((exp, i) => (
            <div key={i} className="mb-6">
              <div className="flex justify-between font-bold text-lg">
                <span>{exp.role} @ {exp.company}</span>
                <span>{exp.period}</span>
              </div>
              <p className="mt-1 text-sm">{exp.description}</p>
            </div>
          ))}
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase border-b-4 border-black mb-4">Core Competencies</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <h3 className="font-bold uppercase text-sm border-b border-black mb-2">PM / BA / PO</h3>
              <p className="text-xs">Agile/Scrum, Product Discovery, BRD/PRD/SRS, MoSCoW/RICE, UAT, Jira, Notion</p>
            </div>
            <div>
              <h3 className="font-bold uppercase text-sm border-b border-black mb-2">Web / Mobile / AI</h3>
              <p className="text-xs">React, Next.js 14, TypeScript, Node.js, Neon PostgreSQL, Flutter/Dart, n8n, RAG, Python</p>
            </div>
            <div>
              <h3 className="font-bold uppercase text-sm border-b border-black mb-2">Certifications & Languages</h3>
              <p className="text-xs">{PERSONAL_INFO.languages.join(' • ')} • {PERSONAL_INFO.certifications.join(', ')}</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-black uppercase border-b-4 border-black mb-4">Portfolio Archive</h2>
          <div className="space-y-4">
            {PROJECTS.slice(0, 3).map((p, i) => (
              <div key={i}>
                <p className="font-black uppercase tracking-tight">{p.title}</p>
                <p className="text-xs">{p.description}</p>
                <p className="text-[10px] font-bold uppercase text-gray-500">{p.tech.join(' | ')}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
