"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <>
      {!reduceMotion && (
        <motion.div
          className="page-curtain"
          initial={{ scaleY: 1, transformOrigin: "top" }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.12 }}
        />
      )}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      >
        {children}
      </motion.div>
    </>
  );
}
