import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { featureApi, profilingApi } from '../services/api';
import { Sliders, ArrowRight, BarChart3, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const FeatureSelection = () => {
  const { currentDataset, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [targetCol, setTargetCol] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [method, setMethod] = useState('random_forest');
  const [taskType, setTaskType] = useState('classification');
  const [rankings, setRankings] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    profilingApi.getProfile(currentDataset.dataset_id).then(res => {
      setProfile(res.data);
      const cols = (res.data.columns || []).map(c => c.name);
      if (cols.length > 0) {
        const lastCol = cols[cols.length - 1];
        setTargetCol(lastCol);
        setSelectedFeatures(cols.slice(0, -1));
      }
    });
  }, [currentDataset]);

  const handleEvaluate = async () => {
    if (!currentDataset || !targetCol || selectedFeatures.length === 0) return;
    setLoading(true);
    try {
      const res = await featureApi.evaluateSelection(currentDataset.dataset_id, {
        target_col: targetCol,
        feature_cols: selectedFeatures,
        task_type: taskType,
        method: method,
      });
      setRankings(res.data.rankings);
    } catch (e) {
      alert(e.response?.data?.detail || 'Feature evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const columns = (profile?.columns || []).map(c => c.name);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Feature Engineering & Selection
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Identify high-utility predictive features using filter, statistical (ANOVA F / Mutual Info), and embedded tree methods.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('model_selection')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Model Selection Studio</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Setup Card */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-3.5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Configuration
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Variable (Y)</label>
            <select
              value={targetCol}
              onChange={(e) => setTargetCol(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Objective Task</label>
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              <option value="classification">Classification (Discrete classes)</option>
              <option value="regression">Regression (Continuous target)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Selection Technique</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              <option value="random_forest">Random Forest Gini / Variance Importance</option>
              <option value="mutual_info">Mutual Information (Non-linear entropy reduction)</option>
              <option value="f_test">ANOVA / F-Test Statistics</option>
              <option value="variance">Variance Threshold</option>
            </select>
          </div>

          <button
            onClick={handleEvaluate}
            disabled={loading}
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
          >
            {loading ? 'Evaluating Features...' : 'Rank Feature Importance'}
          </button>
        </div>

        {/* Feature Importance Chart */}
        <div className="md:col-span-2 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            Feature Importance Scoreboard
          </div>

          {rankings ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rankings} layout="vertical" margin={{ left: 40, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#0d9488" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-xs text-slate-400 italic">
              Click 'Rank Feature Importance' to evaluate feature signals.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
