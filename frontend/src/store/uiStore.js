import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUIStore = create(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'dark',
      activeProject: null,

      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setActiveProject: (id) => set({ activeProject: id }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'ui-storage' }
  )
)

export default useUIStore
