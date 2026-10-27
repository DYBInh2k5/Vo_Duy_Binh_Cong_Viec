import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import Markdown from 'react-markdown';
import { motion, useScroll, useSpring } from 'motion/react';
import { ArrowLeft, Calendar, User, Clock, Share2, Check, Tag, ChevronRight, AlertCircle, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSEO } from '../hooks/useSEO';
import { DEFAULT_BLOG_POSTS, BlogPostItem, PERSONAL_INFO } from '../constants';

const BlogPost = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPostItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reading progress indicator
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Extract a clean description from markdown content
  const getDescription = (content: string) => {
    return content
      .replace(/[#*`[\]()]/g, '')
      .split('\n')
      .filter(line => line.trim().length > 0)
      .join(' ')
      .slice(0, 160) + '...';
  };

  useSEO({
    title: post ? `${post.title} | coDY Blog` : 'Research & Blog | coDY',
    description: post ? (post.excerpt || getDescription(post.content)) : undefined,
    keywords: post?.tags,
    image: post?.image
  });

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setNotFound(false);

      // 1. Check local static SSoT blog posts first for instant render
      const localPost = DEFAULT_BLOG_POSTS.find(p => p.id === id);
      if (localPost) {
        setPost(localPost);
      }

      // 2. Also try fetching from Firestore in case it's a dynamic or updated document
      try {
        const docRef = doc(db, 'blogs', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setPost({
            id: docSnap.id,
            title: data.title || '',
            excerpt: data.excerpt || '',
            content: data.content || '',
            date: data.date || '',
            category: data.category || 'AI Systems',
            tags: data.tags || [],
            image: data.image || '',
            author: data.author || 'Võ Duy Bình (coDY)',
            readTime: data.readTime || '5 min read',
            color: data.color || 'bauhaus-blue',
            published: data.published
          });
          setNotFound(false);
        } else if (!localPost) {
          // Neither Firestore nor local has this ID
          setNotFound(true);
        }
      } catch (error) {
        console.warn("Firestore post fetch bypassed:", error);
        if (!localPost) {
          setNotFound(true);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
    window.scrollTo(0, 0);
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Other related posts
  const relatedPosts = useMemo(() => {
    return DEFAULT_BLOG_POSTS.filter(p => p.id !== id).slice(0, 2);
  }, [id]);

  if (loading && !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bauhaus-off-white">
        <div className="w-16 h-16 border-4 border-black border-t-bauhaus-red animate-spin mb-4"></div>
        <p className="font-mono text-xs font-black uppercase tracking-wider">
          DECODING ARTICLE PROTOCOL...
        </p>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-bauhaus-off-white pt-36 pb-24 px-6 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white border-4 border-black p-10 hard-shadow text-center">
          <AlertCircle size={48} className="mx-auto text-bauhaus-red mb-4" />
          <h1 className="text-4xl font-black uppercase tracking-tight mb-3">
            ARTICLE NOT FOUND
          </h1>
          <p className="font-mono text-sm text-stone-600 mb-8">
            The requested research node <span className="font-bold text-black">"{id}"</span> does not exist or has been archived.
          </p>
          <button
            onClick={() => navigate('/blog')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white border-2 border-black font-black uppercase text-sm tracking-wider hover:bg-bauhaus-red transition-colors"
          >
            <ArrowLeft size={16} /> RETURN TO RESEARCH ARCHIVE
          </button>
        </div>
      </div>
    );
  }

  const accentColor = 
    post.color === 'bauhaus-red' ? 'bg-bauhaus-red text-white' :
    post.color === 'bauhaus-yellow' ? 'bg-bauhaus-yellow text-black' : 'bg-bauhaus-blue text-white';

  return (
    <div className="min-h-screen bg-bauhaus-off-white pt-28 pb-24 px-4 sm:px-8">
      {/* Top Reading Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-2 bg-bauhaus-red origin-left z-50 border-b border-black"
        style={{ scaleX }}
      />

      <div className="max-w-4xl mx-auto">
        {/* Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-black uppercase text-xs sm:text-sm tracking-wider px-4 py-2 bg-white border-2 border-black hover:bg-bauhaus-yellow transition-all hard-shadow hover:translate-x-0.5 hover:translate-y-0.5"
          >
            <ArrowLeft size={16} /> {t('common.backToBlog')}
          </Link>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 font-black uppercase text-xs sm:text-sm tracking-wider px-4 py-2 bg-white border-2 border-black hover:bg-stone-100 transition-all hard-shadow hover:translate-x-0.5 hover:translate-y-0.5"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-600" />
                <span className="text-emerald-600">LINK COPIED!</span>
              </>
            ) : (
              <>
                <Share2 size={16} /> SHARE PROTOCOL
              </>
            )}
          </button>
        </div>

        {/* Main Article Container */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-4 border-black hard-shadow overflow-hidden"
        >
          {/* Header Metadata */}
          <header className="p-6 sm:p-12 border-b-4 border-black">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-black uppercase mb-6">
              <span className={`px-2.5 py-1 border-2 border-black ${accentColor}`}>
                {post.category || 'AI SYSTEMS'}
              </span>
              <span className="flex items-center gap-1 text-stone-600 bg-stone-100 px-2 py-1 border border-black">
                <Calendar size={13} /> {post.date}
              </span>
              <span className="flex items-center gap-1 text-stone-600 bg-stone-100 px-2 py-1 border border-black">
                <Clock size={13} /> {post.readTime || '5 min read'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tighter uppercase leading-[1.1] mb-8 text-black">
              {post.title}
            </h1>

            {/* Author Byline */}
            <div className="flex items-center gap-4 pt-6 border-t-2 border-black/10">
              <div className="w-12 h-12 border-2 border-black overflow-hidden bg-bauhaus-yellow flex-shrink-0">
                <img
                  src={PERSONAL_INFO.profileImage}
                  alt={post.author || PERSONAL_INFO.fullName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to initial
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div>
                <p className="font-black uppercase text-sm leading-tight text-black">
                  {post.author || 'Võ Duy Bình (coDY)'}
                </p>
                <p className="font-mono text-xs text-stone-500">
                  AI Engineer & Project Manager // Hoa Sen University
                </p>
              </div>
            </div>
          </header>

          {/* Hero Image */}
          {post.image && (
            <div className="border-b-4 border-black bg-stone-100 overflow-hidden max-h-[460px]">
              <img
                src={post.image}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Markdown Content Area */}
          <div className="p-6 sm:p-12 md:p-16">
            <div className="prose prose-stone max-w-none 
              prose-headings:font-black 
              prose-headings:uppercase 
              prose-headings:tracking-tighter 
              prose-headings:text-black
              prose-h1:text-3xl prose-h1:border-b-4 prose-h1:border-black prose-h1:pb-4 prose-h1:mb-8
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:border-l-4 prose-h2:border-bauhaus-red prose-h2:pl-4
              prose-h3:text-xl prose-h3:mt-8
              prose-p:text-base prose-p:sm:text-lg prose-p:leading-relaxed prose-p:text-stone-800
              prose-strong:font-black prose-strong:text-black
              prose-code:font-mono prose-code:bg-stone-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:border prose-code:border-black prose-code:text-sm
              prose-pre:bg-black prose-pre:text-white prose-pre:border-4 prose-pre:border-black prose-pre:p-5 prose-pre:font-mono prose-pre:text-sm prose-pre:hard-shadow
              prose-blockquote:border-l-8 prose-blockquote:border-bauhaus-yellow prose-blockquote:bg-stone-50 prose-blockquote:p-4 prose-blockquote:italic prose-blockquote:font-bold
              prose-ul:list-square prose-li:my-1.5 prose-li:text-stone-800
              prose-img:border-4 prose-img:border-black prose-img:hard-shadow
            ">
              <Markdown>{post.content}</Markdown>
            </div>

            {/* Tags Footer */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-14 pt-8 border-t-4 border-black">
                <span className="block font-mono text-xs font-black uppercase tracking-wider text-stone-500 mb-3">
                  INDEXED TAGS:
                </span>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 bg-stone-100 px-3 py-1 border-2 border-black font-black uppercase text-xs"
                    >
                      <Tag size={12} /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Author Footnote Protocol */}
          <footer className="border-t-4 border-black bg-stone-50 p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-black uppercase tracking-widest text-bauhaus-red block mb-1">
                  DISPATCHED FROM
                </span>
                <h4 className="font-black text-xl uppercase tracking-tight">
                  VÕ DUY BÌNH (coDY)
                </h4>
                <p className="text-sm text-stone-600 mt-1 max-w-lg">
                  Specializing in AI automation pipelines, multi-agent frameworks, full-stack architectures, and cross-functional project management.
                </p>
              </div>
              <Link
                to="/about"
                className="px-5 py-2.5 bg-black text-white border-2 border-black font-black uppercase text-xs tracking-wider hover:bg-bauhaus-blue transition-colors flex-shrink-0"
              >
                VIEW FULL PROFILE
              </Link>
            </div>
          </footer>
        </motion.article>

        {/* Related Protocols */}
        {relatedPosts.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen size={20} className="text-bauhaus-red" />
              <h3 className="font-black text-2xl uppercase tracking-tight text-black">
                FURTHER RESEARCH PROTOCOLS
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedPosts.map((related) => (
                <Link
                  key={related.id}
                  to={`/blog/${related.id}`}
                  className="group bg-white border-4 border-black p-6 hard-shadow hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-mono font-black uppercase text-bauhaus-red block mb-2">
                      {related.category} // {related.date}
                    </span>
                    <h4 className="font-black text-lg uppercase tracking-tight group-hover:text-bauhaus-blue transition-colors line-clamp-2 mb-2">
                      {related.title}
                    </h4>
                    <p className="text-xs text-stone-600 line-clamp-2">
                      {related.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-black/10 flex items-center justify-between text-xs font-black uppercase text-black group-hover:text-bauhaus-red">
                    <span>READ PROTOCOL</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogPost;
