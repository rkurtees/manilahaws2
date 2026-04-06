import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Edit2, Save, X, LogIn, Download } from 'lucide-react';

const Admin: React.FC = () => {
  const { isAuthenticated, login, logout, token } = useAuth();
  const [activeTab, setActiveTab] = useState<'blogs' | 'club-events' | 'spaces' | 'content' | 'members' | 'reservations' | 'member-files'>('blogs');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  // Data states
  const [blogs, setBlogs] = useState<any[]>([]);
  const [clubEvents, setClubEvents] = useState<any[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [homeContent, setHomeContent] = useState<any>({});
  const [members, setMembers] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [memberFiles, setMemberFiles] = useState<any[]>([]);

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editType, setEditType] = useState<'blog' | 'club-event' | 'space' | 'member' | 'billing' | 'notification' | 'member-file'>('blog');
  const [currentEdit, setCurrentEdit] = useState<any>(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const fetchData = async () => {
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      const [blogsRes, eventsRes, spacesRes, contentRes, membersRes, resRes, filesRes] = await Promise.all([
        fetch('/api/blogs'),
        fetch('/api/club-events'),
        fetch('/api/spaces'),
        fetch('/api/content/home'),
        fetch('/api/admin/members', { headers }),
        fetch('/api/member/reservations', { headers }),
        fetch('/api/member/files', { headers })
      ]);

      if (membersRes.status === 401) {
        logout();
        return;
      }

      if (blogsRes.ok) setBlogs(await blogsRes.json());
      if (eventsRes.ok) setClubEvents(await eventsRes.json());
      if (spacesRes.ok) setSpaces(await spacesRes.json());
      if (contentRes.ok) setHomeContent(await contentRes.json());
      if (membersRes.ok) setMembers(await membersRes.json());
      if (resRes.ok) setReservations(await resRes.json());
      if (filesRes.ok) setMemberFiles(await filesRes.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    }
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
      
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok) {
          if (data.user.role !== 'admin') {
            setError('Access denied. Admin role required.');
            return;
          }
          login(data.token, data.user);
        } else {
          setError(data.message || 'Login failed');
        }
      } else {
        setError('Server error: Invalid response format');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };

  const openModal = (type: typeof editType, initialData: any = null) => {
    setError('');
    setEditType(type);
    setCurrentEdit(initialData);
    setIsEditing(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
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
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save blog');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/club-events', {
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
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save event');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const handleSaveSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const method = currentEdit._id ? 'PUT' : 'POST';
      const url = currentEdit._id ? `/api/spaces/${currentEdit._id}` : '/api/spaces';
      
      const res = await fetch(url, {
        method,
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
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save space');
      }
    } catch (err) {
      setError('An error occurred');
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/admin/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(currentEdit)
      });
      
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok) {
          fetchData();
          setIsEditing(false);
          setCurrentEdit(null);
        } else {
          setError(data.message || 'Failed to create member');
        }
      } else {
        setError('Server error: Invalid response format');
      }
    } catch (err) {
      setError('An error occurred while creating the member');
    }
  };

  const handleSaveBilling = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/admin/members/${currentEdit.userId}/billing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(currentEdit)
    });
    if (res.ok) { fetchData(); setIsEditing(false); setCurrentEdit(null); }
  };

  const handleSaveNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/admin/members/${currentEdit.userId}/notification`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(currentEdit)
    });
    if (res.ok) { fetchData(); setIsEditing(false); setCurrentEdit(null); }
  };

  const handleSaveMemberFile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(currentEdit)
    });
    if (res.ok) { fetchData(); setIsEditing(false); setCurrentEdit(null); }
  };

  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    await fetch(`/api/blogs/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    await fetch(`/api/club-events/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleDeleteSpace = async (id: string) => {
    if (!confirm('Are you sure you want to delete this space?')) return;
    await fetch(`/api/spaces/${id}`, {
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string, featureIdx?: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        if (featureIdx !== undefined) {
          const newFeatures = [...homeContent.features];
          newFeatures[featureIdx].image = data.url;
          setHomeContent({ ...homeContent, features: newFeatures });
        } else {
          setHomeContent({ ...homeContent, [field]: data.url });
        }
      }
    } catch (err) {
      alert('Upload failed');
    }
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
        <div className="flex space-x-4 border-b border-[#E5D5C5]/30 overflow-x-auto pb-2">
          {(['blogs', 'club-events', 'spaces', 'content', 'members', 'reservations', 'member-files'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-xs font-bold tracking-[0.2em] uppercase transition-all whitespace-nowrap ${
                activeTab === tab ? 'border-b-2 border-[#C5A059] text-[#C5A059]' : 'text-[#1A1A1A]/40'
              }`}
            >
              {tab.replace('-', ' ')}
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
              onClick={() => openModal('blog', { title: '', content: '', image: '' })}
              className="flex items-center space-x-2 bg-mh-green text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-mh-olive transition-all"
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
                  <button onClick={() => openModal('blog', blog)} className="p-2 text-mh-green hover:text-mh-olive transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDeleteBlog(blog._id)} className="p-2 text-mh-maroon hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Club Events Tab */}
      {activeTab === 'club-events' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif tracking-widest uppercase">Club Events</h2>
            <button
              onClick={() => openModal('club-event', { title: '', description: '', date: '', location: 'Manila House', type: 'Club Event', image: '' })}
              className="flex items-center space-x-2 bg-mh-green text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-mh-olive transition-all"
            >
              <Plus size={16} />
              <span>NEW EVENT</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {clubEvents.map(event => (
              <div key={event._id} className="bg-white p-8 border border-[#E5D5C5]/30 group">
                <h3 className="text-lg font-serif mb-4 tracking-widest uppercase">{event.title}</h3>
                <p className="text-xs text-mh-green font-bold tracking-widest mb-2">{new Date(event.date).toLocaleDateString()}</p>
                <p className="text-sm text-[#1A1A1A]/60 mb-6 line-clamp-2">{event.description}</p>
                <div className="flex justify-end space-x-4">
                  <button onClick={() => openModal('club-event', event)} className="p-2 text-mh-green hover:text-mh-olive transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDeleteEvent(event._id)} className="p-2 text-mh-maroon hover:text-red-600 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spaces Tab */}
      {activeTab === 'spaces' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif tracking-widest uppercase">Club Spaces</h2>
            <button
              onClick={() => openModal('space', { title: '', category: 'Indoor', description: '', images: [''], detailsLink: '#' })}
              className="flex items-center space-x-2 bg-mh-green text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-mh-olive transition-all"
            >
              <Plus size={16} />
              <span>NEW SPACE</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {spaces.map(space => (
              <div key={space._id} className="bg-white p-8 border border-[#E5D5C5]/30 group">
                <h3 className="text-lg font-serif mb-4 tracking-widest uppercase">{space.title}</h3>
                <p className="text-xs text-mh-green font-bold tracking-widest mb-4 uppercase">{space.category}</p>
                <p className="text-sm text-[#1A1A1A]/60 mb-6 line-clamp-2">{space.description}</p>
                <div className="flex justify-end space-x-4">
                  <button 
                    onClick={() => openModal('space', space)}
                    className="p-2 text-mh-green hover:text-mh-olive transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDeleteSpace(space._id)} className="p-2 text-mh-maroon hover:text-red-600 transition-colors">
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
        <div className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-white p-12 border border-[#E5D5C5]/30">
            <h2 className="text-xl font-serif tracking-widest mb-12 uppercase">Hero & About</h2>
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
                <label className="block text-xs font-bold tracking-widest mb-4 text-[#1A1A1A]/60 uppercase">Hero Image</label>
                <div className="flex items-center space-x-4">
                  {homeContent.heroImage && (
                    <img src={homeContent.heroImage} className="w-20 h-20 object-cover border border-[#E5D5C5]" />
                  )}
                  <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'heroImage')} className="text-xs" />
                </div>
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
            </div>
          </div>

          <div className="bg-white p-12 border border-[#E5D5C5]/30">
            <h2 className="text-xl font-serif tracking-widest mb-12 uppercase">Feature Cards</h2>
            <div className="space-y-12">
              {homeContent.features?.map((feature: any, idx: number) => (
                <div key={idx} className="space-y-4 pb-8 border-b border-[#E5D5C5]/30 last:border-0">
                  <p className="text-xs font-bold text-mh-green tracking-widest uppercase">Card {idx + 1}</p>
                  <input
                    className="w-full border-b border-[#E5D5C5] py-2 text-sm focus:border-[#C5A059] outline-none"
                    value={feature.title}
                    onChange={e => {
                      const newFeatures = [...homeContent.features];
                      newFeatures[idx].title = e.target.value;
                      setHomeContent({ ...homeContent, features: newFeatures });
                    }}
                    placeholder="Title"
                  />
                  <input
                    className="w-full border-b border-[#E5D5C5] py-2 text-sm focus:border-[#C5A059] outline-none"
                    value={feature.subtitle}
                    onChange={e => {
                      const newFeatures = [...homeContent.features];
                      newFeatures[idx].subtitle = e.target.value;
                      setHomeContent({ ...homeContent, features: newFeatures });
                    }}
                    placeholder="Subtitle"
                  />
                  <div className="flex items-center space-x-4">
                    {feature.image && (
                      <img src={feature.image} className="w-16 h-16 object-cover border border-[#E5D5C5]" />
                    )}
                    <input type="file" accept="image/*" onChange={e => handleImageUpload(e, 'image', idx)} className="text-xs" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <button
              onClick={handleUpdateContent}
              className="w-full py-4 bg-[#1A1A1A] text-white text-sm font-bold tracking-widest hover:bg-[#C5A059] transition-all flex items-center justify-center space-x-2"
            >
              <Save size={18} />
              <span>SAVE ALL HOME CONTENT</span>
            </button>
          </div>
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif tracking-widest uppercase">Club Members</h2>
            <button
              onClick={() => openModal('member', { email: '', password: '', name: '', memberId: '' })}
              className="flex items-center space-x-2 bg-mh-green text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-mh-olive transition-all"
            >
              <Plus size={16} />
              <span>NEW MEMBER</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {members.map(member => (
              <div key={member._id} className="bg-white p-8 border border-[#E5D5C5]/30 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif tracking-widest uppercase">{member.name}</h3>
                  <p className="text-xs text-[#1A1A1A]/60 tracking-widest">{member.email} | {member.memberId}</p>
                </div>
                <div className="flex space-x-4">
                  <button 
                    onClick={() => openModal('billing', { userId: member._id, title: '', amount: 0, dueDate: '', status: 'Unpaid' })}
                    className="px-4 py-2 bg-mh-cream text-mh-brown text-[10px] font-bold tracking-widest hover:bg-mh-brown hover:text-white transition-all uppercase"
                  >
                    Add Billing
                  </button>
                  <button 
                    onClick={() => openModal('notification', { userId: member._id, title: '', message: '' })}
                    className="px-4 py-2 bg-mh-cream text-mh-brown text-[10px] font-bold tracking-widest hover:bg-mh-brown hover:text-white transition-all uppercase"
                  >
                    Notify
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reservations Tab */}
      {activeTab === 'reservations' && (
        <div className="space-y-8">
          <h2 className="text-xl font-serif tracking-widest uppercase">Space Reservations</h2>
          <div className="grid grid-cols-1 gap-4">
            {reservations.map(res => (
              <div key={res._id} className="bg-white p-8 border border-[#E5D5C5]/30 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif tracking-widest uppercase">{res.spaceId?.title}</h3>
                  <p className="text-xs text-[#1A1A1A]/60 tracking-widest">
                    {new Date(res.date).toLocaleDateString()} at {res.time} | {res.guests} Guests
                  </p>
                  <p className="text-[10px] text-mh-green font-bold tracking-widest mt-2">MEMBER: {res.userId?.name || 'Unknown'}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                    res.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 
                    res.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    {res.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Member Files Tab */}
      {activeTab === 'member-files' && (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-serif tracking-widest uppercase">Member Documents</h2>
            <button
              onClick={() => openModal('member-file', { title: '', category: 'SOA', url: '', userId: null })}
              className="flex items-center space-x-2 bg-mh-green text-white px-6 py-3 text-xs font-bold tracking-widest hover:bg-mh-olive transition-all"
            >
              <Plus size={16} />
              <span>UPLOAD DOCUMENT</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {memberFiles.map(file => (
              <div key={file._id} className="bg-white p-8 border border-[#E5D5C5]/30 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-serif tracking-widest uppercase">{file.title}</h3>
                  <p className="text-xs text-[#1A1A1A]/60 tracking-widest uppercase">{file.category} | {new Date(file.date).toLocaleDateString()}</p>
                </div>
                <a href={file.url} target="_blank" rel="noreferrer" className="p-2 text-mh-green hover:text-mh-olive">
                  <Download size={20} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl w-full bg-white p-12 shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-2xl font-serif tracking-widest uppercase">
                {editType === 'blog' ? 'New Blog Post' : editType === 'club-event' ? 'New Club Event' : 'New Club Space'}
              </h2>
              <button onClick={() => setIsEditing(false)}><X size={24} /></button>
            </div>
            
            {editType === 'blog' && (
              <form onSubmit={handleSaveBlog} className="space-y-8">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Title</label>
                  <input
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.title || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Image URL</label>
                  <input
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.image || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Content (Markdown)</label>
                  <textarea
                    required
                    className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-48 resize-none"
                    value={currentEdit?.content || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, content: e.target.value })}
                  />
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  PUBLISH ARTICLE
                </button>
              </form>
            )}

            {editType === 'member' && (
              <form onSubmit={handleSaveMember} className="space-y-6">
                {error && <p className="text-red-500 text-xs tracking-widest bg-red-50 p-3 border border-red-100">{error}</p>}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Full Name</label>
                    <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.name || ''} onChange={e => setCurrentEdit({ ...currentEdit, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Member ID</label>
                    <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.memberId || ''} onChange={e => setCurrentEdit({ ...currentEdit, memberId: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Email Address</label>
                  <input required type="email" className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.email || ''} onChange={e => setCurrentEdit({ ...currentEdit, email: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Initial Password</label>
                  <input required type="password" className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.password || ''} onChange={e => setCurrentEdit({ ...currentEdit, password: e.target.value })} />
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  CREATE MEMBER ACCOUNT
                </button>
              </form>
            )}

            {editType === 'billing' && (
              <form onSubmit={handleSaveBilling} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Billing Title</label>
                  <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.title || ''} onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })} placeholder="e.g. Monthly Dues - May 2026" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Amount (₱)</label>
                    <input required type="number" className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.amount || 0} onChange={e => setCurrentEdit({ ...currentEdit, amount: parseInt(e.target.value) })} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Due Date</label>
                    <input required type="date" className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.dueDate || ''} onChange={e => setCurrentEdit({ ...currentEdit, dueDate: e.target.value })} />
                  </div>
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  ISSUE BILLING
                </button>
              </form>
            )}

            {editType === 'notification' && (
              <form onSubmit={handleSaveNotification} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Subject</label>
                  <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.title || ''} onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Message</label>
                  <textarea required className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-32 resize-none" value={currentEdit?.message || ''} onChange={e => setCurrentEdit({ ...currentEdit, message: e.target.value })} />
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  SEND NOTIFICATION
                </button>
              </form>
            )}

            {editType === 'member-file' && (
              <form onSubmit={handleSaveMemberFile} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Document Title</label>
                  <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.title || ''} onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Category</label>
                    <select required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none bg-transparent" value={currentEdit?.category || 'SOA'} onChange={e => setCurrentEdit({ ...currentEdit, category: e.target.value })}>
                      <option value="SOA">SOA</option>
                      <option value="Memos">Memos</option>
                      <option value="Government">Government</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">File URL</label>
                    <input required className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none" value={currentEdit?.url || ''} onChange={e => setCurrentEdit({ ...currentEdit, url: e.target.value })} placeholder="https://..." />
                  </div>
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  UPLOAD TO MEMBER PORTAL
                </button>
              </form>
            )}

            {editType === 'club-event' && (
              <form onSubmit={handleSaveEvent} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Event Title</label>
                  <input
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.title || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Date & Time</label>
                    <input
                      type="datetime-local"
                      required
                      className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                      value={currentEdit?.date || ''}
                      onChange={e => setCurrentEdit({ ...currentEdit, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Location</label>
                    <input
                      className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                      value={currentEdit?.location || ''}
                      onChange={e => setCurrentEdit({ ...currentEdit, location: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Image URL</label>
                  <input
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.image || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Description</label>
                  <textarea
                    required
                    className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-32 resize-none"
                    value={currentEdit?.description || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, description: e.target.value })}
                  />
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  CREATE EVENT
                </button>
              </form>
            )}

            {editType === 'space' && (
              <form onSubmit={handleSaveSpace} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Space Title</label>
                  <input
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.title || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, title: e.target.value })}
                    placeholder="e.g. PRIVATE ROOMS"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Category</label>
                  <input
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none"
                    value={currentEdit?.category || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, category: e.target.value })}
                    placeholder="e.g. Indoor / Outdoor"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Images (One URL per line)</label>
                  <textarea
                    required
                    className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-32 resize-none"
                    value={currentEdit?.images?.join('\n') || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, images: e.target.value.split('\n').filter(url => url.trim()) })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Description</label>
                  <textarea
                    required
                    className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-32 resize-none"
                    value={currentEdit?.description || ''}
                    onChange={e => setCurrentEdit({ ...currentEdit, description: e.target.value })}
                  />
                </div>
                <button className="w-full py-4 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all">
                  SAVE SPACE
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Admin;
