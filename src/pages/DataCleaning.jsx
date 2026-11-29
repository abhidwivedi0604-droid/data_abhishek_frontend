import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { cleaningApi, profilingApi } from '../services/api';
import { 
  Sparkles, Undo2, Redo2, RotateCcw, AlertTriangle, 
  CheckCircle2, ArrowRight, Layers, Trash2, ArrowUpDown 
} from 'lucide-react';

export const DataCleaning = () => {
  const { currentDataset, refreshDatasetMetadata, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [activeTab, setActiveTab] = useState('missing');
  const [loading, setLoading] = useState(false);
  const [lastActionResult, setLastActionResult] = useState(null);

  // Missing values form state
  const [missingStrategy, setMissingStrategy] = useState('median');
  const [missingColumns, setMissingColumns] = useState([]);
  const [constantVal, setConstantVal] = useState('Unknown');

  // Duplicates form state
  const [keepRule, setKeepRule] = useState('first');

  // Outliers form state
  const [outlierCol, setOutlierCol] = useState('');
  const [outlierMethod, setOutlierMethod] = useState('iqr');
  const [outlierFactor, setOutlierFactor] = useState(1.5);
  const [outlierAction, setOutlierAction] = useState('cap');

  // Types form state
  const [typeCol, setTypeCol] = useState('');
  const [targetType, setTargetType] = useState('numeric');

  // Strings form state
  const [strCol, setStrCol] = useState('');
  const [strOps, setStrOps] = useState(['strip', 'lower']);

  const loadData = async () => {
    if (!currentDataset?.dataset_id) return;
    try {
      const pRes = await profilingApi.getProfile(currentDataset.dataset_id);
      setProfile(pRes.data);
      const hRes = await cleaningApi.getHistory(currentDataset.dataset_id);
      setHistory(hRes.data.history || []);
      setCanUndo(hRes.data.can_undo);
      setCanRedo(hRes.data.can_redo);

      // Default select column with missing values
      const colsWithMissing = (pRes.data.columns || []).filter(c => c.null_count > 0).map(c => c.name);
      setMissingColumns(colsWithMissing);
      
      const numCols = (pRes.data.columns || []).filter(c => c.is_numeric).map(c => c.name);
      if (numCols.length > 0) setOutlierCol(numCols[0]);
      if (pRes.data.columns?.length > 0) {
        setTypeCol(pRes.data.columns[0].name);
        setStrCol(pRes.data.columns[0].name);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentDataset]);

  const handleApplyMissing = async () => {
    if (!currentDataset) return;
    setLoading(true);
    try {
      const res = await cleaningApi.imputeMissing(currentDataset.dataset_id, {
        strategy: missingStrategy,
        columns: missingColumns.length > 0 ? missingColumns : null,
        fill_value: missingStrategy === 'constant' ? constantVal : null,
      });
      setLastActionResult(res.data.details);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {
      alert(e.response?.data?.detail || 'Cleaning operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyDuplicates = async () => {
    if (!currentDataset) return;
    setLoading(true);
    try {
      const res = await cleaningApi.removeDuplicates(currentDataset.dataset_id, {
        keep: keepRule,
      });
      setLastActionResult(res.data.details);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {
      alert(e.response?.data?.detail || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyOutliers = async () => {
    if (!currentDataset || !outlierCol) return;
    setLoading(true);
    try {
      const res = await cleaningApi.treatOutliers(currentDataset.dataset_id, {
        column: outlierCol,
        method: outlierMethod,
        factor: Number(outlierFactor),
        action: outlierAction,
      });
      setLastActionResult(res.data.details);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {
      alert(e.response?.data?.detail || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyTypes = async () => {
    if (!currentDataset || !typeCol) return;
    setLoading(true);
    try {
      const res = await cleaningApi.convertTypes(currentDataset.dataset_id, {
        conversions: { [typeCol]: targetType },
      });
      setLastActionResult(res.data.details);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {
      alert(e.response?.data?.detail || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyStrings = async () => {
    if (!currentDataset || !strCol) return;
    setLoading(true);
    try {
      const res = await cleaningApi.cleanStrings(currentDataset.dataset_id, {
        columns: [strCol],
        operations: strOps,
      });
      setLastActionResult(res.data.details);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {
      alert(e.response?.data?.detail || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = async () => {
    try {
      await cleaningApi.undo(currentDataset.dataset_id);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {}
  };

  const handleRedo = async () => {
    try {
      await cleaningApi.redo(currentDataset.dataset_id);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {}
  };

  const handleReset = async () => {
    if (!window.confirm('Reset dataset to original uploaded state? All cleaning history will be cleared.')) return;
    try {
      await cleaningApi.reset(currentDataset.dataset_id);
      await refreshDatasetMetadata();
      await loadData();
    } catch (e) {}
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const overview = profile?.overview || {};

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      {/* Title & History Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Data Cleaning Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Non-destructive operations with full undo, redo, and before-and-after audit logs.
          </p>
        </div>

        {/* Undo/Redo/Reset Bar */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50 transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 hover:bg-slate-50 transition"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span>Redo</span>
          </button>
          <button
            onClick={handleReset}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-rose-600 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-xs font-semibold hover:bg-rose-100 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Summary Scorecard */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
          <div className="text-[10px] uppercase font-bold text-slate-400">Current Rows</div>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{overview.total_rows?.toLocaleString()}</div>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
          <div className="text-[10px] uppercase font-bold text-slate-400">Missing Cells</div>
          <div className="text-xl font-black text-rose-500 mt-0.5">{overview.missing_cells}</div>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
          <div className="text-[10px] uppercase font-bold text-slate-400">Duplicate Rows</div>
          <div className="text-xl font-black text-amber-500 mt-0.5">{overview.duplicate_rows}</div>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center">
          <div className="text-[10px] uppercase font-bold text-slate-400">Quality Score</div>
          <div className="text-xl font-black text-teal-600 dark:text-teal-400 mt-0.5">{overview.data_quality_score}/100</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-xs font-bold mb-6 overflow-x-auto">
          {[
            { id: 'missing', label: '1. Missing Values' },
            { id: 'duplicates', label: '2. Duplicates' },
            { id: 'outliers', label: '3. Outliers (IQR)' },
            { id: 'types', label: '4. Data Types' },
            { id: 'strings', label: '5. String Cleaning' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`pb-2.5 transition whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-b-2 border-teal-600 text-teal-600 dark:text-teal-400'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Missing Values */}
        {activeTab === 'missing' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Imputation or Removal Strategy
              </label>
              <select
                value={missingStrategy}
                onChange={(e) => setMissingStrategy(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                <option value="median">Median Imputation (Recommended for skewed numeric)</option>
                <option value="mean">Mean Imputation (Standard numeric)</option>
                <option value="mode">Mode Imputation (Most frequent / categorical)</option>
                <option value="knn">KNN Imputation (Distance-weighted nearest neighbors)</option>
                <option value="constant">Constant Value Replacement</option>
                <option value="ffill">Forward Fill (Time-series / sequential)</option>
                <option value="bfill">Backward Fill</option>
                <option value="drop_rows">Drop Rows Containing Nulls</option>
                <option value="drop_cols">Drop Entire Column(s)</option>
              </select>
            </div>

            {missingStrategy === 'constant' && (
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Constant Fill Value
                </label>
                <input
                  type="text"
                  value={constantVal}
                  onChange={(e) => setConstantVal(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
            )}

            <button
              onClick={handleApplyMissing}
              disabled={loading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Applying Imputation...' : 'Execute Missing Value Treatment'}
            </button>
          </div>
        )}

        {/* Tab 2: Duplicates */}
        {activeTab === 'duplicates' && (
          <div className="space-y-4 max-w-xl">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Identifies exact matching rows across all features.
            </p>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Occurrence Retention Rule
              </label>
              <select
                value={keepRule}
                onChange={(e) => setKeepRule(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                <option value="first">Keep First Occurrence (Standard)</option>
                <option value="last">Keep Last Occurrence</option>
                <option value="drop_all">Drop All Duplicate Records</option>
              </select>
            </div>
            <button
              onClick={handleApplyDuplicates}
              disabled={loading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Removing Duplicates...' : 'Remove Duplicate Records'}
            </button>
          </div>
        )}

        {/* Tab 3: Outliers */}
        {activeTab === 'outliers' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Select Numeric Feature
              </label>
              <select
                value={outlierCol}
                onChange={(e) => setOutlierCol(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                {(profile?.columns || []).filter(c => c.is_numeric).map(c => (
                  <option key={c.name} value={c.name}>{c.name} ({c.outlier_count} outliers)</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  IQR Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={outlierFactor}
                  onChange={(e) => setOutlierFactor(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Treatment Action
                </label>
                <select
                  value={outlierAction}
                  onChange={(e) => setOutlierAction(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  <option value="cap">Cap / Winsorize to Thresholds</option>
                  <option value="remove">Remove Outlier Rows</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleApplyOutliers}
              disabled={loading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Treating Outliers...' : 'Apply Outlier Treatment'}
            </button>
          </div>
        )}

        {/* Tab 4: Data Types */}
        {activeTab === 'types' && (
          <div className="space-y-4 max-w-xl">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Column to Convert
                </label>
                <select
                  value={typeCol}
                  onChange={(e) => setTypeCol(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {(profile?.columns || []).map(c => (
                    <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Target Data Type
                </label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  <option value="float">Float / Continuous Numeric</option>
                  <option value="int">Integer / Discrete Count</option>
                  <option value="category">Category</option>
                  <option value="string">String</option>
                  <option value="datetime">Datetime</option>
                  <option value="boolean">Boolean</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleApplyTypes}
              disabled={loading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Casting Type...' : 'Convert Column Type'}
            </button>
          </div>
        )}

        {/* Tab 5: String Cleaning */}
        {activeTab === 'strings' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Target Column
              </label>
              <select
                value={strCol}
                onChange={(e) => setStrCol(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                {(profile?.columns || []).map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {['strip', 'lower', 'upper', 'title', 'remove_special'].map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setStrOps(prev => prev.includes(op) ? prev.filter(x => x !== op) : [...prev, op])}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                    strOps.includes(op)
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>
            <button
              onClick={handleApplyStrings}
              disabled={loading}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Normalizing Strings...' : 'Clean Selected Column'}
            </button>
          </div>
        )}
      </div>

      {/* Operation Audit History */}
      {history.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4">
            Cleaning Operation History ({history.length} Actions)
          </h3>
          <div className="space-y-2">
            {history.map((h, i) => (
              <div key={h.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-teal-600 dark:text-teal-400 mr-2">#{i + 1} {h.operation}</span>
                  <span className="text-slate-600 dark:text-slate-300">{h.description}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  {h.shape_before?.[0]} → {h.shape_after?.[0]} rows
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
