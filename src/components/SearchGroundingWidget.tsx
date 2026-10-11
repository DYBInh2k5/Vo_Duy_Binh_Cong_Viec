import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Globe, ExternalLink, Sparkles, RefreshCw, Copy, Check, ArrowRight } from 'lucide-react';
import { searchWithGoogleGrounding } from '../services/geminiService';
import { playSound } from '../lib/audio';
import { useTranslation } from 'react-i18next';

export const SearchGroundingWidget: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t, i18n } = useTranslation();
  const isVi = i18n.language === 'vi';
  
  const [queryInput, setQueryInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{
    query: string;
    text: string;
    sources: Array<{ title: string; url: string }>;
  } | null>(null);

  const sampleQueries = [
    isVi ? "Các tính năng mới nhất của mô hình Gemini 3.5 Flash" : "Latest features of Gemini 3.5 Flash model",
    isVi ? "Xu hướng thiết kế Bauhaus Brutalism trong công nghệ 2026" : "Bauhaus Brutalism design trends in tech 2026",
    isVi ? "Kỹ thuật tối ưu hóa Context Caching cho LLM" : "LLM Context Caching optimization techniques",
    isVi ? "Định hướng AI Workflow Automation của Võ Duy Bình (coDY)" : "coDY AI workflow automation career profile"
  ];

  const handleSearch = async (targetQuery?: string) => {
    const q = (targetQuery || queryInput).trim();
    if (!q || isLoading) return;

    if (targetQuery) {
      setQueryInput(targetQuery);
    }

    setIsLoading(true);
    playSound('click');

    try {
      const data = await searchWithGoogleGrounding(q);
      setResult({
        query: q,
        text: data.text,
        sources: data.sources || []
      });
      playSound('success');
    } catch (err) {
      console.error('Grounding Search error:', err);
      playSound('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result?.text) return;
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    playSound('switch');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`border-4 border-black dark:border-white bg-white dark:bg-stone-900 hard-shadow ${className}`}>
      {/* Header Banner */}
      <div className="bg-bauhaus-blue text-white p-4 border-b-4 border-black dark:border-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div className="flex items-center gap-2">
          <Globe size={20} className="text-bauhaus-yellow animate-spin-slow" />
          <h3 className="font-black text-lg uppercase tracking-tight">
            {isVi ? "GOOGLE SEARCH GROUNDING INTELLIGENCE" : "GOOGLE SEARCH GROUNDING INTELLIGENCE"}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 bg-white text-black border border-black">
            gemini-3.5-flash
          </span>
          <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 bg-bauhaus-yellow text-black border border-black">
            googleSearch tool
          </span>
        </div>
      </div>

      <div className="p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-4 leading-relaxed">
          {isVi
            ? "Tra cứu thông tin mới nhất trên toàn cầu với công nghệ Grounding của Google. Mô hình kết nối trực tiếp với công cụ tìm kiếm để xác minh dữ kiện thực tế."
            : "Query verified real-time information worldwide powered by Google Search Grounding. Gemini verifies and anchors knowledge with live web citations."}
        </p>

        {/* Search Input Box */}
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-grow">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder={isVi ? "Nhập chủ đề cần tra cứu với Google Search..." : "Enter search topic grounded with Google Search..."}
              className="w-full p-3.5 pl-10 border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-800 text-black dark:text-white font-mono text-sm focus:outline-none focus:bg-white dark:focus:bg-stone-700"
            />
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/60 dark:text-white/60 pointer-events-none" />
          </div>

          <button
            onClick={() => handleSearch()}
            disabled={isLoading || !queryInput.trim()}
            className="px-6 py-3.5 bg-bauhaus-yellow text-black font-black uppercase tracking-wider text-xs border-2 border-black dark:border-white hard-shadow-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all disabled:opacity-50 flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            {isLoading ? (
              <>
                <RefreshCw size={16} className="animate-spin text-black" />
                <span>GROUNDING...</span>
              </>
            ) : (
              <>
                <span>{isVi ? "TÌM KIẾM TRỰC TIẾP" : "SEARCH WEB"}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>

        {/* Suggestion Chips */}
        <div className="mb-6">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400 block mb-2">
            {isVi ? "GỢI Ý TRUY VẤN XÁC THỰC:" : "SUGGESTED GROUNDED QUERIES:"}
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleQueries.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSearch(q)}
                disabled={isLoading}
                className="text-[11px] font-mono font-bold text-black dark:text-white bg-stone-100 dark:bg-stone-800 hover:bg-bauhaus-yellow hover:text-black border border-black dark:border-stone-600 px-2.5 py-1 transition-all text-left truncate max-w-full"
              >
                + {q}
              </button>
            ))}
          </div>
        </div>

        {/* Grounding Results Display */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="border-2 border-black dark:border-white bg-bauhaus-off-white dark:bg-stone-800 p-5 mt-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-black/30 dark:border-white/30 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="font-mono text-xs font-black uppercase text-black dark:text-white">
                    GROUNDED SOURCE SYNC // {result.query}
                  </span>
                </div>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase px-2.5 py-1 bg-white dark:bg-stone-900 border border-black dark:border-white text-black dark:text-white hover:bg-bauhaus-yellow hover:text-black transition-colors"
                >
                  {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                  <span>{copied ? (isVi ? "ĐÃ SAO CHÉP" : "COPIED") : (isVi ? "SAO CHÉP" : "COPY")}</span>
                </button>
              </div>

              {/* Synthesized Response Body */}
              <div className="font-mono text-xs md:text-sm leading-relaxed text-black dark:text-stone-100 whitespace-pre-wrap">
                {result.text}
              </div>

              {/* Web Sources & Grounding Citations */}
              {result.sources && result.sources.length > 0 && (
                <div className="border-t-2 border-dashed border-black/30 dark:border-white/30 pt-4">
                  <span className="text-[10px] font-mono font-black uppercase tracking-widest text-stone-500 dark:text-stone-400 block mb-2.5">
                    {isVi ? "NGUỒN DỮ LIỆU ĐƯỢC XÁC THỰC BỞI GOOGLE SEARCH:" : "VERIFIED GOOGLE SEARCH SOURCES & CITATIONS:"}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.sources.map((src, i) => (
                      <a
                        key={i}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-2 bg-white dark:bg-stone-900 border border-black dark:border-white hover:bg-bauhaus-yellow hover:text-black transition-all group"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <Globe size={13} className="shrink-0 text-bauhaus-blue group-hover:text-black" />
                          <span className="font-mono text-[11px] font-bold truncate text-black dark:text-white group-hover:text-black">
                            {src.title || src.url}
                          </span>
                        </div>
                        <ExternalLink size={12} className="shrink-0 text-black/50 dark:text-white/50 group-hover:text-black" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
