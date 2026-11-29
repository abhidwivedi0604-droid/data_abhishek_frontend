import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { modelApi, profilingApi } from '../services/api';
import { Play, ArrowRight, CheckCircle2, Clock, Settings2 } from 'lucide-react';

export const ModelTraining = () => {
  const { currentDataset, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [targetCol, setTargetCol] = useState('');
  const [taskType, setTaskType] = useState('Classification');
  const [features, setFeatures] = useState([]);
  const [algorithm, setAlgorithm] = useState('Random Forest');
  const [testSize, setTestSize] = useState(0.2);
  const [cvFolds, setCvFolds] = useState(5);
  const [randomState, setRandomState] = useState(42);
  const [tuneMethod, setTuneMethod] = useState('');
  const [training, setTraining] = useState(false);
  const [lastExperiment, setLastExperiment] = useState(null);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    profilingApi.getProfile(currentDataset.dataset_id).then(res => {
      setProfile(res.data);
      const cols = (res.data.columns || []).map(c => c.name);
      if (cols.length > 0) {
        const lastCol = cols[cols.length - 1];
        setTargetCol(lastCol);
        setFeatures(cols.slice(0, -1));
        modelApi.detectTask(currentDataset.dataset_id, { target_col: lastCol }).then(tRes => {
          setTaskType(tRes.data.suggested_task);
        });
      }
    });
  }, [currentDataset]);

  const handleTrain = async () => {
    if (!currentDataset || !targetCol || features.length === 0) return;
    setTraining(true);
    setLastExperiment(null);
    try {
      const res = await modelApi.train(currentDataset.dataset_id, {
        target_col: targetCol,
        feature_cols: features,
        task_type: taskType,
        algorithm,
        test_size: Number(testSize),
        cv_folds: Number(cvFolds),
        random_state: Number(randomState),
        tune_method: tuneMethod || null,
        hyperparameters: tuneMethod ? (taskType === 'Classification' ? { max_depth: [4, 6, 8] } : { alpha: [0.1, 1.0, 10.0] }) : null,
      });
      setLastExperiment(res.data.experiment);
    } catch (e) {
      alert(e.response?.data?.detail || 'Training failed.');
    } finally {
      setTraining(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const columns = (profile?.columns || []).map(c => c.name);

  const classAlgoOptions = [
    'Random Forest', 'Gradient Boosting', 'Logistic Regression',
    'Decision Tree', 'Support Vector Machine', 'K-Nearest Neighbors', 'Gaussian Naive Bayes'
  ];

  const regAlgoOptions = [
    'Random Forest', 'Gradient Boosting', 'Ridge Regression',
    'Lasso Regression', 'Linear Regression', 'Decision Tree', 'Support Vector Regressor'
  ];

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Model Training & Validation Workspace
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Strict train-test separation, leakage-free pipeline transformers, cross-validation, and hyperparameter tuning.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('model_evaluation')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Model Evaluation & Arena</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Training Parameters Form */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-3.5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Pipeline Configuration
          </h3>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Feature (Y)</label>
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
              <option value="Classification">Classification</option>
              <option value="Regression">Regression</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Algorithm</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              {(taskType === 'Classification' ? classAlgoOptions : regAlgoOptions).map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Test Split Ratio</label>
              <input
                type="number"
                step="0.05"
                min="0.1"
                max="0.4"
                value={testSize}
                onChange={(e) => setTestSize(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">CV Folds</label>
              <input
                type="number"
                min="2"
                max="10"
                value={cvFolds}
                onChange={(e) => setCvFolds(e.target.value)}
                className="w-full text-xs p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Hyperparameter Search</label>
            <select
              value={tuneMethod}
              onChange={(e) => setTuneMethod(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              <option value="">None (Default Baseline Parameters)</option>
              <option value="grid">GridSearchCV (Exhaustive search on train fold)</option>
              <option value="random">RandomizedSearchCV (Random parameter sampling)</option>
            </select>
          </div>

          <button
            onClick={handleTrain}
            disabled={training}
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>{training ? 'Fitting Pipeline & Evaluating...' : 'Train Model Pipeline'}</span>
          </button>
        </div>

        {/* Training Result / Live Metrics */}
        <div className="md:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Latest Experiment Benchmark Output
            </h3>

            {lastExperiment ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div>
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {lastExperiment.algorithm}
                    </span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 text-[10px] font-bold">
                      {lastExperiment.task_type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {lastExperiment.fit_time_seconds}s fit time
                  </div>
                </div>

                {/* Scorecard metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  {lastExperiment.task_type === 'Classification' ? (
                    <>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">Accuracy</div>
                        <div className="text-xl font-bold font-mono text-teal-600 mt-0.5">{lastExperiment.metrics?.accuracy}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">Weighted F1</div>
                        <div className="text-xl font-bold font-mono text-teal-600 mt-0.5">{lastExperiment.metrics?.f1_weighted}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">Precision</div>
                        <div className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-0.5">{lastExperiment.metrics?.precision}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">ROC-AUC</div>
                        <div className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-0.5">{lastExperiment.metrics?.roc_auc}</div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">R² Score</div>
                        <div className="text-xl font-bold font-mono text-teal-600 mt-0.5">{lastExperiment.metrics?.r2_score}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">Adjusted R²</div>
                        <div className="text-xl font-bold font-mono text-teal-600 mt-0.5">{lastExperiment.metrics?.adjusted_r2}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">RMSE</div>
                        <div className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-0.5">{lastExperiment.metrics?.rmse}</div>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl">
                        <div className="text-[10px] uppercase font-bold text-slate-400">MAE</div>
                        <div className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-0.5">{lastExperiment.metrics?.mae}</div>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                  <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Cross-Validation Stability:</div>
                  <div>Mean Score: <strong>{lastExperiment.metrics?.cv_score_mean}</strong> (± {lastExperiment.metrics?.cv_score_std} std dev across {cvFolds} folds)</div>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-slate-400 italic">
                Configure hyperparameters and click 'Train Model Pipeline'.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              onClick={() => navigateToStage('model_evaluation')}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition"
            >
              Compare All Models in Arena →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
