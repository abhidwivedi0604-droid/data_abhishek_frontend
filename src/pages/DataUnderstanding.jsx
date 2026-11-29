import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { profilingApi, aiApi } from '../services/api';
import { 
  Brain, ShieldCheck, AlertTriangle, Sparkles, 
  BarChart2, FileQuestion, ArrowRight, CheckCircle2 
} from 'lucide-react';

export const DataUnderstanding = () => {
  const { currentDataset, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    setLoading(true);
    profilingApi.getProfile(currentDataset.dataset_id)
      .then((res) => setProfile(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [currentDataset]);

  const handleInterpretWithAI = async () => {
    if (!currentDataset) return;
    setAiLoading(true);
    try {
      const res = await aiApi.interpretDataset(currentDataset.dataset_id);
      setAiInterpretation(res.data.interpretation);
    } catch (e) {
      setAiInterpretation('Could not generate AI interpretation.');
    } finally {
      setAiLoading(false);
    }
  };

  if (!currentDataset) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Please upload or select a dataset first.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
        <div className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <span>Generating statistical profile and quality score...</span>
      </div>
    );
  }

  const overview = profile?.overview || {};
  const columns = profile?.columns || [];
  const scoreBreakdown = overview.score_breakdown || {};

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Data Understanding & Quality Diagnostics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated schema profiling, transparent data health scoring, and preliminary AI domain analysis.
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button
            onClick={handleInterpretWithAI}
            disabled={aiLoading}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold hover:bg-teal-100 transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiLoading ? 'Generating Analysis...' : 'Interpret with Gemini AI'}</span>
          </button>
          <button
            onClick={() => navigateToStage('cleaning')}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
          >
            <span>Proceed to Cleaning</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* AI Interpretation Box if generated */}
      {aiInterpretation && (
        <div className="p-5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center space-x-2 text-teal-800 dark:text-teal-200 font-bold text-xs uppercase tracking-wider mb-2">
            <Brain className="w-4 h-4 text-teal-600" />
            <span>Gemini AI Dataset Insights</span>
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
            {aiInterpretation}
          </div>
        </div>
      )}

      {/* Quality Score & Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Quality Score Card */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-400">Data Quality Score</span>
              <ShieldCheck className="w-4 h-4 text-teal-600" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-black text-slate-900 dark:text-white">
                {overview.data_quality_score}
              </span>
              <span className="text-xs text-slate-400 font-semibold">/ 100</span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                overview.data_quality_score >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800'
              }`}>
                {scoreBreakdown.rating || 'Good'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
              {scoreBreakdown.explanation}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] space-y-1.5 text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Missing Data Penalty:</span>
              <span className="font-mono text-rose-500">-{scoreBreakdown.missing_data_penalty} pts</span>
            </div>
            <div className="flex justify-between">
              <span>Duplicate Rows Penalty:</span>
              <span className="font-mono text-rose-500">-{scoreBreakdown.duplicate_rows_penalty} pts</span>
            </div>
            <div className="flex justify-between">
              <span>Outlier Density Penalty:</span>
              <span className="font-mono text-rose-500">-{scoreBreakdown.outlier_density_penalty} pts</span>
            </div>
          </div>
        </div>

        {/* Dataset Dimensions */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Dimensions & Footprint</span>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Rows</div>
                <div className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {overview.total_rows?.toLocaleString()}
                </div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div className="text-[10px] uppercase font-bold text-slate-400">Total Columns</div>
                <div className="text-xl font-black text-slate-800 dark:text-slate-100">
                  {overview.total_columns}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Memory Footprint:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {((overview.memory_bytes || 0) / 1024).toFixed(1)} KB
              </span>
            </div>
            <div className="flex justify-between">
              <span>Duplicate Rows:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {overview.duplicate_rows} ({overview.duplicate_percentage}%)
              </span>
            </div>
          </div>
        </div>

        {/* Feature Breakdown */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Attribute Distribution</span>
            <div className="space-y-2 mt-4 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-600 dark:text-slate-300">Continuous / Numeric:</span>
                <span className="font-bold text-teal-600 dark:text-teal-400">{overview.numeric_columns_count}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-600 dark:text-slate-300">Categorical / String:</span>
                <span className="font-bold text-purple-600 dark:text-purple-400">{overview.categorical_columns_count}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                <span className="text-slate-600 dark:text-slate-300">Constant (0 Variance):</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{overview.constant_columns?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Columns Profiling Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">
          Detailed Column Profile & Univariate Summary
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-3">Column Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Missing</th>
                <th className="p-3">Unique</th>
                <th className="p-3">Mean / Mode</th>
                <th className="p-3">Median</th>
                <th className="p-3">IQR Outliers</th>
                <th className="p-3">Sample Values</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {columns.map((c) => (
                <tr key={c.name} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-semibold text-slate-900 dark:text-white">
                    {c.name}
                    {c.is_id_candidate && (
                      <span className="ml-1.5 px-1.5 py-0.5 text-[9px] bg-slate-200 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300">
                        ID
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-mono text-slate-500">{c.dtype}</td>
                  <td className="p-3">
                    {c.null_count > 0 ? (
                      <span className="text-rose-500 font-semibold">{c.null_count} ({c.missing_pct}%)</span>
                    ) : (
                      <span className="text-emerald-500 font-semibold">0%</span>
                    )}
                  </td>
                  <td className="p-3">{c.unique_count} ({c.unique_pct}%)</td>
                  <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                    {c.is_numeric ? c.mean : (c.top_frequent?.[0]?.value || 'N/A')}
                  </td>
                  <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                    {c.is_numeric ? c.median : '-'}
                  </td>
                  <td className="p-3 font-mono">
                    {c.is_numeric && c.outlier_count > 0 ? (
                      <span className="text-amber-500 font-semibold">{c.outlier_count}</span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="p-3 text-slate-500 max-w-[200px] truncate">
                    {c.sample_values?.join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
