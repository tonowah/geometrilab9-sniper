import React, { useState } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { AppSection, UserSession } from '../types';

interface TopBarProps {
  session: UserSession;
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onLogout: () => void;
}

interface NavItem {
  id: AppSection;
  label: string;
}

const BASE_NAV_ITEMS: NavItem[] = [
  { id: 'apersepsi', label: 'Apersepsi' },
  { id: 'asesmen-awal', label: 'Asesmen Awal' },
  { id: 'materi', label: 'Materi' },
  { id: 'simulasi-3d', label: 'Simulasi 3D' },
  { id: 'kuis', label: 'Kuis' },
  { id: 'asesmen-akhir', label: 'Asesmen & Refleksi' },
];

export const TopBar: React.FC<TopBarProps> = ({
  session,
  activeSection,
  onSelectSection,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavItem[] =
    session.role === 'teacher'
      ? [...BASE_NAV_ITEMS, { id: 'database-guru', label: 'Database Guru' }]
      : BASE_NAV_ITEMS;

  const userSummary =
    session.role === 'student'
      ? `${session.nama} · ${session.kelas}`
      : 'Guru Matematika';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectSection('apersepsi')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          GeometriLab 9
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-blue-700 text-blue-700 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Logout) + User indicator */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline-block text-xs text-slate-500 max-w-[180px] truncate">
            {userSummary}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          <div className="pb-2 mb-2 border-b border-slate-100 text-xs text-slate-500">
            Masuk sebagai: <strong className="text-slate-800">{userSummary}</strong>
          </div>
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
