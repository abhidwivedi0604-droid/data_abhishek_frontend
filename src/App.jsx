import React from 'react';
import { useData } from './context/DataContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { WorkflowStepper } from './components/layout/WorkflowStepper';
import { CopilotDrawer } from './components/ai/CopilotDrawer';

// Stage Pages
import { DatasetUpload } from './pages/DatasetUpload';
import { DataUnderstanding } from './pages/DataUnderstanding';
import { DataPreview } from './pages/DataPreview';
import { DataCleaning } from './pages/DataCleaning';
import { DataTransformation } from './pages/DataTransformation';
import { EDA } from './pages/EDA';
import { HypothesisLab } from './pages/HypothesisLab';
import { HypothesisTesting } from './pages/HypothesisTesting';
import { FeatureSelection } from './pages/FeatureSelection';
import { ModelSelection } from './pages/ModelSelection';
import { ModelTraining } from './pages/ModelTraining';
import { ModelEvaluation } from './pages/ModelEvaluation';
import { ExplainableAI } from './pages/ExplainableAI';
import { Reports } from './pages/Reports';

export default function App() {
  const { activeStage, currentDataset } = useData();

  const renderActiveStage = () => {
    // If no dataset loaded, ALWAYS render DatasetUpload as required by the spec
    if (!currentDataset) {
      return <DatasetUpload />;
    }

    switch (activeStage) {
      case 'upload':
        return <DatasetUpload />;
      case 'understanding':
        return <DataUnderstanding />;
      case 'preview':
        return <DataPreview />;
      case 'cleaning':
        return <DataCleaning />;
      case 'transformation':
        return <DataTransformation />;
      case 'eda':
        return <EDA />;
      case 'hypothesis_lab':
        return <HypothesisLab />;
      case 'hypothesis_testing':
        return <HypothesisTesting />;
      case 'feature_selection':
        return <FeatureSelection />;
      case 'model_selection':
        return <ModelSelection />;
      case 'model_training':
        return <ModelTraining />;
      case 'model_evaluation':
        return <ModelEvaluation />;
      case 'explainability':
        return <ExplainableAI />;
      case 'reports':
        return <Reports />;
      default:
        return <DatasetUpload />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors duration-200">
      <Navbar />
      <WorkflowStepper />

      <div className="flex-1 flex overflow-hidden">
        {currentDataset && <Sidebar />}

        <main className="flex-1 overflow-y-auto">
          {renderActiveStage()}
        </main>
      </div>

      <CopilotDrawer />
    </div>
  );
}
