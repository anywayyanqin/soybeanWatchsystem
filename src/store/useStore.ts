import { create } from 'zustand';
import { MarketState, CrushParams, ContractMapping, Origin } from '../types';
import { DEFAULT_PARAMS, INITIAL_MAPPINGS } from '../constants';

interface AppStore extends MarketState {
  setParams: (params: Partial<CrushParams>) => void;
  setMapping: (month: number, mapping: Partial<ContractMapping>) => void;
  setSelectedMonth: (month: number) => void;
  setSelectedOrigin: (origin: Origin) => void;
}

export const useStore = create<AppStore>((set) => ({
  params: DEFAULT_PARAMS,
  mappings: INITIAL_MAPPINGS,
  selectedMonth: new Date().getMonth() + 1,
  selectedOrigin: '巴西',
  
  setParams: (newParams) => set((state) => ({ 
    params: { ...state.params, ...newParams } 
  })),
  
  setMapping: (month, newMapping) => set((state) => ({
    mappings: state.mappings.map((m) => 
      m.month === month ? { ...m, ...newMapping } : m
    )
  })),
  
  setSelectedMonth: (month) => set({ selectedMonth: month }),
  setSelectedOrigin: (origin) => set({ selectedOrigin: origin }),
}));
