import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

const ComparisonContext = createContext();

export function ComparisonProvider({ children }) {
  const [selectedProperties, setSelectedProperties] = useState(() => {
    const saved = localStorage.getItem('comparisonProperties');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('comparisonProperties', JSON.stringify(selectedProperties));
  }, [selectedProperties]);

  const addToComparison = (property) => {
    if (selectedProperties.find(p => p.id === property.id)) {
      toast.info('Property already in comparison');
      return;
    }
    
    if (selectedProperties.length >= 4) {
      toast.error('Maximum 4 properties can be compared');
      return;
    }

    setSelectedProperties(prev => [...prev, property]);
    toast.success('Added to comparison');
  };

  const removeFromComparison = (propertyId) => {
    setSelectedProperties(prev => prev.filter(p => p.id !== propertyId));
    toast.success('Removed from comparison');
  };

  const clearComparison = () => {
    setSelectedProperties([]);
    toast.success('Comparison cleared');
  };

  const isInComparison = (propertyId) => {
    return selectedProperties.some(p => p.id === propertyId);
  };

  return (
    <ComparisonContext.Provider value={{
      selectedProperties,
      addToComparison,
      removeFromComparison,
      clearComparison,
      isInComparison
    }}>
      {children}
    </ComparisonContext.Provider>
  );
}

export function useComparison() {
  const context = useContext(ComparisonContext);
  if (!context) {
    throw new Error('useComparison must be used within ComparisonProvider');
  }
  return context;
}