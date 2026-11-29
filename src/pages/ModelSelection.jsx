import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { modelApi, profilingApi } from '../services/api';
import { Cpu, ArrowRight, CheckCircle2, Sparkles, Brain, Clock, ShieldCheck } from 'lucide-react';

export const ModelSelection = () => {
  const { currentDataset, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [targetCol, setTargetCol] = useState('');
  const [taskInfo, setTaskInfo] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    profilingApi.getProfile(currentDataset.dataset_id).then(res => {
      setProfile(res.data);
      const cols = (res.data.columns || []).map(c => c.name);
      if (cols.length > 0) {
        const defaultTarget = cols[cols.length - 1];
        setTargetCol(defaultTarget);
        fetchTaskAndRecs(defaultTarget);
      }
    });
  }, [currentDataset]);

  const fetchTaskAndRecs = async (target) => {
    if (!currentDataset) return;
    setLoading(true);
    try {
      const res = await modelApi.recommend(currentDataset.dataset_id, { target_col: target });
      setTaskInfo(res.data.problem_type);
      setRecommendations(res.data.recommendations || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleTargetChange = (newTarget) => {
    setTargetCol(newTarget);
    fetchTaskAndRecs(newTarget);
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const columns = (profile?.columns || []).map(c => c.name);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
            <Cpu className="w-3.5 h-3.5" />
            <span>Problem Formulation & Architecture Advisory</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Model Selection Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Identify the machine learning task and review recommended algorithms based on sample size, cardinality, and interpretability constraints.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('model_training')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Model Training Arena</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Target & Detection Card */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="max-w-xs">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
            Designated Target Column (Y)
          </label>
          <select
            value={targetCol}
            onChange={(e) => handleTargetChange(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
          >
            {columns.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {taskInfo && (
          <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 flex items-start space-x-3 text-xs">
            <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-extrabold text-teal-900 dark:text-teal-200">
                Inferred Objective: {taskInfo.suggested_task} ({taskInfo.sub_type})
              </div>
              <p className="text-teal-800 dark:text-teal-300 mt-0.5 leading-relaxed">
                {taskInfo.reason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Recommended Algorithms Grid */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Recommended Machine Learning Candidates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.map((r, i) => (
            <div
              key={i}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs hover:border-teal-500 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                    {r.tier}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {r.speed}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                  {r.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                  {r.reason}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
                <div><strong>Interpretability:</strong> {r.interpretability}</div>
                <div><strong>Best For:</strong> {r.best_suited_for}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
