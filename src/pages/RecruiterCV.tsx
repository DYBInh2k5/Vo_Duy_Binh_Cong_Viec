import React from 'react';
import { Link } from 'react-router-dom';
import { Printer, ArrowLeft, Mail, Phone, MapPin, Globe, Github, Linkedin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PERSONAL_INFO, EXPERIENCE, PROJECTS, SKILLS } from '../constants';
import { useSEO } from '../hooks/useSEO';
import { VDBLogo } from '../components/VDBLogo';

const RecruiterCV: React.FC = () => {
  const { t } = useTranslation();

  useSEO({
    title: 'Recruiter 1-Page CV',
    description:
      'Print-ready Bauhaus 1-page CV for Võ Duy Bình (coDY) — IT PM / BA / PO, Full-Stack & Flutter Developer, AI & Automation Builder.',
  });

  const handlePrint = () => {
    window.print();
  };

  const featuredProjects = PROJECTS.filter((p) => p.featured).slice(0, 4);
  const roles = EXPERIENCE.slice(0, 6);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-8 border-4 border-black dark:border-white bg-bauhaus-yellow text-black p-4 sm:p-5 hard-shadow">
        <div>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tighter leading-none">
            {t('cv.title')}
          </h1>
          <p className="text-xs font-bold mt-1 opacity-85">{t('cv.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/"
            className="bg-white text-black px-4 py-2.5 border-2 border-black font-black uppercase text-xs inline-flex items-center gap-1.5 bauhaus-press"
          >
            <ArrowLeft size={14} /> {t('cv.backHome')}
          </Link>
          <button
            type="button"
            onClick={handlePrint}
            className="bg-black text-white px-5 py-2.5 border-2 border-black font-black uppercase text-xs inline-flex items-center gap-1.5 hover:bg-bauhaus-red transition-colors cursor-pointer bauhaus-press"
          >
            <Printer size={14} /> {t('cv.printBtn')}
          </button>
        </div>
      </div>

      {/* A4 Bauhaus Sheet */}
      <article className="bg-white text-black border-4 border-black hard-shadow-lg print:border-2 print:shadow-none">
        {/* Header Band */}
        <header className="grid grid-cols-1 md:grid-cols-12 border-b-4 border-black">
          <div className="md:col-span-8 p-6 sm:p-8 flex items-start gap-5 border-b-4 md:border-b-0 md:border-r-4 border-black">
            <VDBLogo size="lg" className="shrink-0" />
            <div>
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-[0.9]">
                {PERSONAL_INFO.fullName}
                <span className="text-bauhaus-red ml-2">({PERSONAL_INFO.nickname})</span>
              </h2>
              <p className="text-xs sm:text-sm font-black uppercase tracking-wider text-bauhaus-blue mt-2">
                IT PM / BA / PO · Full-Stack &amp; Flutter · AI &amp; Automation
              </p>
              <p className="text-xs font-bold mt-2 leading-relaxed text-black/80 max-w-xl">
                {PERSONAL_INFO.education} — GPA: <strong>{PERSONAL_INFO.gpa}</strong> (Expected
                graduation {PERSONAL_INFO.expectedGraduation}).
              </p>
            </div>
          </div>

          <div className="md:col-span-4 p-5 sm:p-6 bg-bauhaus-off-white text-xs font-bold flex flex-col justify-center gap-2">
            <div className="flex items-center gap-2">
              <Mail size={13} className="text-bauhaus-red shrink-0" />
              <span className="truncate">{PERSONAL_INFO.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={13} className="text-bauhaus-blue shrink-0" />
              <span>{PERSONAL_INFO.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={13} className="text-black shrink-0" />
              <span>{PERSONAL_INFO.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe size={13} className="text-bauhaus-red shrink-0" />
              <a
                href={PERSONAL_INFO.socials.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                className="underline truncate"
              >
                voduybinh272005.me
              </a>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={PERSONAL_INFO.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline"
              >
                <Github size={12} /> GitHub
              </a>
              <a
                href={PERSONAL_INFO.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline"
              >
                <Linkedin size={12} /> LinkedIn
              </a>
            </div>
          </div>
        </header>

        {/* Body Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Column (7/12): Experience & Selected Projects */}
          <div className="md:col-span-7 p-6 sm:p-7 border-b-4 md:border-b-0 md:border-r-4 border-black flex flex-col gap-6">
            <section>
              <h3 className="inline-block bg-black text-white px-2.5 py-1 text-xs font-black uppercase tracking-widest mb-3">
                {t('cv.experience')}
              </h3>
              <div className="space-y-3">
                {roles.map((exp, idx) => (
                  <div
                    key={exp.id || idx}
                    className="border-l-4 border-bauhaus-red pl-3 py-0.5"
                  >
                    <div className="flex flex-wrap justify-between items-baseline gap-1">
                      <h4 className="font-black uppercase text-sm leading-tight">{exp.role}</h4>
                      <span className="font-mono text-[10px] font-bold bg-bauhaus-yellow px-1.5 py-0.5 border border-black">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-xs font-black text-bauhaus-blue uppercase">
                      {exp.company}
                    </p>
                    <p className="text-xs text-black/80 leading-snug mt-0.5 line-clamp-2">
                      {exp.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="inline-block bg-bauhaus-blue text-white px-2.5 py-1 text-xs font-black uppercase tracking-widest mb-3">
                {t('cv.projects')}
              </h3>
              <div className="space-y-2.5">
                {featuredProjects.map((project) => (
                  <div key={project.id} className="border-2 border-black p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-black uppercase text-xs">{project.title}</h4>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-bauhaus-off-white border border-black shrink-0">
                        {project.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-black/80 mt-0.5 leading-snug">
                      {project.tagline}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {project.tech.slice(0, 5).map((item) => (
                        <span
                          key={item}
                          className="text-[9px] font-bold uppercase px-1 py-0.2 border border-black/40"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column (5/12): Education, Skills, Languages */}
          <div className="md:col-span-5 p-6 sm:p-7 bg-bauhaus-off-white/60 flex flex-col gap-6">
            <section>
              <h3 className="inline-block bg-bauhaus-red text-white px-2.5 py-1 text-xs font-black uppercase tracking-widest mb-3">
                {t('cv.education')}
              </h3>
              <div className="border-2 border-black bg-white p-3">
                <p className="font-black uppercase text-xs">Hoa Sen University</p>
                <p className="text-xs font-bold mt-0.5">B.Eng. Software Engineering</p>
                <p className="font-mono text-[11px] mt-1">
                  {PERSONAL_INFO.educationPeriod} · GPA {PERSONAL_INFO.gpa}
                </p>
                <p className="text-[11px] mt-1">
                  Expected Graduation: <strong>{PERSONAL_INFO.expectedGraduation}</strong>
                </p>
                <div className="mt-2 pt-2 border-t border-black/20 flex flex-wrap gap-1.5">
                  {PERSONAL_INFO.certifications.map((cert) => (
                    <span
                      key={cert}
                      className="text-[10px] font-black uppercase px-2 py-0.5 bg-bauhaus-yellow border border-black"
                    >
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section>
              <h3 className="inline-block bg-black text-white px-2.5 py-1 text-xs font-black uppercase tracking-widest mb-3">
                {t('cv.skills')}
              </h3>
              <div className="space-y-3 text-[11px]">
                {Object.entries(SKILLS).map(([group, items]) => (
                  <div key={group}>
                    <p className="font-black uppercase text-[10px] text-bauhaus-blue mb-1">
                      {group.replace(/_/g, ' / ')}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(items as string[]).slice(0, 10).map((skill) => (
                        <span
                          key={skill}
                          className="bg-white border border-black px-1.5 py-0.5 text-[9.5px] font-bold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3 className="inline-block bg-bauhaus-yellow text-black border border-black px-2.5 py-1 text-xs font-black uppercase tracking-widest mb-3">
                {t('cv.languages')}
              </h3>
              <ul className="space-y-1 text-xs font-bold">
                {PERSONAL_INFO.languages.map((lang) => (
                  <li key={lang} className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-bauhaus-red border border-black shrink-0" />
                    <span>{lang}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1 mt-3">
                {PERSONAL_INFO.techEcosystem.map((eco) => (
                  <span
                    key={eco}
                    className="text-[9.5px] font-black uppercase px-2 py-0.5 border border-black bg-white"
                  >
                    {eco}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
};

export default RecruiterCV;
