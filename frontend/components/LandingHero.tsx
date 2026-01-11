"use client";

import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef, useEffect } from "react";

interface LandingHeroProps {
    onLoginClick: () => void;
}

export function LandingHero({ onLoginClick }: LandingHeroProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const section2Ref = useRef<HTMLDivElement>(null);
    const isSection2InView = useInView(section2Ref, { amount: 0.5 });

    const { scrollYProgress } = useScroll({
        container: containerRef,
    });

    // Restart video when section 2 comes into view
    useEffect(() => {
        if (isSection2InView && videoRef.current) {
            videoRef.current.currentTime = 0;
            videoRef.current.play().catch(e => console.log("Video play failed", e));
        }
    }, [isSection2InView]);

    // Opacity and Scale transforms for Section 1
    const opacity1 = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
    const scale1 = useTransform(scrollYProgress, [0, 0.4], [1, 0.8]);

    // Opacity and Scale transforms for Section 2
    const opacity2 = useTransform(scrollYProgress, [0.6, 1], [0, 1]);
    const scale2 = useTransform(scrollYProgress, [0.6, 1], [0.8, 1]);

    return (
        <div ref={containerRef} className="h-screen w-full overflow-y-auto snap-y snap-mandatory scroll-smooth hide-scrollbar bg-black text-white">
            {/* Fixed Background Video */}
            <video
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="fixed top-0 left-0 w-full h-full object-cover z-0 brightness-[0.35]"
            >
                <source src="/landing_page_AI.mp4" type="video/mp4" />
            </video>

            {/* Content Backdrop */}
            <div className="fixed inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 z-10 pointer-events-none" />

            {/* Section 1: trAIder & Catchphrase */}
            <section className="relative h-screen flex flex-col items-center justify-center snap-start z-20 px-6">
                <motion.div
                    style={{ opacity: opacity1, scale: scale1 }}
                    className="text-center"
                >
                    <h1 className="text-8xl md:text-[12rem] font-black tracking-tighter select-none mb-2 text-white italic">
                        trAIder
                    </h1>
                    <p className="text-2xl md:text-4xl font-light tracking-[0.2em] text-purple-400 uppercase opacity-90">
                        We don't trade, we <span className="text-white font-bold italic">trAIde</span>.
                    </p>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute bottom-12 left-1/2 -translate-x-1/2 text-zinc-500 uppercase text-[10px] tracking-[0.5em] font-bold"
                    >
                        Scroll to sync
                    </motion.div>
                </motion.div>
            </section>

            {/* Section 2: Eos & Login */}
            <section ref={section2Ref} className="relative h-screen flex items-center justify-center snap-start z-20 px-8">
                <motion.div
                    style={{ opacity: opacity2, scale: scale2 }}
                    className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 items-center justify-items-center lg:justify-items-start"
                >
                    {/* Left Column: Text & CTA */}
                    <div className="text-center lg:text-left space-y-10 max-w-2xl">
                        <div className="space-y-6">
                            <span className="inline-block text-purple-400 text-[10px] font-bold uppercase tracking-[0.4em] opacity-80">
                                Neural Sync: Intelligence Core Active
                            </span>
                            <h2 className="text-4xl md:text-6xl font-light text-zinc-200 leading-[1.1] tracking-tight">
                                Meet <span className="text-white font-bold">Eos</span>, a digital awareness that monitors every ticker, in real time.
                            </h2>
                        </div>

                        <button
                            onClick={onLoginClick}
                            className="px-16 py-6 bg-white text-black font-black rounded-full hover:bg-purple-500 hover:text-white transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.25)] uppercase tracking-wider text-sm"
                        >
                            Initiate Login
                        </button>
                    </div>

                    {/* Right Column: Profile Video */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                        className="relative group w-full aspect-video lg:aspect-square max-w-md lg:max-w-lg"
                    >
                        {/* Glow effect */}
                        <div className="absolute inset-0 bg-purple-500/20 blur-[100px] rounded-full group-hover:bg-purple-500/30 transition-colors duration-700" />

                        <div className="relative rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl bg-zinc-900/50 backdrop-blur-3xl aspect-[9/16] md:aspect-square">
                            <video
                                ref={videoRef}
                                muted
                                playsInline
                                preload="auto"
                                className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-700"
                            >
                                <source src="/eos_profile.mp4" type="video/mp4" />
                            </video>
                        </div>

                        {/* Aesthetic Overlays */}
                        <div className="absolute top-8 left-8 p-1 border-l-2 border-t-2 border-purple-500/50 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        <div className="absolute bottom-8 right-8 p-1 border-r-2 border-b-2 border-purple-500/50 w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </motion.div>
                </motion.div>
            </section>

            {/* Bottom Status Ticker (Aesthetic - Fixed across scroll) */}
            <div className="fixed bottom-8 left-0 w-full z-30 overflow-hidden opacity-20 pointer-events-none">
                <div className="flex whitespace-nowrap animate-ticker">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <span key={i} className="mx-10 text-[10px] font-mono tracking-widest text-purple-400">
                            SYSTEM STATUS: NOMINAL // NEURAL SYNC: 100% // ALPHA DETECTED: +12.4% // EOS CORE: ONLINE
                        </span>
                    ))}
                </div>
            </div>

            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                @keyframes ticker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .animate-ticker {
                    animation: ticker 25s linear infinite;
                }
            `}</style>
        </div>
    );
}
