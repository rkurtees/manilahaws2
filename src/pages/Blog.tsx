import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';

interface Blog {
  _id: string;
  title: string;
  content: string;
  image: string;
  date: string;
  author: string;
}

const Blog: React.FC = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<Blog | null>(null);

  useEffect(() => {
    fetch('/api/blogs')
      .then(res => res.json())
      .then(data => setBlogs(data));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <header className="text-center mb-20">
        <h1 className="text-5xl font-serif tracking-widest mb-6 text-mh-brown uppercase">THE JOURNAL</h1>
        <p className="text-sm tracking-[0.4em] text-mh-green font-bold uppercase">Stories from Manila House</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {blogs.map((blog, index) => (
          <motion.article
            key={blog._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group cursor-pointer"
            onClick={() => setSelectedBlog(blog)}
          >
            <div className="relative h-80 overflow-hidden mb-8">
              <img
                src={blog.image || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1000'}
                alt={blog.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
            </div>
            <div className="space-y-4">
              <p className="text-xs tracking-[0.2em] font-bold text-mh-green uppercase">
                {new Date(blog.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <h2 className="text-2xl font-serif tracking-widest leading-snug group-hover:text-mh-green transition-colors text-mh-brown">
                {blog.title}
              </h2>
              <p className="text-[#1A1A1A]/60 text-sm leading-relaxed line-clamp-3">
                {blog.content.replace(/[#*`]/g, '')}
              </p>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Blog Detail Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto">
          <div className="max-w-4xl mx-auto px-6 py-32">
            <button
              onClick={() => setSelectedBlog(null)}
              className="fixed top-8 right-8 p-4 hover:bg-[#F5F5F5] rounded-full transition-colors z-[110]"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="mh-brown" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>

            <header className="text-center mb-16">
              <p className="text-xs tracking-[0.4em] text-mh-green font-bold uppercase mb-6">
                {new Date(selectedBlog.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
              <h1 className="text-4xl md:text-6xl font-serif tracking-widest leading-tight mb-8 text-mh-brown">
                {selectedBlog.title}
              </h1>
              <p className="text-sm tracking-[0.2em] font-bold uppercase text-[#1A1A1A]/40">BY {selectedBlog.author}</p>
            </header>

            {selectedBlog.image && (
              <div className="h-[60vh] mb-16">
                <img
                  src={selectedBlog.image}
                  alt={selectedBlog.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-serif prose-headings:font-serif prose-headings:tracking-widest prose-p:text-[#1A1A1A]/80 prose-p:leading-loose">
              <ReactMarkdown>{selectedBlog.content}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blog;
