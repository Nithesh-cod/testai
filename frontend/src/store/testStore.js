import { create } from 'zustand'

const useTestStore = create((set) => ({
  testCases: [],
  selectedProject: null,
  generating: false,

  setTestCases: (cases) => set({ testCases: cases }),
  setSelectedProject: (project) => set({ selectedProject: project }),
  setGenerating: (val) => set({ generating: val }),
  addTestCase: (tc) => set((state) => ({ testCases: [tc, ...state.testCases] })),
  removeTestCase: (id) =>
    set((state) => ({ testCases: state.testCases.filter((t) => t.id !== id) })),
  clearTestCases: () => set({ testCases: [] }),
}))

export default useTestStore
