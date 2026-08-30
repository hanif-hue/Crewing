import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { TOKEN_KEY } from '../lib/api';
import { MODULES } from '../mock';
import { useAuth } from './AuthContext';

const RecordsContext = createContext(null);

function emptyMap() {
  const map = {};
  MODULES.forEach((m) => { map[m.id] = []; });
  return map;
}

export function RecordsProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState(emptyMap());
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) { setData(emptyMap()); setLoading(false); return; }
    setLoading(true);
    try {
      const res = await api.get('/records');
      setData({ ...emptyMap(), ...res.data });
    } catch (e) {
      setData(emptyMap());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh, user]);

  const getRecords = (moduleId) => data[moduleId] || [];

  const addRecord = async (moduleId, record) => {
    const res = await api.post(`/records/${moduleId}`, record);
    setData((prev) => ({ ...prev, [moduleId]: [res.data, ...(prev[moduleId] || [])] }));
    return res.data;
  };

  const updateRecord = async (moduleId, id, patch) => {
    const { id: _omit, ...fields } = patch;
    const res = await api.put(`/records/${moduleId}/${id}`, fields);
    setData((prev) => ({
      ...prev,
      [moduleId]: (prev[moduleId] || []).map((r) => (r.id === id ? res.data : r)),
    }));
    return res.data;
  };

  const deleteRecord = async (moduleId, id) => {
    await api.delete(`/records/${moduleId}/${id}`);
    setData((prev) => ({
      ...prev,
      [moduleId]: (prev[moduleId] || []).filter((r) => r.id !== id),
    }));
  };

  const resetDemo = async () => {
    const res = await api.post('/records/reset');
    setData({ ...emptyMap(), ...res.data });
  };

  const allRecords = Object.values(data).flat();
  const stats = {
    total: allRecords.length,
    pending: allRecords.filter((r) => r.status === 'Pending').length,
    process: allRecords.filter((r) => r.status === 'Process').length,
    completed: allRecords.filter((r) => r.status === 'Completed').length,
  };

  return (
    <RecordsContext.Provider value={{ data, loading, refresh, getRecords, addRecord, updateRecord, deleteRecord, resetDemo, stats }}>
      {children}
    </RecordsContext.Provider>
  );
}

export function useRecords() {
  const ctx = useContext(RecordsContext);
  if (!ctx) throw new Error('useRecords must be used within RecordsProvider');
  return ctx;
}
