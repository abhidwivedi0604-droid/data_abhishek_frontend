import React from 'react';
import { useData } from '../../context/DataContext';
import { 
  Upload, Eye, Brain, Sparkles, Wand2, BarChart3, 
  FlaskConical, CheckCircle2, Sliders, Cpu, Play, 
  LineChart, HelpCircle, FileText 
} from 'lucide-react';

export const STAGES = [
  { key: 'upload', label: 'Upload Data', icon: Upload },
  { key: 'understanding', label: 'Understanding', icon: Brain },
  { key: 'preview', label: 'Data Preview', icon: Eye },
  { key: 'cleaning', label: 'Cleaning', icon: Sparkles },
  { key: 'transformation', label: 'Transform', icon: Wand2 },
  { key: 'eda', label: 'EDA', icon: BarChart3 },
  { key: 'hypothesis_lab', label: 'Hypothesis Lab', icon: FlaskConical },
  { key: 'hypothesis_testing', label: 'Hypo Testing', icon: CheckCircle2 },
  { key: 'feature_selection', label: 'Features', icon: Sliders },
  { key: 'model_selection', label: 'Model Select', icon: Cpu },
  { key: 'model_training', label: 'Training', icon: Play },
  { key: 'model_evaluation', label: 'Evaluation', icon: LineChart },
  { key: 'explainability', label: 'Explainable AI', icon: HelpCircle },
  { key: 'reports', label: 'Final Report', icon: FileText },
];

export const WorkflowStepper = () => {
  const { activeStage, navigateToStage, currentDataset } = useData();

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 overflow-x-auto shadow-sm">
      <div className="flex items-center min-w-max space-x-1.5">
        {STAGES.map((s, idx) => {
          const Icon = s.icon;
          const isActive = activeStage === s.key;
          const isDisabled = !currentDataset && s.key !== 'upload';

          return (
            <React.Fragment key={s.key}>
              <button
                disabled={isDisabled}
                onClick={() => navigateToStage(s.key)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm ring-1 ring-teal-500'
                    : isDisabled
                    ? 'opacity-40 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{s.label}</span>
              </button>
              {idx < STAGES.length - 1 && (
                <span className="text-slate-300 dark:text-slate-700 text-xs select-none">→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
