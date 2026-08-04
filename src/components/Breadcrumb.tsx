import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';

interface BreadcrumbProps {
  paths: { label: string; view?: string }[];
  onNavigate: (view: string) => void;
  title?: string;
  subtitle?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  paths,
  onNavigate,
  title,
  subtitle,
}) => {
  return (
    <div className="mb-6">
      {/* Top Breadcrumb row with back button */}
      <div className="flex items-center space-x-2 text-sm text-slate-500 font-medium">
        <button
          id="breadcrumb-back-btn"
          onClick={() => {
            if (paths.length > 1 && paths[paths.length - 2].view) {
              onNavigate(paths[paths.length - 2].view!);
            } else {
              onNavigate('home');
            }
          }}
          className="p-1 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 flex items-center cursor-pointer"
          title="返回"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">返回</span>
        </button>

        <span className="text-slate-300">/</span>

        <button
          id="breadcrumb-home-btn"
          onClick={() => onNavigate('home')}
          className="p-1 hover:bg-slate-100 rounded-lg text-slate-600 flex items-center cursor-pointer"
        >
          <Home className="w-4 h-4" />
        </button>

        {paths.map((p, idx) => (
          <React.Fragment key={idx}>
            <span className="text-slate-300">/</span>
            {p.view ? (
              <button
                onClick={() => onNavigate(p.view!)}
                className="hover:text-emerald-600 transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ) : (
              <span className="text-slate-800 font-semibold">{p.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Page Title with Green Underline accent matching screenshots */}
      {title && (
        <div className="mt-4 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            {title}
          </h1>
          <div className="w-12 h-1 bg-emerald-500 rounded-full mx-auto mt-2"></div>
          {subtitle && (
            <p className="text-sm text-slate-500 mt-2 max-w-xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
