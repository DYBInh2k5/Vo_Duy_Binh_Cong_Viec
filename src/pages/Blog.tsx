import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, Tag, ChevronRight, Search, Clock, BookOpen, User, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSEO } from '../hooks/useSEO';
import { DEFAULT_BLOG_POSTS, BlogPostItem } from '../constants';

const Blog = () => {
  const { t } = useTranslation();
  const [posts, setPosts] = useState<BlogPostItem[]>(DEFAULT_BLOG_POSTS);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useSEO({
    title: 'Research & Blog | coDY (Võ Duy Bình)',
    description: 'Exploring AI, Automation, and the future of Media. Insights and articles by Võ Duy Bình (coDY) on AI engineering, project management, and digital innovation.',
    keywords: ['AI blog', 'Automation', 'Digital Media', 'coDY Blog', 'AI Engineering', 'Reputyze Asia', 'Võ Duy Bình']
  });

  const fetchPosts = async () => {
    setLoading(true);
    try {
      // Direct collection fetch to avoid composite index requirements
      const snapshot = await getDocs(collection(db, 'blogs'));
      if (!snapshot.empty) {
        const fetchedPosts: BlogPostItem[] = snapshot.docs
          .map(doc => ({
            id: doc.id,
            ...doc.data()
          } as BlogPostItem))
          .filter(p => p.published !== false);

        if (fetchedPosts.length > 0) {
          // Merge with default posts avoiding duplicates
          const fetchedIds = new Set(fetchedPosts.map(p => p.id));
          const remainingDefaults = DEFAULT_BLOG_POSTS.filter(p => !fetchedIds.has(p.id));
          const merged = [...fetchedPosts, ...remainingDefaults];
          // Sort by date desc
          merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          setPosts(merged);
        } else {
          setPosts(DEFAULT_BLOG_POSTS);
        }
      } else {
        setPosts(DEFAULT_BLOG_POSTS);
      }
    } catch (error) {
      console.warn("Firestore blogs fetch bypassed or index pending, serving local protocol data:", error);
      // Fallback to SSoT static posts
      setPosts(DEFAULT_BLOG_POSTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach(p => {
      if (p.category) cats.add(p.category);
    });
    return ['ALL', ...Array.from(cats)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const matchesCategory = selectedCategory === 'ALL' || post.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags?.some(tag => tag.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [posts, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-bauhaus-off-white pt-32 pb-24 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <header className="mb-12 border-l-8 border-bauhaus-red pl-6 md:pl-10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-black tracking-widest uppercase mb-3 text-bauhaus-red">
            <span className="w-3 h-3 bg-bauhaus-red inline-block"></span>
            PROTOCOL // RESEARCH & ARCHIVE
          </div>
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter uppercase mb-4 text-black">
            RE-SEARCH
          </h1>
          <p className="text-lg sm:text-xl font-bold italic text-gray-700 max-w-3xl">
            Exploring AI Engineering, Distributed Neural Workflows, Project Management, and the Future of Automated Media by Võ Duy Bình (coDY).
          </p>

          {/* Quick System Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl border-4 border-black bg-white p-4 font-mono text-xs font-black uppercase">
            <div className="border-r-2 border-black/20 pr-4">
              <span className="text-gray-500 block">TOTAL NODES</span>
              <span className="text-xl font-black text-black">{posts.length} ARTICLES</span>
            </div>
            <div className="border-r-2 border-black/20 pr-4">
              <span className="text-gray-500 block">ARCHIVE STATUS</span>
              <span className="text-xl font-black text-emerald-600 flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span> SYNCED
              </span>
            </div>
            <div className="border-r-2 border-black/20 pr-4">
              <span className="text-gray-500 block">CURATOR</span>
              <span className="text-xl font-black text-bauhaus-blue">coDY</span>
            </div>
            <div>
              <span className="text-gray-500 block">CATEGORIES</span>
              <span className="text-xl font-black text-bauhaus-red">{categories.length - 1} TOPICS</span>
            </div>
          </div>
        </header>

        {/* Search & Category Filter Matrix */}
        <div className="mb-12 border-4 border-black bg-white p-6 hard-shadow">
          <div className="flex flex-col lg:flex-row gap-6 items-stretch justify-between">
            {/* Search Input */}
            <div className="relative flex-grow max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-black">
                <Search size={18} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH RESEARCH BY KEYWORD OR TAG..."
                className="w-full pl-10 pr-4 py-3 bg-stone-50 border-2 border-black font-mono text-sm uppercase placeholder:text-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-bauhaus-blue"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs font-black uppercase text-bauhaus-red hover:underline"
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchPosts}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 border-2 border-black font-black uppercase text-xs tracking-wider bg-white hover:bg-stone-100 transition-colors"
              title="Refresh database feed"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              REFRESH FEED
            </button>
          </div>

          {/* Categories Buttons */}
          <div className="mt-6 pt-6 border-t-2 border-black/10 flex flex-wrap gap-2 items-center">
            <span className="text-xs font-black uppercase tracking-wider text-black mr-2">
              FILTER TOPIC:
            </span>
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 border-2 border-black text-xs font-black uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-black text-white hard-shadow translate-x-0.5 translate-y-0.5'
                      : 'bg-white text-black hover:bg-bauhaus-yellow'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="flex flex-col items-center justify-center p-24 border-4 border-black bg-white">
            <div className="w-14 h-14 border-4 border-black border-t-bauhaus-blue animate-spin mb-4"></div>
            <p className="font-mono text-sm font-black uppercase tracking-wider">
              INITIALIZING RESEARCH PIPELINE...
            </p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="p-16 border-4 border-dashed border-black text-center bg-white hard-shadow">
            <BookOpen size={48} className="mx-auto text-bauhaus-red mb-4" />
            <p className="text-3xl font-black uppercase tracking-tight text-black mb-2">
              NO PROTOCOLS FOUND
            </p>
            <p className="text-stone-600 font-mono text-sm max-w-md mx-auto mb-6">
              No articles match the current filter "{selectedCategory}" or search query "{searchQuery}".
            </p>
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 bg-bauhaus-blue text-white border-2 border-black font-black uppercase text-sm tracking-wider hover:bg-black transition-colors"
            >
              RESET ALL FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post, i) => {
              const accentBg = 
                post.color === 'bauhaus-red' ? 'bg-bauhaus-red' :
                post.color === 'bauhaus-yellow' ? 'bg-bauhaus-yellow' : 'bg-bauhaus-blue';

              return (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="group bg-white border-4 border-black hard-shadow hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Color Top Border */}
                    <div className={`h-3 w-full ${accentBg} border-b-2 border-black`}></div>

                    {/* Image Header */}
                    <div className="h-52 border-b-4 border-black overflow-hidden bg-stone-200 relative">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 bg-white px-2.5 py-1 border-2 border-black text-[10px] font-black uppercase tracking-wider">
                        {post.category || 'AI Systems'}
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase mb-4 text-stone-600">
                        <span className="flex items-center gap-1">
                          <Calendar size={13} className="text-black" /> {post.date}
                        </span>
                        <span className="flex items-center gap-1 font-mono">
                          <Clock size={13} className="text-black" /> {post.readTime || '5 min'}
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase mb-3 leading-snug group-hover:text-bauhaus-blue transition-colors">
                        {post.title}
                      </h2>

                      <p className="text-sm text-gray-700 mb-6 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-6">
                        {post.tags?.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="bg-stone-100 px-2 py-0.5 border border-black text-[11px] font-mono font-bold uppercase"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Link */}
                  <div className="p-6 pt-0 border-t-2 border-black/10 mt-auto">
                    <Link
                      to={`/blog/${post.id}`}
                      className="mt-4 flex items-center justify-between w-full py-2.5 px-4 bg-stone-50 group-hover:bg-bauhaus-yellow border-2 border-black font-black uppercase text-xs tracking-wider transition-colors"
                    >
                      <span>{t('common.readFullPost')}</span>
                      <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
