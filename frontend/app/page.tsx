"use client";

import { useState } from "react";
import { LandingHero } from "../components/LandingHero";
import { LoginForm } from "../components/LoginForm";
import { AnimatePresence, motion } from "framer-motion";

export default function LandingPage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <main className="relative h-screen bg-black overflow-hidden">
      <LandingHero onLoginClick={() => setIsLoginOpen(true)} />

      {/* Login Portal Overlay */}
      <AnimatePresence>
        {isLoginOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsLoginOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <LoginForm onClose={() => setIsLoginOpen(false)} />
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
