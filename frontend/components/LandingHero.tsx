"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface LandingHeroProps {
    onLoginClick: () => void;
}

export function LandingHero({ onLoginClick }: LandingHeroProps) {
    return (
        <div className="relative h-screen w-full overflow-hidden flex flex-col items-center justify-center text-white">
            {/* Background Video */}
            <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute top-0 left-0 w-full h-full object-cover z-0 brightness-[0.4]"
            >
                <source src="/landing_page_AI.mp4" type="video/mp4" />
            </video>

            {/* Content Backdrop */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 z-10" />

            {/* Lore & CTA */}
            <div className="relative z-20 text-center space-y-8 px-6 max-w-4xl">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1 }}
                    className="flex flex-col items-center"
                >
                    <h1 className="text-7xl md:text-9xl font-black tracking-tighter select-none mb-4 text-white">
                        trAIder
                    </h1>

                    <span className="inline-block text-purple-400 text-[10px] font-bold uppercase tracking-[0.4em] mb-12 opacity-80">
                        Intelligence Core Active
                    </span>

                    <h2 className="text-3xl md:text-5xl font-light text-zinc-300 max-w-3xl mx-auto leading-tight tracking-tight">
                        Meet <span className="text-white font-bold italic">trAIder intelligence</span>, an entity that watches every ticker with every tick of the clock.
                    </h2>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="flex justify-center"
                >
                    <button
                        onClick={onLoginClick}
                        className="px-12 py-5 bg-white text-black font-black rounded-full hover:bg-purple-500 hover:text-white transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)] uppercase tracking-wider text-sm"
                    >
                        Login
                    </button>
                </motion.div>
            </div>

            {/* Bottom Status Ticker (Aesthetic) */}
            <div className="absolute bottom-8 left-0 w-full z-20 overflow-hidden opacity-30">
                <div className="flex whitespace-nowrap animate-ticker">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <span key={i} className="mx-10 text-[10px] font-mono tracking-widest text-purple-400">
                            SYSTEM STATUS: NOMINAL // NEURAL SYNC: 98.4% // ALPHA DETECTED: +12.4% //
                        </span>
                    ))}
                </div>
            </div>

            <style jsx>{`
                @keyframes ticker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-ticker {
                    animation: ticker 30s linear infinite;
                }
            `}</style>
        </div>
    );
}
