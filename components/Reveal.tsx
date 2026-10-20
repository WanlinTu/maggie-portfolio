'use client';
import { motion, useReducedMotion } from 'motion/react';
export default function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={false} whileInView={reduced?{}:{y:[12,0]}} viewport={{once:true,amount:0.12}} transition={{duration:0.45,ease:'easeOut'}}>{children}</motion.div>;
}
