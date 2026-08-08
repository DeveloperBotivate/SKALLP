import { dummyData } from './dummyData';

export const getDb = () => {
  const data = localStorage.getItem('skallp_db_v2');
  if (data) return JSON.parse(data);
  return dummyData;
};

export const saveDb = (data) => {
  localStorage.setItem('skallp_db_v2', JSON.stringify(data));
};

export const initDb = (initialData) => {
  if (!localStorage.getItem('skallp_db_v2')) {
    saveDb(initialData);
  }
};

export const getNextId = (tableArray) => {
  if (!tableArray || tableArray.length === 0) return 1;
  return Math.max(...tableArray.map(r => Number(r.id) || 0)) + 1;
};
