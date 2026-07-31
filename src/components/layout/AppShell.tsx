'use client'
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, TableProperties, Database, ShieldCheck, 
  LineChart, Workflow, Landmark, PieChart, Calculator, 
  Bot, FileText, Bell, Search, Menu
} from 'lucide-react';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: TableProperties, label: 'Canvas', id: 'canvas' },
  { icon: Database, label: 'Data', id: 'data' },
  { icon: ShieldCheck, label: 'Audit', id: 'audit' },
  { icon: LineChart, label: 'Analytics', id: 'analytics' },
  { icon: Workflow, label: 'Simulation', id: 'simulation' },
  { icon: Landmark, label: 'Treasury', id: 'treasury' },
  { icon: PieChart, label: 'Valuation', id: 'valuation' },
  { icon: Calculator, label: 'Calculators', id: 'calculators' },
  { icon: Bot, label: 'AI CFO', id: 'ai' },
  { icon: FileText, label: 'Reports', id: 'reports' }
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-900 text-slate-100 font-sans">
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="glass-sidebar flex flex-col h-full border-r border-white/10 z-20 relative bg-white/5 backdrop-blur-xl"
      >
        <div className="flex items-center justify-between p-6 h-20">
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="font-bold text-xl tracking-wider holographic-text bg-gradient-to-r from-emerald-400 via-azure-400 to-emerald-400 bg-clip-text text-transparent bg-300% animate-gradient"
              >
                OMNI-LEDGER
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto overflow-x-hidden scrollbar-hide py-4">
          {NAV_ITEMS.map((item) => (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center p-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <item.icon size={20} className={isSidebarOpen ? 'mr-4' : 'mx-auto'} />
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-medium text-sm whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </nav>
      </motion.aside>

      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        <header className="glass-toolbar h-20 border-b border-white/10 flex items-center justify-between px-8 z-10 bg-white/5 backdrop-blur-md">
          <div className="flex items-center bg-white/5 rounded-full px-4 py-2 border border-white/10 w-96 hover:bg-white/10 transition-colors focus-within:border-azure-500/50">
            <Search size={16} className="text-slate-400 mr-2" />
            <input 
              type="text" 
              placeholder="Search commands, data, insights (Cmd+K)" 
              className="bg-transparent border-none outline-none text-sm text-slate-200 w-full placeholder:text-slate-500"
            />
          </div>
          
          <div className="flex items-center space-x-6">
            <motion.button whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }} className="relative p-2 rounded-full hover:bg-white/10 text-slate-300">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
            </motion.button>
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center space-x-3 bg-white/5 p-1 pr-4 rounded-full border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-400 to-azure-500 flex items-center justify-center text-sm font-bold text-slate-900 shadow-lg">
                JD
              </div>
              <span className="text-sm font-medium text-slate-200">Jane Doe</span>
            </motion.div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto p-8 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-azure-900/10 via-slate-900 to-emerald-900/10 pointer-events-none -z-10" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none -z-10" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
