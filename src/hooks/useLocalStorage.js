import { useState, useEffect } from 'react';

export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  };

  const removeValue = () => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  };

  const clearAll = () => {
    try {
      window.localStorage.clear();
      setStoredValue(initialValue);
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  };

  return [storedValue, setValue, removeValue, clearAll];
};

export const useAnalysisHistory = () => {
  const [history, setHistory, , clearHistory] = useLocalStorage('eyecheck_history', []);
  
  const addToHistory = (analysis) => {
    const newEntry = {
      id: `analysis_${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...analysis,
      defects: analysis.defects?.map(d => d.name) || []
    };
    
    const updatedHistory = [newEntry, ...history].slice(0, 50); // Keep last 50 entries
    setHistory(updatedHistory);
    
    return newEntry.id;
  };
  
  const getHistory = () => {
    return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };
  
  const getStats = () => {
    if (history.length === 0) return {};
    
    const defectCounts = {};
    const prescriptionTrends = [];
    
    history.forEach(entry => {
      entry.defects?.forEach(defect => {
        defectCounts[defect] = (defectCounts[defect] || 0) + 1;
      });
      
      if (entry.prescription?.OD?.SPH) {
        prescriptionTrends.push({
          date: entry.timestamp,
          sph: entry.prescription.OD.SPH
        });
      }
    });
    
    return {
      totalAnalyses: history.length,
      defectCounts,
      prescriptionTrends: prescriptionTrends.slice(-10), // Last 10
      lastAnalysis: history[0]?.timestamp
    };
  };
  
  return {
    history: getHistory(),
    addToHistory,
    getStats,
    clearHistory
  };
};