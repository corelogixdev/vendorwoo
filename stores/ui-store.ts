import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface UIState {
  // Sidebar
  sidebarCollapsed: boolean
  sidebarMobileOpen: boolean

  // Modals
  activeModal: string | null
  modalData: Record<string, unknown> | null

  // Theme
  theme: 'light' | 'dark' | 'system'

  // Notifications
  unreadNotifications: number

  // Page loading
  pageLoading: boolean

  // Toast queue (for managing toast state if needed)
  toastQueue: ToastItem[]

  // Actions
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setSidebarMobileOpen: (open: boolean) => void
  openModal: (modalId: string, data?: Record<string, unknown>) => void
  closeModal: () => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setUnreadNotifications: (count: number) => void
  incrementUnreadNotifications: () => void
  decrementUnreadNotifications: () => void
  setPageLoading: (loading: boolean) => void
  addToast: (toast: Omit<ToastItem, 'id'>) => void
  removeToast: (id: string) => void
  clearToasts: () => void
}

interface ToastItem {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Initial state
      sidebarCollapsed: false,
      sidebarMobileOpen: false,
      activeModal: null,
      modalData: null,
      theme: 'system',
      unreadNotifications: 0,
      pageLoading: false,
      toastQueue: [],

      // Actions
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),

      setSidebarMobileOpen: (open) =>
        set({ sidebarMobileOpen: open }),

      openModal: (modalId, data = null) =>
        set({
          activeModal: modalId,
          modalData: data,
        }),

      closeModal: () =>
        set({
          activeModal: null,
          modalData: null,
        }),

      setTheme: (theme) => set({ theme }),

      setUnreadNotifications: (count) =>
        set({ unreadNotifications: count }),

      incrementUnreadNotifications: () =>
        set((state) => ({
          unreadNotifications: state.unreadNotifications + 1,
        })),

      decrementUnreadNotifications: () =>
        set((state) => ({
          unreadNotifications: Math.max(0, state.unreadNotifications - 1),
        })),

      setPageLoading: (loading) => set({ pageLoading: loading }),

      addToast: (toast) => {
        const id = Math.random().toString(36).substring(7)
        set((state) => ({
          toastQueue: [...state.toastQueue, { ...toast, id }],
        }))

        // Auto-remove toast after duration
        const duration = toast.duration || 5000
        setTimeout(() => {
          get().removeToast(id)
        }, duration)
      },

      removeToast: (id) =>
        set((state) => ({
          toastQueue: state.toastQueue.filter((t) => t.id !== id),
        })),

      clearToasts: () => set({ toastQueue: [] }),
    }),
    {
      name: 'vendorwoo-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
)

// Selector hooks
export const useSidebarCollapsed = () => useUIStore((state) => state.sidebarCollapsed)
export const useSidebarMobileOpen = () => useUIStore((state) => state.sidebarMobileOpen)
export const useActiveModal = () => useUIStore((state) => state.activeModal)
export const useModalData = () => useUIStore((state) => state.modalData)
export const useTheme = () => useUIStore((state) => state.theme)
export const useUnreadNotifications = () => useUIStore((state) => state.unreadNotifications)
export const usePageLoading = () => useUIStore((state) => state.pageLoading)

// Actions hook
export const useUIActions = () => {
  const store = useUIStore()
  return {
    toggleSidebar: store.toggleSidebar,
    setSidebarCollapsed: store.setSidebarCollapsed,
    setSidebarMobileOpen: store.setSidebarMobileOpen,
    openModal: store.openModal,
    closeModal: store.closeModal,
    setTheme: store.setTheme,
    setUnreadNotifications: store.setUnreadNotifications,
    incrementUnreadNotifications: store.incrementUnreadNotifications,
    decrementUnreadNotifications: store.decrementUnreadNotifications,
    setPageLoading: store.setPageLoading,
    addToast: store.addToast,
    removeToast: store.removeToast,
    clearToasts: store.clearToasts,
  }
}
