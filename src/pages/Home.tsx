import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, FileDown, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PROJECTS, EXPERIENCE, PERSONAL_INFO } from '../constants';
import { useSEO } from '../hooks/useSEO';
import { BauhausGraphic } from '../components/BauhausGraphic';
import { ThreeScene } from '../components/ThreeScene';
import { VDBLogo } from '../components/VDBLogo';
import { TelemetryPanel } from '../components/TelemetryPanel';
import { SearchGroundingWidget } from '../components/SearchGroundingWidget';

const MARQUEE_ITEMS = [
  'IT PM / BA / PO',
  'FULL-STACK ENGINEER',
  'FLUTTER MOBILE',
  'AI & AUTOMATION',
  'REACT / NEXT.JS / TS',
  'RAG & VECTOR SEARCH',
  'n8n WORKFLOWS',
  'NODE.JS / POSTGRESQL',
];

const Home = () => {
  const { t } = useTranslation();
  const featuredProjects = PROJECTS.filter((p) => p.featured).slice(0, 3);
  const projectCount = String(PROJECTS.length).padStart(2, '0');
  const experienceCount = String(EXPERIENCE.length).padStart(2, '0');

  useSEO({
    description:
      'Portfolio of Võ Duy Bình (coDY) — Full-Stack & Flutter Developer, IT PM / BA / PO, and AI & Automation Builder. Software Engineering @ Hoa Sen University (GPA 3.2/4.0).',
    keywords: [
      'Võ Duy Bình',
      'coDY',
      'IT PM',
      'Business Analyst',
      'Full-Stack Developer',
      'Flutter',
      'AI Automation',
      'Hoa Sen University',
      'Bauhaus Portfolio',
    ],
  });

  const getAccentBg = (color: string) => {
    if (color === 'bauhaus-red') return 'bg-bauhaus-red';
    if (color === 'bauhaus-blue') return 'bg-bauhaus-blue';
    return 'bg-bauhaus-yellow';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
        <div className="lg:col-span-8 flex flex-col gap-5">
          <motion.div
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.55 }}
          >
            <div className="inline-flex items-center gap-2 border-2 border-black dark:border-white bg-bauhaus-yellow text-black px-3 py-1 font-black uppercase text-[10px] sm:text-xs tracking-widest mb-5 hard-shadow">
              <span className="w-2 h-2 bg-bauhaus-red border border-black shrink-0" />
              <span>{t('hero.badge')}</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 lg:gap-7 mb-5">
              <VDBLogo
                size="xl"
                className="shrink-0 hover:rotate-6 transition-transform duration-300"
              />
              <h1 className="text-5xl sm:text-7xl md:text-[84px] xl:text-[102px] leading-[0.88] font-black text-bauhaus-black dark:text-white uppercase tracking-[-0.04em] text-center sm:text-left">
                {PERSONAL_INFO.fullName.toUpperCase()}
                <br />
                <span className="text-bauhaus-red">({PERSONAL_INFO.nickname})</span>
              </h1>
            </div>

            <p className="text-lg sm:text-2xl font-black text-bauhaus-blue dark:text-bauhaus-yellow uppercase tracking-tight text-center sm:text-left">
              IT PM / BA / PO | Full-Stack &amp; Flutter | AI &amp; Automation
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mt-7 justify-center sm:justify-start">
              <Link
                to="/projects"
                className="bg-bauhaus-red text-white px-8 py-4 border-4 border-black dark:border-white font-black text-base uppercase hard-shadow bauhaus-press text-center inline-flex items-center justify-center gap-2"
              >
                <span>{t('hero.viewProjects')}</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/cv"
                className="bg-bauhaus-yellow text-black px-8 py-4 border-4 border-black dark:border-white font-black text-base uppercase hard-shadow bauhaus-press text-center inline-flex items-center justify-center gap-2"
              >
                <FileDown size={18} />
                <span>{t('hero.recruiterCv')}</span>
              </Link>
              <Link
                to="/contact"
                className="bg-white dark:bg-[#1C1B1B] text-black dark:text-white px-8 py-4 border-4 border-black dark:border-white font-black text-base uppercase hard-shadow bauhaus-press text-center"
              >
                {t('common.contactMe')}
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Hero Right Panel (Desktop 3D Composition) */}
        <div className="lg:col-span-4 relative h-[460px] hidden lg:block border-4 border-black dark:border-white hard-shadow-lg bg-white overflow-hidden">
          <ThreeScene />
          <div className="absolute top-3 left-3 bg-black text-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest z-10 border border-white/40">
            Interactive 3D Grid
          </div>
          <div className="absolute bottom-3 right-3 bg-bauhaus-yellow text-black border-2 border-black px-2 py-0.5 font-black text-[10px] uppercase z-10">
            HSU · SE · 2026
          </div>
        </div>

        {/* Hero Compact Visual (Mobile & Tablet) */}
        <div className="lg:hidden grid grid-cols-12 border-4 border-black dark:border-white hard-shadow bg-white dark:bg-[#1C1B1B] overflow-hidden">
          <div className="col-span-5 h-40 sm:h-48 border-r-4 border-black dark:border-white">
            <BauhausGraphic seed="cody-bauhaus-hero" className="w-full h-full !border-0" />
          </div>
          <div className="col-span-7 p-4 sm:p-6 flex flex-col justify-between bg-bauhaus-blue text-white">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-bauhaus-yellow border border-black" />
              <span className="w-3 h-3 rounded-full bg-bauhaus-red border border-black" />
              <span className="text-[10px] font-mono uppercase tracking-widest opacity-90 ml-1">
                {t('home.mobile3dTitle')}
              </span>
            </div>
            <div>
              <p className="text-lg sm:text-2xl font-black uppercase leading-none tracking-tight">
                {PERSONAL_INFO.nickname} / 2026
              </p>
              <p className="text-[11px] sm:text-xs font-bold uppercase text-bauhaus-yellow mt-1.5">
                {t('home.mobile3dSub')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Proof Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-4 border-black dark:border-white hard-shadow mb-12 overflow-hidden bg-white dark:bg-[#1C1B1B]">
        <div className="p-5 sm:p-6 bg-bauhaus-yellow text-black border-b-4 lg:border-b-0 border-r-4 border-black dark:border-white">
          <div className="text-4xl sm:text-5xl font-black tracking-tighter leading-none">3.2</div>
          <div className="text-[11px] sm:text-xs font-black uppercase mt-2 tracking-wide">
            {t('home.bentoGpa')}
          </div>
        </div>
        <div className="p-5 sm:p-6 bg-bauhaus-red text-white border-b-4 lg:border-b-0 lg:border-r-4 border-black dark:border-white">
          <div className="text-4xl sm:text-5xl font-black tracking-tighter leading-none">
            {projectCount}+
          </div>
          <div className="text-[11px] sm:text-xs font-black uppercase mt-2 tracking-wide">
            {t('home.bentoProjects')}
          </div>
        </div>
        <div className="p-5 sm:p-6 bg-bauhaus-blue text-white border-r-4 border-black dark:border-white">
          <div className="text-4xl sm:text-5xl font-black tracking-tighter leading-none">
            {experienceCount}
          </div>
          <div className="text-[11px] sm:text-xs font-black uppercase mt-2 tracking-wide">
            {t('home.bentoRoles')}
          </div>
        </div>
        <div className="p-5 sm:p-6 bg-white dark:bg-[#1C1B1B] text-black dark:text-white">
          <div className="text-2xl sm:text-3xl font-black tracking-tighter leading-none uppercase">
            IELTS 6.0
          </div>
          <div className="text-[11px] sm:text-xs font-black uppercase mt-2 tracking-wide text-bauhaus-red dark:text-bauhaus-yellow">
            {t('home.bentoCert')}
          </div>
        </div>
      </section>

      {/* Bauhaus Marquee Strip */}
      <div className="bauhaus-marquee border-y-4 border-black dark:border-white bg-black dark:bg-bauhaus-yellow text-white dark:text-black py-3.5 overflow-hidden mb-16">
        <div className="bauhaus-marquee-track flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-6 font-black uppercase text-sm sm:text-base tracking-widest whitespace-nowrap"
            >
              <span>{item}</span>
              <span
                className={`w-3 h-3 border border-black ${
                  idx % 3 === 0
                    ? 'bg-bauhaus-red'
                    : idx % 3 === 1
                    ? 'bg-bauhaus-blue rounded-full'
                    : 'bg-bauhaus-yellow dark:bg-black'
                }`}
              />
            </span>
          ))}
        </div>
      </div>

      {/* Section 01: Profile & Execution */}
      <section className="border-y-4 border-black dark:border-white py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-bauhaus-red text-white font-black text-xs px-2 py-0.5 border-2 border-black">
              01
            </span>
            <span className="w-3 h-3 rounded-full bg-bauhaus-yellow border-2 border-black" />
          </div>
          <h2 className="text-4xl sm:text-5xl font-black uppercase text-black dark:text-white leading-[0.95] tracking-tighter">
            {t('home.sec01Title')}
          </h2>
        </div>
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p className="text-lg sm:text-xl leading-relaxed font-medium text-bauhaus-black/85 dark:text-white/85 max-w-2xl">
            {t('home.sec01Body')}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/about"
              className="border-2 border-black dark:border-white px-4 py-2 text-xs font-black uppercase bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black transition-colors"
            >
              {t('nav.about')} →
            </Link>
            <Link
              to="/experience"
              className="border-2 border-black dark:border-white px-4 py-2 text-xs font-black uppercase bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-blue hover:text-white transition-colors"
            >
              {t('nav.experience')} →
            </Link>
            <Link
              to="/capabilities"
              className="border-2 border-black dark:border-white px-4 py-2 text-xs font-black uppercase bg-white dark:bg-[#1C1B1B] text-black dark:text-white hover:bg-bauhaus-red hover:text-white transition-colors"
            >
              {t('nav.capabilities')} →
            </Link>
          </div>
        </div>
      </section>

      {/* Section 02: Diagnostics & Manifesto */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-5">
          <span className="bg-bauhaus-blue text-white font-black text-xs px-2 py-0.5 border-2 border-black">
            02
          </span>
          <span className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
            {t('home.sec02Label')}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <TelemetryPanel />
          </div>
          <div className="lg:col-span-7 flex flex-col justify-center border-4 border-black dark:border-white p-8 sm:p-10 bg-bauhaus-blue text-white hard-shadow relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-44 h-44 bg-bauhaus-yellow -mr-20 -mt-20 rounded-full mix-blend-difference group-hover:scale-110 transition-transform duration-500 pointer-events-none" />
            <h3 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-3 leading-none text-white relative z-10">
              {t('home.manifestoTitle')}
            </h3>
            <p className="text-xs sm:text-sm font-black uppercase tracking-widest mb-5 text-bauhaus-yellow relative z-10">
              {t('home.manifestoSub')}
            </p>
            <p className="text-base sm:text-lg leading-relaxed mb-7 text-white/95 max-w-xl relative z-10">
              {t('home.manifestoBody')}
            </p>
            <div className="flex flex-wrap gap-3 relative z-10">
              <Link
                to="/neurallab"
                className="bg-white text-black px-6 py-3 border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-bauhaus-yellow transition-colors hard-shadow bauhaus-press"
              >
                {t('home.ctaLab')}
              </Link>
              <Link
                to="/cv"
                className="bg-bauhaus-yellow text-black px-6 py-3 border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-black hover:text-white transition-colors hard-shadow bauhaus-press inline-flex items-center gap-1.5"
              >
                <FileDown size={14} />
                {t('home.ctaCv')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 03: Featured Projects */}
      <section className="mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-bauhaus-yellow text-black font-black text-xs px-2 py-0.5 border-2 border-black">
                03
              </span>
              <span className="font-bold uppercase tracking-widest text-xs text-black/70 dark:text-white/70">
                {t('home.sec03Meta')}
              </span>
            </div>
            <h3 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-black dark:text-white leading-none">
              {t('home.sec03Title')}
            </h3>
          </div>
          <div className="hidden md:block h-1 flex-1 bg-black dark:bg-white mx-6 mb-2" />
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 border-2 border-black dark:border-white bg-black dark:bg-bauhaus-yellow text-white dark:text-black px-5 py-2.5 text-xs font-black uppercase tracking-wider bauhaus-press"
          >
            {t('home.allProjects')}
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-white dark:bg-[#1C1B1B] border-4 border-black dark:border-white flex flex-col hard-shadow bauhaus-press group"
            >
              <div className="aspect-[16/10] border-b-4 border-black dark:border-white overflow-hidden relative">
                <img
                  className="w-full h-full object-cover grayscale-hover group-hover:scale-105 transition-transform duration-500"
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 bg-bauhaus-yellow text-black border-2 border-black px-2.5 py-0.5 font-black uppercase text-[11px]">
                  {project.category}
                </div>
                {project.status && (
                  <div className="absolute top-3 right-3 bg-black text-white border border-white/60 px-2 py-0.5 font-mono uppercase text-[10px] font-bold">
                    {project.status}
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <h4 className="text-2xl font-black uppercase mb-2 tracking-tight text-black dark:text-white group-hover:text-bauhaus-red dark:group-hover:text-bauhaus-yellow transition-colors leading-tight">
                  {project.title}
                </h4>
                <p className="text-sm font-medium text-bauhaus-black/75 dark:text-white/75 flex-grow leading-relaxed mb-4">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {project.tech.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="text-[10px] font-black uppercase px-2 py-0.5 border border-black dark:border-white/70 bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-4 border-t-2 border-black/15 dark:border-white/15 flex justify-between items-center">
                  <Link
                    to={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1.5 font-black uppercase text-xs text-bauhaus-red dark:text-bauhaus-yellow underline decoration-2 underline-offset-4"
                  >
                    {t('home.details')}
                    <ArrowRight size={15} />
                  </Link>
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-black uppercase border-2 border-black dark:border-white px-2 py-1 text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black transition-colors"
                    >
                      Live <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </div>
              <div className={`h-2 ${getAccentBg(project.color)} w-full`} />
            </motion.article>
          ))}
        </div>
      </section>

      {/* Section 04: Real-time Google Search Grounding Protocol */}
      <section className="mb-16">
        <div className="flex items-center gap-3 mb-5">
          <span className="bg-black dark:bg-white text-white dark:text-black font-black text-xs px-2 py-0.5 border-2 border-black">
            04
          </span>
          <span className="text-xs font-black uppercase tracking-widest text-black dark:text-white">
            {t('home.sec04Title')}
          </span>
        </div>
        <SearchGroundingWidget />
      </section>

      {/* Scroll-telling Bauhaus Assembly */}
      <section className="mt-16 mb-8 relative py-24 sm:py-32 px-6 bg-black text-white overflow-hidden border-y-8 border-bauhaus-red">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 120 }}
            className="inline-block mb-6"
          >
            <VDBLogo
              size="lg"
              className="!border-white !bg-stone-900 border-4 border-white shadow-[6px_6px_0px_0px_white]"
            />
          </motion.div>
          <h2 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter mb-6 leading-[0.95]">
            {t('home.closingTitle')}
          </h2>
          <p className="text-base sm:text-xl font-bold uppercase tracking-wider opacity-75 max-w-2xl mx-auto">
            {t('home.closingBody')}
          </p>
        </div>

        <div className="mt-14 flex justify-center gap-8 sm:gap-16">
          <ScrollShape color="bg-bauhaus-red" axis="y" />
          <ScrollShape color="bg-bauhaus-blue" axis="x" />
          <ScrollShape color="bg-bauhaus-yellow" axis="y" />
        </div>
      </section>
    </div>
  );
};

const ScrollShape = ({ color, axis }: { color: string; axis: 'x' | 'y' }) => {
  const { scrollYProgress } = useScroll();
  const move = useTransform(scrollYProgress, [0.4, 0.9], [axis === 'x' ? -180 : 120, 0]);
  const opacity = useTransform(scrollYProgress, [0.4, 0.7], [0.2, 1]);
  const rotate = useTransform(scrollYProgress, [0.4, 0.85], [axis === 'x' ? -45 : 45, 0]);

  return (
    <motion.div
      style={{ [axis]: move, opacity, rotate }}
      className={`w-16 h-16 sm:w-28 sm:h-28 border-4 border-white ${color} hard-shadow`}
    />
  );
};

export default Home;
