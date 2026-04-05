import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface Space {
  _id: string;
  title: string;
  category: string;
  description: string;
  images: string[];
  detailsLink: string;
}

const ImageSlider: React.FC<{ images: string[] }> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="relative w-full h-full group overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8 }}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>
      
      {images.length > 1 && (
        <>
          <button 
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
            {images.map((_, idx) => (
              <div 
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentIndex ? 'bg-white w-4' : 'bg-white/40'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const Events: React.FC = () => {
  const [spaces, setSpaces] = useState<Space[]>([]);

  useEffect(() => {
    fetch('/api/spaces')
      .then(res => res.json())
      .then(data => setSpaces(data));
  }, []);

  return (
    <div className="bg-[#362D2D] min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-32">
        <header className="text-center mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block mb-6"
          >
            <div className="w-px h-20 bg-mh-copper mx-auto mb-8" />
            <h1 className="text-5xl md:text-7xl font-serif tracking-[0.2em] text-mh-copper uppercase">EVENTS</h1>
          </motion.div>
        </header>

        <div className="space-y-40">
          {spaces.map((space, index) => (
            <motion.section
              key={space._id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-16 lg:gap-24 items-center`}
            >
              <div className="w-full lg:w-3/5 aspect-[4/3] lg:aspect-video">
                <ImageSlider images={space.images} />
              </div>
              
              <div className="w-full lg:w-2/5 text-center lg:text-left space-y-8">
                <motion.div
                  initial={{ opacity: 0, x: index % 2 === 0 ? 20 : -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <h2 className="text-3xl md:text-4xl font-serif tracking-[0.2em] text-white mb-6 uppercase leading-tight">
                    {space.title}
                  </h2>
                  <p className="text-mh-copper font-serif italic text-lg leading-relaxed mb-10 opacity-90">
                    {space.description}
                  </p>
                  <a 
                    href={space.detailsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-3 text-mh-copper border border-mh-copper px-10 py-4 text-xs font-bold tracking-[0.3em] uppercase hover:bg-mh-copper hover:text-white transition-all group"
                  >
                    <span>View Details</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </a>
                </motion.div>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Additional Sections from HTML */}
        <div className="mt-40 pt-40 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-20 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-serif tracking-[0.3em] text-white uppercase">AVENUE DECK</h3>
            <div className="w-12 h-px bg-mh-copper mx-auto" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-serif tracking-[0.3em] text-white uppercase">TERRAZA</h3>
            <div className="w-12 h-px bg-mh-copper mx-auto" />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Events;
