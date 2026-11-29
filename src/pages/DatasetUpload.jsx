import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { datasetApi } from '../services/api';
import { 
  Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, 
  Sparkles, Layers, FileSpreadsheet, Activity, DollarSign, Home 
} from 'lucide-react';

export const DatasetUpload = () => {
  const { selectDataset, navigateToStage } = useData();
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [excelSheets, setExcelSheets] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileUpload = async (file, sheetName = null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);
    if (sheetName) {
      formData.append('sheet_name', sheetName);
    }

    try {
      const res = await datasetApi.uploadFile(formData);
      if (res.data.status === 'sheets_available') {
        setSelectedFile(file);
        setExcelSheets(res.data.sheets);
        setUploading(false);
        return;
      }
      setExcelSheets(null);
      setUploadResult(res.data);
      selectDataset(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to parse uploaded dataset.');
    } finally {
      setUploading(false);
    }
  };

  const handleBenchmarkLoad = async (benchmarkKey) => {
    setUploading(true);
    setError(null);
    setUploadResult(null);
    setExcelSheets(null);

    try {
      const res = await datasetApi.loadBenchmark(benchmarkKey);
      setUploadResult(res.data);
      selectDataset(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load benchmark dataset.');
    } finally {
      setUploading(false);
    }
  };

  const benchmarks = [
    {
      key: 'clinical_trial',
      title: 'Clinical Drug Trial',
      badge: 'Biomedical & Paired Stats',
      icon: Activity,
      desc: 'Blood pressure before/after, treatment groups, cholesterol, and recovery outcome. Ideal for t-tests, ANOVA, and logistic regression.',
    },
    {
      key: 'customer_churn',
      title: 'Customer Churn & Retention',
      badge: 'Marketing & Classification',
      icon: DollarSign,
      desc: 'Monthly charges, tenure, tech support, and churn binary labels. Ideal for Chi-Square, Random Forest, and Gradient Boosting.',
    },
    {
      key: 'housing_prices',
      title: 'Real Estate Valuation',
      badge: 'Continuous Regression',
      icon: Home,
      desc: 'Continuous sale price, living area, bedrooms, neighborhood, and garage. Ideal for Correlation, OLS, Ridge, and Lasso.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      {/* Page Heading */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Autonomous Statistical & Machine Learning Workspace</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Start Your Data Science Journey
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          Upload your dataset and transform raw data into meaningful insights, statistical evidence, and predictive models.
        </p>
      </div>

      {/* Error alert */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 flex items-start space-x-3 text-rose-800 dark:text-rose-200 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Dataset Ingestion Error</div>
            <div>{error}</div>
          </div>
        </div>
      )}

      {/* Sheet selection modal / banner if multi-sheet Excel */}
      {excelSheets && (
        <div className="mb-6 p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900">
          <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200 mb-2">
            Multiple Worksheets Detected in Workbook
          </h3>
          <p className="text-xs text-amber-700 dark:text-amber-300 mb-4">
            Please choose which sheet you want to import into DataSense AI:
          </p>
          <div className="flex flex-wrap gap-2">
            {excelSheets.map((sheet) => (
              <button
                key={sheet}
                onClick={() => handleFileUpload(selectedFile, sheet)}
                className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
              >
                {sheet}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Upload Area */}
      {!uploadResult ? (
        <div className="space-y-8">
          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files?.length) {
                handleFileUpload(e.dataTransfer.files[0]);
              }
            }}
            className={`border-2 border-dashed rounded-2xl p-10 sm:p-14 text-center transition-all cursor-pointer ${
              dragOver
                ? 'border-teal-500 bg-teal-50/50 dark:bg-teal-950/30 scale-[1.01]'
                : 'border-slate-300 dark:border-slate-700 hover:border-teal-500 bg-white dark:bg-slate-900'
            }`}
            onClick={() => document.getElementById('file-upload-input').click()}
          >
            <input
              id="file-upload-input"
              type="file"
              className="hidden"
              accept=".csv,.xlsx,.xls,.json,.jsonl,.parquet,.tsv,.txt"
              onChange={(e) => e.target.files?.length && handleFileUpload(e.target.files[0])}
            />
            <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-900/60 text-teal-600 dark:text-teal-400 mx-auto flex items-center justify-center mb-4 shadow-inner">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
              {uploading ? 'Processing & Validating Dataset...' : 'Drag & drop your dataset here, or browse files'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-md mx-auto">
              Supported formats: <span className="font-semibold text-slate-700 dark:text-slate-300">.csv, .xlsx, .xls, .json, .jsonl, .parquet, .tsv</span> (up to 100MB)
            </p>
            {uploading && (
              <div className="mt-5 w-48 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                <div className="bg-teal-600 h-1.5 rounded-full animate-pulse w-3/4"></div>
              </div>
            )}
          </div>

          {/* Benchmark datasets */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Layers className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Or Load An Industry Benchmark Dataset (Instant Setup)
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {benchmarks.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.key}
                    onClick={() => handleBenchmarkLoad(b.key)}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 group-hover:bg-teal-500 group-hover:text-white transition">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {b.badge}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                        {b.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {b.desc}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-teal-600 dark:text-teal-400 group-hover:translate-x-1 transition-transform">
                      <span>Load Dataset</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Successful Upload Screen */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center space-x-3 text-emerald-600 dark:text-emerald-400 mb-6">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                Dataset Successfully Loaded & Validated
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Schema parsed, types detected, and initial diagnostic metadata generated.
              </p>
            </div>
          </div>

          {/* High-level metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Rows</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                {uploadResult.total_rows.toLocaleString()}
              </div>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Columns</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                {uploadResult.total_columns}
              </div>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Numerical / Categorical</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                {uploadResult.numeric_columns_count} / {uploadResult.categorical_columns_count}
              </div>
            </div>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Missing Cells</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">
                {uploadResult.missing_cells}
              </div>
            </div>
          </div>

          {/* Quick Preview Table */}
          <div className="mb-6">
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Initial Sample Preview (First 5 Rows)
            </div>
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    {uploadResult.columns.slice(0, 8).map((col) => (
                      <th key={col} className="p-2.5 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                    {uploadResult.columns.length > 8 && (
                      <th className="p-2.5 text-slate-400">+{uploadResult.columns.length - 8} more</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {uploadResult.preview_sample.slice(0, 5).map((row, i) => (
                    <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {uploadResult.columns.slice(0, 8).map((col) => (
                        <td key={col} className="p-2.5 whitespace-nowrap font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {row[col] !== null ? String(row[col]) : <span className="text-amber-500 italic">null</span>}
                        </td>
                      ))}
                      {uploadResult.columns.length > 8 && (
                        <td className="p-2.5 text-slate-400">...</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Next Button */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setUploadResult(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Upload Different File
            </button>
            <button
              onClick={() => navigateToStage('understanding')}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all hover:scale-[1.02]"
            >
              <span>Start Analysis in Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
