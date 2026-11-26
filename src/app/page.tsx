'use client';

import { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Box,
  Database,
  ShieldCheck,
  BarChart3,
  Cpu,
  TrendingUp,
  Landmark,
  Calculator,
  Bot,
  FileText,
  Menu,
  X,
  Search,
  Bell,
  ChevronRight,
  Zap,
  Globe,
  Users,
  History,
  Sliders,
  Sparkles,
  Lock,
  CalendarClock,
  FileCheck,
  Banknote,
  GitBranch,
  Brain,
  KeyRound,
  FolderLock,
  ShieldAlert,
  Share2,
  Coins,
  FileSpreadsheet,
  Building,
  Building2,
  Leaf,
  Radar,
  Camera,
  Tv2,
  Activity,
  Briefcase,
} from 'lucide-react';

// Dynamic imports for heavy components (SSR disabled)
const ChronosTimeTravel = dynamic(
  () => import('@/components/chronos/ChronosTimeTravel'),
  { ssr: false }
);
const GovernanceConsole = dynamic(
  () => import('@/components/governance/GovernanceConsole'),
  { ssr: false }
);
const AskLedger = dynamic(
  () => import('@/components/semantic/AskLedger'),
  { ssr: false }
);
const ControlsTower = dynamic(
  () => import('@/components/controls/ControlsTower'),
  { ssr: false }
);
const CloseCockpit = dynamic(
  () => import('@/components/close/CloseCockpit'),
  { ssr: false }
);
const RevenueStudio = dynamic(
  () => import('@/components/revenue/RevenueStudio'),
  { ssr: false }
);
const WorkingCapitalAutopilot = dynamic(
  () => import('@/components/workingcapital/WorkingCapitalAutopilot'),
  { ssr: false }
);
const ScenarioBranchView = dynamic(
  () => import('@/components/scenarios/ScenarioBranchView'),
  { ssr: false }
);
const CausalWhyPanel = dynamic(
  () => import('@/components/causal/CausalWhyPanel'),
  { ssr: false }
);
const VeritasStudio = dynamic(
  () => import('@/components/zkp/VeritasStudio'),
  { ssr: false }
);
const VaultRoomView = dynamic(
  () => import('@/components/dataroom/VaultRoomView'),
  { ssr: false }
);
const CovenantGuardianView = dynamic(
  () => import('@/components/covenants/CovenantGuardianView'),
  { ssr: false }
);
const RiskGraphView = dynamic(
  () => import('@/components/counterparty/RiskGraphView'),
  { ssr: false }
);
const FXHedgeView = dynamic(
  () => import('@/components/fx/FXHedgeView'),
  { ssr: false }
);
const LivingBudgetView = dynamic(
  () => import('@/components/planning/LivingBudgetView'),
  { ssr: false }
);
const SovereignEdgeConsole = dynamic(
  () => import('@/components/sovereignty/SovereignEdgeConsole'),
  { ssr: false }
);
const ConsolidationStudioView = dynamic(
  () => import('@/components/consolidation/ConsolidationStudioView'),
  { ssr: false }
);
const LeaseAssetView = dynamic(
  () => import('@/components/leases/LeaseAssetView'),
  { ssr: false }
);
const WorkforcePlanningView = dynamic(
  () => import('@/components/workforce/WorkforcePlanningView'),
  { ssr: false }
);
const CarbonLedgerView = dynamic(
  () => import('@/components/esg/CarbonLedgerView'),
  { ssr: false }
);
const RegulatoryRadarView = dynamic(
  () => import('@/components/regulatory/RegulatoryRadarView'),
  { ssr: false }
);
const CaptureAnywhereView = dynamic(
  () => import('@/components/capture/CaptureAnywhereView'),
  { ssr: false }
);
const BoardroomView = dynamic(
  () => import('@/components/boardroom/BoardroomView'),
  { ssr: false }
);
const PeerPulseView = dynamic(
  () => import('@/components/benchmarks/PeerPulseView'),
  { ssr: false }
);
const SpatialCanvas = dynamic(
  () => import('@/components/canvas/SpatialCanvas'),
  { ssr: false, loading: () => <CanvasLoader /> }
);
const DropzoneEngine = dynamic(
  () => import('@/components/ingestion/DropzoneEngine'),
  { ssr: false }
);
const DataGrid = dynamic(
  () => import('@/components/ingestion/DataGrid'),
  { ssr: false }
);
const ThreeWayMatch = dynamic(
  () => import('@/components/audit/ThreeWayMatch'),
  { ssr: false }
);
const FraudDashboard = dynamic(
  () => import('@/components/audit/FraudDashboard'),
  { ssr: false }
);
const TaxRouter = dynamic(
  () => import('@/components/audit/TaxRouter'),
  { ssr: false }
);
const ClusterViz = dynamic(
  () => import('@/components/analytics/ClusterViz'),
  { ssr: false }
);
const KaplanMeierChart = dynamic(
  () => import('@/components/analytics/KaplanMeierChart'),
  { ssr: false }
);
const WaterfallPnL = dynamic(
  () => import('@/components/analytics/WaterfallPnL'),
  { ssr: false }
);
const LaborVsAI = dynamic(
  () => import('@/components/tokenomics/LaborVsAI'),
  { ssr: false }
);
const MonteCarloFanChart = dynamic(
  () => import('@/components/simulation/MonteCarloFanChart'),
  { ssr: false }
);
const TreasuryDashboard = dynamic(
  () => import('@/components/treasury/TreasuryDashboard'),
  { ssr: false }
);
const EquityWaterfall = dynamic(
  () => import('@/components/valuation/EquityWaterfall'),
  { ssr: false }
);
const DCFModel = dynamic(
  () => import('@/components/valuation/DCFModel'),
  { ssr: false }
);
const CommandPalette = dynamic(
  () => import('@/components/calculators/CommandPalette'),
  { ssr: false }
);
const CalculatorPanel = dynamic(
  () => import('@/components/calculators/CalculatorPanel'),
  { ssr: false }
);
const CFOChat = dynamic(
  () => import('@/components/ai/CFOChat'),
  { ssr: false }
);
const ReportGenerator = dynamic(
  () => import('@/components/reports/ReportGenerator'),
  { ssr: false }
);
const CursorOverlay = dynamic(
  () => import('@/components/collaboration/CursorOverlay'),
  { ssr: false }
);

function CanvasLoader() {
  return (
    <div className="w-full h-full flex items-center justify-center glass-panel">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-emerald-200 border-t-emerald-500 animate-spin" />
        <p className="text-sm text-slate-500 font-medium">Loading 3D Canvas...</p>
      </div>
    </div>
  );
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'canvas', label: '3D Canvas', icon: Box },
  { id: 'data', label: 'Data Engine', icon: Database },
  { id: 'audit', label: 'Audit Suite', icon: ShieldCheck },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'tokenomics', label: 'Tokenomics', icon: Cpu },
  { id: 'simulation', label: 'Simulation', icon: TrendingUp },
  { id: 'treasury', label: 'Treasury', icon: Landmark },
  { id: 'valuation', label: 'Valuation', icon: Globe },
  { id: 'calculators', label: 'Calculators', icon: Calculator },
  { id: 'ai-cfo', label: 'AI CFO', icon: Bot },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'chronos', label: 'Chronos Time-Travel', icon: History },
  { id: 'governance', label: 'AI Governance', icon: Sliders },
  { id: 'ask-ledger', label: 'Ask-Ledger (Semantic)', icon: Sparkles },
  { id: 'controls', label: 'Controls & SoD', icon: Lock },
  { id: 'sovereign', label: 'Sovereign Edge', icon: Globe },
  { id: 'close', label: 'Continuous Close', icon: CalendarClock },
  { id: 'revenue', label: 'Revenue Recognition', icon: FileCheck },
  { id: 'working-capital', label: 'Working Capital Autopilot', icon: Banknote },
  { id: 'scenarios', label: 'Parallel Books (Forks)', icon: GitBranch },
  { id: 'causal', label: 'Causal Why Engine', icon: Brain },
  { id: 'veritas', label: 'ZK Proofs (Veritas)', icon: KeyRound },
  { id: 'dataroom', label: 'Vault Data Room', icon: FolderLock },
  { id: 'covenants', label: 'Covenant & Credit Guardian', icon: ShieldAlert },
  { id: 'counterparty', label: 'Counterparty Risk Graph', icon: Share2 },
  { id: 'fx-hedge', label: 'FX Exposure & Hedging', icon: Coins },
  { id: 'living-budget', label: 'Living Budget & Forecast', icon: FileSpreadsheet },
  { id: 'consolidation', label: 'Multi-GAAP Consolidation', icon: Building },
  { id: 'leases', label: 'Lease & Asset Lifecycle', icon: Building2 },
  { id: 'workforce', label: 'Workforce & Headcount Plan', icon: Briefcase },
  { id: 'esg-carbon', label: 'ESG & Carbon Ledger', icon: Leaf },
  { id: 'regulatory-radar', label: 'Regulatory Change Radar', icon: Radar },
  { id: 'capture', label: 'Capture Anywhere Intake', icon: Camera },
  { id: 'boardroom', label: 'Boardroom Mode', icon: Tv2 },
  { id: 'peer-pulse', label: 'Peer Pulse Benchmarks', icon: Activity },
];

const dashboardMetrics = [
  { label: 'Monthly Recurring Revenue', value: '$2.4M', change: '+12.3%', type: 'emerald' as const },
  { label: 'Burn Rate', value: '$890K', change: '-5.1%', type: 'coral' as const },
  { label: 'AI Compute Cost', value: '$34.2K', change: '+8.7%', type: 'azure' as const },
  { label: 'Treasury Yield', value: '5.12%', change: '+0.3%', type: 'gold' as const },
];

export default function HomePage() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cmd+K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleNavClick = useCallback((id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  }, []);

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView onNavigate={handleNavClick} />;
      case 'canvas':
        return (
          <div className="h-full relative">
            <SpatialCanvas />
            <CursorOverlay />
          </div>
        );
      case 'data':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Omni-Ingestion Engine" subtitle="10-format bulk data pipeline with in-browser Python processing" />
            <DropzoneEngine />
            <DataGrid />
          </div>
        );
      case 'audit':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="CA Audit & Fraud Suite" subtitle="Algorithmic three-way matching, ML fraud detection, and tax compliance" />
            <ThreeWayMatch />
            <FraudDashboard />
            <TaxRouter />
          </div>
        );
      case 'analytics':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Business Analytics" subtitle="Predictive cohort physics, customer clustering, and P&L analysis" />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <ClusterViz />
              <KaplanMeierChart />
            </div>
            <WaterfallPnL />
          </div>
        );
      case 'tokenomics':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="AI Tokenomics & Compute Arbitrage" subtitle="Human labor vs. AI compute unit economics and margin analysis" />
            <LaborVsAI />
          </div>
        );
      case 'simulation':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Monte Carlo Engine" subtitle="Stochastic cash-flow forecasting with 10,000 GBM simulations" />
            <MonteCarloFanChart />
          </div>
        );
      case 'treasury':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Treasury & Capital Allocator" subtitle="Bellman DP solver with fractional knapsack yield optimization" />
            <TreasuryDashboard />
          </div>
        );
      case 'valuation':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Valuation & Cap Table" subtitle="DCF, DuPont, LBO, and equity liquidation waterfall" />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <DCFModel />
              <EquityWaterfall />
            </div>
          </div>
        );
      case 'calculators':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="300+ Financial Calculators" subtitle="DAG-based formula engine with instant recomputation" />
            <CalculatorPanel />
          </div>
        );
      case 'ai-cfo':
        return (
          <div className="h-full">
            <CFOChat />
          </div>
        );
      case 'reports':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="SEC-Grade Report Compiler" subtitle="Automated institutional investment memo generation" />
            <ReportGenerator />
          </div>
        );
      case 'chronos':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Chronos Bitemporal Time-Travel Ledger" subtitle="Dual-axis inspection: What occurred then vs. What was known then" />
            <ChronosTimeTravel />
          </div>
        );
      case 'governance':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="AI Flight Recorder & Governance" subtitle="Autonomy dials, dual-model quarantined reader, and black-box replay" />
            <GovernanceConsole />
          </div>
        );
      case 'ask-ledger':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Ask-Ledger & Semantic Metrics Layer" subtitle="Metrics-as-code query compiler with zero SQL hallucination" />
            <AskLedger />
          </div>
        );
      case 'controls':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Continuous Controls & SoD Guardian" subtitle="100% population policy testing and AI toxic combination simulation" />
            <ControlsTower />
          </div>
        );
      case 'sovereign':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Sovereign Edge & Extension Fabric" subtitle="Jurisdictional data passports, WASM capability sandboxes, and local-first encryption" />
            <SovereignEdgeConsole />
          </div>
        );
      case 'close':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Continuous Close Orchestrator" subtitle="Automated nightly accruals, DAG dependency critical path, and period lockdown" />
            <CloseCockpit />
          </div>
        );
      case 'revenue':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Revenue Recognition Studio" subtitle="ASC 606 / IFRS 15 5-step contract model, relative SSP allocation, and modification advisor" />
            <RevenueStudio />
          </div>
        );
      case 'working-capital':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Working-Capital Autopilot" subtitle="Early-payment implied yield arbitrage vs. Treasury rates and predictive AR collections" />
            <WorkingCapitalAutopilot />
          </div>
        );
      case 'scenarios':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Ledger Forks & Scenario Branches" subtitle="Copy-on-write branching, structured interventions, and zero re-keying promotion to plan" />
            <ScenarioBranchView />
          </div>
        );
      case 'causal':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Causal 'Why' Engine" subtitle="Evidence-graded variance attribution with statistical refutation testing" />
            <CausalWhyPanel />
          </div>
        );
      case 'veritas':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Zero-Knowledge Financial Proofs (Veritas)" subtitle="Prove solvency, ARR thresholds, and covenant metrics without leaking ledger rows" />
            <VeritasStudio />
          </div>
        );
      case 'dataroom':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Selective-Disclosure Data Room" subtitle="Live virtual data room with dynamic pseudonymisation and invisible canary watermarks" />
            <VaultRoomView />
          </div>
        );
      case 'covenants':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Covenant & Credit Guardian" subtitle="Executable debt agreements, headroom forecasting, breach probability distributions, and cure planning" />
            <CovenantGuardianView />
          </div>
        );
      case 'counterparty':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Counterparty Risk Graph" subtitle="Entity resolution, shared employee-vendor account detection, and BEC wire diversion defense" />
            <RiskGraphView />
          </div>
        );
      case 'fx-hedge':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="FX Exposure & Hedge Accounting" subtitle="IFRS 9 / ASC 815 dollar-offset testing, natural currency netting, and OCI cash flow reserve" />
            <FXHedgeView />
          </div>
        );
      case 'living-budget':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Living Budget & Rolling Forecast" subtitle="Driver-based 3-statement DAG, forecast tournament leaderboard, and 80% conformal intervals" />
            <LivingBudgetView />
          </div>
        );
      case 'consolidation':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Multi-GAAP Consolidation Studio" subtitle="US GAAP, IFRS & Ind AS cross-border consolidation, CTA reserve, and elimination journals" />
            <ConsolidationStudioView />
          </div>
        );
      case 'leases':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Lease & Asset Lifecycle Management" subtitle="ASC 842 / IFRS 16 ROU asset amortization, lease remeasurement, and Indian Companies Act dual depreciation" />
            <LeaseAssetView />
          </div>
        );
      case 'workforce':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Workforce & Position Planning" subtitle="Position control, fully-loaded multipliers, stock-based compensation (SBC), and AI labor leverage" />
            <WorkforcePlanningView />
          </div>
        );
      case 'esg-carbon':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="ESG & Carbon Ledger" subtitle="Dual financial-carbon journal pairing, GHG Protocol Scopes 1/2/3, spend-to-activity progression, and CSRD attestation" />
            <CarbonLedgerView />
          </div>
        );
      case 'regulatory-radar':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Regulatory Change Radar" subtitle="Global gazette monitor, bitemporal impact replay, and parallel book shadow mode" />
            <RegulatoryRadarView />
          </div>
        );
      case 'capture':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Capture Anywhere Intake Pipeline" subtitle="Mobile camera, WhatsApp/UPI feeds, pixel-provenance bounding box overlay, and pHash duplicate defense" />
            <CaptureAnywhereView />
          </div>
        );
      case 'boardroom':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Boardroom Mode: Meeting-to-Ledger" subtitle="Real-time speech claim cross-examination, contradiction gate, and ratified scenario-linked resolutions" />
            <BoardroomView />
          </div>
        );
      case 'peer-pulse':
        return (
          <div className="space-y-6 p-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
            <SectionHeader title="Peer Pulse: Federated Private Benchmarks" subtitle="Secure Multi-Party Aggregation (SecAgg), (ε, δ)-differential privacy noise budgeting, and cohort quartiles" />
            <PeerPulseView />
          </div>
        );
      default:
        return <DashboardView onNavigate={handleNavClick} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile menu overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`glass-sidebar flex flex-col h-full z-50 ${
          mobileMenuOpen ? 'fixed left-0 top-0' : 'hidden lg:flex'
        }`}
        animate={{ width: sidebarOpen ? 240 : 72 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-white/20">
          <motion.div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center flex-shrink-0"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Zap className="w-5 h-5 text-white" />
          </motion.div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col min-w-0"
              >
                <span className="font-bold text-sm text-slate-800 truncate">OMNI-LEDGER</span>
                <span className="text-[10px] text-slate-400 font-medium">Financial OS v1.0</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/15 to-emerald-500/5 text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:bg-white/50 hover:text-slate-800'
                }`}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${
                    isActive ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="truncate"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && sidebarOpen && (
                  <ChevronRight className="w-4 h-4 ml-auto text-emerald-500" />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Sidebar toggle */}
        <div className="p-3 border-t border-white/20">
          <motion.button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center py-2 rounded-lg hover:bg-white/40 text-slate-400 transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top toolbar */}
        <header className="glass-toolbar h-16 flex items-center justify-between px-4 lg:px-6 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/40 text-slate-500"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">
                {navItems.find((n) => n.id === activeSection)?.label || 'Dashboard'}
              </h1>
              <div className="flex items-center gap-2">
                <span className="status-dot active" />
                <span className="text-xs text-slate-400">All systems operational</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search shortcut */}
            <motion.button
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/50 border border-white/30 text-slate-400 text-sm hover:bg-white/70 transition-colors"
              whileTap={{ scale: 0.97 }}
            >
              <Search className="w-4 h-4" />
              <span>Search...</span>
              <kbd className="ml-2 px-1.5 py-0.5 rounded bg-white/60 text-[10px] font-mono text-slate-500 border border-slate-200">
                ⌘K
              </kbd>
            </motion.button>

            {/* Notifications */}
            <motion.button
              className="relative p-2 rounded-lg hover:bg-white/40 text-slate-500"
              whileTap={{ scale: 0.95 }}
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-coral-glow" />
            </motion.button>

            {/* AI CFO toggle */}
            <motion.button
              onClick={() => setChatOpen(!chatOpen)}
              className={`p-2 rounded-lg transition-colors ${
                chatOpen
                  ? 'bg-azure-glow/10 text-azure-glow'
                  : 'hover:bg-white/40 text-slate-500'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <Bot className="w-5 h-5" />
            </motion.button>

            {/* User avatar */}
            <motion.div
              className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-azure-glow flex items-center justify-center text-white text-xs font-bold cursor-pointer"
              whileHover={{ scale: 1.1 }}
            >
              <Users className="w-4 h-4" />
            </motion.div>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>

          {/* Floating AI Chat panel */}
          <AnimatePresence>
            {chatOpen && activeSection !== 'ai-cfo' && (
              <motion.div
                initial={{ x: 400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 400, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="absolute right-0 top-0 bottom-0 w-96 z-20 glass-panel-strong border-l border-white/30 shadow-2xl"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/20">
                  <div className="flex items-center gap-2">
                    <Bot className="w-5 h-5 text-azure-glow" />
                    <span className="font-semibold text-sm text-slate-800">AI CFO</span>
                  </div>
                  <button
                    onClick={() => setChatOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/40 text-slate-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-[calc(100%-3.5rem)]">
                  <CFOChat />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Command Palette */}
      <AnimatePresence>
        {commandPaletteOpen && (
          <CommandPalette
            onClose={() => setCommandPaletteOpen(false)}
            onSelect={(calcId: string) => {
              setActiveSection('calculators');
              setCommandPaletteOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Dashboard Overview ──────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-2">
      <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
      <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
    </div>
  );
}

function DashboardView({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
      <SectionHeader
        title="Command Center"
        subtitle="Real-time financial telemetry across all business dimensions"
      />

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {dashboardMetrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            className={`metric-card ${metric.type}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              {metric.label}
            </p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'var(--font-jetbrains)' }}>
                {metric.value}
              </span>
              <span
                className={`text-xs font-semibold ${
                  metric.change.startsWith('+') ? 'text-emerald-600' : 'text-coral-deep'
                }`}
              >
                {metric.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick access cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[
          {
            id: 'canvas',
            title: '3D Data Canvas',
            desc: 'Spatial node-graph with drag-and-drop financial wiring',
            color: 'from-emerald-400 to-teal-500',
            icon: Box,
          },
          {
            id: 'simulation',
            title: 'Monte Carlo Engine',
            desc: '10,000 GBM simulations with correlated macro shocks',
            color: 'from-blue-400 to-indigo-500',
            icon: TrendingUp,
          },
          {
            id: 'audit',
            title: 'Fraud Detection',
            desc: 'Isolation Forest ML with three-way reconciliation',
            color: 'from-rose-400 to-pink-500',
            icon: ShieldCheck,
          },
          {
            id: 'valuation',
            title: 'Valuation Matrix',
            desc: 'DCF, DuPont 5-Step, LBO, and cap table waterfall',
            color: 'from-violet-400 to-purple-500',
            icon: Globe,
          },
          {
            id: 'analytics',
            title: 'Cohort Analytics',
            desc: 'K-Means clustering, Kaplan-Meier churn, P&L waterfall',
            color: 'from-amber-400 to-orange-500',
            icon: BarChart3,
          },
          {
            id: 'ai-cfo',
            title: 'AI CFO Agent',
            desc: 'Gemini-powered autonomous financial advisor',
            color: 'from-cyan-400 to-blue-500',
            icon: Bot,
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              onClick={() => onNavigate(card.id)}
              className="glass-card p-5 text-left group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              whileHover={{ y: -4 }}
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-lg`}
              >
                <Icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-slate-800 group-hover:text-emerald-700 transition-colors">
                {card.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.desc}</p>
              <div className="flex items-center gap-1 mt-3 text-xs font-medium text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Open</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Live status bar */}
      <motion.div
        className="glass-panel p-4 flex flex-wrap items-center gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center gap-2">
          <span className="status-dot active" />
          <span className="text-xs text-slate-500">Pyodide Runtime</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-dot active" />
          <span className="text-xs text-slate-500">WebGL Renderer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-dot active" />
          <span className="text-xs text-slate-500">Monte Carlo Worker</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-dot warning" />
          <span className="text-xs text-slate-500">Yjs Sync (Demo Mode)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="status-dot active" />
          <span className="text-xs text-slate-500">300+ Calculators</span>
        </div>
        <div className="ml-auto text-xs text-slate-400" style={{ fontFamily: 'var(--font-jetbrains)' }}>
          v1.0.0 • <span suppressHydrationWarning>{new Date().toLocaleDateString('en-GB')}</span>
        </div>
      </motion.div>
    </div>
  );
}
