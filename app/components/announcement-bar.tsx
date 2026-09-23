'use client'
import { motion } from "framer-motion";

const MESSAGE = "NIGERIA EXCLUSIVELY VIA STREETSOUK.COM";
const REPEAT = 8;

const AnnouncementBar = () => {
  // Two identical halves: sliding by -50% lands on an identical frame, so the loop is seamless
  const items = Array.from({ length: REPEAT * 2 });

  return (
    <div className="bg-secondary text-white overflow-hidden py-2">
      <motion.div
        className="flex w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, ease: "linear", repeat: Infinity }}
      >
        {items.map((_, i) => (
          <span
            key={i}
            aria-hidden={i > 0}
            className="font-primary font-bold text-[10px] md:text-xs tracking-widest whitespace-nowrap px-8"
          >
            {MESSAGE}
          </span>
        ))}
      </motion.div>
    </div>
  );
};

export default AnnouncementBar;
