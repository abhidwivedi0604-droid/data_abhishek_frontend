import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { hypothesisApi, profilingApi, aiApi } from '../services/api';
import { 
  CheckCircle2, XCircle, AlertCircle, Sparkles, 
  ArrowRight, Activity, Brain, ShieldAlert, FileText 
} from 'lucide-react';

export const HypothesisTesting = () => {
  const { currentDataset, navigateToStage } = useData();
  const [profile, setProfile] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [latestResult, setLatestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [aiInterpretation, setAiInterpretation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Test setup form
  const [testType, setTestType] = useState('two_sample');
  const [var1, setVar1] = useState('');
  const [var2, setVar2] = useState('');
  const [alpha, setAlpha] = useState(0.05);
  const [alternative, setAlternative] = useState('two-sided');

  const loadData = async () => {
    if (!currentDataset?.dataset_id) return;
    try {
      const pRes = await profilingApi.getProfile(currentDataset.dataset_id);
      setProfile(pRes.data);
      const cols = pRes.data.columns || [];
      const numCols = cols.filter(c => c.is_numeric).map(c => c.name);
      const catCols = cols.filter(c => !c.is_numeric).map(c => c.name);

      if (catCols.length > 0 && numCols.length > 0) {
        setVar1(catCols[0]);
        setVar2(numCols[0]);
      } else if (numCols.length > 1) {
        setVar1(numCols[0]);
        setVar2(numCols[1]);
      }

      const rRes = await hypothesisApi.getResults(currentDataset.dataset_id);
      setTestResults(rRes.data.results || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentDataset]);

  const handleRunTest = async () => {
    if (!currentDataset || !var1 || !var2) return;
    setLoading(true);
    setAiInterpretation('');
    try {
      const res = await hypothesisApi.runTest(currentDataset.dataset_id, {
        test_type: testType,
        var1,
        var2,
        alpha: Number(alpha),
        alternative,
      });
      setLatestResult(res.data.result);
      setTestResults(prev => [res.data.result, ...prev]);
    } catch (e) {
      alert(e.response?.data?.detail || 'Statistical test failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleInterpretWithAI = async (resObj) => {
    const target = resObj || latestResult;
    if (!target || !currentDataset) return;
    setAiLoading(true);
    try {
      const res = await aiApi.interpretHypothesis(currentDataset.dataset_id, {
        test_result: target,
      });
      setAiInterpretation(res.data.interpretation);
    } catch (e) {
      setAiInterpretation('Failed to generate AI interpretation.');
    } finally {
      setAiLoading(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const columns = profile?.columns || [];
  const numCols = columns.filter(c => c.is_numeric).map(c => c.name);
  const catCols = columns.filter(c => !c.is_numeric).map(c => c.name);

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
            <Activity className="w-3.5 h-3.5" />
            <span>Exact SciPy & Statsmodels Computations</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Statistical Hypothesis Testing Engine
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Parametric & non-parametric inference, assumption validation, exact p-values, effect sizes, and post-hoc tests.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('feature_selection')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Feature Engineering & Selection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Test Execution Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Configure Statistical Test
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Test Type */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Statistical Test</label>
            <select
              value={testType}
              onChange={(e) => setTestType(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              <option value="two_sample">Two-Sample t-Test / Welch / Mann-Whitney U</option>
              <option value="anova">One-Way ANOVA + Tukey HSD Post-hoc</option>
              <option value="chi_square">Chi-Square Independence (χ²)</option>
              <option value="correlation">Pearson & Spearman Correlation</option>
              <option value="paired">Paired Samples t-Test (Repeated Measures)</option>
            </select>
          </div>

          {/* Var 1 */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              {testType === 'two_sample' || testType === 'anova' ? 'Grouping Variable' : 'Primary Variable (X)'}
            </label>
            <select
              value={var1}
              onChange={(e) => setVar1(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              {(testType === 'two_sample' || testType === 'anova' ? (catCols.length > 0 ? catCols : columns.map(c=>c.name)) : columns.map(c=>c.name)).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Var 2 */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
              {testType === 'two_sample' || testType === 'anova' ? 'Continuous Target (Y)' : 'Comparison Variable (Y)'}
            </label>
            <select
              value={var2}
              onChange={(e) => setVar2(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            >
              {(testType === 'two_sample' || testType === 'anova' || testType === 'paired' ? numCols : columns.map(c=>c.name)).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Alpha */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Significance Level (α)</label>
            <select
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none font-mono"
            >
              <option value={0.05}>α = 0.05 (95% Confidence)</option>
              <option value={0.01}>α = 0.01 (99% Confidence)</option>
              <option value={0.10}>α = 0.10 (90% Confidence)</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleRunTest}
          disabled={loading || !var1 || !var2}
          className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          {loading ? 'Running SciPy Calculations...' : 'Execute Statistical Hypothesis Test'}
        </button>
      </div>

      {/* Latest Result Banner */}
      {latestResult && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-1.5 ${
                latestResult.rejected
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
              }`}>
                {latestResult.decision}
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                {latestResult.test_name}
              </h2>
            </div>

            <button
              onClick={() => handleInterpretWithAI()}
              disabled={aiLoading}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-bold hover:bg-teal-100 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{aiLoading ? 'Interpreting...' : 'Explain with Gemini AI'}</span>
            </button>
          </div>

          {/* Test Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-slate-400">{latestResult.statistic_label}</div>
              <div className="text-xl font-mono font-bold text-slate-900 dark:text-white mt-0.5">{latestResult.statistic}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-slate-400">P-Value</div>
              <div className={`text-xl font-mono font-bold mt-0.5 ${latestResult.rejected ? 'text-emerald-600' : 'text-slate-700 dark:text-slate-300'}`}>
                {latestResult.p_value < 0.001 ? latestResult.p_value.toExponential(3) : latestResult.p_value.toFixed(4)}
              </div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-slate-400">Significance Threshold (α)</div>
              <div className="text-xl font-mono font-bold text-slate-700 dark:text-slate-300 mt-0.5">{latestResult.alpha}</div>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
              <div className="text-[10px] uppercase font-bold text-slate-400">Effect Size</div>
              <div className="text-sm font-bold text-teal-600 dark:text-teal-400 mt-1">
                {latestResult.effect_size?.metric}: {latestResult.effect_size?.value} ({latestResult.effect_size?.magnitude || 'Calculated'})
              </div>
            </div>
          </div>

          {/* Plain Language Interpretation */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Domain Conclusion & Interpretation:</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {latestResult.plain_interpretation}
            </p>
          </div>

          {/* Tukey Post-hoc table if ANOVA */}
          {latestResult.posthoc_tukey?.length > 0 && (
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-2">
                Tukey's Honestly Significant Difference (HSD) Post-Hoc Pairwise Comparisons
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                      <th className="p-2">Comparison</th>
                      <th className="p-2">Mean Diff</th>
                      <th className="p-2">p-adjusted</th>
                      <th className="p-2">95% CI</th>
                      <th className="p-2">Significant?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestResult.posthoc_tukey.map((t, idx) => (
                      <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 font-mono">
                        <td className="p-2 font-sans font-bold">{t.group1} vs {t.group2}</td>
                        <td className="p-2">{t.meandiff}</td>
                        <td className="p-2">{t.p_adj < 0.001 ? t.p_adj.toExponential(2) : t.p_adj.toFixed(3)}</td>
                        <td className="p-2">[{t.lower}, {t.upper}]</td>
                        <td className="p-2 font-sans">
                          {t.reject ? <span className="text-emerald-600 font-bold">Yes (Reject H₀)</span> : <span className="text-slate-400">No</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI Explanation Box if requested */}
          {aiInterpretation && (
            <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs">
              <div className="flex items-center space-x-1.5 font-bold text-teal-800 dark:text-teal-200 mb-1.5">
                <Brain className="w-4 h-4 text-teal-600" />
                <span>Biostatistical AI Interpretation (Gemini)</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {aiInterpretation}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Test Log History */}
      {testResults.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
            Hypothesis Testing Audit Log ({testResults.length} Executed)
          </h3>
          <div className="space-y-2.5">
            {testResults.map((r, i) => (
              <div key={i} className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {r.test_name} ({r.statistic_label} = {r.statistic}, p = {r.p_value < 0.001 ? r.p_value.toExponential(2) : r.p_value.toFixed(4)})
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 max-w-xl truncate">
                    {r.plain_interpretation}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    r.rejected ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {r.rejected ? 'Reject H₀' : 'Fail to Reject H₀'}
                  </span>
                  <button
                    onClick={() => { setLatestResult(r); handleInterpretWithAI(r); }}
                    className="text-teal-600 hover:text-teal-700 font-bold text-[11px]"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
