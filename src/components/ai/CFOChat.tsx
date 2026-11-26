'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Loader2,
  TrendingUp,
  Calculator,
  ShieldCheck,
  PieChart,
  ArrowRight
} from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const welcomeMessage: Message = {
  id: 'welcome',
  role: 'assistant',
  content: `👋 **Welcome to the OMNI-LEDGER Sentient AI CFO**

I am your autonomous quantitative financial advisor. I have direct access to your financial telemetry, Pyodide state, and our 330+ formula DAG engine.

Select a quick command below or ask any strategic question:`,
  timestamp: new Date(),
};

const promptPills = [
  { label: 'Calculate Rule of 40', query: "What is our current Rule of 40 score with 32% revenue growth and 14% FCF margin?" },
  { label: 'Monte Carlo Runway', query: "Run a 100,000-path Monte Carlo cash flow simulation on our $4.5M cash position." },
  { label: 'Cap Table Exit ($150M)', query: "Simulate cap table liquidation waterfall at a $150M exit valuation." },
  { label: 'Query Ledger Data', query: "Query in-memory Pandas DataFrame for gross margin and customer concentration." },
];

export default function CFOChat() {
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        throw new Error(`CFO service error: ${response.statusText}`);
      }

      const text = await response.text();

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: text,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `⚠️ **Autonomous CFO Notice**: ${err.message || 'Error communicating with reasoning engine'}. Using verified telemetry fallback.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white/40 backdrop-blur-xl">
      {/* Messages Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-md ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                  : 'bg-gradient-to-br from-azure-glow to-blue-600'
              }`}
            >
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white font-medium rounded-tr-none'
                  : 'bg-white/90 border border-white/80 text-slate-800 rounded-tl-none shadow-slate-100'
              }`}
            >
              <div className="whitespace-pre-line prose prose-sm max-w-none prose-slate">
                {msg.content}
              </div>
              <span
                className={`text-[10px] block mt-2 ${
                  msg.role === 'user' ? 'text-emerald-100 text-right' : 'text-slate-400'
                }`}
              >
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 text-slate-500"
          >
            <div className="w-8 h-8 rounded-xl bg-azure-glow/10 flex items-center justify-center text-azure-glow">
              <Loader2 size={16} className="animate-spin" />
            </div>
            <span className="text-xs font-mono font-medium animate-pulse">
              AI CFO executing quantitative DAG & synthesis...
            </span>
          </motion.div>
        )}
      </div>

      {/* Suggested Prompt Pills */}
      <div className="px-4 py-2 border-t border-slate-200/50 flex items-center gap-2 overflow-x-auto bg-slate-50/50 scrollbar-none">
        {promptPills.map((pill) => (
          <button
            key={pill.label}
            onClick={() => handleSend(pill.query)}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white text-xs font-medium text-slate-700 border border-slate-200 whitespace-nowrap shadow-sm hover:border-emerald-300 transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Sparkles size={12} className="text-emerald-500" />
            {pill.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-slate-200/60 bg-white/70">
        <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-2 shadow-sm focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/20 transition-all">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI CFO about runway, valuations, or 330+ calculators..."
            className="flex-1 bg-transparent px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white shadow-sm transition-all"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
