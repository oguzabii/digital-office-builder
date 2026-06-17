"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DepartmentId } from "@/lib/departments";
import {
  type OfficeMode,
  type OfficeState,
  defaultOfficeState,
  loadOfficeState,
  saveOfficeState,
} from "@/lib/office-state";

type StatePatch =
  | Partial<OfficeState>
  | ((prev: OfficeState) => OfficeState);

interface OfficeStateContextValue {
  /** True once the persisted state has loaded from localStorage. */
  ready: boolean;
  state: OfficeState;
  update: (patch: StatePatch) => void;
  reset: () => void;
  /** Ephemeral (non-persisted) view state for the Office View. */
  mode: OfficeMode;
  setMode: (mode: OfficeMode) => void;
  selectedDepartmentId: DepartmentId | null;
  setSelectedDepartmentId: (id: DepartmentId | null) => void;
}

const OfficeStateContext = createContext<OfficeStateContextValue | null>(null);

export function OfficeStateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<OfficeState>(() => defaultOfficeState());
  const [mode, setMode] = useState<OfficeMode>("live");
  const [selectedDepartmentId, setSelectedDepartmentId] =
    useState<DepartmentId | null>(null);

  // Load persisted state after mount to avoid hydration mismatches. This is an
  // intentional one-time sync from an external store (localStorage).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setState(loadOfficeState());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Persist on every change once we've loaded.
  useEffect(() => {
    if (ready) saveOfficeState(state);
  }, [state, ready]);

  const update = useCallback((patch: StatePatch) => {
    setState((prev) =>
      typeof patch === "function" ? patch(prev) : { ...prev, ...patch },
    );
  }, []);

  const reset = useCallback(() => setState(defaultOfficeState()), []);

  const value = useMemo<OfficeStateContextValue>(
    () => ({
      ready,
      state,
      update,
      reset,
      mode,
      setMode,
      selectedDepartmentId,
      setSelectedDepartmentId,
    }),
    [ready, state, update, reset, mode, selectedDepartmentId],
  );

  return (
    <OfficeStateContext.Provider value={value}>
      {children}
    </OfficeStateContext.Provider>
  );
}

export function useOfficeState(): OfficeStateContextValue {
  const ctx = useContext(OfficeStateContext);
  if (!ctx) {
    throw new Error("useOfficeState must be used within OfficeStateProvider");
  }
  return ctx;
}
