import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { hypothesisApi } from '../services/api';
import { 
  FlaskConical, Sparkles, PlusCircle, CheckCircle2, 
  ArrowRight, AlertCircle, FileText, ChevronRight 
} from 'lucide-react';

export const HypothesisLab = () => {
  const { currentDataset, navigateToStage } = useData();
  const [hypotheses, setHypotheses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModal, setCreateModal] = useState(false);

  // Custom hypothesis form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('two_group_difference');
  const [nullHypo, setNullHypo] = useState('');
  const [altHypo, setAltHypo] = useState('');
  const [var1, setVar1] = useState('');
  const [var2, setVar2] = useState('');
  const [testName, setTestName] = useState('Two-Sample t-Test');

  const fetchHypotheses = async () => {
    if (!currentDataset?.dataset_id) return;
    setLoading(true);
    try {
      const res = await hypothesisApi.getAll(currentDataset.dataset_id);
      setHypotheses(res.data.hypotheses || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHypotheses();
  }, [currentDataset]);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await hypothesisApi.generate(currentDataset.dataset_id);
      setHypotheses(res.data.hypotheses || []);
    } catch (e) {
      alert('Failed to generate hypotheses.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCustom = async (e) => {
    e.preventDefault();
    if (!title || !nullHypo || !altHypo) return;

    try {
      await hypothesisApi.create(currentDataset.dataset_id, {
        title,
        category,
        null_hypothesis: nullHypo,
        alt_hypothesis: altHypo,
        variables: [var1, var2].filter(Boolean),
        recommended_test: testName,
      });
      setCreateModal(false);
      setTitle('');
      setNullHypo('');
      setAltHypo('');
      fetchHypotheses();
    } catch (err) {
      alert('Failed to create custom hypothesis.');
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Empirical Hypothesis Formulation</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Hypothesis Lab
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Formulate mathematically testable research questions, null (H₀) and alternative (H₁) hypotheses before statistical execution.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setCreateModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Custom Hypothesis</span>
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loading ? 'Discovering...' : 'Generate Hypotheses with AI'}</span>
          </button>
        </div>
      </div>

      {/* Hypotheses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hypotheses.map((h, i) => (
          <div
            key={h.id || i}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-500/80 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                  {h.recommended_test?.split('(')[0] || 'Statistical Test'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">#{i + 1}</span>
              </div>

              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                {h.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 italic">
                "{h.research_question}"
              </p>

              <div className="space-y-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700/60">
                <div>
                  <span className="font-bold text-slate-700 dark:text-slate-200">H₀ (Null): </span>
                  <span className="text-slate-600 dark:text-slate-400">{h.null_hypothesis}</span>
                </div>
                <div>
                  <span className="font-bold text-teal-700 dark:text-teal-300">H₁ (Alternative): </span>
                  <span className="text-slate-600 dark:text-slate-400">{h.alt_hypothesis}</span>
                </div>
              </div>

              {h.required_assumptions && (
                <div className="mt-3 text-[11px] text-slate-500 flex items-start space-x-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  <span><strong>Assumptions:</strong> {h.required_assumptions}</span>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono text-slate-400">
                Variables: {h.variables?.join(', ') || 'Auto'}
              </span>
              <button
                onClick={() => navigateToStage('hypothesis_testing')}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold text-xs transition"
              >
                <span>Test in Engine</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Custom Creation Modal */}
      {createModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Create Custom Research Hypothesis
            </h3>
            <form onSubmit={handleCreateCustom} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Difference in Monthly Charges by Contract Type"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Null Hypothesis (H₀)</label>
                <input
                  type="text"
                  required
                  value={nullHypo}
                  onChange={(e) => setNullHypo(e.target.value)}
                  placeholder="e.g., Mean charges are equal across all contract groups (μ₁ = μ₂)."
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Alternative Hypothesis (H₁)</label>
                <input
                  type="text"
                  required
                  value={altHypo}
                  onChange={(e) => setAltHypo(e.target.value)}
                  placeholder="e.g., At least one contract group differs significantly."
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Primary Variable (X)</label>
                  <input
                    type="text"
                    value={var1}
                    onChange={(e) => setVar1(e.target.value)}
                    placeholder="e.g., contract_type"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Variable (Y)</label>
                  <input
                    type="text"
                    value={var2}
                    onChange={(e) => setVar2(e.target.value)}
                    placeholder="e.g., monthly_charges"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 text-white rounded-lg font-bold hover:bg-teal-700"
                >
                  Save Hypothesis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
