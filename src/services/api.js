import axios from 'axios';

const getApiBase = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl) {
    const cleanUrl = envUrl.replace(/\/+$/, '');
    return cleanUrl.endsWith('/api') ? cleanUrl : `${cleanUrl}/api`;
  }
  return 'http://127.0.0.1:8000/api';
};

const API_BASE = getApiBase();

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const datasetApi = {
  uploadFile: (formData) => api.post('/datasets/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  loadBenchmark: (datasetName) => {
    const fd = new FormData();
    fd.append('dataset_name', datasetName);
    return api.post('/datasets/benchmark', fd);
  },
  getMetadata: (id) => api.get(`/datasets/${id}/metadata`),
  getPreview: (id, params) => api.get(`/datasets/${id}/preview`, { params }),
  listDatasets: () => api.get('/datasets/list'),
  deleteDataset: (id) => api.delete(`/datasets/${id}`),
};

export const profilingApi = {
  getProfile: (id) => api.get(`/profiling/${id}`),
};

export const cleaningApi = {
  imputeMissing: (id, payload) => api.post(`/cleaning/${id}/missing-values`, payload),
  removeDuplicates: (id, payload) => api.post(`/cleaning/${id}/duplicates`, payload),
  treatOutliers: (id, payload) => api.post(`/cleaning/${id}/outliers`, payload),
  convertTypes: (id, payload) => api.post(`/cleaning/${id}/data-types`, payload),
  cleanStrings: (id, payload) => api.post(`/cleaning/${id}/string-cleaning`, payload),
  getHistory: (id) => api.get(`/cleaning/${id}/history`),
  undo: (id) => api.post(`/cleaning/${id}/undo`),
  redo: (id) => api.post(`/cleaning/${id}/redo`),
  reset: (id) => api.post(`/cleaning/${id}/reset`),
};

export const transformationApi = {
  scale: (id, payload) => api.post(`/transformation/${id}/scaling`, payload),
  encode: (id, payload) => api.post(`/transformation/${id}/encoding`, payload),
  math: (id, payload) => api.post(`/transformation/${id}/math`, payload),
  datetime: (id, payload) => api.post(`/transformation/${id}/datetime`, payload),
  binning: (id, payload) => api.post(`/transformation/${id}/binning`, payload),
  derived: (id, payload) => api.post(`/transformation/${id}/derived`, payload),
};

export const edaApi = {
  getOverview: (id) => api.get(`/eda/${id}/overview`),
  getUnivariate: (id, column) => api.get(`/eda/${id}/univariate`, { params: { column } }),
  getBivariate: (id, x_col, y_col) => api.get(`/eda/${id}/bivariate`, { params: { x_col, y_col } }),
  getCorrelation: (id, method = 'pearson') => api.get(`/eda/${id}/correlation`, { params: { method } }),
  getMultivariate: (id, columns) => api.get(`/eda/${id}/multivariate`, { params: { columns } }),
};

export const hypothesisApi = {
  generate: (id) => api.post(`/hypothesis/${id}/generate`),
  create: (id, payload) => api.post(`/hypothesis/${id}/create`, payload),
  getAll: (id) => api.get(`/hypothesis/${id}`),
  runTest: (id, payload) => api.post(`/hypothesis/${id}/test`, payload),
  getResults: (id) => api.get(`/hypothesis/${id}/results`),
};

export const featureApi = {
  evaluateSelection: (id, payload) => api.post(`/features/${id}/selection`, payload),
};

export const modelApi = {
  detectTask: (id, payload) => api.post(`/models/${id}/detect-task`, payload),
  recommend: (id, payload) => api.post(`/models/${id}/recommend`, payload),
  train: (id, payload) => api.post(`/models/${id}/train`, payload),
  getExperiments: (id) => api.get(`/models/${id}/experiments`),
  explain: (id, experimentId) => api.get(`/models/${id}/explain/${experimentId}`),
};

export const aiApi = {
  getStatus: () => api.get('/ai/status'),
  interpretDataset: (id) => api.post(`/ai/${id}/interpret-dataset`),
  interpretHypothesis: (id, payload) => api.post(`/ai/${id}/interpret-hypothesis`, payload),
  interpretModel: (id, payload) => api.post(`/ai/${id}/interpret-model`, payload),
  chat: (id, payload) => api.post(`/ai/${id}/chat`, payload),
};

export const reportApi = {
  generate: (id) => api.post(`/reports/${id}/generate`),
  downloadUrl: (id, fmt) => `${API_BASE}/reports/${id}/download/${fmt}`,
};

export default api;
