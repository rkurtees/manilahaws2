import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  QrCode, 
  FileText, 
  CreditCard, 
  Bell, 
  Calendar, 
  Gift, 
  ChevronRight, 
  Download, 
  LogOut,
  User,
  Lock,
  ArrowRight
} from 'lucide-react';
import QRCode from 'react-qr-code';

interface MemberProfile {
  benefits: string;
  voucherBalance: number;
  qrCodeData: string;
}

interface Billing {
  _id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Unpaid';
}

interface MemberFile {
  _id: string;
  title: string;
  category: 'SOA' | 'Memos' | 'Government';
  url: string;
  date: string;
}

interface Notification {
  _id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

interface Reservation {
  _id: string;
  spaceId: { title: string };
  date: string;
  time: string;
  guests: number;
  status: string;
}

const MembersCorner: React.FC = () => {
  const { user, token, login, logout, isAuthenticated } = useAuth();
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'files' | 'billing' | 'reservations' | 'notifications'>('dashboard');

  // Data states
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [billings, setBillings] = useState<Billing[]>([]);
  const [files, setFiles] = useState<MemberFile[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);

  // Reservation form
  const [resForm, setResForm] = useState({ spaceId: '', date: '', time: '', guests: 1, notes: '' });
  const [showResModal, setShowResModal] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'member') {
      fetchMemberData();
    }
  }, [isAuthenticated, user]);

  const fetchMemberData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      const [profileRes, billingsRes, filesRes, notifsRes, resRes, spacesRes] = await Promise.all([
        fetch('/api/member/profile', { headers }),
        fetch('/api/member/billings', { headers }),
        fetch('/api/member/files', { headers }),
        fetch('/api/member/notifications', { headers }),
        fetch('/api/member/reservations', { headers }),
        fetch('/api/spaces')
      ]);

      const parseJson = async (res: Response) => {
        const contentType = res.headers.get('content-type');
        if (res.ok && contentType && contentType.includes('application/json')) {
          return res.json();
        }
        return null;
      };

      const profileData = await parseJson(profileRes);
      const billingsData = await parseJson(billingsRes);
      const filesData = await parseJson(filesRes);
      const notifsData = await parseJson(notifsRes);
      const resData = await parseJson(resRes);
      const spacesData = await parseJson(spacesRes);

      if (profileData) setProfile(profileData);
      if (billingsData) setBillings(billingsData);
      if (filesData) setFiles(filesData);
      if (notifsData) setNotifications(notifsData);
      if (resData) setReservations(resData);
      if (spacesData) setSpaces(spacesData);
    } catch (err) {
      console.error('Failed to fetch member data', err);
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
          if (data.user.role !== 'member') {
            setError('This login is for members only.');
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

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/member/reservations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(resForm)
      });
      if (res.ok) {
        setShowResModal(false);
        fetchMemberData();
        alert('Reservation request sent!');
      }
    } catch (err) {
      alert('Failed to create reservation');
    }
  };

  if (!isAuthenticated || user?.role !== 'member') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 bg-mh-cream">
        <div className="absolute inset-0 solihiya-pattern opacity-5 pointer-events-none"></div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-12 border border-[#E5D5C5]/30 shadow-2xl relative z-10"
        >
          <div className="text-center mb-12">
            <h1 className="text-3xl font-serif tracking-widest mb-4">MEMBER'S CORNER</h1>
            <p className="text-xs tracking-[0.2em] text-[#1A1A1A]/60 uppercase">Exclusive access for Manila House members</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-0 top-3 text-[#C5A059]" size={18} />
                <input
                  type="email"
                  required
                  placeholder="EMAIL ADDRESS"
                  className="w-full border-b border-[#E5D5C5] py-3 pl-8 focus:border-mh-green outline-none transition-colors text-sm tracking-widest"
                  value={loginForm.email}
                  onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-0 top-3 text-[#C5A059]" size={18} />
                <input
                  type="password"
                  required
                  placeholder="PASSWORD"
                  className="w-full border-b border-[#E5D5C5] py-3 pl-8 focus:border-mh-green outline-none transition-colors text-sm tracking-widest"
                  value={loginForm.password}
                  onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>

            {error && <p className="text-mh-maroon text-xs tracking-widest text-center">{error}</p>}

            <button className="w-full py-5 bg-mh-green text-white text-sm font-bold tracking-widest hover:bg-mh-olive transition-all shadow-lg">
              LOGIN TO MEMBER'S CORNER
            </button>
          </form>

          <div className="mt-12 pt-8 border-t border-[#E5D5C5]/30 text-center">
            <p className="text-[10px] tracking-[0.3em] text-[#1A1A1A]/40 uppercase">
              Not a member yet? <Link to="/membership" className="text-mh-green font-bold">Apply Now</Link>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB]">
      {/* Member Header */}
      <header className="bg-mh-brown text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 solihiya-pattern opacity-10"></div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <h1 className="text-sm tracking-[0.4em] font-bold mb-4 text-mh-light-green uppercase">Welcome back,</h1>
            <h2 className="text-4xl md:text-5xl font-serif tracking-widest uppercase">{user?.name}</h2>
            <p className="mt-4 text-white/60 tracking-[0.2em] text-xs uppercase">Member ID: {user?.id?.slice(-8).toUpperCase()}</p>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase mb-1">Prepaid Balance</p>
              <p className="text-2xl font-serif text-mh-light-green">₱{profile?.voucherBalance?.toLocaleString()}</p>
            </div>
            <button onClick={logout} className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1 space-y-2">
            {[
              { id: 'dashboard', label: 'DASHBOARD', icon: User },
              { id: 'files', label: 'MEMBER FILES', icon: FileText },
              { id: 'billing', label: 'BILLINGS & SOA', icon: CreditCard },
              { id: 'reservations', label: 'RESERVATIONS', icon: Calendar },
              { id: 'notifications', label: 'NOTIFICATIONS', icon: Bell },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center justify-between px-6 py-4 text-xs font-bold tracking-[0.2em] transition-all border ${
                  activeTab === item.id 
                    ? 'bg-mh-green text-white border-mh-green shadow-md' 
                    : 'bg-white text-[#1A1A1A]/60 border-[#E5D5C5]/30 hover:border-mh-green'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <item.icon size={16} />
                  <span>{item.label}</span>
                </div>
                <ChevronRight size={14} className={activeTab === item.id ? 'opacity-100' : 'opacity-0'} />
              </button>
            ))}
          </aside>

          {/* Tab Content */}
          <main className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                  {/* VIP Card & QR Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white p-10 border border-[#E5D5C5]/30 shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 solihiya-pattern opacity-5 -mr-16 -mt-16 rotate-45"></div>
                      <h3 className="text-sm tracking-[0.3em] font-bold mb-8 text-mh-green uppercase">VIP MEMBERSHIP CARD</h3>
                      <div className="aspect-[1.6/1] bg-gradient-to-br from-[#362D2D] to-[#1A1A1A] rounded-xl p-8 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 solihiya-pattern opacity-10 pointer-events-none"></div>
                        <div className="flex justify-between items-start relative z-10">
                          <div className="text-2xl font-serif tracking-widest">MANILA HOUSE</div>
                          <div className="text-[10px] tracking-[0.2em] font-bold text-mh-light-green">VIP MEMBER</div>
                        </div>
                        <div className="relative z-10">
                          <p className="text-lg tracking-[0.3em] font-light mb-1 uppercase">{user?.name}</p>
                          <p className="text-[10px] tracking-[0.2em] text-white/40 uppercase">MEMBER SINCE 2026</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-10 border border-[#E5D5C5]/30 shadow-sm flex flex-col items-center justify-center text-center">
                      <h3 className="text-sm tracking-[0.3em] font-bold mb-6 text-mh-green uppercase">YOUR QR ACCESS</h3>
                      <div className="p-4 bg-white border-4 border-mh-cream shadow-inner">
                        <QRCode value={profile?.qrCodeData || user?.id || ''} size={150} />
                      </div>
                      <p className="mt-6 text-[10px] tracking-[0.2em] text-[#1A1A1A]/40 uppercase">SCAN AT THE RECEPTION FOR CARDLESS ENTRY</p>
                    </div>
                  </div>

                  {/* Benefits Section */}
                  <div className="bg-white p-10 border border-[#E5D5C5]/30 shadow-sm">
                    <div className="flex items-center space-x-4 mb-8">
                      <Gift className="text-mh-green" size={24} />
                      <h3 className="text-sm tracking-[0.3em] font-bold text-mh-green uppercase">MEMBERSHIP BENEFITS & PERKS</h3>
                    </div>
                    <div className="prose prose-sm max-w-none text-[#1A1A1A]/70 leading-relaxed">
                      {profile?.benefits || 'Loading benefits...'}
                    </div>
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        'Priority Booking',
                        'Exclusive Events',
                        'Reciprocal Clubs',
                        'Private Dining',
                        'Concierge Service',
                        'Guest Privileges'
                      ].map(perk => (
                        <div key={perk} className="flex items-center space-x-2 text-[10px] tracking-widest font-bold text-mh-brown uppercase">
                          <div className="w-1 h-1 bg-mh-green rounded-full"></div>
                          <span>{perk}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'files' && (
                <motion.div
                  key="files"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-serif tracking-widest uppercase">Member Documents</h3>
                    <div className="flex space-x-2">
                      {['SOA', 'Memos', 'Government'].map(cat => (
                        <span key={cat} className="px-3 py-1 bg-mh-cream text-[10px] font-bold tracking-widest text-mh-brown rounded-full uppercase">{cat}</span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {files.length > 0 ? files.map(file => (
                      <div key={file._id} className="bg-white p-6 border border-[#E5D5C5]/30 flex items-center justify-between group hover:border-mh-green transition-colors shadow-sm">
                        <div className="flex items-center space-x-6">
                          <div className="p-3 bg-mh-cream text-mh-green rounded-lg">
                            <FileText size={24} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold tracking-widest uppercase mb-1">{file.title}</h4>
                            <div className="flex items-center space-x-4 text-[10px] tracking-widest text-[#1A1A1A]/40 uppercase">
                              <span className="font-bold text-mh-brown">{file.category}</span>
                              <span>•</span>
                              <span>{new Date(file.date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <a 
                          href={file.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-3 text-mh-green hover:bg-mh-green hover:text-white rounded-full transition-all"
                        >
                          <Download size={20} />
                        </a>
                      </div>
                    )) : (
                      <div className="text-center py-20 bg-white border border-dashed border-[#E5D5C5] rounded-lg">
                        <p className="text-sm tracking-widest text-[#1A1A1A]/40 uppercase">No documents available at this time</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'billing' && (
                <motion.div
                  key="billing"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  <div className="bg-white p-10 border border-[#E5D5C5]/30 shadow-sm mb-12">
                    <h3 className="text-sm tracking-[0.3em] font-bold mb-8 text-mh-green uppercase">BILLING SUMMARY</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="p-6 bg-mh-cream rounded-sm">
                        <p className="text-[10px] tracking-[0.2em] text-mh-brown/60 uppercase mb-2">Total Outstanding</p>
                        <p className="text-3xl font-serif text-mh-maroon">
                          ₱{billings.filter(b => b.status === 'Unpaid').reduce((acc, b) => acc + b.amount, 0).toLocaleString()}
                        </p>
                      </div>
                      <div className="p-6 bg-mh-cream rounded-sm">
                        <p className="text-[10px] tracking-[0.2em] text-mh-brown/60 uppercase mb-2">Prepaid Balance</p>
                        <p className="text-3xl font-serif text-mh-green">₱{profile?.voucherBalance?.toLocaleString()}</p>
                      </div>
                      <div className="p-6 bg-mh-cream rounded-sm flex items-center justify-center">
                        <button className="w-full py-3 bg-mh-brown text-white text-[10px] font-bold tracking-[0.2em] hover:bg-mh-green transition-all uppercase">
                          TOP UP BALANCE
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold tracking-[0.3em] text-[#1A1A1A]/40 uppercase mb-6">RECENT TRANSACTIONS & SOA</h4>
                    {billings.map(billing => (
                      <div key={billing._id} className="bg-white p-6 border border-[#E5D5C5]/30 flex items-center justify-between shadow-sm">
                        <div className="flex items-center space-x-6">
                          <div className={`p-3 rounded-lg ${billing.status === 'Paid' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                            <CreditCard size={24} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold tracking-widest uppercase mb-1">{billing.title}</h4>
                            <p className="text-[10px] tracking-widest text-[#1A1A1A]/40 uppercase">Due: {new Date(billing.dueDate).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-serif mb-1">₱{billing.amount.toLocaleString()}</p>
                          <span className={`text-[10px] font-bold tracking-widest uppercase ${billing.status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>
                            {billing.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'reservations' && (
                <motion.div
                  key="reservations"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8"
                >
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="text-xl font-serif tracking-widest uppercase">Your Reservations</h3>
                    <button 
                      onClick={() => setShowResModal(true)}
                      className="px-6 py-3 bg-mh-green text-white text-[10px] font-bold tracking-widest hover:bg-mh-olive transition-all uppercase shadow-lg"
                    >
                      BOOK A SPACE
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {reservations.length > 0 ? reservations.map(res => (
                      <div key={res._id} className="bg-white p-6 border border-[#E5D5C5]/30 flex items-center justify-between shadow-sm">
                        <div className="flex items-center space-x-6">
                          <div className="p-3 bg-mh-cream text-mh-green rounded-lg">
                            <Calendar size={24} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold tracking-widest uppercase mb-1">{res.spaceId?.title}</h4>
                            <div className="flex items-center space-x-4 text-[10px] tracking-widest text-[#1A1A1A]/40 uppercase">
                              <span>{new Date(res.date).toLocaleDateString()}</span>
                              <span>•</span>
                              <span>{res.time}</span>
                              <span>•</span>
                              <span>{res.guests} GUESTS</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                            res.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 
                            res.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                            'bg-red-100 text-red-700'
                          }`}>
                            {res.status}
                          </span>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-20 bg-white border border-dashed border-[#E5D5C5] rounded-lg">
                        <p className="text-sm tracking-widest text-[#1A1A1A]/40 uppercase">No reservations found</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-serif tracking-widest uppercase mb-8">Personalized Notifications</h3>
                  {notifications.length > 0 ? notifications.map(notif => (
                    <div key={notif._id} className={`p-8 border ${notif.read ? 'bg-white border-[#E5D5C5]/30' : 'bg-mh-cream border-mh-green/30'} shadow-sm relative overflow-hidden`}>
                      {!notif.read && <div className="absolute top-0 left-0 w-1 h-full bg-mh-green"></div>}
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="text-sm font-bold tracking-widest uppercase text-mh-brown">{notif.title}</h4>
                        <span className="text-[10px] tracking-widest text-[#1A1A1A]/40 uppercase">{new Date(notif.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-[#1A1A1A]/70 leading-relaxed">{notif.message}</p>
                    </div>
                  )) : (
                    <div className="text-center py-20 bg-white border border-dashed border-[#E5D5C5] rounded-lg">
                      <p className="text-sm tracking-widest text-[#1A1A1A]/40 uppercase">All caught up!</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Reservation Modal */}
      {showResModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 bg-black/40 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl w-full bg-white p-12 shadow-2xl relative"
          >
            <div className="absolute top-0 right-0 w-32 h-32 solihiya-pattern opacity-5 -mr-16 -mt-16 rotate-45"></div>
            <h2 className="text-2xl font-serif tracking-widest uppercase mb-12">Book a Space</h2>
            <form onSubmit={handleCreateReservation} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Select Space</label>
                <select
                  required
                  className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none bg-transparent text-sm tracking-widest"
                  value={resForm.spaceId}
                  onChange={e => setResForm({ ...resForm, spaceId: e.target.value })}
                >
                  <option value="">CHOOSE A SPACE</option>
                  {spaces.map(s => <option key={s._id} value={s._id}>{s.title}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Date</label>
                  <input
                    type="date"
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none text-sm tracking-widest"
                    value={resForm.date}
                    onChange={e => setResForm({ ...resForm, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Time</label>
                  <input
                    type="time"
                    required
                    className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none text-sm tracking-widest"
                    value={resForm.time}
                    onChange={e => setResForm({ ...resForm, time: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Number of Guests</label>
                <input
                  type="number"
                  min="1"
                  required
                  className="w-full border-b border-[#E5D5C5] py-3 focus:border-mh-green outline-none text-sm tracking-widest"
                  value={resForm.guests}
                  onChange={e => setResForm({ ...resForm, guests: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold tracking-widest mb-2 text-[#1A1A1A]/60 uppercase">Special Requests</label>
                <textarea
                  className="w-full border border-[#E5D5C5] p-4 focus:border-mh-green outline-none h-24 resize-none text-sm"
                  value={resForm.notes}
                  onChange={e => setResForm({ ...resForm, notes: e.target.value })}
                />
              </div>
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setShowResModal(false)}
                  className="flex-1 py-4 border border-[#E5D5C5] text-[10px] font-bold tracking-widest hover:bg-mh-cream transition-all uppercase"
                >
                  CANCEL
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-mh-green text-white text-[10px] font-bold tracking-widest hover:bg-mh-olive transition-all uppercase shadow-lg"
                >
                  REQUEST BOOKING
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default MembersCorner;
