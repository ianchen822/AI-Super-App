import { create } from 'zustand';

export interface AIAction {
  id: string;
  step: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
}

interface UIStoreState {
  aiSteps: AIAction[];
  highlightedElementId: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  addAIStep: (step: Pick<AIAction, 'id' | 'step'>) => void;
  updateAIStep: (id: string, status: AIAction['status']) => void;
  clearAISteps: () => void;
  highlightElement: (elementId: string) => void;
  clearHighlight: () => void;
}

export const useUIStore = create<UIStoreState>((set) => ({
  aiSteps: [],
  highlightedElementId: null,
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  addAIStep: (step) => set((state) => ({
    aiSteps: [...state.aiSteps, { ...step, status: 'active' }]
  })),
  updateAIStep: (id, status) => set((state) => ({
    aiSteps: state.aiSteps.map(step => step.id === id ? { ...step, status } : step)
  })),
  clearAISteps: () => set({ aiSteps: [] }),
  highlightElement: (elementId) => {
    // Also scroll the element into view
    setTimeout(() => {
      document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    set({ highlightedElementId: elementId });
  },
  clearHighlight: () => set({ highlightedElementId: null })
}));
