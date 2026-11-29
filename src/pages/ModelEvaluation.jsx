import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { modelApi, aiApi } from '../services/api';
import { LineChart, ArrowRight, Sparkles, Brain, Trophy, Activity } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const ModelEvaluation = () => {
  const { currentDataset, navigateToStage } = useData();
  const [experiments, setExperiments] = useState([]);
  const [selectedExpId, setSelectedExpId] = useState(null);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const loadExperiments = async () => {
    if (!currentDataset?.dataset_id) return;
    try {
      const res = await modelApi.getExperiments(currentDataset.dataset_id);
      const list = res.data.experiments || [];
      setExperiments(list);
      if (list.length > 0 && !selectedExpId) {
        setSelectedExpId(list[0].experiment_id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadExperiments();
  }, [currentDataset]);

  const handleInterpretAI = async (expId) => {
    if (!currentDataset || !expId) return;
    setAiLoading(true);
    try {
      const res = await aiApi.interpretModel(currentDataset.dataset_id, {
        experiment_id: expId,
      });
      setAiInterpretation(res.data.interpretation);
    } catch (e) {
      setAiInterpretation('Could not generate AI interpretation.');
    } finally {
      setAiLoading(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const selectedExp = experiments.find(e => e.experiment_id === selectedExpId);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
            <Trophy className="w-3.5 h-3.5" />
            <span>Competitive Model Arena</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Model Evaluation & Leaderboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Benchmark candidate algorithms side-by-side using holdout test metrics, confusion matrices, and error residuals.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('explainability')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Explainable AI (XAI)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Model Leaderboard */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
          Trained Algorithms Comparison Arena ({experiments.length} Models)
        </h3>

        {experiments.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400 italic">
            No models trained yet. Go to 'Model Training' to train candidate algorithms.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Rank</th>
                  <th className="p-3">Algorithm</th>
                  <th className="p-3">Task</th>
                  <th className="p-3">Primary Metric</th>
                  <th className="p-3">CV Mean Score</th>
                  <th className="p-3">Fit Time</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {experiments.map((exp, idx) => {
                  const isClass = exp.task_type === 'Classification';
                  const primaryMetric = isClass ? `F1: ${exp.metrics?.f1_weighted}` : `R²: ${exp.metrics?.r2_score}`;
                  const isSelected = exp.experiment_id === selectedExpId;

                  return (
                    <tr
                      key={exp.experiment_id}
                      onClick={() => setSelectedExpId(exp.experiment_id)}
                      className={`cursor-pointer transition ${
                        isSelected ? 'bg-teal-50/70 dark:bg-teal-950/40 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="p-3 font-mono text-slate-400">#{idx + 1}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white flex items-center space-x-1.5">
                        {idx === 0 && <span className="text-amber-500">🥇</span>}
                        <span>{exp.algorithm}</span>
                      </td>
                      <td className="p-3 text-slate-500">{exp.task_type}</td>
                      <td className="p-3 font-mono font-bold text-teal-600 dark:text-teal-400">
                        {primaryMetric}
                      </td>
                      <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                        {exp.metrics?.cv_score_mean} (±{exp.metrics?.cv_score_std})
                      </td>
                      <td className="p-3 font-mono text-slate-400">{exp.fit_time_seconds}s</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedExpId(exp.experiment_id); handleInterpretAI(exp.experiment_id); }}
                          className="px-2.5 py-1 text-[11px] rounded bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold hover:bg-teal-100 transition"
                        >
                          AI Explain
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Model Deep Dive */}
      {selectedExp && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <span className="text-xs uppercase font-bold text-slate-400">Inspecting Selected Estimator</span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {selectedExp.algorithm} Diagnostic Metrics
              </h2>
            </div>
            <button
              onClick={() => handleInterpretAI(selectedExp.experiment_id)}
              disabled={aiLoading}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold rounded-lg border border-teal-200 dark:border-teal-800 hover:bg-teal-100"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{aiLoading ? 'Interpreting...' : 'Explain with Gemini AI'}</span>
            </button>
          </div>

          {/* AI Explanation Box if active */}
          {aiInterpretation && (
            <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs">
              <div className="flex items-center space-x-1.5 font-bold text-teal-800 dark:text-teal-200 mb-1.5">
                <Brain className="w-4 h-4 text-teal-600" />
                <span>Gemini Machine Learning Performance Analysis</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {aiInterpretation}
              </div>
            </div>
          )}

          {/* Classification: Confusion Matrix */}
          {selectedExp.task_type === 'Classification' && selectedExp.metrics?.confusion_matrix && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Confusion Matrix (Holdout Test Fold)
              </h4>
              <div className="inline-block p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-2 text-center">Predicted Classes →</div>
                <div className="space-y-1">
                  {selectedExp.metrics.confusion_matrix.matrix.map((row, rIdx) => (
                    <div key={rIdx} className="flex items-center space-x-1.5">
                      <span className="w-20 text-[11px] font-bold text-slate-600 dark:text-slate-400 truncate">
                        {selectedExp.metrics.confusion_matrix.labels[rIdx]}
                      </span>
                      {row.map((cell, cIdx) => (
                        <div
                          key={cIdx}
                          className={`w-14 h-10 flex items-center justify-center font-mono font-bold rounded ${
                            rIdx === cIdx
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {cell}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Regression: Predictions vs Actuals */}
          {selectedExp.task_type === 'Regression' && selectedExp.metrics?.predictions_scatter && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Actual vs Predicted Values Scatter
              </h4>
              <div className="h-64 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis type="number" dataKey="actual" name="Actual True Value" tick={{ fontSize: 10 }} />
                    <YAxis type="number" dataKey="predicted" name="Predicted Value" tick={{ fontSize: 10 }} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Predictions" data={selectedExp.metrics.predictions_scatter} fill="#0d9488" opacity={0.7} />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
