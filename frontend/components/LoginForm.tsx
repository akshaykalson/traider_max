"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../lib/AuthContext";
import { X, Lock, Mail } from "lucide-react";

interface LoginFormProps {
    onClose: () => void;
}

export function LoginForm({ onClose }: LoginFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        const success = login(email, password);
        if (!success) {
            setError("Access Restricted. Invalid Credentials.");
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="w-full max-w-md bg-zinc-900/90 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-zinc-800 shadow-2xl relative z-50"
        >
            <button
                onClick={onClose}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
                <X className="h-6 w-6" />
            </button>

            <div className="mb-10 text-center">
                <h2 className="text-3xl font-black mb-2 tracking-tight">Access Portal</h2>
                <p className="text-zinc-500 text-sm">Secure Neural Uplink Required</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Identifier</label>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="neural_link@email.com"
                            className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-600/50 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Encryption Key</label>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-black/40 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-purple-600/50 transition-all font-medium"
                        />
                    </div>
                </div>

                {error && (
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-red-400 text-xs font-bold text-center bg-red-400/10 py-2 rounded-lg border border-red-400/20"
                    >
                        {error}
                    </motion.p>
                )}

                <button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-2xl transition-all duration-300 shadow-[0_4px_15px_rgba(147,51,234,0.3)] transform hover:scale-[1.02] active:scale-[0.98]"
                >
                    Initiate Neural Sync
                </button>
            </form>

            <div className="mt-8 pt-8 border-t border-zinc-800/50 text-center">
                <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-tight">
                    Demo Credentials: akshaykalson@gmail.com / password
                </p>
            </div>
        </motion.div>
    );
}
