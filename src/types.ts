export type Origin = '巴西' | '阿根廷' | '美湾' | '美西';

export interface ContractMapping {
  month: number; // 1-12
  cbot: string;
  meal: string;
  oil: string;
}

export interface CrushParams {
  mealYield: number; // 出粕率
  oilYield: number; // 出油率
  bushelToTon: number; // 蒲式耳转吨系数
  tariff: number; // 关税
  vat: number; // 增值税
  portFee: number; // 港杂费
  fxRate: number; // 汇率 (USD/CNY)
  premium: Record<Origin, number>; // 各产区升贴水 (美分/蒲式耳)
}

export interface DailyRecord {
  date: string;
  cbotPrice: number; // 美分/蒲式耳
  mealPrice: number; // 元/吨
  oilPrice: number; // 元/吨
  premium: number; // CNF升贴水 (美分/蒲式耳)
  fxRate: number; // 汇率
  outputValue: number; // 产出价值
  importCost: number; // 到港成本
  crushMargin: number; // 盘面榨利
}

export interface MarketState {
  params: CrushParams;
  mappings: ContractMapping[];
  selectedMonth: number;
  selectedOrigin: Origin;
}
