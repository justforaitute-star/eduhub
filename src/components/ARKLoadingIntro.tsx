import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

interface ARKLoadingIntroProps {
  onComplete: () => void;
}

export const ARKLoadingIntro: React.FC<ARKLoadingIntroProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<"sliding" | "locked" | "completing">("sliding");
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    // 1. Sliding phase starts immediately.
    // 2. Lock at t = 1.0 seconds.
    const lockTimer = setTimeout(() => {
      setStage("locked");
    }, 1000);

    // 3. Initiate rotation or slowly rotate while loading (Option A/C)
    const rotateInterval = setInterval(() => {
      setRotation((r) => r + 0.5);
    }, 16);

    // 4. Intensify glow & scale up briefly at t = 2.4 seconds, then trigger complete at t = 2.8 seconds
    const preCompleteTimer = setTimeout(() => {
      setStage("completing");
    }, 2400);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, 2800);

    return () => {
      clearTimeout(lockTimer);
      clearInterval(rotateInterval);
      clearTimeout(preCompleteTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-[999999] overflow-hidden select-none">
      {/* Background Subtle Ambient Spotlight */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_0%,rgba(0,0,0,0)_70%)] pointer-events-none" />

      {/* Floating subtle ambient space dust / particles (Premium feeling) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-indigo-400"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.1, 0.6, 0.1],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 4 + Math.random() * 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center justify-center">
        {/* Subtle background ripples that trigger upon LOCK */}
        {stage !== "sliding" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Ripple 1 */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0.8 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute w-36 h-36 rounded-full border border-indigo-500/30 bg-indigo-500/5 blur-sm"
            />
            {/* Ripple 2 */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0.5 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.15 }}
              className="absolute w-36 h-36 rounded-full border border-violet-500/20 shadow-lg shadow-indigo-500/10 blur-md"
            />
          </div>
        )}

        {/* Circular Loading Ring surrounding the logo (Fades in slightly after lock) */}
        <AnimatePresence>
          {stage !== "sliding" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute w-52 h-52 pointer-events-none flex items-center justify-center"
            >
              {/* Outer faint ring */}
              <div className="absolute inset-0 rounded-full border border-slate-800/65" />
              
              {/* Animated rotating trace dash */}
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="1" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#c084fc" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx="104"
                  cy="104"
                  r="98"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="615"
                  initial={{ strokeDashoffset: 615 }}
                  animate={{ 
                    strokeDashoffset: stage === "completing" ? 0 : [550, 180, 550],
                    rotate: stage === "completing" ? 360 : [0, 360]
                  }}
                  transition={{ 
                    strokeDashoffset: { duration: 3.5, repeat: Infinity, ease: "easeInOut" },
                    rotate: { duration: 2.8, repeat: Infinity, ease: "linear" }
                  }}
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOGO CONTAINER */}
        <motion.div
          animate={
            stage === "completing"
              ? { scale: 1.15, filter: "drop-shadow(0 0 32px rgba(129,140,248,0.73))" }
              : stage === "locked"
              ? { 
                  scale: [1, 1.08, 1], 
                  filter: [
                    "drop-shadow(0 0 10px rgba(99,102,241,0.2))",
                    "drop-shadow(0 0 25px rgba(129,140,248,0.5))",
                    "drop-shadow(0 0 18px rgba(99,102,241,0.35))"
                  ]
                }
              : { scale: 1, filter: "drop-shadow(0 0 0px rgba(0,0,0,0))" }
          }
          transition={
            stage === "completing"
              ? { duration: 0.45, ease: "easeOut" }
              : stage === "locked"
              ? { scale: { duration: 0.5, ease: "easeOut" }, filter: { duration: 1.5, repeat: Infinity, repeatType: "reverse" } }
              : {}
          }
          className="relative w-40 h-40 flex items-center justify-center p-4"
        >
          {/* SVG Vector Logo with Option C Light Sweep reflection effects */}
          <svg 
            viewBox="0 0 160 160" 
            className="w-32 h-32 text-indigo-500 fill-current"
          >
            <defs>
              {/* Premium Light Sweep Gradient mapping (Option C) */}
              <linearGradient id="logoSweepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="25%" stopColor="#6366f1" />
                <stop offset="45%" stopColor="#818cf8" />
                <stop offset="50%" stopColor="#ffffff" /> {/* The bright glossy sweep highlight */}
                <stop offset="55%" stopColor="#818cf8" />
                <stop offset="75%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>

              {/* Mask overlay for active light sweep movement */}
              <linearGradient id="sweepAnimation" x1="-100%" y1="-100%" x2="200%" y2="200%">
                <stop offset="0%" stopColor="currentColor" />
                <stop offset="35%" stopColor="currentColor" />
                <stop offset="42%" stopColor="#ffffff" />
                <stop offset="48%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="currentColor" />
                <stop offset="100%" stopColor="currentColor" />
              </linearGradient>

              {/* Simple regular glowing gradient for logo base */}
              <linearGradient id="logoPrimaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>

            {/* Left Segment: Slides in from the left */}
            <motion.path
              initial={{ x: -160, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }} // smooth sliding curve
              d="M 68.8,36.5 L 31.5,99.5 C 27.8,105.8 32.3,113.8 39.6,113.8 L 60.5,113.8 C 64.2,113.8 67.5,111.8 69.3,108.6 L 87.5,77 C 89.4,73.8 89.4,69.8 87.5,66.6 L 80.5,54.5 C 78.7,51.3 78.7,47.3 80.5,44.1 L 72.8,36.5 Z"
              fill={stage === "locked" || stage === "completing" ? "url(#logoPrimaryGrad)" : "currentColor"}
            />

            {/* Right Segment: Slides in from the right */}
            <motion.path
              initial={{ x: 160, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }} // smooth sliding curve
              d="M 69.5,123.5 L 98.5,73.5 C 102.2,67.2 111.5,67.2 115.2,73.5 L 130.5,109.5 C 134.2,116 129.5,123.5 122,123.5 L 79.6,123.5 C 75.2,123.5 69.5,123.5 69.5,123.5 Z"
              fill={stage === "locked" || stage === "completing" ? "url(#logoPrimaryGrad)" : "currentColor"}
            />

            {/* Premium Metallic/Light Sweep Highlight Layer (Option C) */}
            {(stage === "locked" || stage === "completing") && (
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
              >
                {/* Clone paths masked with sliding sweep gradient Stop offsets */}
                <motion.path
                  initial={{ strokeDashoffset: 100 }}
                  animate={{ 
                    fill: "url(#logoSweepGrad)"
                  }}
                  d="M 68.8,36.5 L 31.5,99.5 C 27.8,105.8 32.3,113.8 39.6,113.8 L 60.5,113.8 C 64.2,113.8 67.5,111.8 69.3,108.6 L 87.5,77 C 89.4,73.8 89.4,69.8 87.5,66.6 L 80.5,54.5 C 78.7,51.3 78.7,47.3 80.5,44.1 L 72.8,36.5 Z"
                  className="mix-blend-overlay"
                />
                <motion.path
                  animate={{ 
                    fill: "url(#logoSweepGrad)"
                  }}
                  d="M 69.5,123.5 L 98.5,73.5 C 102.2,67.2 111.5,67.2 115.2,73.5 L 130.5,109.5 C 134.2,116 129.5,123.5 122,123.5 L 79.6,123.5 C 75.2,123.5 69.5,123.5 69.5,123.5 Z"
                  className="mix-blend-overlay"
                />
              </motion.g>
            )}
          </svg>
        </motion.div>

        {/* Minimal Thin Progress Bar underneath the center area */}
        <div className="mt-8 w-44 h-[1.5px] bg-slate-900 rounded-full overflow-hidden relative">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{ 
              duration: 1.8, 
              repeat: Infinity, 
              ease: "easeInOut",
              delay: 0.8
            }}
            className="absolute top-0 bottom-0 w-24 bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_8px_rgba(129,140,248,0.5)]"
          />
        </div>
      </div>
    </div>
  );
};
