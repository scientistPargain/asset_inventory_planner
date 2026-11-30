"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type ShellState = { title: string; actions: ReactNode };
type ShellDispatch = (s: Partial<ShellState>) => void;

const StateCtx = createContext<ShellState>({ title: "", actions: null });
const DispatchCtx = createContext<ShellDispatch>(() => {});

export function ShellProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ShellState>({ title: "", actions: null });
  const setShell = useCallback<ShellDispatch>((s) => setState((p) => {
    const next = { ...p, ...s };
    return next.title === p.title && next.actions === p.actions ? p : next;
  }), []);
  return <DispatchCtx.Provider value={setShell}><StateCtx.Provider value={state}>{children}</StateCtx.Provider></DispatchCtx.Provider>;
}

export function useShellState() { return useContext(StateCtx); }
export function useShellDispatch() { return useContext(DispatchCtx); }

export function usePageShell(title: string, actions?: ReactNode) {
  const setShell = useShellDispatch();
  const actionsRef = useRef(actions);
  actionsRef.current = actions;
  useEffect(() => {
    setShell({ title, actions: actionsRef.current ?? null });
    return () => { setShell({ title: "", actions: null }); };
  }, [title, setShell]);
  const prevActions = useRef(actions);
  useEffect(() => {
    if (prevActions.current === actionsRef.current) return;
    prevActions.current = actionsRef.current;
    setShell({ actions: actionsRef.current ?? null });
  });
}
