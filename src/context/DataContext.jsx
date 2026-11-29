import React, { createContext, useContext, useState, useEffect } from 'react';
import { datasetApi } from '../services/api';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const [currentDataset, setCurrentDataset] = useState(() => {
    const saved = localStorage.getItem('datasense_dataset');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeStage, setActiveStage] = useState(() => {
    return localStorage.getItem('datasense_stage') || 'upload';
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('datasense_theme') || 'light';
  });

  const [copilotOpen, setCopilotOpen] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('datasense_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const selectDataset = (dataset) => {
    setCurrentDataset(dataset);
    if (dataset) {
      localStorage.setItem('datasense_dataset', JSON.stringify(dataset));
    } else {
      localStorage.removeItem('datasense_dataset');
    }
  };

  const refreshDatasetMetadata = async () => {
    if (!currentDataset?.dataset_id) return;
    try {
      const res = await datasetApi.getMetadata(currentDataset.dataset_id);
      const updated = { ...currentDataset, ...res.data };
      selectDataset(updated);
    } catch (e) {
      console.error('Failed to refresh dataset metadata', e);
    }
  };

  const navigateToStage = (stageKey) => {
    setActiveStage(stageKey);
    localStorage.setItem('datasense_stage', stageKey);
  };

  return (
    <DataContext.Provider
      value={{
        currentDataset,
        selectDataset,
        activeStage,
        navigateToStage,
        refreshDatasetMetadata,
        theme,
        toggleTheme,
        copilotOpen,
        setCopilotOpen,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
