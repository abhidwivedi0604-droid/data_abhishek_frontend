import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { edaApi, profilingApi } from '../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, CartesianGrid, Line, ComposedChart 
} from 'recharts';
import { BarChart3, ArrowRight, Grid, ScatterChart as ScatterIcon, Layers } from 'lucide-react';

export const EDA = () => {
  const { currentDataset, navigateToStage } = useData();
  const [activeTab, setActiveTab] = useState('univariate');
  const [profile, setProfile] = useState(null);
  const [overviewStats, setOverviewStats] = useState(null);

  // Univariate
  const [uniCol, setUniCol] = useState('');
  const [uniData, setUniData] = useState(null);

  // Bivariate
  const [bivX, setBivX] = useState('');
  const [bivY, setBivY] = useState('');
  const [bivData, setBivData] = useState(null);

  // Correlation
  const [corrMethod, setCorrMethod] = useState('pearson');
  const [corrData, setCorrData] = useState(null);

  // Multivariate
  const [pcaData, setPcaData] = useState(null);

  useEffect(() => {
    if (!currentDataset?.dataset_id) return;
    profilingApi.getProfile(currentDataset.dataset_id).then(res => {
      setProfile(res.data);
      const cols = res.data.columns || [];
      if (cols.length > 0) {
        setUniCol(cols[0].name);
        setBivX(cols[0].name);
        if (cols.length > 1) setBivY(cols[1].name);
      }
    });

    edaApi.getOverview(currentDataset.dataset_id).then(res => setOverviewStats(res.data));
    edaApi.getCorrelation(currentDataset.dataset_id, corrMethod).then(res => setCorrData(res.data));
    edaApi.getMultivariate(currentDataset.dataset_id).then(res => setPcaData(res.data));
  }, [currentDataset]);

  useEffect(() => {
    if (currentDataset && uniCol) {
      edaApi.getUnivariate(currentDataset.dataset_id, uniCol).then(res => setUniData(res.data));
    }
  }, [currentDataset, uniCol]);

  useEffect(() => {
    if (currentDataset && bivX && bivY) {
      edaApi.getBivariate(currentDataset.dataset_id, bivX, bivY).then(res => setBivData(res.data));
    }
  }, [currentDataset, bivX, bivY]);

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const columns = profile?.columns || [];

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Exploratory Data Analysis (EDA) Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Interactive distribution visualizations, bivariate trends, and multivariate dimensionality reduction.
          </p>
        </div>
        <button
          onClick={() => navigateToStage('hypothesis_lab')}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
        >
          <span>Hypothesis Lab</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 text-xs font-bold mb-6 overflow-x-auto">
          {[
            { id: 'univariate', label: '1. Univariate Analysis' },
            { id: 'bivariate', label: '2. Bivariate Analysis' },
            { id: 'correlation', label: '3. Correlation Analysis' },
            { id: 'multivariate', label: '4. Multivariate (PCA 2D)' },
            { id: 'stats', label: '5. Descriptive Statistics' },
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

        {/* Tab 1: Univariate */}
        {activeTab === 'univariate' && (
          <div className="space-y-4">
            <div className="max-w-xs">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Select Variable</label>
              <select
                value={uniCol}
                onChange={(e) => setUniCol(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
              >
                {columns.map(c => <option key={c.name} value={c.name}>{c.name} ({c.dtype})</option>)}
              </select>
            </div>

            {uniData && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3">
                <div className="md:col-span-2 h-72 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    {uniData.is_numeric ? 'Histogram Distribution' : 'Category Frequencies'}
                  </div>
                  <ResponsiveContainer width="100%" height="88%">
                    {uniData.is_numeric ? (
                      <BarChart data={uniData.histogram}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="bin" tick={{ fontSize: 9 }} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    ) : (
                      <BarChart data={uniData.categories}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>

                {/* Univariate metrics */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between text-xs space-y-2">
                  <div className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px]">
                    Distribution Metrics
                  </div>
                  {uniData.is_numeric ? (
                    <div className="space-y-2 text-slate-600 dark:text-slate-300">
                      <div className="flex justify-between"><span>Mean:</span><span className="font-mono font-bold">{uniData.summary?.mean}</span></div>
                      <div className="flex justify-between"><span>Std Dev:</span><span className="font-mono font-bold">{uniData.summary?.std}</span></div>
                      <div className="flex justify-between"><span>Median:</span><span className="font-mono font-bold">{uniData.boxplot?.median}</span></div>
                      <div className="flex justify-between"><span>IQR:</span><span className="font-mono font-bold">{(uniData.boxplot?.q75 - uniData.boxplot?.q25).toFixed(2)}</span></div>
                      <div className="flex justify-between"><span>Skewness:</span><span className="font-mono font-bold">{uniData.summary?.skewness}</span></div>
                      <div className="flex justify-between"><span>Kurtosis:</span><span className="font-mono font-bold">{uniData.summary?.kurtosis}</span></div>
                      <div className="flex justify-between"><span>IQR Outliers:</span><span className="font-mono font-bold text-amber-500">{uniData.boxplot?.outliers?.length || 0}</span></div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                      <div>Total Categories: <strong>{uniData.categories?.length}</strong></div>
                      <div className="pt-2">Top Class: <strong>{uniData.categories?.[0]?.label}</strong> ({uniData.categories?.[0]?.value} occurrences)</div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Bivariate */}
        {activeTab === 'bivariate' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 max-w-md">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">X Variable</label>
                <select
                  value={bivX}
                  onChange={(e) => setBivX(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Y Variable</label>
                <select
                  value={bivY}
                  onChange={(e) => setBivY(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                >
                  {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>
            </div>

            {bivData && (
              <div className="pt-2">
                {bivData.type === 'num_num' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="md:col-span-2 h-72 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                        Scatter Plot: {bivX} vs {bivY}
                      </div>
                      <ResponsiveContainer width="100%" height="88%">
                        <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis type="number" dataKey="x" name={bivX} tick={{ fontSize: 10 }} />
                          <YAxis type="number" dataKey="y" name={bivY} tick={{ fontSize: 10 }} />
                          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                          <Scatter name="Points" data={bivData.points} fill="#0d9488" opacity={0.7} />
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex flex-col justify-between">
                      <div className="font-bold text-slate-800 dark:text-slate-200 uppercase text-[11px]">
                        Correlation & OLS Slope
                      </div>
                      <div className="space-y-2 text-slate-600 dark:text-slate-300">
                        <div className="flex justify-between"><span>Pearson r:</span><span className="font-mono font-bold">{bivData.metrics?.pearson_r}</span></div>
                        <div className="flex justify-between"><span>Pearson p-value:</span><span className="font-mono font-bold">{bivData.metrics?.pearson_p?.toExponential(3)}</span></div>
                        <div className="flex justify-between"><span>Spearman ρ:</span><span className="font-mono font-bold">{bivData.metrics?.spearman_rho}</span></div>
                        <div className="flex justify-between"><span>R² Variance:</span><span className="font-mono font-bold">{bivData.metrics?.r_squared}</span></div>
                        <div className="flex justify-between"><span>OLS Slope:</span><span className="font-mono font-bold">{bivData.metrics?.slope}</span></div>
                      </div>
                      <div className="text-[10px] text-slate-400 italic pt-2 border-t border-slate-200 dark:border-slate-700">
                        Correlation measures linear alignment; does not imply causal relationship.
                      </div>
                    </div>
                  </div>
                )}

                {bivData.type === 'num_cat' && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-3">
                      Grouped Means: {bivData.numerical_col} across {bivData.categorical_col}
                      {bivData.anova_f && <span className="ml-3 text-teal-600 font-mono">(ANOVA F = {bivData.anova_f}, p = {bivData.anova_p?.toExponential(2)})</span>}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {bivData.grouped_stats?.map((g) => (
                        <div key={g.category} className="p-3 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                          <div className="font-bold text-slate-800 dark:text-slate-200 truncate">{g.category}</div>
                          <div className="text-slate-500 text-[11px]">N = {g.count}</div>
                          <div className="mt-2 text-teal-600 font-mono font-bold">Mean: {g.mean}</div>
                          <div className="text-slate-400 text-[10px]">Median: {g.median}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Correlation */}
        {activeTab === 'correlation' && corrData && (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Method:</span>
              {['pearson', 'spearman', 'kendall'].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setCorrMethod(m);
                    edaApi.getCorrelation(currentDataset.dataset_id, m).then(res => setCorrData(res.data));
                  }}
                  className={`px-3 py-1 text-xs rounded-lg font-semibold ${
                    corrMethod === m ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                  Strongest Positive Correlations
                </div>
                <div className="space-y-1.5 text-xs">
                  {corrData.top_positive?.map((p, i) => (
                    <div key={i} className="flex justify-between p-2 bg-white dark:bg-slate-800 rounded border border-slate-100 dark:border-slate-700">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{p.pair}</span>
                      <span className="font-mono font-bold text-emerald-600">+{p.correlation}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-bold text-rose-600 dark:text-rose-400 mb-2">
                  Strongest Negative Correlations
                </div>
                <div className="space-y-1.5 text-xs">
                  {corrData.top_negative?.map((p, i) => (
                    <div key={i} className="flex justify-between p-2 bg-white dark:bg-slate-800 rounded border border-slate-100 dark:border-slate-700">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{p.pair}</span>
                      <span className="font-mono font-bold text-rose-600">{p.correlation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: PCA */}
        {activeTab === 'multivariate' && pcaData && (
          <div className="space-y-4">
            <div className="text-xs text-slate-500">
              Principal Component Analysis (PCA) maps multidimensional continuous features onto 2 orthogonal axes.
              Explained Variance: PC1: {((pcaData.explained_variance?.[0] || 0) * 100).toFixed(1)}%, PC2: {((pcaData.explained_variance?.[1] || 0) * 100).toFixed(1)}%.
            </div>
            <div className="h-80 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis type="number" dataKey="pc1" name="PC1" tick={{ fontSize: 10 }} />
                  <YAxis type="number" dataKey="pc2" name="PC2" tick={{ fontSize: 10 }} />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter name="Projections" data={pcaData.points} fill="#6366f1" opacity={0.65} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 5: Descriptive stats */}
        {activeTab === 'stats' && overviewStats && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-2.5">Feature</th>
                  <th className="p-2.5">Mean</th>
                  <th className="p-2.5">Std</th>
                  <th className="p-2.5">Min</th>
                  <th className="p-2.5">Q25</th>
                  <th className="p-2.5">Median</th>
                  <th className="p-2.5">Q75</th>
                  <th className="p-2.5">Max</th>
                  <th className="p-2.5">Skewness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {overviewStats.numerical_stats?.map((s) => (
                  <tr key={s.column} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 font-mono text-[11px]">
                    <td className="p-2.5 font-sans font-bold text-slate-800 dark:text-slate-200">{s.column}</td>
                    <td className="p-2.5">{s.mean}</td>
                    <td className="p-2.5">{s.std}</td>
                    <td className="p-2.5">{s.min}</td>
                    <td className="p-2.5">{s.q25}</td>
                    <td className="p-2.5">{s.median}</td>
                    <td className="p-2.5">{s.q75}</td>
                    <td className="p-2.5">{s.max}</td>
                    <td className="p-2.5">{s.skewness}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
