import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { applicationApi } from '../lib/api';
import type { Application } from '../lib/types';
import { useAuth } from './AuthContext';

interface MyApplicationsValue {
  applications: Application[];
  loading: boolean;
  appliedJobIds: Set<number>;
  refresh: () => Promise<void>;
}

const MyApplicationsContext = createContext<MyApplicationsValue | undefined>(undefined);

/** Candidate's own applications, shared so job cards/details can show "Đã ứng tuyển". */
export const MyApplicationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isCandidate, user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const requestEpochRef = useRef(0);

  const refresh = useCallback(async () => {
    const epoch = ++requestEpochRef.current;
    if (!isCandidate) {
      setApplications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await applicationApi.mine();
      if (epoch === requestEpochRef.current) {
        setApplications(list);
      }
    } catch {
      if (epoch === requestEpochRef.current) {
        setApplications([]);
      }
    } finally {
      if (epoch === requestEpochRef.current) {
        setLoading(false);
      }
    }
  }, [isCandidate]);

  useEffect(() => {
    const epoch = ++requestEpochRef.current;
    if (!isCandidate) {
      setApplications([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    applicationApi
      .mine()
      .then((list) => {
        if (epoch === requestEpochRef.current) setApplications(list);
      })
      .catch(() => {
        if (epoch === requestEpochRef.current) setApplications([]);
      })
      .finally(() => {
        if (epoch === requestEpochRef.current) setLoading(false);
      });
    return () => {
      requestEpochRef.current++;
    };
  }, [isCandidate, user?.id]);

  const value = useMemo(
    () => ({ applications, loading, appliedJobIds: new Set(applications.map((a) => a.jobId)), refresh }),
    [applications, loading, refresh],
  );

  return <MyApplicationsContext.Provider value={value}>{children}</MyApplicationsContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useMyApplications() {
  const ctx = useContext(MyApplicationsContext);
  if (!ctx) throw new Error('useMyApplications must be used within MyApplicationsProvider');
  return ctx;
}
