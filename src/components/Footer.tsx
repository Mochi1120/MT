import React from 'react';
import { Home } from 'lucide-react';

interface FooterProps {
  onNavigateHome: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateHome }) => {
  return (
    <footer className="mt-16 pb-12 border-t border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 pt-8 text-center">
        <button
          id="footer-home-btn"
          onClick={onNavigateHome}
          className="inline-flex items-center space-x-1.5 text-slate-600 hover:text-emerald-600 font-semibold text-sm px-4 py-2 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all cursor-pointer shadow-2xs"
        >
          <Home className="w-4 h-4 text-emerald-600" />
          <span>家 (HOME)</span>
        </button>
        <div className="mt-6 text-xs text-slate-400">
          M-T 日本麻將對局戰績與數據分析 APP © 2026. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
