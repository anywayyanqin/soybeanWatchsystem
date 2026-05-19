import { Origin, ContractMapping, CrushParams } from './types';

export const ORIGINS: Origin[] = ['巴西', '阿根廷', '美湾', '美西'];

export const DEFAULT_PARAMS: CrushParams = {
  mealYield: 0.7635,
  oilYield: 0.1998,
  bushelToTon: 0.367433,
  tariff: 0.03,
  vat: 0.09,
  portFee: 40,
  fxRate: 7.25,
  premium: {
    '巴西': 145,
    '阿根廷': 160,
    '美湾': 210,
    '美西': 190
  }
};

export const CBOT_CONTRACTS = ['S2601', 'S2603', 'S2605', 'S2607', 'S2608', 'S2609', 'S2611'];
export const DCE_MEAL_CONTRACTS = ['M2601', 'M2603', 'M2605', 'M2607', 'M2608', 'M2609', 'M2611', 'M2612'];
export const DCE_OIL_CONTRACTS = ['Y2601', 'Y2603', 'Y2605', 'Y2607', 'Y2609'];

// Helper to generate more contracts for fuzzy search demo
export const ALL_CONTRACTS = [
  ...CBOT_CONTRACTS,
  ...DCE_MEAL_CONTRACTS,
  ...DCE_OIL_CONTRACTS,
  'RM2601', 'RM2603', 'RM2605', 'RM2607', 'RM2608', 'RM2609', 'RM2611',
  'CF2601', 'CF2605', 'CF2609',
  'SR2601', 'SR2605', 'SR2609'
];

export const INITIAL_MAPPINGS: ContractMapping[] = Array.from({ length: 12 }, (_, i) => {
  const month = i + 1;
  // Simple heuristic for mapping
  let cbot = '01';
  if (month <= 1) cbot = '01';
  else if (month <= 3) cbot = '03';
  else if (month <= 5) cbot = '05';
  else if (month <= 7) cbot = '07';
  else if (month <= 8) cbot = '08';
  else if (month <= 9) cbot = '09';
  else cbot = '11';

  return {
    month,
    cbot: `S26${cbot}`,
    meal: `M26${cbot}`,
    oil: `Y26${cbot === '08' || cbot === '11' ? '09' : cbot}`,
  };
});
