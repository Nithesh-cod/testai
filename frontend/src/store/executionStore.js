import { create } from 'zustand'

const useExecutionStore = create((set) => ({
  currentRun: null,
  logs: [],
  running: false,
  progress: 0,

  setCurrentRun: (run) => set({ currentRun: run }),
  setRunning: (val) => set({ running: val }),
  setProgress: (pct) => set({ progress: pct }),
  appendLog: (log) =>
    set((state) => ({ logs: [...state.logs.slice(-200), log] })),
  clearLogs: () => set({ logs: [] }),
  resetExecution: () =>
    set({ currentRun: null, logs: [], running: false, progress: 0 }),
}))

export default useExecutionStore
