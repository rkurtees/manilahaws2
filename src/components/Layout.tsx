import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Instagram, Facebook, Twitter, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: 'THE CLUB', path: '/' },
    { name: 'MEMBERSHIP', path: '/membership' },
    { name: 'SPACES', path: '/events' },
    { name: 'CLUB EVENTS', path: '/club-events' },
    { name: 'BLOG', path: '/blog' },
    { name: "MEMBER'S CORNER", path: '/members-corner' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#1A1A1A] font-sans selection:bg-[#E5D5C5] selection:text-[#1A1A1A]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#E5D5C5]/30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="text-2xl font-serif tracking-widest font-bold text-[#1A1A1A]">
            <img src="/logo.png" alt="Logo" className="h-15" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm tracking-[0.2em] font-medium transition-colors hover:text-mh-green ${
                  location.pathname === link.path ? 'text-mh-green' : 'text-[#1A1A1A]/70'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {isAuthenticated && (
              <div className="flex items-center space-x-4">
                <Link to="/admin" className="p-2 hover:bg-[#F5F5F5] rounded-full transition-colors">
                  <User size={20} />
                </Link>
                <button onClick={logout} className="text-sm tracking-[0.2em] font-medium text-mh-maroon hover:text-red-700">
                  LOGOUT
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-white pt-24 px-6 md:hidden"
          >
            <div className="flex flex-col space-y-8 text-center">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="text-xl tracking-[0.2em] font-serif text-mh-brown"
                >
                  {link.name}
                </Link>
              ))}
              {isAuthenticated && (
                <Link
                  to="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="text-xl tracking-[0.2em] font-serif text-mh-green"
                >
                  ADMIN DASHBOARD
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-20">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#1A1A1A] text-white py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-3xl font-serif tracking-widest mb-6">MANILA HOUSE</h2>
            <p className="text-white/60 max-w-md leading-relaxed">
              A private club with a diverse membership drawn together by shared interests and a sense of curiosity.
            </p>
          </div>
          <div>
            <h3 className="text-sm tracking-[0.2em] font-bold mb-6">CONTACT</h3>
            <p className="text-white/60 text-sm leading-loose">
              8th Floor, Seven/NEO Building<br />
              5th Avenue, Bonifacio Global City<br />
              Taguig City, Philippines<br />
              +63 917 816 3685
            </p>
          </div>
          <div>
            <h3 className="text-sm tracking-[0.2em] font-bold mb-6">FOLLOW</h3>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-[#C5A059] transition-colors"><Instagram size={20} /></a>
              <a href="#" className="hover:text-[#C5A059] transition-colors"><Facebook size={20} /></a>
              <a href="#" className="hover:text-[#C5A059] transition-colors"><Twitter size={20} /></a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/10 text-center text-xs tracking-widest text-white/40">
          © 2026 MANILA HOUSE PRIVATE CLUB. ALL RIGHTS RESERVED.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
