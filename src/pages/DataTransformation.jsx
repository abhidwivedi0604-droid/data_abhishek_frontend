import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { transformationApi, profilingApi } from '../services/api';
import { Wand2, Sliders, Calendar, Divide, ArrowRight, CheckCircle2 } from 'lucide-react';

export const DataTransformation = () => {
  const { currentDataset, refreshDatasetMetadata, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('scaling');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Scaling state
  const [scaleCols, setScaleCols] = useState([]);
  const [scalerType, setScalerType] = useState('standard');

  // Encoding state
  const [encodeCols, setEncodeCols] = useState([]);
  const [encodingType, setEncodingType] = useState('onehot');
  const [dropFirst, setDropFirst] = useState(false);

  // Math state
  const [mathCol, setMathCol] = useState('');
  const [mathMethod, setMathMethod] = useState('log');

  // Datetime state
  const [dateCol, setDateCol] = useState('');

  // Binning state
  const [binCol, setBinCol] = useState('');
  const [binCount, setBinCount] = useState(5);
  const [binType, setBinType] = useState('equal_width');

  // Derived state
  const [colA, setColA] = useState('');
  const [colB, setColB] = useState('');
  const [derivedOp, setDerivedOp] = useState('ratio');
  const [derivedName, setDerivedName] = useState('');

  const loadProfile = async () => {
    if (!currentDataset?.dataset_id) return;
    try {
      const res = await profilingApi.getProfile(currentDataset.dataset_id);
      setProfile(res.data);
      const numCols = (res.data.columns || []).filter(c => c.is_numeric).map(c => c.name);
      const catCols = (res.data.columns || []).filter(c => !c.is_numeric).map(c => c.name);
      if (numCols.length > 0) {
        setScaleCols([numCols[0]]);
        setMathCol(numCols[0]);
        setBinCol(numCols[0]);
        setColA(numCols[0]);
        if (numCols.length > 1) {
          setColB(numCols[1]);
          setDerivedName(`${numCols[0]}_per_${numCols[1]}`);
        }
      }
      if (catCols.length > 0) setEncodeCols([catCols[0]]);
      if (res.data.columns?.length > 0) setDateCol(res.data.columns[0].name);
    } catch (e) {}
  };

  useEffect(() => {
    loadProfile();
  }, [currentDataset]);

  const handleScale = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.scale(currentDataset.dataset_id, {
        columns: scaleCols,
        scaler_type: scalerType,
      });
      setMessage(`Successfully scaled ${scaleCols.length} features.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Scaling failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEncode = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.encode(currentDataset.dataset_id, {
        columns: encodeCols,
        encoding_type: encodingType,
        drop_first: dropFirst,
      });
      setMessage(`Categorical encoding applied.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Encoding failed');
    } finally {
      setLoading(false);
    }
  };

  const handleMath = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.math(currentDataset.dataset_id, {
        column: mathCol,
        method: mathMethod,
      });
      setMessage(`Mathematical transformation applied.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Math transform failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDatetime = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.datetime(currentDataset.dataset_id, {
        column: dateCol,
      });
      setMessage(`Temporal features extracted.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Datetime extraction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBinning = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.binning(currentDataset.dataset_id, {
        column: binCol,
        bins: Number(binCount),
        bin_type: binType,
      });
      setMessage(`Binning applied.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Binning failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDerived = async () => {
    if (!derivedName) return;
    setLoading(true);
    setMessage(null);
    try {
      await transformationApi.derived(currentDataset.dataset_id, {
        col_a: colA,
        col_b: colB,
        operation: derivedOp,
        new_col_name: derivedName,
      });
      setMessage(`Derived feature '${derivedName}' created.`);
      await refreshDatasetMetadata();
      await loadProfile();
    } catch (e) {
      alert(e.response?.data?.detail || 'Derived feature creation failed');
    } finally {
      setLoading(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const numCols = (profile?.columns || []).filter(c => c.is_numeric).map(c => c.name);
  const catCols = (profile?.columns || []).filter(c => !c.is_numeric).map(c => c.name);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Data Transformation Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Feature normalization, categorical encoding, power transformations, and mathematical feature synthesis.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('eda')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Explore with EDA</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-xs font-bold mb-6 overflow-x-auto">
          {[
            { id: 'scaling', label: '1. Feature Scaling' },
            { id: 'encoding', label: '2. Categorical Encoding' },
            { id: 'math', label: '3. Math / Power Transform' },
            { id: 'datetime', label: '4. Datetime Components' },
            { id: 'binning', label: '5. Discretization / Binning' },
            { id: 'derived', label: '6. Derived Features' },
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

        {/* Tab 1: Scaling */}
        {activeTab === 'scaling' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Scaler Algorithm
              </label>
              <select
                value={scalerType}
                onChange={(e) => setScalerType(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                <option value="standard">StandardScaler (Z-Score: mean=0, std=1)</option>
                <option value="minmax">MinMaxScaler (Bounded range: [0, 1])</option>
                <option value="robust">RobustScaler (Median & IQR: robust against outliers)</option>
                <option value="maxabs">MaxAbsScaler (Preserves sparsity: [-1, 1])</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Select Numerical Columns to Scale
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                {numCols.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setScaleCols(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                      scaleCols.includes(c) ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleScale}
              disabled={loading || scaleCols.length === 0}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Scaling Features...' : 'Execute Feature Scaling'}
            </button>
          </div>
        )}

        {/* Tab 2: Encoding */}
        {activeTab === 'encoding' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Encoding Technique
              </label>
              <select
                value={encodingType}
                onChange={(e) => setEncodingType(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                <option value="onehot">One-Hot Encoding (Creates binary indicator columns)</option>
                <option value="ordinal">Ordinal Encoding (Maps unique categories to integers)</option>
              </select>
            </div>
            {encodingType === 'onehot' && (
              <label className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dropFirst}
                  onChange={(e) => setDropFirst(e.target.checked)}
                  className="rounded text-teal-600"
                />
                <span>Drop first category to avoid multicollinearity (Dummy Variable Trap)</span>
              </label>
            )}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Categorical Columns to Encode
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                {catCols.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setEncodeCols(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                      encodeCols.includes(c) ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleEncode}
              disabled={loading || encodeCols.length === 0}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Encoding...' : 'Apply Encoding'}
            </button>
          </div>
        )}

        {/* Tab 3: Math */}
        {activeTab === 'math' && (
          <div className="space-y-4 max-w-xl">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Target Feature</label>
                <select
                  value={mathCol}
                  onChange={(e) => setMathCol(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {numCols.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Transformation</label>
                <select
                  value={mathMethod}
                  onChange={(e) => setMathMethod(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  <option value="log">Log Transformation (log1p)</option>
                  <option value="sqrt">Square Root</option>
                  <option value="yeo-johnson">Yeo-Johnson Power Transform</option>
                  <option value="box-cox">Box-Cox Power Transform</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleMath}
              disabled={loading || !mathCol}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Transforming...' : 'Create Transformed Feature'}
            </button>
          </div>
        )}

        {/* Tab 4: Datetime */}
        {activeTab === 'datetime' && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Datetime Feature</label>
              <select
                value={dateCol}
                onChange={(e) => setDateCol(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                {(profile?.columns || []).map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <p className="text-xs text-slate-500">
              Extracts Year, Month, Day, Day of Week, Quarter, and Weekend binary indicator.
            </p>
            <button
              onClick={handleDatetime}
              disabled={loading || !dateCol}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Extracting...' : 'Extract Temporal Features'}
            </button>
          </div>
        )}

        {/* Tab 5: Binning */}
        {activeTab === 'binning' && (
          <div className="space-y-4 max-w-xl">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Numeric Feature</label>
                <select
                  value={binCol}
                  onChange={(e) => setBinCol(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {numCols.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Number of Bins</label>
                <input
                  type="number"
                  value={binCount}
                  onChange={(e) => setBinCount(Number(e.target.value))}
                  min={2}
                  max={20}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Binning Strategy</label>
                <select
                  value={binType}
                  onChange={(e) => setBinType(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  <option value="equal_width">Equal Width (cut)</option>
                  <option value="equal_frequency">Equal Frequency (qcut)</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleBinning}
              disabled={loading || !binCol}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Discretizing...' : 'Create Binned Feature'}
            </button>
          </div>
        )}

        {/* Tab 6: Derived Features */}
        {activeTab === 'derived' && (
          <div className="space-y-4 max-w-xl">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Feature A</label>
                <select
                  value={colA}
                  onChange={(e) => setColA(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {numCols.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Operation</label>
                <select
                  value={derivedOp}
                  onChange={(e) => setDerivedOp(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  <option value="ratio">Divide (A / B)</option>
                  <option value="multiply">Multiply (A * B)</option>
                  <option value="add">Add (A + B)</option>
                  <option value="subtract">Subtract (A - B)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Feature B</label>
                <select
                  value={colB}
                  onChange={(e) => setColB(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {numCols.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">New Feature Name</label>
              <input
                type="text"
                value={derivedName}
                onChange={(e) => setDerivedName(e.target.value)}
                placeholder="e.g., total_spend_per_month"
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              />
            </div>
            <button
              onClick={handleDerived}
              disabled={loading || !colA || !colB || !derivedName}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              {loading ? 'Synthesizing...' : 'Create Combined Feature'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
