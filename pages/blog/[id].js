import { createClient } from 'contentful';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
});

export default function PostDetails({ post, relatedPosts }) {
  if (!post) return <div className="text-white p-20 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30">
      {/* --- TOP NAVIGATION --- */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold tracking-widest uppercase">Back</span>
          </Link>

          <div className="absolute left-1/2 -translate-x-1/2">
            <Link href="/" className="text-2xl font-black tracking-tighter">
              INSIGHTS<span className="text-cyan-500">.</span>
            </Link>
          </div>

          <div className="w-10" /> {/* Spacer for symmetry */}
        </div>
      </nav>

      <article className="pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          {/* Header Metadata */}
          <div className="flex items-center gap-3 mb-8">
            <span className="bg-cyan-500/10 text-cyan-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-cyan-500/20">
              {post.fields.category1?.fields?.title || 'General'}
            </span>
            <span className="text-gray-500 text-sm">
              {new Date(post.sys.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black leading-tight mb-10"
          >
            {post.fields.title}
          </motion.h1>

          <img 
            src={post.fields.picture?.fields?.file?.url} 
            className="w-full rounded-3xl mb-12 aspect-[16/9] object-cover shadow-2xl shadow-cyan-500/5" 
            alt={post.fields.title}
          />

          <div className="prose prose-invert prose-cyan max-w-none prose-p:text-gray-300 prose-headings:text-white prose-strong:text-white">
            {documentToReactComponents(post.fields.content)}
          </div>
        </div>
      </article>

      {/* --- RELATED POSTS SECTION --- */}
      {relatedPosts.length > 0 && (
        <section className="bg-[#080808] border-t border-white/5 py-20 px-6">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-2xl font-black mb-10 tracking-tight">CONTINUE READING<span className="text-cyan-500">.</span></h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedPosts.map((rp) => (
                <Link key={rp.sys.id} href={`/blog/${rp.sys.id}`} className="group block">
                  <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 border border-white/5">
                    <img 
                      src={rp.fields.picture?.fields?.file?.url} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      alt=""
                    />
                  </div>
                  <h4 className="text-lg font-bold group-hover:text-cyan-400 transition-colors line-clamp-2">
                    {rp.fields.title}
                  </h4>
                  <div className="flex items-center text-xs font-bold text-gray-500 mt-2 gap-2">
                    READ <ArrowRight size={14} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export async function getStaticPaths() {
  const res = await client.getEntries({ content_type: 'blogPost' });
  const paths = res.items.map(item => ({ params: { id: item.sys.id } }));
  return { paths, fallback: 'blocking' };
}

export async function getStaticProps({ params }) {
  try {
    const entry = await client.getEntry(params.id);
    
    // Fetch related posts in the same category
    const categoryId = entry.fields.category1?.sys.id;
    let relatedPosts = [];

    if (categoryId) {
      const relatedRes = await client.getEntries({
        content_type: 'blogPost',
        'fields.category1.sys.id': categoryId,
        'sys.id[ne]': params.id, // Don't include the current post
        limit: 3
      });
      relatedPosts = relatedRes.items;
    }

    return {
      props: { post: entry, relatedPosts },
      revalidate: 60,
    };
  } catch (error) {
    return { notFound: true };
  }
}