import React, { useState, useEffect } from 'react';
import { Settings, BarChart3, Database, Info, RefreshCw, Clock, LayoutDashboard } from 'lucide-react';
import { cn } from '../lib/utils';
import ConfigPanel from './ConfigPanel';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'realtime' | 'history';
  onTabChange: (tab: 'realtime' | 'history') => void;
}

export default function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sidebarWidth, setSidebarWidth] = useState(200);
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = Math.max(80, Math.min(400, e.clientX));
      setSidebarWidth(newWidth);
    };

    const stopResizing = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopResizing);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing]);

  return (
    <div className={cn(
      "flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden",
      isResizing && "cursor-col-resize select-none"
    )}>
      {/* Top Bar */}
      <header className="h-16 bg-slate-900 text-white px-8 flex items-center justify-between shrink-0 z-50">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-1.5 rounded-lg">
            <Database className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-black text-xl tracking-tight">大豆进口盘面榨利实时监控系统</h1>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-slate-400 font-mono text-sm">
            <Clock className="w-4 h-4" />
            <span>当前时间: {currentTime.toLocaleString()}</span>
          </div>
          
          <button 
            onClick={() => setIsConfigOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-bold transition-all border border-slate-700"
          >
            <Settings className="w-4 h-4" />
            <span>⚙ 参数与合约配置</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside 
          style={{ width: sidebarWidth }}
          className={cn(
            "bg-white border-r border-slate-200 flex flex-col py-8 gap-4 shrink-0 relative transition-all duration-75",
            sidebarWidth < 120 ? "items-center" : "px-4"
          )}
        >
          <button
            onClick={() => onTabChange('realtime')}
            className={cn(
              "p-3 rounded-2xl transition-all duration-300 group relative flex items-center gap-3",
              activeTab === 'realtime' 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600",
              sidebarWidth < 120 ? "justify-center" : "w-full"
            )}
          >
            <RefreshCw className={cn("w-6 h-6 shrink-0", activeTab === 'realtime' && "animate-spin-slow")} />
            {sidebarWidth >= 120 && <span className="font-bold text-sm whitespace-nowrap">实时监控</span>}
            {sidebarWidth < 120 && (
              <span className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">实时监控</span>
            )}
          </button>

          <button
            onClick={() => onTabChange('history')}
            className={cn(
              "p-3 rounded-2xl transition-all duration-300 group relative flex items-center gap-3",
              activeTab === 'history' 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600",
              sidebarWidth < 120 ? "justify-center" : "w-full"
            )}
          >
            <BarChart3 className="w-6 h-6 shrink-0" />
            {sidebarWidth >= 120 && <span className="font-bold text-sm whitespace-nowrap">历史分析</span>}
            {sidebarWidth < 120 && (
              <span className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">历史分析</span>
            )}
          </button>

          {/* Resize Handle */}
          <div 
            onMouseDown={startResizing}
            className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-400/30 transition-colors group"
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-slate-200 rounded-full group-hover:bg-blue-400" />
          </div>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-slate-50 flex flex-col">
          <div className="p-8 max-w-[1600px] mx-auto flex-1 w-full">
            {children}
          </div>
          
          {/* Disclaimer Footer */}
          <footer className="py-6 px-8 text-center text-xs text-slate-400 border-t border-slate-200 bg-slate-50 shrink-0">
            <p>免责声明：本系统提供的所有行情数据、榨利计算结果及图表分析仅供内部参考，不构成任何实质性的投资、交易或现货买卖建议。受限于外部数据源，系统行情可能存在延迟或误差。实际交易请以交易所官方发布数据为准，用户基于本系统数据作出的任何决策风险及产生的盈亏由用户自行承担。</p>
          </footer>
        </main>
      </div>

      {/* Config Drawer */}
      <AnimatePresence>
        {isConfigOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConfigOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-[600px] bg-white shadow-2xl z-[70] overflow-auto"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="text-xl font-bold text-slate-800">参数与合约配置</h3>
                <button 
                  onClick={() => setIsConfigOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-all"
                >
                  <RefreshCw className="w-5 h-5 rotate-45" />
                </button>
              </div>
              <div className="p-8">
                <ConfigPanel />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
