import { create } from 'zustand';

interface UiState {
  sidebarOpen: boolean; // mobile drawer
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUi = create<UiState>((set, get) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
}));
