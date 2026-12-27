import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PROJECTS } from '../constants';
import { motion } from 'motion/react';
import { ArrowLeft, Boxes, Cpu, CheckCircle2, Github, ExternalLink } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = PROJECTS.find(p => p.id === id);

  useSEO({
    title: project?.title,
    description: project?.description,
    keywords: project?.tech,
    image: project?.image
  });

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bauhaus-off-white">
        <div className="text-center">
          <h1 className="text-4xl font-black uppercase mb-4">Project Not Found</h1>
          <Link to="/projects" className="underline font-bold uppercase">Back to Archive</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-8 pt-24 pb-24">
      <button 
        onClick={() => navigate('/projects')}
        className="flex items-center gap-2 font-black uppercase text-sm mb-12 hover:gap-4 transition-all"
      >
        <ArrowLeft size={20} /> Back to Archive
      </button>

      <header className="mb-16">
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-bauhaus-red border-4 border-black shrink-0"></div>
          <span className="font-black text-bauhaus-black/40 uppercase tracking-widest text-xs">
            Project ID // {project.id}
          </span>
          {project.status && (
            <span className="bg-bauhaus-yellow border-2 border-black px-3 py-1 font-black uppercase text-xs">
              {project.status}
            </span>
          )}
        </div>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black uppercase leading-none tracking-tighter mb-6">
          {project.title}
        </h1>
        <p className="text-xl font-bold uppercase text-bauhaus-blue mb-6">{project.tagline}</p>
        <div className="flex flex-wrap gap-2 mb-8">
          {project.tech.map(t => (
            <span key={t} className="bg-black text-white px-4 py-1 border-2 border-black font-black text-xs uppercase italic">
              {t}
            </span>
          ))}
        </div>

        {/* Action Links */}
        <div className="flex flex-wrap gap-4">
          {project.demo && (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-bauhaus-red text-white px-6 py-3 border-4 border-black font-black uppercase text-xs tracking-widest hard-shadow hover:bg-black transition-all flex items-center gap-2"
            >
              <ExternalLink size={16} /> Live Demo
            </a>
          )}
          {project.repo && (
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-black px-6 py-3 border-4 border-black font-black uppercase text-xs tracking-widest hard-shadow hover:bg-bauhaus-yellow transition-all flex items-center gap-2"
            >
              <Github size={16} /> Source Repository
            </a>
          )}
          {project.apiUrl && (
            <a
              href={project.apiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-bauhaus-blue text-white px-6 py-3 border-4 border-black font-black uppercase text-xs tracking-widest hard-shadow hover:bg-black transition-all flex items-center gap-2"
            >
              <ExternalLink size={16} /> API Deployment
            </a>
          )}
          {project.secondaryLinks?.map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-bauhaus-off-white text-black px-5 py-3 border-4 border-black font-black uppercase text-xs tracking-widest hard-shadow hover:bg-bauhaus-yellow transition-all flex items-center gap-2"
            >
              <Github size={15} /> {item.label}
            </a>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24">
        {/* Visual Section */}
        <div className="lg:col-span-12 border-[16px] border-black hard-shadow overflow-hidden group">
          <img 
            src={project.image} 
            alt={project.title} 
            className="w-full h-auto max-h-[520px] object-cover grayscale-hover group-hover:scale-105 transition-all duration-700" 
          />
        </div>

        {/* Narrative Section */}
        <div className="lg:col-span-12 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <section className="border-4 border-black p-8 bg-white hard-shadow">
              <h2 className="text-4xl font-black uppercase mb-6 flex items-center gap-4 text-bauhaus-red">
                 <Boxes size={32} /> OVERVIEW & GOAL
              </h2>
              <div className="space-y-4">
                <p className="text-xl font-bold leading-relaxed">{project.description}</p>
                {project.challenge && (
                  <p className="font-bold opacity-70">{project.challenge}</p>
                )}
              </div>
            </section>

            <section className="border-4 border-black p-8 bg-bauhaus-off-white hard-shadow">
              <h2 className="text-4xl font-black uppercase mb-6 flex items-center gap-4 text-bauhaus-blue">
                 <Cpu size={32} /> IMPLEMENTATION
              </h2>
              <div className="space-y-4 font-bold">
                <p>{project.solution || 'Built with clean modular architecture and deployed using modern cloud platforms.'}</p>
              </div>
            </section>
          </div>

          {project.highlights && project.highlights.length > 0 && (
            <section className="border-8 border-black p-10 bg-bauhaus-yellow hard-shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                 <CheckCircle2 size={120} />
              </div>
              <h2 className="text-4xl md:text-5xl font-black uppercase mb-8 relative z-10">KEY HIGHLIGHTS</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                {project.highlights.map((item, i) => (
                  <div key={i} className="border-4 border-black bg-white p-6 hard-shadow">
                    <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-50">0{i + 1} // Verified</p>
                    <p className="text-base font-black leading-snug">{item}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
