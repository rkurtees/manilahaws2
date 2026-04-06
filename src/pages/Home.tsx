import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import LogoLoop from '../components/LogoLoop';

interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutText: string;
  features: Array<{
    title: string;
    subtitle: string;
    image: string;
    link: string;
  }>;
}

interface Space {
  _id: string;
  title: string;
  category: string;
  description: string;
  images: string[];
  detailsLink: string;
}

const Home: React.FC = () => {
  const [content, setContent] = useState<HomeContent | null>(null);
  const [spaces, setSpaces] = useState<Space[]>([]);

  useEffect(() => {
    fetch('/api/content/home')
      .then(res => res.json())
      .then(data => setContent(data));
    
    fetch('/api/spaces')
      .then(res => res.json())
      .then(data => setSpaces(data));
  }, []);

  if (!content) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center bg-[#1A1A1A] text-white overflow-hidden">
        <motion.div
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.4 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute inset-0 z-0"
        >
          <img
            src="Luna Lounge.jpg"
            alt="Manila House Interior"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        <div className="relative z-10 text-center max-w-4xl px-6">
          <motion.h1
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-5xl md:text-8xl font-serif tracking-[0.15em] mb-8 text-white leading-tight"
          >
            {content.heroTitle}
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="text-lg md:text-xl tracking-[0.2em] font-light text-white/80 max-w-2xl mx-auto"
          >
            {content.heroSubtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="mt-12"
          >
            <Link
              to="/membership"
              className="inline-flex items-center space-x-4 px-10 py-5 bg-mh-green text-white tracking-[0.2em] text-sm font-bold hover:bg-mh-olive transition-all group"
            >
              <span>EXPLORE MEMBERSHIP</span>
              <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Wireframe About Section */}
      <section className="relative py-32 px-6 overflow-hidden bg-mh-cream">
        {/* Background Solihiya Pattern Strip */}
        <div className="absolute top-0 left-0 w-full h-24 solihiya-pattern opacity-5"></div>
        <div className="absolute bottom-0 left-0 w-full h-24 solihiya-pattern opacity-5"></div>

        {/* Background Tropical Leaves */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1520412099521-638ff49659af?auto=format&fit=crop&q=80&w=2000"
            alt="Tropical Leaves"
            className="w-full h-full object-cover opacity-10"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 space-y-24">
          {/* Row 1: Welcome & Spaces Slider */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-stretch">
            {/* Left Side: Poetic Text */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="bg-[#362D2D]/95 p-12 md:p-16 text-white backdrop-blur-sm shadow-2xl flex flex-col justify-center relative overflow-hidden"
            >
              {/* Decorative Solihiya Accent */}
              <div className="absolute top-0 right-0 w-32 h-32 solihiya-pattern opacity-10 -mr-16 -mt-16 rotate-45"></div>
              
              <h2 className="text-4xl md:text-5xl font-serif mb-12 tracking-wider relative z-10">Welcome to Manila House.</h2>
              
              <div className="space-y-8 relative z-10">
                <p className="text-3xl md:text-4xl font-script text-[#E5D5C5]">A culturally shaped space</p>
                
                <div className="space-y-4 text-lg md:text-xl tracking-widest font-light text-white/90 italic">
                  <p>Of ideas and passions expressed,</p>
                  <p>And inspired conversations articulated,</p>
                  <p>Of refuge and respite savored in privacy,</p>
                  <p>Of camaraderie and conviviality,</p>
                  <p>Of parallel rhythms and shared world views,</p>
                  <p>Of affinities discovered and enjoyed,</p>
                </div>

                <p className="text-3xl md:text-4xl font-script text-[#E5D5C5] mt-12">of kinship and belonging.</p>
              </div>
            </motion.div>

            {/* Right Side: Spaces Slider */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="relative h-full min-h-[500px] shadow-2xl group"
            >
              <div className="absolute inset-0 z-0">
                <SimpleSlider images={spaces.flatMap(s => s.images).slice(0, 5)} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"></div>
              <div className="absolute bottom-12 left-12 right-12 text-white z-10">
                <h3 className="text-sm tracking-[0.4em] font-bold mb-2 uppercase text-mh-light-green">OUR SPACES</h3>
                <p className="text-2xl font-serif tracking-widest">Discover the unique environments of Manila House</p>
                <Link to="/events" className="inline-flex items-center space-x-2 mt-6 text-xs tracking-[0.2em] font-bold hover:text-mh-light-green transition-colors">
                  <span>EXPLORE ALL SPACES</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Row 2: Reciprocals & Partners */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Reciprocals */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.2 }}
              className="space-y-6"
            >
              <div className="relative py-4 px-8 text-center overflow-hidden border border-mh-brown/10 bg-white/30 backdrop-blur-sm">
                <div className="absolute inset-0 solihiya-pattern opacity-5"></div>
                <h3 className="relative z-10 text-2xl font-serif tracking-[0.2em] uppercase">Reciprocals</h3>
              </div>
              <div className="h-[350px] rounded-sm overflow-hidden shadow-xl border-4 border-white">
                <SimpleSlider images={[
                  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000",
                  "https://images.unsplash.com/photo-1550966842-2849a2202768?auto=format&fit=crop&q=80&w=1000",
                  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000"
                ]} />
              </div>
            </motion.div>

            {/* Partners */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.4 }}
              className="space-y-6"
            >
              <div className="relative py-4 px-8 text-center overflow-hidden border border-mh-brown/10 bg-white/30 backdrop-blur-sm">
                <div className="absolute inset-0 solihiya-pattern opacity-5"></div>
                <h3 className="relative z-10 text-2xl font-serif tracking-[0.2em] uppercase">Partners</h3>
              </div>
              <div className="bg-white/80 backdrop-blur-md p-10 rounded-sm shadow-xl border-4 border-white h-[350px] flex items-center">
                <LogoLoop logos={[
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/2560px-Coca-Cola_logo.svg.png",
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Pepsi_logo_2023.svg/2560px-Pepsi_logo_2023.svg.png",
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_NIKE.svg/1200px-Logo_NIKE.svg.png",
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/H%26M-Logo.svg/1200px-H%26M-Logo.svg.png",
                  "https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Adidas_Logo.svg/1200px-Adidas_Logo.svg.png"
                ]} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* The Club at a Glance Section */}
      <section className="py-24 px-6 bg-[#FDFCFB] relative overflow-hidden">
        {/* Background Tropical Leaves */}
        <div className="absolute inset-0 z-0">
          <img
            src="Green Solihiya@6000x.png"
            alt="Tropical Leaves"
            className="w-full h-full object-cover opacity-15"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <div className="flex justify-center mb-20">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              className="bg-mh-green px-12 py-6 shadow-2xl relative"
            >
              <h2 className="text-white text-4xl md:text-5xl font-serif tracking-widest flex items-center gap-6">
                The Club <span className="font-script text-white/90 lowercase text-6xl md:text-7xl -mt-2">at a glance</span>
              </h2>
            </motion.div>
          </div>

          {/* Upcoming Events */}
          <div className="mb-24">
            <div className="flex items-center gap-6 mb-12">
              <h3 className="text-3xl font-serif text-mh-brown whitespace-nowrap tracking-wider">Upcoming Events</h3>
              <div className="h-px bg-mh-brown/20 w-full"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { title: 'Poetry Night', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000' },
                { title: 'Join the House', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1000' },
                { title: 'Turn it Up', image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1000' }
              ].map((event, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="space-y-6 group"
                >
                  <div className="aspect-[4/5] bg-white shadow-xl overflow-hidden border-[12px] border-white transition-transform duration-500 group-hover:-translate-y-2">
                    <img src={event.image} className="w-full h-full object-cover" alt={event.title} referrerPolicy="no-referrer" />
                  </div>
                  <button className="w-full py-4 bg-[#F3F1ED] text-mh-brown font-bold tracking-[0.3em] text-xs hover:bg-mh-brown hover:text-white transition-all uppercase shadow-md">
                    Register
                  </button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* What's New & Retail */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
            {/* What's New */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-6 mb-12">
                <h3 className="text-3xl font-serif text-mh-brown whitespace-nowrap tracking-wider">What's New</h3>
                <div className="h-px bg-mh-brown/20 w-full"></div>
              </div>
              <div className="space-y-6 group">
                <div className="aspect-[3/4] bg-white shadow-xl overflow-hidden border-[12px] border-white relative transition-transform duration-500 group-hover:-translate-y-2">
                  <img src="https://images.unsplash.com/photo-1544928147-79a2dbc1f389?auto=format&fit=crop&q=80&w=1000" className="w-full h-full object-cover" alt="Newsletter" referrerPolicy="no-referrer" />
                  <div className="absolute top-6 right-6 bg-mh-maroon text-white px-6 py-2 text-[10px] font-bold tracking-[0.2em] rotate-45 origin-bottom-right shadow-lg">TIMELESS STYLE</div>
                </div>
                <button className="w-full py-4 bg-[#F3F1ED] text-mh-brown font-bold tracking-[0.3em] text-xs hover:bg-mh-brown hover:text-white transition-all uppercase shadow-md">
                  Our Newsletter
                </button>
              </div>
            </motion.div>

            {/* Retail */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-6 mb-12">
                <h3 className="text-3xl font-serif text-mh-brown whitespace-nowrap tracking-wider">Retail</h3>
                <div className="h-px bg-mh-brown/20 w-full"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-end">
                {/* Menu */}
                <div className="space-y-6 group">
                  <div className="aspect-[3/4] bg-white shadow-xl overflow-hidden border-[12px] border-white transition-transform duration-500 group-hover:-translate-y-2">
                    <img src="https://images.unsplash.com/photo-1550966842-2849a2202768?auto=format&fit=crop&q=80&w=1000" className="w-full h-full object-cover" alt="Menu" referrerPolicy="no-referrer" />
                  </div>
                  <button className="w-full py-4 bg-[#F3F1ED] text-mh-brown font-bold tracking-[0.3em] text-xs hover:bg-mh-brown hover:text-white transition-all uppercase shadow-md">
                    Our Menu
                  </button>
                </div>
                {/* Catalog */}
                <div className="space-y-6 group">
                  <div className="bg-[#E5D5C5] py-4 px-6 text-center shadow-lg">
                    <p className="text-mh-brown font-serif text-base tracking-[0.2em] uppercase leading-tight">Live Music & Cocktails</p>
                    <p className="text-mh-brown text-[10px] tracking-[0.3em] uppercase mt-1">at the avenue Bar</p>
                  </div>
                  <p className="text-center text-mh-brown font-serif text-xl italic tracking-widest">Clearance Sale</p>
                  <div className="aspect-[3/4] bg-white shadow-xl overflow-hidden border-[12px] border-white p-6 flex flex-col gap-6 transition-transform duration-500 group-hover:-translate-y-2">
                     <div className="grid grid-cols-2 gap-4 h-full">
                        <img src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover shadow-sm" alt="Item 1" referrerPolicy="no-referrer" />
                        <img src="https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=500" className="w-full h-full object-cover shadow-sm" alt="Item 2" referrerPolicy="no-referrer" />
                     </div>
                  </div>
                  <button className="w-full py-4 bg-[#F3F1ED] text-mh-brown font-bold tracking-[0.3em] text-xs hover:bg-mh-brown hover:text-white transition-all uppercase shadow-md">
                    Our Catalog
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="py-32 px-6 bg-mh-brown text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-serif mb-8 text-white">STAY CONNECTED</h2>
          <p className="text-white/60 mb-12 tracking-widest text-sm">
            BE THE FIRST TO KNOW ABOUT OUR LATEST EVENTS AND OFFERS.
          </p>
          <form className="flex flex-col md:flex-row gap-4">
            <input
              type="email"
              placeholder="YOUR EMAIL ADDRESS"
              className="flex-1 bg-transparent border border-white/20 px-6 py-4 text-sm tracking-widest focus:border-mh-light-green outline-none transition-colors"
            />
            <button className="px-10 py-4 bg-white text-mh-brown text-sm font-bold tracking-widest hover:bg-mh-light-green hover:text-white transition-all">
              SUBSCRIBE
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

const SimpleSlider: React.FC<{ images: string[] }> = ({ images }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length === 0) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [images.length]);

  if (images.length === 0) {
    return (
      <div className="w-full h-full bg-mh-brown/10 flex items-center justify-center">
        <p className="text-mh-brown/40 font-serif italic">No images available</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full group">
      <AnimatePresence mode="wait">
        <motion.img
          key={index}
          src={images[index]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {images.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all ${
              i === index ? 'bg-white w-4' : 'bg-white/50'
            }`}
          />
        ))}
      </div>
      <button
        onClick={() => setIndex((prev) => (prev - 1 + images.length) % images.length)}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={() => setIndex((prev) => (prev + 1) % images.length)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

export default Home;
