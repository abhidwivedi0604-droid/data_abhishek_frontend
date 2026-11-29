import React from 'react';
import { useData } from '../../context/DataContext';
import { STAGES } from './WorkflowStepper';
import { Database, PlusCircle } from 'lucide-react';

export const Sidebar = () => {
  const { activeStage, navigateToStage, currentDataset } = useData();

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between h-[calc(100vh-3.5rem)] sticky top-14 select-none shrink-0">
      <div className="p-4 overflow-y-auto">
        {/* Upload Action */}
        <button
          onClick={() => navigateToStage('upload')}
          className="w-full mb-4 flex items-center justify-center space-x-2 px-3 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Upload or Switch Dataset</span>
        </button>

        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-2">
          Data Science Lifecycle
        </div>

        <nav className="space-y-1">
          {STAGES.map((s) => {
            const Icon = s.icon;
            const isActive = activeStage === s.key;
            const isDisabled = !currentDataset && s.key !== 'upload';

            return (
              <button
                key={s.key}
                disabled={isDisabled}
                onClick={() => navigateToStage(s.key)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-all text-left ${
                  isActive
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold border-l-3 border-teal-600'
                    : isDisabled
                    ? 'opacity-40 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />
                <span className="truncate">{s.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-[11px] text-slate-500">
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="font-semibold text-slate-700 dark:text-slate-300">FastAPI & SciPy Core</span>
        </div>
        <div className="text-[10px] text-slate-400">
          Leakage-Free Validation & Mathematical Rigor
        </div>
      </div>
    </aside>
  );
};
