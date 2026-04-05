import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, MapPin, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: string;
  type: string;
}

const ClubEvents: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    fetch('/api/club-events')
      .then(res => res.json())
      .then(data => setEvents(data));
  }, []);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const calendarDays = [];
  for (let i = 0; i < startDay; i++) calendarDays.push(null);
  for (let i = 1; i <= totalDays; i++) calendarDays.push(new Date(year, month, i));

  const getEventsForDay = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate.getDate() === date.getDate() &&
             eventDate.getMonth() === date.getMonth() &&
             eventDate.getFullYear() === date.getFullYear();
    });
  };

  const filteredEvents = events.filter(event => {
    const eventDate = new Date(event.date);
    return eventDate.getMonth() === month && eventDate.getFullYear() === year;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <header className="text-center mb-20">
        <h1 className="text-5xl font-serif tracking-widest mb-6 uppercase text-mh-brown">CALENDAR</h1>
        <p className="text-sm tracking-[0.4em] text-mh-green font-bold uppercase">Curated Club Events</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Calendar Section */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-[#E5D5C5]/30 p-8 md:p-12 shadow-sm">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-2xl font-serif tracking-widest uppercase text-mh-brown">
                {monthName} <span className="text-mh-green/40 ml-2">{year}</span>
              </h2>
              <div className="flex space-x-4">
                <button onClick={prevMonth} className="p-2 hover:bg-[#E5D5C5]/20 transition-colors text-mh-green">
                  <ChevronLeft size={24} />
                </button>
                <button onClick={nextMonth} className="p-2 hover:bg-[#E5D5C5]/20 transition-colors text-mh-green">
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 mb-8">
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => (
                <div key={day} className="text-center text-[10px] font-bold tracking-[0.2em] text-[#1A1A1A]/30 pb-4 border-b border-[#E5D5C5]/20">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-[#E5D5C5]/20 border border-[#E5D5C5]/20">
              {calendarDays.map((date, idx) => {
                if (!date) return <div key={`empty-${idx}`} className="bg-white h-24 md:h-32" />;
                
                const dayEvents = getEventsForDay(date);
                const isToday = new Date().toDateString() === date.toDateString();
                const isSelected = selectedDate?.toDateString() === date.toDateString();

                return (
                  <div
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`bg-white h-24 md:h-32 p-3 transition-all cursor-pointer group relative ${
                      isSelected ? 'ring-1 ring-inset ring-mh-green' : 'hover:bg-[#F9F6F3]'
                    }`}
                  >
                    <span className={`text-xs font-bold tracking-widest ${
                      isToday ? 'bg-mh-green text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-[#1A1A1A]/40'
                    }`}>
                      {date.getDate()}
                    </span>
                    
                    <div className="mt-2 space-y-1">
                      {dayEvents.slice(0, 2).map(event => (
                        <div key={event._id} className="text-[9px] font-bold tracking-widest text-mh-green bg-mh-green/5 px-2 py-1 truncate uppercase">
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] font-bold tracking-widest text-[#1A1A1A]/30 px-2 uppercase">
                          + {dayEvents.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Events List Section */}
        <div className="space-y-8">
          <h3 className="text-xl font-serif tracking-widest uppercase text-mh-brown border-b border-[#E5D5C5]/30 pb-4">
            {selectedDate ? `Events for ${selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : `All ${monthName} Events`}
          </h3>
          
          <div className="space-y-6 max-h-[800px] overflow-y-auto pr-4 custom-scrollbar">
            <AnimatePresence mode="wait">
              {(selectedDate ? getEventsForDay(selectedDate) : filteredEvents).length > 0 ? (
                (selectedDate ? getEventsForDay(selectedDate) : filteredEvents).map((event, idx) => (
                  <motion.div
                    key={event._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white border border-[#E5D5C5]/30 p-6 group hover:border-mh-green transition-all"
                  >
                    <p className="text-[10px] tracking-[0.3em] text-mh-green font-bold uppercase mb-3">{event.type}</p>
                    <h4 className="text-lg font-serif tracking-widest mb-4 text-mh-brown group-hover:text-mh-green transition-colors">{event.title}</h4>
                    <div className="space-y-2 text-[10px] tracking-widest text-[#1A1A1A]/40 uppercase">
                      <div className="flex items-center space-x-2">
                        <Clock size={12} className="text-mh-green" />
                        <span>{new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin size={12} className="text-mh-green" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-[#1A1A1A]/40 tracking-widest uppercase italic py-12 text-center border border-dashed border-[#E5D5C5]/30"
                >
                  No events scheduled for this {selectedDate ? 'day' : 'month'}.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          
          {selectedDate && (
            <button
              onClick={() => setSelectedDate(null)}
              className="text-[10px] font-bold tracking-[0.3em] text-mh-green uppercase hover:text-mh-olive transition-colors"
            >
              View all events for {monthName}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClubEvents;
