import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { aiApi } from '../../services/api';
import { Sparkles, X, Send, Bot, User, CheckCircle, AlertCircle } from 'lucide-react';

export const CopilotDrawer = () => {
  const { copilotOpen, setCopilotOpen, currentDataset, activeStage } = useData();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your DataSense AI Copilot. Ask me anything about your dataset, statistical assumptions, hypothesis testing, or machine learning pipelines.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    aiApi.getStatus().then((res) => setAiStatus(res.data)).catch(() => {});
  }, []);

  if (!copilotOpen) return null;

  const handleSend = async (customText) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || !currentDataset) return;

    const userMsg = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await aiApi.chat(currentDataset.dataset_id, {
        message: textToSend,
        current_stage: activeStage,
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.reply }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Error connecting to AI service. Please verify backend is running.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    'Explain my data quality score',
    'Which hypotheses are strongest?',
    'What cleaning operations do you recommend?',
    'Explain the winning ML model',
  ];

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">DataSense AI Copilot</h3>
        </div>
        <button
          onClick={() => setCopilotOpen(false)}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Status banner */}
      <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-[11px] flex items-center justify-between border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-1.5 truncate">
          {aiStatus?.is_live ? (
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          )}
          <span className="truncate text-slate-600 dark:text-slate-300">
            {aiStatus?.mode || 'Checking AI status...'}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex items-start space-x-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && (
              <div className="w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </div>
            )}
            <div
              className={`p-3 rounded-xl max-w-[82%] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-teal-600 text-white rounded-br-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs'
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
            {m.role === 'user' && (
              <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center space-x-2 text-slate-400 italic text-xs">
            <Bot className="w-3.5 h-3.5 animate-spin" />
            <span>Analyzing statistical context...</span>
          </div>
        )}
      </div>

      {/* Quick suggestions */}
      <div className="p-2.5 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800 overflow-x-auto flex space-x-1.5 scrollbar-none">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            disabled={!currentDataset}
            onClick={() => handleSend(q)}
            className="text-[10px] whitespace-nowrap px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full hover:border-teal-500 text-slate-600 dark:text-slate-300 transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={currentDataset ? 'Ask Copilot about your data...' : 'Load dataset to chat...'}
          disabled={!currentDataset || loading}
          className="flex-1 text-xs px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg border-none focus:ring-1 focus:ring-teal-500 text-slate-800 dark:text-slate-100 outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!currentDataset || !input.trim() || loading}
          className="p-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-40 transition"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
