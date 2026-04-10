import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Login } from '@/components/Login';
import { Dashboard } from '@/components/Dashboard';
import { LeadGenerator } from '@/components/LeadGenerator';
import { CRMPipeline } from '@/components/CRMPipeline';
import { OutreachWriter } from '@/components/OutreachWriter';
import { ContentEngine } from '@/components/ContentEngine';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { logout } from '@/lib/firebase';
import { 
  LayoutDashboard, 
  UserPlus, 
  Kanban, 
  PenTool, 
  LogOut, 
  Menu, 
  X,
  Zap,
  Bell,
  Settings,
  Target,
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'generator', label: 'Lead Generator', icon: UserPlus },
    { id: 'pipeline', label: 'CRM Pipeline', icon: Kanban },
    { id: 'content', label: 'Content Engine', icon: MessageSquare },
    { id: 'outreach', label: 'Outreach Writer', icon: PenTool },
    { id: 'campaigns', label: 'Campaigns', icon: Target },
  ];

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden font-sans">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className={cn(
          "relative flex flex-col border-r border-white/5 bg-[#0a0a0a] transition-all duration-300 ease-in-out z-50",
          !isSidebarOpen && "items-center"
        )}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          {isSidebarOpen && (
            <motion.span 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60"
            >
              LeadForge
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                activeTab === item.id 
                  ? "bg-white/10 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]" 
                  : "text-white/40 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-colors",
                activeTab === item.id ? "text-blue-400" : "group-hover:text-white/80"
              )} />
              {isSidebarOpen && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
              {activeTab === item.id && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-2">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center gap-3 px-4 py-3 text-white/40 hover:text-white transition-colors rounded-xl"
          >
            {isSidebarOpen ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
            {isSidebarOpen && <span className="font-medium">Collapse</span>}
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400/60 hover:text-red-400 hover:bg-red-400/5 transition-all rounded-xl"
          >
            <LogOut className="w-5 h-5" />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#050505] relative">
        {/* Header */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold text-white">
              {navItems.find(i => i.id === activeTab)?.label}
            </h2>
            <p className="text-xs text-white/40">Anteratic Solutions Agency Portal</p>
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-white/40 hover:text-white relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#050505]" />
            </Button>
            <Button variant="ghost" size="icon" className="text-white/40 hover:text-white">
              <Settings className="w-5 h-5" />
            </Button>
            <div className="h-8 w-[1px] bg-white/10 mx-2" />
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-sm font-medium text-white">{user.displayName}</span>
                <span className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">Pro Plan</span>
              </div>
              <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                alt="Profile" 
                className="w-10 h-10 rounded-xl border border-white/10"
              />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-7xl mx-auto w-full"
            >
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'generator' && <LeadGenerator />}
              {activeTab === 'pipeline' && <CRMPipeline />}
              {activeTab === 'content' && <ContentEngine />}
              {activeTab === 'outreach' && <OutreachWriter />}
              {activeTab === 'campaigns' && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Target className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold">Campaign Manager</h3>
                  <p className="text-white/40 max-w-md">
                    Automated marketing campaigns are coming soon. You'll be able to sequence outreach across multiple channels.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
