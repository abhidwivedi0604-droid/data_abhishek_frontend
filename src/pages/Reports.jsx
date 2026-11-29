import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { reportApi } from '../services/api';
import { FileText, Download, CheckCircle2, Code, FileSpreadsheet, Layers } from 'lucide-react';

export const Reports = () => {
  const { currentDataset } = useData();
  const [generating, setGenerating] = useState(false);
  const [reportReady, setReportReady] = useState(false);

  const handleGenerate = async () => {
    if (!currentDataset) return;
    setGenerating(true);
    try {
      await reportApi.generate(currentDataset.dataset_id);
      setReportReady(true);
    } catch (e) {
      alert('Report generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  if (!currentDataset) {
    return <div className="p-8 text-center text-xs text-slate-500">Please select a dataset first.</div>;
  }

  const exportFormats = [
    {
      format: 'html',
      title: 'Interactive HTML Report',
      desc: 'Complete self-contained interactive report with charts, statistical findings, and quality scores.',
      icon: FileText,
      ext: '.html',
    },
    {
      format: 'pdf',
      title: 'Formal PDF Report',
      desc: 'Printable executive summary document generated with ReportLab with tables and audit records.',
      icon: Layers,
      ext: '.pdf',
    },
    {
      format: 'ipynb',
      title: 'Jupyter Notebook (.ipynb)',
      desc: 'Reproducible scientific Python code reproducing the entire data ingestion, testing, and modeling pipeline.',
      icon: Code,
      ext: '.ipynb',
    },
    {
      format: 'csv',
      title: 'Cleaned Dataset (.csv)',
      desc: 'Export the current working dataset with all cleaning, imputation, and transformations applied.',
      icon: FileSpreadsheet,
      ext: '.csv',
    },
    {
      format: 'json',
      title: 'Session Metadata (.json)',
      desc: 'Machine-readable JSON schema containing the full audit history, statistical parameters, and metrics.',
      icon: FileText,
      ext: '.json',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
      <div>
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-[11px] font-bold mb-1">
          <FileText className="w-3.5 h-3.5" />
          <span>Publish & Reproduce</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">
          Data Science Report & Export Center
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Generate comprehensive audit reports, download transformed data, or export reproducible Python notebooks.
        </p>
      </div>

      {/* Generate Action Banner */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Compile End-to-End Workspace Findings
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Aggregates ingestion metadata, cleaning logs, verified statistical tests, and machine learning models.
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs transition shrink-0"
        >
          {generating ? 'Compiling Artifacts...' : 'Generate Comprehensive Report'}
        </button>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exportFormats.map((f) => {
          const Icon = f.icon;
          const downloadUrl = reportApi.downloadUrl(currentDataset.dataset_id, f.format);

          return (
            <div
              key={f.format}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between hover:border-teal-500 transition"
            >
              <div>
                <div className="flex items-center space-x-3 mb-2.5">
                  <div className="p-2.5 bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 rounded-xl">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {f.title}
                    </h4>
                    <span className="font-mono text-[10px] text-slate-400">{f.ext}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                  {f.desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={downloadUrl}
                  download
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {f.ext}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
