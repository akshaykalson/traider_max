
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, X, Bot, LoaderCircle, ExternalLink } from "lucide-react";
import { askStockQuestion, getApiErrorMessage, StockAnalysisCitation } from "../lib/api";

interface ChatMessage {
    role: "assistant" | "user";
    content: string;
    citations?: StockAnalysisCitation[];
}

export function ChatBot({ symbol }: { symbol: string | null }) {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: "assistant", content: "Explore preset demo answers about the selected company's business, financials, strengths, or risks. Live AI is available in the full local app." }
    ]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        const question = input.trim();
        if (!question || !symbol || isSending) return;

        const userMsg = { role: "user" as const, content: question };
        setMessages((current) => [...current, userMsg]);
        setInput("");
        setIsSending(true);
        try {
            const response = await askStockQuestion(symbol, question);
            setMessages((current) => [...current, {
                role: "assistant",
                content: response.answer,
                citations: response.citations,
            }]);
        } catch (error) {
            setMessages((current) => [...current, {
                role: "assistant",
                content: `I could not load the sample answer: ${getApiErrorMessage(error)}`,
            }]);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-4 md:right-8 z-[100]">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="absolute bottom-16 right-0 w-[min(24rem,calc(100vw-2rem))] h-[min(500px,75dvh)] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-purple-600 text-white flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Bot className="h-5 w-5" />
                                <span className="font-semibold">Eos · Preset demo</span>
                            </div>
                            <button aria-label="Close assistant" onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-1 rounded transition-colors">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                            {messages.map((msg, i) => (
                                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === "user"
                                            ? "bg-purple-600 text-white rounded-tr-none"
                                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-tl-none"
                                        }`}>
                                        {msg.content}
                                        {msg.citations && msg.citations.length > 0 && (
                                            <div className="mt-3 space-y-1 border-t border-zinc-300/50 pt-2 dark:border-zinc-700">
                                                {msg.citations.slice(0, 4).map((citation) => (
                                                    <a
                                                        key={citation.citation_id}
                                                        href={citation.source_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-1 text-[10px] font-semibold text-purple-600 hover:underline dark:text-purple-300"
                                                    >
                                                        {citation.section_title} · FY {citation.fiscal_year}
                                                        <ExternalLink className="h-2.5 w-2.5" />
                                                    </a>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {isSending && (
                                <div className="flex items-center gap-2 text-xs text-zinc-500">
                                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                                    Loading sample answer...
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <form onSubmit={handleSend} className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Try: What are the risks?"
                                    disabled={!symbol || isSending}
                                    className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl py-2 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 dark:text-zinc-100"
                                />
                                <button type="submit" aria-label="Send question" disabled={!symbol || isSending} className="absolute right-2 top-1.5 p-1 text-purple-600 hover:text-purple-700 disabled:opacity-40 transition-colors">
                                    <Send className="h-4 w-4" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                aria-label={isOpen ? "Close assistant" : "Open assistant"}
                onClick={() => setIsOpen(!isOpen)}
                className="w-12 h-12 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
            </button>
        </div>
    );
}
