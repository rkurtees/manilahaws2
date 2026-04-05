import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Save, X, LogIn } from 'lucide-react';

const Admin: React.FC = () => {
  const { isAuthenticated, login, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'blogs' | 'events' | 'content'>('blogs');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  // Data states
  const [blogs, setBlogs] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [homeContent, setHomeContent] = useState<any>({});

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<any>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    const [blogsRes, eventsRes, contentRes] = await Promise.all([
      fetch('/api/blogs'),
      fetch('/api/events'),
      fetch('/api/content/home')
    ]);
    setBlogs(await blogsRes.json());
    setEvents(await eventsRes.json());
    setHomeContent(await contentRes.json());
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok) {
        login(data.token, data.user);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/blogs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(currentEdit)
    });
    if (res.ok) {
      fetchData();
      setIsEditing(false);
      setCurrentEdit(null);
    }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    await fetch(`/api/blogs/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleUpdateContent = async () => {
    await fetch('/api/content/home', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(homeContent)
    });
    alert('Content updated successfully!');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-12 border border-[#E5D5C5]/30 shadow-sm"
        >
          <div className="flex justify-center mb-8">
            <LogIn size={48} className="text-[#C5A059]" />
          </div>
          <h1 className="text-3xl font-serif text-center mb-8 tracking-widest">ADMIN LOGIN</h1>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Email</label>
              <input
                type="email"
                required
                className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none transition-colors"
                value={loginForm.email}
                onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Password</label>
              <input
                type="password"
                required
                className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none transition-colors"
                value={loginForm.password}
                onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>
            {error && <p className="text-red-500 text-xs tracking-widest">{error}</p>}
            <button className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold tracking-widest hover:bg-[#C5A059] transition-all">
              SIGN IN
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <h1 className="text-4xl font-serif tracking-widest">ADMIN DASHBOARD</h1>
        <div className="flex space-x-4 border-b border-[#E5D5C5]/30">
          {(['blogs', 'events', 'content'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-xs font-bold tracking-[0.2em] uppercase transition-all ${
                activeTab === tab ? 'border-b-2 border-[#C5A059] text-[#C5A059]' : 'text-[#1A1A1A]/40'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Blogs Tab */}
      {activeTab === 'blogs' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif tracking-widest">BLOG ARTICLES</h2>
            <button
              onClick={() => { setIsEditing(true); setCurrentEdit({ title: '', content: '', image: '' }); }}
              className="flex items-center space-x-2 bg-[#C5A059] text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-[#B38F4D] transition-all"
            >
              <Plus size={16} />
              <span>NEW POST</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map(blog => (
              <div key={blog._id} className="bg-white p-8 border border-[#E5D5C5]/30 group">
                <h3 className="text-lg font-serif mb-4 tracking-widest">{blog.title}</h3>
                <p className="text-sm text-[#1A1A1A]/60 mb-6 line-clamp-2">{blog.content}</p>
                <div className="flex justify-end space-x-4">
                  <button onClick={() => handleDeleteBlog(blog._id)} className="p-2 text-red-400 hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="max-w-2xl bg-white p-12 border border-[#E5D5C5]/30">
          <h2 className="text-xl font-serif tracking-widest mb-12">HOME PAGE CONTENT</h2>
          <div className="space-y-8">
            <div>
              <label className="block text-xs font-bold tracking-widest mb-4 text-[#1A1A1A]/60 uppercase">Hero Title</label>
              <input
                className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none"
                value={homeContent.heroTitle || ''}
                onChange={e => setHomeContent({ ...homeContent, heroTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest mb-4 text-[#1A1A1A]/60 uppercase">Hero Subtitle</label>
              <textarea
                className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none h-24 resize-none"
                value={homeContent.heroSubtitle || ''}
                onChange={e => setHomeContent({ ...homeContent, heroSubtitle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-widest mb-4 text-[#1A1A1A]/60 uppercase">About Text</label>
              <textarea
                className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none h-32 resize-none"
                value={homeContent.aboutText || ''}
                onChange={e => setHomeContent({ ...homeContent, aboutText: e.target.value })}
              />
            </div>
            <button
              onClick={handleUpdateContent}
              className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold tracking-widest hover:bg-[#C5A059] transition-all flex items-center justify-center space-x-2"
            >
              <Save size={18} />
              <span>SAVE CHANGES</span>
            </button>
          </div>
        </div>
      )}

      {/* Blog Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl w-full bg-white p-12 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-2xl font-serif tracking-widest uppercase">New Blog Post</h2>
              <button onClick={() => setIsEditing(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveBlog} className="space-y-8">
              <div>
                <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Title</label>
                <input
                  required
                  className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none"
                  value={currentEdit?.title || ''}
                  onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Image URL</label>
                <input
                  className="w-full border-b border-[#E5D5C5] py-3 focus:border-[#C5A059] outline-none"
                  value={currentEdit?.image || ''}
                  onChange={e => setCurrentEdit({ ...currentEdit, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Content (Markdown)</label>
                <textarea
                  required
                  className="w-full border border-[#E5D5C5] p-4 focus:border-[#C5A059] outline-none h-48 resize-none"
                  value={currentEdit?.content || ''}
                  onChange={e => setCurrentEdit({ ...currentEdit, content: e.target.value })}
                />
              </div>
              <button className="w-full py-4 bg-[#C5A059] text-white text-sm font-bold tracking-widest hover:bg-[#B38F4D] transition-all">
                PUBLISH ARTICLE
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Admin;
