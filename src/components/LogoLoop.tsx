import React from 'react';
import { motion } from 'motion/react';

interface LogoLoopProps {
  logos: string[];
  speed?: number;
}

const LogoLoop: React.FC<LogoLoopProps> = ({ logos, speed = 20 }) => {
  // Duplicate logos to create a seamless loop
  const duplicatedLogos = [...logos, ...logos, ...logos];

  return (
    <div className="relative overflow-hidden w-full h-24 flex items-center">
      <motion.div
        className="flex space-x-12 items-center whitespace-nowrap"
        animate={{
          x: [0, -100 * logos.length],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: speed,
            ease: "linear",
          },
        }}
      >
        {duplicatedLogos.map((logo, index) => (
          <div key={index} className="flex-shrink-0 w-32 h-16 flex items-center justify-center">
            <img
              src={logo}
              alt={`Partner Logo ${index}`}
              className="max-w-full max-h-full object-contain grayscale hover:grayscale-0 transition-all duration-300"
              referrerPolicy="no-referrer"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default LogoLoop;
