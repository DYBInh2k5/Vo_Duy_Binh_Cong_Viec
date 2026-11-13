import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { EXPERIENCE, ExperienceItem } from '../constants';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Cpu,
  Network,
  Zap,
  Terminal,
  FolderOpen,
  ArrowUpRight,
  X,
  CheckSquare,
  Layers,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Briefcase,
  Activity
} from 'lucide-react';
import { MediaGallery } from '../components/MediaGallery';

const ACCENT_BG_MAP: Record<ExperienceItem['color'], string> = {
  'bauhaus-red': 'bg-bauhaus-red text-white',
  'bauhaus-blue': 'bg-bauhaus-blue text-white',
  'bauhaus-yellow': 'bg-bauhaus-yellow text-black',
};

const STATUS_STYLE_MAP: Record<string, string> = {
  'IN PROGRESS': 'bg-bauhaus-yellow text-black border-black',
  'DEPLOYED': 'bg-bauhaus-blue text-white border-black',
  'COMPLETED': 'bg-black text-white border-black',
  'ARCHIVED': 'bg-gray-200 text-black border-black',
};

const Experience = () => {
  const { t } = useTranslation();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selectedJob = selectedIndex !== null ? EXPERIENCE[selectedIndex] : null;

  // Close modal on Escape & navigate with ArrowLeft / ArrowRight
  useEffect(() => {
    if (selectedIndex === null) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex(prev => (prev !== null && prev > 0 ? prev - 1 : prev));
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex(prev => (prev !== null && prev < EXPERIENCE.length - 1 ? prev + 1 : prev));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex]);

  return (
    <div className="max-w-7xl mx-auto px-8 pt-24 pb-24 overflow-hidden">
      {/* Progress Line */}
      <motion.div className="fixed top-0 left-0 right-0 h-2 bg-bauhaus-red origin-left z-[100]" style={{ scaleX }} />

      {/* Hero Section */}
      <header className="mb-20 md:mb-32 relative">
        <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[120px] leading-[0.85] font-black text-black uppercase mb-8 tracking-tighter relative z-10">
          {t('experience.hero').split('\n')[0]}<br />
          <span className="text-bauhaus-blue">{t('experience.hero').split('\n')[1]}</span>
        </h1>
        <div className="w-full md:w-2/3 flex flex-col gap-5 relative">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 md:h-12 md:w-12 bg-bauhaus-yellow border-4 border-black shrink-0 animate-pulse"></div>
            <p className="text-lg md:text-xl font-bold max-w-lg text-bauhaus-black/80 leading-relaxed uppercase">
              {t('experience.subtitle')}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start bg-black text-white px-4 py-2 border-2 border-black font-mono text-xs font-bold uppercase tracking-wider hard-shadow">
            <FolderOpen size={14} className="text-bauhaus-yellow" />
            <span>{t('experience.clickHint')}</span>
          </div>
        </div>
      </header>

      {/* Timeline Section: Technical Map Style */}
      <section className="relative">
        {/* The "Cable" connecting nodes */}
        <div className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 top-0 bottom-0 w-2 bg-black opacity-10"></div>
        <motion.div
          className="absolute left-8 md:left-1/2 transform md:-translate-x-1/2 top-0 w-2 bg-bauhaus-red origin-top"
          style={{ scaleY: scrollYProgress }}
        />

        <div className="space-y-40">
          {EXPERIENCE.map((job, index) => {
            const isLeft = index % 2 === 0;
            const projectCount = job.projects?.length || 0;
            const formattedCount = String(projectCount).padStart(2, '0');

            return (
              <motion.div
                key={job.id || `${job.company}-${index}`}
                initial={{ opacity: 0, x: isLeft ? -100 : 100 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, type: 'spring' }}
                className={`relative flex flex-col md:flex-row items-start md:items-center w-full
                  ${isLeft ? 'justify-start md:justify-end md:pr-[50%]' : 'justify-start md:pl-[50%]'}
                  group`}
              >
                {/* Node Connector */}
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`${job.company} - ${t('experience.viewProjects')}`}
                  className={`absolute left-8 md:left-1/2 transform -translate-x-1/2 z-10 w-12 h-12 border-4 border-black bg-white flex items-center justify-center group-hover:scale-125 group-hover:bg-bauhaus-yellow transition-all shadow-lg cursor-pointer
                    ${job.color === 'bauhaus-blue' ? 'rounded-none' : 'rounded-full'}
                  `}
                >
                  {index < 2 ? <Cpu size={20} /> : index < 5 ? <Network size={20} /> : <Zap size={20} />}
                </button>

                {/* Infrastructure Card (Clickable) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIndex(index);
                    }
                  }}
                  aria-label={`${job.role} at ${job.company} — ${t('experience.viewProjects')}`}
                  className={`ml-20 w-full max-w-xl bg-white border-4 border-black p-0 hard-shadow-lg transition-all hover:-translate-y-2 group-hover:border-bauhaus-blue cursor-pointer focus:outline-none focus:ring-4 focus:ring-bauhaus-yellow
                    ${isLeft ? 'md:ml-0 md:mr-20' : 'md:ml-20'}`}
                >
                  <div className="p-4 border-b-4 border-black bg-bauhaus-black text-white flex justify-between items-center">
                    <span className="text-[10px] font-black tracking-widest uppercase italic">{job.period}</span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 bg-white/10 border border-white/20">
                        {formattedCount} {t('experience.projectsLogged')}
                      </span>
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      </div>
                    </div>
                  </div>

                  <div className="p-8">
                    <h3 className="text-4xl font-black mb-2 uppercase tracking-tighter leading-none group-hover:text-bauhaus-blue transition-colors">
                      {job.role}
                    </h3>
                    <p className="text-sm font-black text-bauhaus-red mb-6 uppercase tracking-widest flex items-center gap-2">
                      <Terminal size={14} /> {job.company}
                    </p>

                    <div className="border-l-4 border-bauhaus-off-white pl-4 mb-6">
                      <p className="font-bold text-bauhaus-black/80 leading-relaxed italic">
                        "{job.description}"
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                      {(job.tags && job.tags.length > 0 ? job.tags : ['AUTONOMOUS', 'SCALABLE', 'OPTIMIZED']).map(tag => (
                        <span key={tag} className="text-[8px] font-black border border-black px-2 py-0.5 uppercase tracking-tighter bg-bauhaus-off-white">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Footer Bar */}
                  <div className="px-8 py-3 border-t-4 border-black bg-bauhaus-off-white group-hover:bg-bauhaus-yellow transition-colors flex items-center justify-between">
                    <span className="font-mono text-[11px] font-black uppercase tracking-wider flex items-center gap-2">
                      <Layers size={14} />
                      {t('experience.viewProjects')} [{formattedCount}]
                    </span>
                    <ArrowUpRight size={16} className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>

                {/* Background Shadow Text */}
                <div className={`absolute top-0 opacity-[0.02] text-8xl font-black select-none pointer-events-none uppercase
                  ${isLeft ? 'right-0 -translate-x-full' : 'left-0 translate-x-full'}`}>
                  {job.role.split(' ')[0]}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Interactive Graphic & Media Gallery Exhibition */}
      <section className="mt-40">
        <MediaGallery />
      </section>

      {/* Assembly Animation placeholder */}
      <div className="mt-40 border-8 border-black p-20 bg-bauhaus-off-white relative overflow-hidden group">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-40 -right-40 w-80 h-80 border-[20px] border-black opacity-5"
        />
        <div className="relative z-10 text-center">
          <h2 className="text-7xl md:text-9xl font-black uppercase tracking-tighter mb-8 leading-none">
            SYSTEM<br /><span className="text-bauhaus-red italic">ARCHIVED</span>
          </h2>
          <p className="text-xl font-bold uppercase tracking-widest max-w-2xl mx-auto opacity-60">
            Every previous role is a modular component of the current architecture.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <section className="mt-40 bg-bauhaus-blue border-4 border-black p-12 hard-shadow flex flex-col md:flex-row items-center justify-between gap-12 group">
        <div className="max-w-xl">
          <h2 className="text-6xl font-black text-white mb-6 uppercase leading-none tracking-tighter">
            {t('common.readyToBuild')}
          </h2>
          <p className="text-xl font-bold text-white/90 leading-relaxed uppercase">
            Initialize collaboration on high-performance neural structures.
          </p>
        </div>
        <div className="flex gap-4">
          <Link
            to="/contact"
            className="bg-white text-black border-4 border-black px-10 py-5 font-black uppercase tracking-widest hover:bg-bauhaus-red hover:text-white transition-all active:translate-x-1 active:translate-y-1 active:shadow-none"
          >
            {t('common.getInTouch')}
          </Link>
        </div>
      </section>

      {/* Company Work & Projects Inspector Modal */}
      <AnimatePresence>
        {selectedJob && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 md:p-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] bg-white border-4 border-black hard-shadow-lg flex flex-col overflow-hidden"
            >
              {/* Modal Top Terminal Bar */}
              <div className="bg-bauhaus-black text-white px-5 py-4 border-b-4 border-black flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                  </div>
                  <span className="font-mono text-xs font-black uppercase tracking-widest truncate">
                    {t('experience.companyArchive')} // NODE_{String(selectedIndex + 1).padStart(2, '0')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close modal"
                  className="bg-white text-black border-2 border-black p-1.5 hover:bg-bauhaus-red hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X size={18} strokeWidth={3} />
                </button>
              </div>

              {/* Color Accent Bar */}
              <div className={`px-6 py-2.5 border-b-4 border-black flex flex-wrap items-center justify-between gap-3 shrink-0 ${ACCENT_BG_MAP[selectedJob.color]}`}>
                <span className="font-mono text-xs font-black uppercase tracking-widest">
                  {selectedJob.period}
                </span>
                <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] font-bold uppercase">
                  <span className="flex items-center gap-1">
                    <Briefcase size={13} />
                    {selectedJob.employmentType}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={13} />
                    {selectedJob.location}
                  </span>
                </div>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 bg-bauhaus-off-white">
                {/* Role & Company Overview */}
                <div className="bg-white border-4 border-black p-6 hard-shadow">
                  <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter leading-none mb-2">
                    {selectedJob.role}
                  </h2>
                  <p className="text-sm sm:text-base font-black text-bauhaus-red uppercase tracking-widest flex items-center gap-2 mb-5">
                    <Terminal size={16} /> {selectedJob.company}
                  </p>
                  <p className="font-bold text-bauhaus-black/80 leading-relaxed italic border-l-4 border-black pl-4 mb-5">
                    "{selectedJob.description}"
                  </p>

                  {/* Core Responsibilities */}
                  {selectedJob.highlights && selectedJob.highlights.length > 0 && (
                    <div className="border-t-2 border-black/15 pt-4">
                      <h4 className="font-mono text-xs font-black uppercase tracking-widest mb-3 text-black/70">
                        {t('experience.responsibilities')}
                      </h4>
                      <ul className="space-y-2">
                        {selectedJob.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-sm font-bold text-bauhaus-black/90">
                            <span className="w-2.5 h-2.5 bg-bauhaus-red border border-black mt-1.5 shrink-0"></span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Executed Projects Section */}
                <div>
                  <div className="flex items-center justify-between mb-4 pb-2 border-b-4 border-black">
                    <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tighter flex items-center gap-2">
                      <Layers size={22} className="text-bauhaus-blue" />
                      {t('experience.projectsTitle')}
                    </h3>
                    <span className="bg-black text-white font-mono text-xs font-black px-2.5 py-1">
                      {String(selectedJob.projects.length).padStart(2, '0')} ITEMS
                    </span>
                  </div>

                  {selectedJob.projects && selectedJob.projects.length > 0 ? (
                    <div className="space-y-6">
                      {selectedJob.projects.map((project, pIdx) => (
                        <article
                          key={project.id}
                          className="bg-white border-4 border-black hard-shadow overflow-hidden"
                        >
                          {/* Project Header */}
                          <div className="p-4 sm:p-5 border-b-4 border-black bg-white flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                <span className="font-mono text-[11px] font-black bg-black text-white px-2 py-0.5">
                                  PRJ_{String(pIdx + 1).padStart(2, '0')}
                                </span>
                                <span
                                  className={`font-mono text-[10px] font-black px-2 py-0.5 border-2 uppercase ${
                                    STATUS_STYLE_MAP[project.status] || 'bg-white text-black border-black'
                                  }`}
                                >
                                  {project.status}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-black/60 uppercase">
                                  {project.period}
                                </span>
                              </div>
                              <h4 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                                {project.name}
                              </h4>
                              <p className="font-mono text-xs font-bold text-bauhaus-blue uppercase mt-0.5">
                                Role: {project.role}
                              </p>
                            </div>

                            {project.link && (
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 bg-bauhaus-yellow text-black border-2 border-black px-3 py-1.5 font-mono text-xs font-black uppercase hover:bg-black hover:text-white transition-colors"
                              >
                                {t('experience.openLink')}
                                <ArrowUpRight size={14} />
                              </a>
                            )}
                          </div>

                          {/* Project Body */}
                          <div className="p-4 sm:p-5 space-y-5">
                            <p className="text-sm font-bold text-bauhaus-black/85 leading-relaxed">
                              {project.summary}
                            </p>

                            {/* Deliverables */}
                            <div>
                              <h5 className="font-mono text-[11px] font-black uppercase tracking-widest mb-2 flex items-center gap-1.5 text-black/70">
                                <CheckSquare size={13} className="text-bauhaus-red" />
                                {t('experience.deliverables')}
                              </h5>
                              <ul className="grid grid-cols-1 gap-2">
                                {project.deliverables.map((deliv, dIdx) => (
                                  <li
                                    key={dIdx}
                                    className="bg-bauhaus-off-white border-2 border-black px-3 py-2 text-xs sm:text-sm font-bold flex items-start gap-2"
                                  >
                                    <span className="font-mono text-[10px] font-black text-bauhaus-blue mt-0.5">
                                      [{String(dIdx + 1).padStart(2, '0')}]
                                    </span>
                                    <span>{deliv}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Outcome / Metrics */}
                            {project.metrics && (
                              <div className="bg-yellow-50 border-2 border-black p-3 flex items-start gap-2.5">
                                <Activity size={16} className="text-bauhaus-red shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-mono text-[10px] font-black uppercase tracking-widest block text-black/60">
                                    {t('experience.outcome')}
                                  </span>
                                  <p className="text-xs sm:text-sm font-bold text-black">
                                    {project.metrics}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Tools & Tech Stack */}
                            <div className="pt-2 border-t-2 border-black/10">
                              <span className="font-mono text-[10px] font-black uppercase tracking-widest block mb-2 text-black/60">
                                {t('experience.tools')}
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {project.techOrTools.map((tool) => (
                                  <span
                                    key={tool}
                                    className="font-mono text-[10px] font-black uppercase border-2 border-black px-2 py-0.5 bg-white"
                                  >
                                    {tool}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white border-4 border-black p-8 text-center font-mono text-sm font-bold uppercase text-black/60">
                      {t('experience.noProjects')}
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Bottom Navigation Bar */}
              <div className="px-6 py-4 bg-white border-t-4 border-black flex items-center justify-between gap-4 shrink-0">
                <button
                  type="button"
                  disabled={selectedIndex === 0}
                  onClick={() => setSelectedIndex(prev => (prev !== null && prev > 0 ? prev - 1 : prev))}
                  className="inline-flex items-center gap-2 border-2 border-black px-4 py-2 font-mono text-xs font-black uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black hover:text-white cursor-pointer"
                >
                  <ChevronLeft size={16} />
                  {t('experience.prevCompany')}
                </button>

                <span className="font-mono text-xs font-black uppercase text-black/60 hidden sm:inline">
                  {selectedIndex + 1} / {EXPERIENCE.length}
                </span>

                <button
                  type="button"
                  disabled={selectedIndex === EXPERIENCE.length - 1}
                  onClick={() => setSelectedIndex(prev => (prev !== null && prev < EXPERIENCE.length - 1 ? prev + 1 : prev))}
                  className="inline-flex items-center gap-2 border-2 border-black px-4 py-2 font-mono text-xs font-black uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black hover:text-white cursor-pointer"
                >
                  {t('experience.nextCompany')}
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Experience;
