/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar, 
  FileText, 
  Settings,
  Sun, 
  Moon,
  Menu,
  X,
  Database,
  LogOut
} from 'lucide-react';

export type SidebarTab = 'dashboard' | 'students' | 'records' | 'meetings' | 'report' | 'settings';

interface SidebarProps {
  currentTab: SidebarTab;
  setCurrentTab: (tab: SidebarTab) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  schoolName: string;
  isOpen: boolean; // mobile drawer state
  setIsOpen: (open: boolean) => void;
  teacherName?: string;
  teacherNip?: string;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  darkMode,
  setDarkMode,
  schoolName,
  isOpen,
  setIsOpen,
  teacherName = '',
  teacherNip = '',
  onLogout
}) => {
  const menuItems = [
    { id: 'dashboard' as SidebarTab, label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'students' as SidebarTab, label: 'Data Murid', icon: <Users className="w-5 h-5" /> },
    { id: 'records' as SidebarTab, label: 'Catatan Perkembangan', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'meetings' as SidebarTab, label: 'Rekap Pertemuan', icon: <Calendar className="w-5 h-5" /> },
    { id: 'report' as SidebarTab, label: 'Laporan Akhir', icon: <FileText className="w-5 h-5" /> },
    { id: 'settings' as SidebarTab, label: 'Pengaturan & Backup', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Mobile Header bar */}
      <header className="lg:hidden w-full h-16 glass-panel fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 transition-colors no-print">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-md overflow-hidden border border-slate-200/50">
            <img 
              src="https://i.ibb.co.com/TxBMd74H/X0-RS7-Qmz-400x400.jpg" 
              alt="Logo SMANTIB" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-display font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            WaliCare
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onLogout && teacherName && (
            <button
              onClick={onLogout}
              className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-605 dark:text-rose-400 transition-colors cursor-pointer mr-1"
              title="Keluar Sesi"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="Ganti Tema"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-700" />}
          </button>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar background overlay on mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 no-print"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar (Floating Panel on Desktop) */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 m-4 rounded-2xl glass-panel flex flex-col z-40 transition-all duration-300 no-print
        lg:translate-x-0 lg:flex lg:h-[calc(100vh-32px)]
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-80 lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="p-6 flex items-center gap-3 border-b border-white/10">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center shadow-md animate-pulse-slow overflow-hidden border border-slate-200/50 dark:border-white/10">
            <img 
              src="https://i.ibb.co.com/TxBMd74H/X0-RS7-Qmz-400x400.jpg" 
              alt="Logo SMANTIB" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl tracking-tight text-slate-800 dark:text-white">
              WaliCare
            </h1>
            <p className="text-[10px] font-mono tracking-wider text-slate-500 dark:text-slate-400 uppercase">
              REKAP & LAPORAN
            </p>
          </div>
        </div>

        {/* User Profile Card & Logout block (Highly request-aligned) */}
        {teacherName && (
          <div className="px-4 pt-4">
            <div className="p-3.5 rounded-xl bg-primary/5 dark:bg-white/5 border border-primary/10 dark:border-white/5 space-y-2">
              <div className="flex items-center justify-between gap-1">
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] font-bold text-primary dark:text-accent uppercase tracking-wider block leading-none mb-1">
                    Guru Wali Aktif
                  </span>
                  <h3 className="text-xs font-black text-slate-800 dark:text-white truncate" title={teacherName}>
                    {teacherName}
                  </h3>
                  <p className="text-[9px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5" title={teacherNip}>
                    NIP. {teacherNip && teacherNip !== '-' ? teacherNip : 'Tidak Ada'}
                  </p>
                </div>

                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-550 dark:text-rose-400 transition-colors cursor-pointer flex-shrink-0"
                    title="Keluar Sesi Guru"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* School Info Shortcard */}
        <div className="px-6 py-4 mx-4 mt-3 rounded-xl bg-slate-500/5 dark:bg-white/5 border border-slate-350/10">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Sekolah Terpilih
          </p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate" title={schoolName}>
            {schoolName || 'SMA Negeri ITB'}
          </p>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            Tahun Ajaran 2025/2026
          </span>
        </div>

        {/* Sidebar Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map(item => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer
                  ${isActive 
                    ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-primary/20 scale-[1.02]' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <div className={`transition-transform duration-200 ${isActive ? 'scale-110' : 'opacity-82'}`}>
                  {item.icon}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Theme Settings & Footer Panel */}
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between px-2 bg-slate-100/40 dark:bg-white/5 p-2 rounded-xl border border-white/5">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-2">
              {darkMode ? <Moon className="w-4 h-4 text-purple-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              {darkMode ? 'Mode Gelap' : 'Mode Terang'}
            </span>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 bg-slate-300 dark:bg-slate-700"
              role="switch"
              aria-checked={darkMode}
            >
              <span
                aria-hidden="true"
                className={`
                  pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                  ${darkMode ? 'translate-x-5' : 'translate-x-0'}
                `}
              />
            </button>
          </div>

          <div className="text-center">
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
              Versi 1.1.0 • TA 2025/2026
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
