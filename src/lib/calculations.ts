import { CrushParams, DailyRecord } from '../types';

export function calculateCrushMargin(
  cbotPrice: number,
  mealPrice: number,
  oilPrice: number,
  premium: number,
  fxRate: number,
  params: CrushParams
): Omit<DailyRecord, 'date' | 'cbotPrice' | 'mealPrice' | 'oilPrice' | 'premium' | 'fxRate'> {
  const { mealYield, oilYield, bushelToTon, tariff, vat, portFee } = params;

  // 产出价值 (元/吨)
  const outputValue = mealPrice * mealYield + oilPrice * oilYield;

  // 到港成本 (元/吨)
  // (美豆价格 + 产区CNF升贴水) * 转换系数 * 汇率 * (1+关税) * (1+增值税) + 港杂费
  const importCost = 
    (cbotPrice + premium) * 
    bushelToTon * 
    fxRate * 
    (1 + tariff) * 
    (1 + vat) + 
    portFee;

  // 盘面榨利 (元/吨)
  const crushMargin = outputValue - importCost;

  return {
    outputValue,
    importCost,
    crushMargin,
  };
}
