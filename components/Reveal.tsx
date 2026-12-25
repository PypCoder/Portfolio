"use client";

import { motion } from "motion/react";

// A short rise into view. Only opacity and position: both are cheap on every device.
export default function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px 80px 0px" }}
      transition={{ duration: 0.45, delay: delay / 2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
