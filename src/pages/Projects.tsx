import React, { useState, useEffect } from 'react';
import { PROJECTS as ALL_PROJECTS } from '../constants';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Star,
  ArrowRight,
  Github,
  ExternalLink,
  GitBranch,
  BarChart3,
  LayoutGrid,
  List,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSEO } from '../hooks/useSEO';
import { useAuth } from '../context/AuthContext';
import { ProjectMetricsDashboard } from '../components/ProjectMetricsDashboard';

const Projects = () => {
  const { t } = useTranslation();
  const { userProfile, toggleStarProject } = useAuth();
  const [filter, setFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [repos, setRepos] = useState<any[]>([]);
  const [reposLoading, setReposLoading] = useState(true);
  const [showMetrics, setShowMetrics] = useState(false);
  const categories = ['ALL', 'AI', 'WEB', 'MOBILE', 'PM/BA', 'GAME'];

  useSEO({
    title: 'Projects Archive',
    description:
      'Explore a curated archive of AI, Web, and Mobile projects by Võ Duy Bình (coDY). From robust technical architecture to avant-garde visual aesthetics.',
    keywords: ['AI Projects', 'Web Development', 'Mobile Apps', 'React Portfolio', 'coDY Projects'],
  });

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const response = await fetch(
          'https://api.github.com/users/DYBInh2k5/repos?sort=updated&per_page=6'
        );
        const data = await response.json();
        if (Array.isArray(data)) {
          setRepos(data);
        }
      } catch (error) {
        console.error('Github API Error:', error);
      } finally {
        setReposLoading(false);
      }
    };
    fetchRepos();
  }, []);

  const filteredProjects =
    filter === 'ALL'
      ? ALL_PROJECTS
      : ALL_PROJECTS.filter((p) => p.category.toUpperCase() === filter);

  const getAccentBg = (color: string) => {
    if (color === 'bauhaus-red') return 'bg-bauhaus-red';
    if (color === 'bauhaus-blue') return 'bg-bauhaus-blue';
    return 'bg-bauhaus-yellow';
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-24">
      {/* Header */}
      <header className="mb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[108px] leading-[0.88] font-black text-bauhaus-black dark:text-white tracking-[-0.04em] uppercase">
            {t('nav.projects')}
          </h1>
          <div className="inline-flex items-center gap-2 border-2 border-black dark:border-white bg-bauhaus-yellow text-black px-3 py-1.5 font-black text-xs uppercase self-start md:self-auto hard-shadow">
            <span>{t('projects.showing')}</span>
            <span className="bg-black text-white px-1.5 py-0.5 font-mono">
              {String(filteredProjects.length).padStart(2, '0')}
            </span>
            <span>{t('projects.items')}</span>
          </div>
        </div>
      </header>

      {/* Sticky Filter & View Toolbar */}
      <div className="sticky top-[72px] lg:top-20 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-4 mb-10 bg-bauhaus-off-white/95 dark:bg-[#141313]/95 backdrop-blur-xs border-y-4 border-black dark:border-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 sm:px-6 py-2 border-2 sm:border-4 border-black dark:border-white font-black uppercase text-xs sm:text-sm hard-shadow bauhaus-press cursor-pointer ${
                filter === cat
                  ? 'bg-bauhaus-red text-white'
                  : 'bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Grid / List View Switcher */}
          <div className="flex border-2 sm:border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] divide-x-2 divide-black dark:divide-white hard-shadow">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'grid'
                  ? 'bg-black text-bauhaus-yellow dark:bg-bauhaus-yellow dark:text-black'
                  : 'text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
              }`}
              title={t('projects.gridView')}
            >
              <LayoutGrid size={15} />
              <span className="hidden sm:inline">{t('projects.gridView')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'list'
                  ? 'bg-black text-bauhaus-yellow dark:bg-bauhaus-yellow dark:text-black'
                  : 'text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
              }`}
              title={t('projects.listView')}
            >
              <List size={15} />
              <span className="hidden sm:inline">{t('projects.listView')}</span>
            </button>
          </div>

          <button
            onClick={() => setShowMetrics((prev) => !prev)}
            className={`px-4 py-2 border-2 sm:border-4 border-black dark:border-white font-black uppercase text-xs sm:text-sm hard-shadow bauhaus-press flex items-center gap-2 cursor-pointer ${
              showMetrics
                ? 'bg-black text-bauhaus-yellow dark:bg-bauhaus-yellow dark:text-black'
                : 'bg-bauhaus-yellow text-black hover:bg-bauhaus-blue hover:text-white'
            }`}
          >
            <BarChart3 size={16} />
            <span className="hidden sm:inline">
              {showMetrics ? t('projects.metricsHide') : t('projects.metricsShow')}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible Recharts Project Metrics Dashboard */}
      {showMetrics && (
        <div className="mb-12 p-5 sm:p-8 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] hard-shadow">
          <ProjectMetricsDashboard compact />
        </div>
      )}

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-12 text-center hard-shadow">
          <h2 className="text-3xl font-black uppercase tracking-tighter mb-2 text-black dark:text-white">
            {t('projects.emptyTitle')}
          </h2>
          <p className="text-sm font-bold text-black/70 dark:text-white/70 mb-6">
            {t('projects.emptyBody')}
          </p>
          <button
            onClick={() => setFilter('ALL')}
            className="bg-bauhaus-red text-white px-6 py-3 border-2 border-black font-black uppercase text-xs bauhaus-press hard-shadow"
          >
            {t('projects.resetFilter')}
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Asymmetric Bauhaus Grid View */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const layoutIndex = index % 2;
              const isLarge =
                Math.floor(index / 2) % 2 === 0 ? layoutIndex === 0 : layoutIndex === 1;
              const isStarred = userProfile?.starredProjects?.includes(project.id) || false;

              return (
                <motion.div
                  layout
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className={`${
                    isLarge ? 'md:col-span-8' : 'md:col-span-4'
                  } group relative bg-white dark:bg-[#1C1B1B] border-4 border-black dark:border-white hard-shadow bauhaus-press overflow-hidden flex flex-col`}
                >
                  {/* Star / Bookmark to Firestore */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleStarProject(project.id);
                    }}
                    className={`absolute top-0 right-0 w-14 h-14 z-20 flex items-center justify-center border-l-4 border-b-4 border-black dark:border-white transition-all cursor-pointer ${
                      isStarred
                        ? 'bg-bauhaus-yellow text-black'
                        : index % 2 === 0
                        ? 'bg-bauhaus-red text-white'
                        : 'bg-bauhaus-blue text-white'
                    }`}
                    title={
                      isStarred
                        ? 'Dự án đã lưu trên Firestore (Nhấn để hủy)'
                        : 'Lưu dự án này vào hồ sơ Firestore'
                    }
                  >
                    <Star className="fill-current" size={20} />
                  </button>

                  {/* Image Container */}
                  <div
                    className={`${
                      isLarge ? 'h-[240px] sm:h-[380px]' : 'h-[210px] sm:h-[260px]'
                    } overflow-hidden border-b-4 border-black dark:border-white relative`}
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover grayscale-hover group-hover:scale-105 transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 bg-bauhaus-yellow text-black border-2 border-black px-3 py-1 font-black uppercase text-xs">
                      {project.category}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 sm:p-8 flex flex-col flex-grow">
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                      <h3 className="text-2xl sm:text-[30px] font-black uppercase tracking-tighter leading-none text-black dark:text-white group-hover:text-bauhaus-red dark:group-hover:text-bauhaus-yellow transition-colors">
                        {project.title}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech.slice(0, 2).map((tech) => (
                          <span
                            key={tech}
                            className="bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white px-2.5 py-0.5 border-2 border-black dark:border-white font-bold text-[10px] uppercase"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p
                      className={`text-bauhaus-black/75 dark:text-white/75 leading-relaxed ${
                        isLarge ? 'text-base sm:text-lg max-w-2xl' : 'text-sm sm:text-base'
                      } flex-grow`}
                    >
                      {project.description}
                    </p>
                    <div className="mt-6 pt-4 border-t-2 border-black/15 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/projects/${project.id}`}
                        className="flex items-center gap-2 group-hover:translate-x-1 transition-all"
                      >
                        <span className="font-black text-bauhaus-red dark:text-bauhaus-yellow uppercase underline decoration-2 underline-offset-4 tracking-widest text-xs">
                          Read Case Study_
                        </span>
                        <ArrowRight size={18} className="text-black dark:text-white" />
                      </Link>
                      <div className="flex items-center gap-2">
                        {project.repo && (
                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-2 border-black dark:border-white px-2.5 py-1 text-[10px] font-black uppercase bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white hover:bg-black hover:text-white transition-colors flex items-center gap-1"
                          >
                            <Github size={12} /> Repo
                          </a>
                        )}
                        {project.demo && (
                          <a
                            href={project.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border-2 border-black dark:border-white px-2.5 py-1 text-[10px] font-black uppercase bg-bauhaus-yellow text-black hover:bg-bauhaus-blue hover:text-white transition-colors flex items-center gap-1"
                          >
                            <ExternalLink size={12} /> Live
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={`h-2 ${getAccentBg(project.color)} w-full`} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        /* Compact List View */
        <div className="border-4 border-black dark:border-white divide-y-4 divide-black dark:divide-white bg-white dark:bg-[#1C1B1B] hard-shadow overflow-hidden">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const isStarred = userProfile?.starredProjects?.includes(project.id) || false;
              return (
                <motion.div
                  layout
                  key={project.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-6 hover:bg-bauhaus-yellow/15 dark:hover:bg-stone-800/70 transition-colors"
                >
                  <div className="w-full md:w-36 h-28 md:h-24 shrink-0 border-2 border-black dark:border-white overflow-hidden relative">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover grayscale-hover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-1 left-1 bg-black text-white font-mono text-[10px] px-1.5 py-0.5 font-bold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 border border-black ${
                          project.color === 'bauhaus-yellow'
                            ? 'bg-bauhaus-yellow text-black'
                            : `${getAccentBg(project.color)} text-white`
                        }`}
                      >
                        {project.category}
                      </span>
                      {project.status && (
                        <span className="text-[10px] font-mono font-bold uppercase text-black/60 dark:text-white/60">
                          {project.status}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black dark:text-white truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-black/70 dark:text-white/70 line-clamp-1 mt-0.5">
                      {project.tagline}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {project.tech.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-bold uppercase px-2 py-0.5 border border-black/40 dark:border-white/40 text-black dark:text-white"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => toggleStarProject(project.id)}
                      className={`p-2 border-2 border-black dark:border-white cursor-pointer transition-colors ${
                        isStarred
                          ? 'bg-bauhaus-yellow text-black'
                          : 'bg-white dark:bg-stone-800 text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black'
                      }`}
                      title="Bookmark project"
                    >
                      <Star size={15} className={isStarred ? 'fill-current' : ''} />
                    </button>
                    {project.repo && (
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-2 border-black dark:border-white px-3 py-2 text-[10px] font-black uppercase text-black dark:text-white hover:bg-black hover:text-white transition-colors inline-flex items-center gap-1"
                      >
                        <Github size={12} /> Repo
                      </a>
                    )}
                    {project.demo && (
                      <a
                        href={project.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-2 border-black dark:border-white px-3 py-2 text-[10px] font-black uppercase bg-bauhaus-yellow text-black hover:bg-bauhaus-blue hover:text-white transition-colors inline-flex items-center gap-1"
                      >
                        <ExternalLink size={12} /> Live
                      </a>
                    )}
                    <Link
                      to={`/projects/${project.id}`}
                      className="border-2 border-black dark:border-white px-3.5 py-2 text-[10px] font-black uppercase bg-bauhaus-red text-white hover:bg-black transition-colors inline-flex items-center gap-1"
                    >
                      Details <ArrowRight size={12} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Github Repos Section */}
      <div className="mt-20">
        <div className="flex items-center gap-4 mb-8">
          <Github size={40} className="text-bauhaus-black dark:text-white shrink-0" />
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter text-black dark:text-white">
            Live Repository Feed
          </h2>
        </div>

        {reposLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-40 border-4 border-black dark:border-white bg-white dark:bg-[#1C1B1B] p-6 animate-pulse flex flex-col justify-between"
              >
                <div className="h-5 w-2/3 bg-black/15 dark:bg-white/15" />
                <div className="space-y-2">
                  <div className="h-3 w-full bg-black/10 dark:bg-white/10" />
                  <div className="h-3 w-3/4 bg-black/10 dark:bg-white/10" />
                </div>
                <div className="h-3 w-1/2 bg-bauhaus-yellow/60" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {repos.map((repo, i) => (
              <motion.a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-bauhaus-black dark:bg-[#1C1B1B] text-white p-6 border-4 border-black dark:border-white hover:bg-white hover:text-black dark:hover:bg-bauhaus-yellow dark:hover:text-black transition-all group hard-shadow bauhaus-press"
              >
                <div className="flex justify-between items-start mb-4">
                  <GitBranch size={20} className="text-bauhaus-yellow group-hover:text-bauhaus-red" />
                  <ExternalLink size={18} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-xl font-black truncate uppercase mb-2">{repo.name}</h3>
                <p className="text-xs opacity-70 mb-5 line-clamp-2 h-8">
                  {repo.description || 'No description provided.'}
                </p>
                <div className="flex gap-4 text-[10px] font-black uppercase">
                  <span>{repo.language || 'Unknown'}</span>
                  <span className="text-bauhaus-red">★ {repo.stargazers_count}</span>
                  <span className="text-bauhaus-blue group-hover:text-black">
                    Forks: {repo.forks_count}
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>

      {/* Section Break */}
      <div className="w-full h-1 bg-black dark:bg-white my-16" />

      {/* Call to Action */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 bg-bauhaus-red p-8 sm:p-12 border-4 border-black dark:border-white hard-shadow text-white">
          <h2 className="text-4xl sm:text-5xl font-black uppercase mb-5 leading-none tracking-tighter">
            Ready to build
            <br />
            the future?
          </h2>
          <p className="text-lg mb-7 max-w-md opacity-95">
            I translate complex problems into geometric solutions. Let&apos;s construct something
            meaningful.
          </p>
          <Link
            to="/contact"
            className="inline-block bg-black text-white px-8 py-4 font-black uppercase text-sm border-2 border-white hard-shadow bauhaus-press hover:bg-white hover:text-black"
          >
            Start a Project
          </Link>
        </div>
        <div className="md:col-span-5">
          <div className="bg-bauhaus-yellow p-8 border-4 border-black dark:border-white flex items-center justify-center h-44 md:h-full hard-shadow">
            <span className="text-8xl md:text-[120px] font-black text-black italic select-none">
              !
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Projects;
