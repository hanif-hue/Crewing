import React, { createContext, useContext, useEffect, useState } from 'react';
import { MODULES } from '../mock';

const RecordsContext = createContext(null);
const STORAGE_KEY = 'maritime_ops_records_v2';

function seed() {
  // deep clone module records into a { moduleId: [records] } map
  const map = {};
  MODULES.forEach((m) => {
    map[m.id] = m.records.map((r) => ({ ...r }));
  });
  return map;
}

export function RecordsProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return seed();
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const getRecords = (moduleId) => data[moduleId] || [];

  const addRecord = (moduleId, record) => {
    const id = `${moduleId}-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      [moduleId]: [{ id, ...record }, ...(prev[moduleId] || [])],
    }));
  };

  const updateRecord = (moduleId, id, patch) => {
    setData((prev) => ({
      ...prev,
      [moduleId]: (prev[moduleId] || []).map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  };

  const deleteRecord = (moduleId, id) => {
    setData((prev) => ({
      ...prev,
      [moduleId]: (prev[moduleId] || []).filter((r) => r.id !== id),
    }));
  };

  const resetDemo = () => setData(seed());

  const allRecords = Object.values(data).flat();
  const stats = {
    total: allRecords.length,
    pending: allRecords.filter((r) => r.status === 'Pending').length,
    process: allRecords.filter((r) => r.status === 'Process').length,
    completed: allRecords.filter((r) => r.status === 'Completed').length,
  };

  return (
    <RecordsContext.Provider value={{ data, getRecords, addRecord, updateRecord, deleteRecord, resetDemo, stats }}>
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords() {
  const ctx = useContext(RecordsContext);
  if (!ctx) throw new Error('useRecords must be used within RecordsProvider');
  return ctx;
}
