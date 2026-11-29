import React from 'react';
import { useData } from '../../context/DataContext';
import { Database, Sun, Moon, Sparkles, RefreshCw, Layers } from 'lucide-react';

export const Navbar = () => {
  const { currentDataset, theme, toggleTheme, copilotOpen, setCopilotOpen, navigateToStage } = useData();

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Brand */}
      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigateToStage('upload')}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white font-black shadow-md shadow-teal-500/20">
          DS
        </div>
        <div>
          <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            DataSense AI
          </span>
          <span className="hidden sm:inline-block ml-2 px-1.5 py-0.5 text-[10px] font-semibold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 rounded border border-teal-200 dark:border-teal-800">
            Enterprise Studio
          </span>
        </div>
      </div>

      {/* Dataset quick badge */}
      {currentDataset ? (
        <div className="hidden md:flex items-center space-x-2 text-xs bg-slate-100 dark:bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
          <Database className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span className="font-semibold text-slate-800 dark:text-slate-200 max-w-[180px] truncate">
            {currentDataset.name}
          </span>
          <span className="text-slate-400">|</span>
          <span className="text-slate-600 dark:text-slate-400">
            {currentDataset.total_rows || currentDataset.rows} rows × {currentDataset.total_columns || currentDataset.columns_count} cols
          </span>
          <button
            onClick={() => navigateToStage('upload')}
            className="ml-1 text-teal-600 hover:text-teal-700 font-semibold underline text-[11px]"
          >
            Switch
          </button>
        </div>
      ) : (
        <div className="text-xs text-slate-400 italic hidden md:block">
          No dataset loaded yet
        </div>
      )}

      {/* Right controls */}
      <div className="flex items-center space-x-2.5">
        {/* Copilot Button */}
        <button
          onClick={() => setCopilotOpen(!copilotOpen)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            copilotOpen
              ? 'bg-teal-600 text-white shadow-sm ring-2 ring-teal-500/30'
              : 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 border border-teal-200 dark:border-teal-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Copilot</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>
      </div>
    </header>
  );
};
