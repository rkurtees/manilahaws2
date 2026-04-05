import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, MapPin, Clock } from 'lucide-react';

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string;
  type: string;
}

const Events: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    fetch('/api/events')
      .then(res => res.json())
      .then(data => setEvents(data));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <header className="text-center mb-20">
        <h1 className="text-5xl font-serif tracking-widest mb-6 uppercase text-mh-brown">CALENDAR</h1>
        <p className="text-sm tracking-[0.4em] text-mh-green font-bold uppercase">Curated Club Events</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {events.map((event, index) => (
          <motion.div
            key={event._id}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex flex-col md:flex-row bg-white border border-[#E5D5C5]/30 group overflow-hidden"
          >
            <div className="w-full md:w-1/2 h-80 overflow-hidden">
              <img
                src={event.image || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1000'}
                alt={event.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="w-full md:w-1/2 p-10 flex flex-col justify-between">
              <div>
                <p className="text-xs tracking-[0.4em] text-mh-green font-bold uppercase mb-4">{event.type}</p>
                <h2 className="text-2xl font-serif tracking-widest leading-snug mb-6 text-mh-brown">{event.title}</h2>
                <p className="text-[#1A1A1A]/60 text-sm leading-relaxed mb-8 line-clamp-3">{event.description}</p>
              </div>
              <div className="space-y-3 pt-6 border-t border-[#E5D5C5]/30">
                <div className="flex items-center space-x-3 text-xs tracking-widest text-[#1A1A1A]/40 uppercase">
                  <Calendar size={14} className="text-mh-green" />
                  <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center space-x-3 text-xs tracking-widest text-[#1A1A1A]/40 uppercase">
                  <Clock size={14} className="text-mh-green" />
                  <span>{new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center space-x-3 text-xs tracking-widest text-[#1A1A1A]/40 uppercase">
                  <MapPin size={14} className="text-mh-green" />
                  <span>{event.location}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Events;
