import React from 'react';
import { motion } from 'motion/react';
import { Check, ArrowRight } from 'lucide-react';

const Membership: React.FC = () => {
  const tiers = [
    {
      name: 'Regular Membership',
      description: 'FOR THE MODERN VISIONARY',
      features: [
        'FULL ACCESS TO ALL CLUB FACILITIES',
        'PRIORITY DINING RESERVATIONS',
        'ACCESS TO CLUB EVENTS & WORKSHOPS',
        'RECIPROCAL CLUB PRIVILEGES WORLDWIDE',
        'GUEST PRIVILEGES (UP TO 3 GUESTS)'
      ]
    },
    {
      name: 'Associate Membership',
      description: 'FOR THE BUSINESS LEADERS',
      features: [
        'UP TO 3 NOMINATED MEMBERS',
        'PRIVATE MEETING ROOM ACCESS',
        'CORPORATE EVENT PREFERENCES',
        'ALL INDIVIDUAL MEMBER BENEFITS',
        'DEDICATED ACCOUNT MANAGER'
      ]
    }
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative h-[60vh] flex items-center justify-center bg-[#1A1A1A] text-white">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2070"
            alt="Membership Hero"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center max-w-4xl px-6">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-5xl md:text-7xl font-serif tracking-widest mb-8 uppercase text-white"
          >
            MEMBERSHIP
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm md:text-base tracking-[0.4em] font-bold text-mh-light-green uppercase"
          >
            BECOME PART OF THE COMMUNITY
          </motion.p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-serif leading-relaxed text-mh-brown mb-12">
            Manila House is more than a club; it’s a sanctuary for the curious, a hub for the creative, and a home for the passionate.
          </h2>
          <p className="text-[#1A1A1A]/60 tracking-widest text-sm leading-loose max-w-2xl mx-auto">
            OUR MEMBERSHIP IS DRAWN FROM A DIVERSE RANGE OF BACKGROUNDS, UNITED BY A SHARED SENSE OF CURIOSITY AND A DESIRE FOR MEANINGFUL CONNECTION.
          </p>
        </div>
      </section>

      {/* Tiers */}
      <section className="py-20 px-6 bg-mh-cream">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          {tiers.map((tier, index) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="bg-white p-16 border border-[#E5D5C5]/30 shadow-sm hover:shadow-xl transition-shadow duration-500"
            >
              <h3 className="text-sm tracking-[0.4em] text-mh-green font-bold mb-4 uppercase">{tier.description}</h3>
              <h4 className="text-4xl font-serif tracking-widest mb-12 uppercase text-mh-brown">{tier.name}</h4>
              <ul className="space-y-6 mb-16">
                {tier.features.map(feature => (
                  <li key={feature} className="flex items-start space-x-4 text-xs tracking-[0.2em] font-bold text-[#1A1A1A]/60 uppercase">
                    <Check size={16} className="text-mh-green mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button className="w-full py-5 bg-mh-brown text-white text-sm font-bold tracking-widest hover:bg-mh-green transition-all flex items-center justify-center space-x-4 group">
                <span>INQUIRE NOW</span>
                <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Reciprocal Clubs */}
      <section className="py-32 px-6 bg-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-sm tracking-[0.4em] text-mh-green font-bold mb-12 uppercase">RECIPROCAL PRIVILEGES</h2>
          <p className="text-2xl font-serif tracking-widest leading-relaxed mb-12 text-mh-brown">
            OUR MEMBERS ENJOY ACCESS TO OVER 100 OF THE WORLD’S MOST PRESTIGIOUS PRIVATE CLUBS ACROSS LONDON, NEW YORK, PARIS, AND HONG KONG.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale">
            <div className="h-20 flex items-center justify-center font-serif text-xl">LONDON</div>
            <div className="h-20 flex items-center justify-center font-serif text-xl">NEW YORK</div>
            <div className="h-20 flex items-center justify-center font-serif text-xl">PARIS</div>
            <div className="h-20 flex items-center justify-center font-serif text-xl">TOKYO</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Membership;
