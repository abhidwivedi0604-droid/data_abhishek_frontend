import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { modelApi } from '../services/api';
import { HelpCircle, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const ExplainableAI = () => {
  const { currentDataset, navigateToStage } = useData();
  const [experiments, setExperiments] = useState([]);
  const [selectedExpId, setSelectedExpId] = useState('');
  const [xaiData, setXaiData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    modelApi.getExperiments(currentDataset.dataset_id).then(res => {
      const list = res.data.experiments || [];
      setExperiments(list);
      if (list.length > 0) {
        setSelectedExpId(list[0].experiment_id);
        fetchXai(list[0].experiment_id);
      }
    });
  }, [currentDataset]);

  const fetchXai = async (expId) => {
    if (!currentDataset || !expId) return;
    setLoading(true);
    try {
      const res = await modelApi.explain(currentDataset.dataset_id, expId);
      setXaiData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectExp = (id) => {
    setSelectedExpId(id);
    fetchXai(id);
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Model Transparency & Feature Attribution</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Explainable AI (XAI) Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Model-agnostic permutation importance and internal coefficient feature attribution to explain prediction signals.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('reports')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Final Report & Export</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {experiments.length === 0 ? (
        <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center text-xs text-slate-400 italic">
          No trained models available to explain. Please train at least one model in Model Training.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Model Selector */}
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center space-x-3 text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300">Select Estimator:</span>
            <select
              value={selectedExpId}
              onChange={(e) => handleSelectExp(e.target.value)}
              className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none font-bold"
            >
              {experiments.map(e => (
                <option key={e.experiment_id} value={e.experiment_id}>
                  {e.algorithm} ({e.task_type})
                </option>
              ))}
            </select>
          </div>

          {xaiData && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Permutation Importance */}
              <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Permutation Feature Importance (Holdout Test Fold)
                </h3>
                <p className="text-[11px] text-slate-400 mb-4">
                  Measures test metric degradation when each feature is randomly shuffled.
                </p>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={xaiData.permutation_importance} layout="vertical" margin={{ left: 30, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis type="category" dataKey="feature" tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="importance_mean" fill="#0d9488" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Direct Estimator Importances or Coefficients */}
              <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Estimator Internal Parameters / Gini Importances
                </h3>
                <p className="text-[11px] text-slate-400 mb-4">
                  Direct weights or impurity reductions computed during training.
                </p>

                {xaiData.has_direct_importances ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {xaiData.direct_importances.map((d, i) => (
                      <div key={i} className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{d.feature}</span>
                        <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                          {d.importance !== undefined ? d.importance : `${d.direction} (${d.coefficient})`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-48 flex items-center justify-center text-xs text-slate-400 italic">
                    Direct feature weights not exposed for this estimator architecture.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scientific Disclaimer */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-start space-x-2 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <div className="font-bold">Causality & Observational Limitation:</div>
              <div>{xaiData?.scientific_disclaimer}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
