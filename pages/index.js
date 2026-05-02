import { useState, useMemo } from 'react';
import Link from 'next/link';
import { createClient } from 'contentful';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ArrowRight, ChevronDown } from 'lucide-react';

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
});

export default function Home({ posts }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Extract unique categories from the reference field
// 1. Extract unique categories more robustly
  const categories = useMemo(() => {
    const cats = posts.map(p => {
      // Check if it's a single reference or an array (sometimes Contentful settings vary)
      const categoryData = p.fields.category1;
      
      if (Array.isArray(categoryData)) {
        return categoryData[0]?.fields?.title;
      }
      return categoryData?.fields?.title;
    }).filter(Boolean);

    return ['All', ...new Set(cats)];
  }, [posts]);

  // 2. Filter Logic with matching safety
  const filteredPosts = posts.filter(post => {
    const title = post.fields.title || "";
    const matchesSearch = title.toLowerCase().includes(search.toLowerCase());
    
    const categoryData = post.fields.category1;
    const postCatName = Array.isArray(categoryData) 
      ? categoryData[0]?.fields?.title 
      : categoryData?.fields?.title;

    const matchesCat = activeCategory === 'All' || postCatName === activeCategory;
    console.log('First Post Category Data:', posts[0]?.fields?.category1);
    return matchesSearch && matchesCat;
  }); 
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30">
      <section className="px-6 pt-20 pb-12 max-w-7xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="text-6xl md:text-8xl font-black tracking-tighter mb-12 bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent"
        >
          INSIGHTS<span className="text-cyan-500">.</span>
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-12">
          {/* --- Search Bar (Spans 7 cols) --- */}
          <div className="md:col-span-7 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search articles..."
              className="w-full bg-[#111] border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-lg placeholder:text-gray-600"
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* --- Category Select (Spans 5 cols) --- */}
          <div className="md:col-span-5 relative group">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors pointer-events-none" size={20} />
            <select 
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
              className="w-full bg-[#111] border border-white/10 rounded-2xl py-4 pl-12 pr-10 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-lg appearance-none cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-[#111] text-white">
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none group-focus-within:rotate-180 transition-transform" size={20} />
          </div>
        </div>
      </section>

      {/* --- MASONRY GRID --- */}
      <section className="px-6 pb-20 max-w-7xl mx-auto">
        <motion.div 
          layout
          className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6"
        >
          <AnimatePresence mode='popLayout'>
            {filteredPosts.map((post, index) => (
              <motion.div
                key={post.sys.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="break-inside-avoid"
              >
              
                <Link 
                key={post.sys.id} 
                href={`/blog/${post.sys.id}`} 
                className="group block relative bg-[#0a0a0a] border border-white/5 rounded-3xl overflow-hidden hover:border-cyan-500/50 transition-all duration-500 shadow-2xl shadow-black"
                > 
                  <div className="relative overflow-hidden aspect-[4/5]">
                    <img 
                      src={post.fields.picture?.fields?.file?.url} 
                      alt={post.fields.title}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-90" />
                    <span className="absolute top-4 left-4 bg-cyan-500/10 backdrop-blur-md text-cyan-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-cyan-500/20">
                      {post.fields.category1?.fields?.title || 'General'}
                    </span>
                  </div>

                  <div className="p-8">
                    <h2 className="text-2xl font-bold leading-tight mb-4 group-hover:text-cyan-400 transition-colors">
                      {post.fields.title}
                    </h2>
                    <div className="flex items-center text-sm font-bold text-gray-500 group-hover:text-cyan-500 transition-colors gap-2">
                      EXPLORE <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredPosts.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-40 text-gray-600 font-medium text-xl border-2 border-dashed border-white/5 rounded-3xl"
          >
            No articles found in <span className="text-white">"{activeCategory}"</span> matching <span className="text-white">"{search}"</span>
          </motion.div>
        )}
      </section>
    </div>
  );
}
export async function getStaticProps() {
  const res = await client.getEntries({ 
    content_type: 'blogPost',
    include: 2 
  });

  return {
    props: { posts: res.items },
    revalidate: 60,
  };
}