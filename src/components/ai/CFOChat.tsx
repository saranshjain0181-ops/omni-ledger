'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  toolCalls?: { name: string; result: string }[];
}

const welcomeMessage: Message = {
  id: 'welcome',
  role: 'assistant',
  content: `👋 **Welcome to OMNI-LEDGER AI CFO**

I'm your autonomous financial advisor powered by Gemini. I can help you with:

• **Financial Analysis** — Run any of 300+ calculators (WACC, DCF, Black-Scholes)
• **Monte Carlo Simulations** — Forecast cash runways with stochastic modeling
• **Data Queries** — Query your uploaded financial data with Pandas
• **Cap Table Analysis** — Simulate exits and payout distributions
• **Strategic Recommendations** — Get turnaround and growth strategies

Try asking: *"What's our Rule of 40 score with 30% growth and 12% margin?"*`,
  timestamp: new Date(),
};

export default function CFOChat() {
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Simulate AI response (real integration uses /api/chat route)
    setTimeout(() => {
      const aiResponses: Record<string, string> = {
        default: `Based on my analysis of your financial data:

📊 **Key Metrics Summary:**
- **MRR**: $2.4M (+12.3% MoM)
- **Net Revenue Retention**: 124%
- **Burn Multiple**: 1.8x (Good)
- **Rule of 40 Score**: 42 ✅

💡 **Strategic Recommendations:**

1. **Optimize CAC** — Your blended CAC of $4,200 could be reduced by 15% through channel mix optimization
2. **Expand Enterprise** — Your High-Value segment shows 156% NRR, suggesting strong product-market fit
3. **Treasury Yield** — $3.2M idle cash could generate ~$164K/yr in T-Bill yields at current rates

🎯 **Risk Alerts:**
- Burn rate trajectory suggests 22-month runway at current pace
- Monte Carlo P10 scenario shows potential cash concern at month 18

Would you like me to run a detailed Monte Carlo simulation or deep-dive into any of these areas?`,
      };

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponses.default,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-2 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-blue-400 to-blue-600'
                      : 'bg-gradient-to-br from-emerald-400 to-emerald-600'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <User className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
                <div className={msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content.split(/(\*\*.*?\*\*)/).map((part, i) =>
                      part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={i} className="font-semibold">
                          {part.slice(2, -2)}
                        </strong>
                      ) : (
                        <span key={i}>{part}</span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="chat-bubble-ai flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 text-emerald-500 animate-spin" />
              <span className="text-xs text-slate-500">AI CFO is analyzing...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-white/20">
        <div className="flex items-center gap-2 glass-card p-2 !rounded-xl">
          <Bot className="w-4 h-4 text-emerald-500 ml-1 flex-shrink-0" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the AI CFO anything..."
            className="flex-1 bg-transparent text-sm outline-none placeholder-slate-400 text-slate-700"
          />
          <motion.button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white disabled:opacity-40"
            whileTap={{ scale: 0.95 }}
          >
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
        <p className="text-[10px] text-slate-400 mt-1.5 text-center">
          Powered by Gemini • Tool-calling enabled
        </p>
      </div>
    </div>
  );
}
