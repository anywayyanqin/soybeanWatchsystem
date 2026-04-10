import { format, subDays } from 'date-fns';
import { DailyRecord, Origin, CrushParams } from '../types';
import { calculateCrushMargin } from './calculations';

export function generateMockData(
  origin: Origin,
  month: number,
  params: CrushParams,
  days: number = 30
): DailyRecord[] {
  const data: DailyRecord[] = [];
  const today = new Date();

  // Base prices for simulation
  let baseCbot = 1150 + Math.random() * 100; // 1150-1250 cents/bushel
  let baseMeal = 3200 + Math.random() * 300; // 3200-3500 yuan/ton
  let baseOil = 7500 + Math.random() * 500;  // 7500-8000 yuan/ton
  let baseFx = params.fxRate;                // Use configured rate as base
  
  // Premium varies by origin and month
  let basePremium = 100;
  if (origin === '巴西') basePremium = 120 + (month % 6) * 10;
  else if (origin === '阿根廷') basePremium = 150 + (month % 4) * 15;
  else if (origin === '美湾') basePremium = 210 + (month % 3) * 20;
  else if (origin === '美西') basePremium = 190 + (month % 3) * 20;

  for (let i = 0; i < days; i++) {
    const date = format(subDays(today, i), 'yyyy-MM-dd');
    
    // Add some random walk
    const cbotPrice = baseCbot + (Math.random() - 0.5) * 20;
    const mealPrice = baseMeal + (Math.random() - 0.5) * 50;
    const oilPrice = baseOil + (Math.random() - 0.5) * 100;
    const premium = basePremium + (Math.random() - 0.5) * 10;
    const fxRate = baseFx + (Math.random() - 0.5) * 0.02;

    const calcs = calculateCrushMargin(cbotPrice, mealPrice, oilPrice, premium, fxRate, params);

    data.push({
      date,
      cbotPrice,
      mealPrice,
      oilPrice,
      premium,
      fxRate,
      ...calcs,
    });

    // Update base for next day (backward in time)
    baseCbot = cbotPrice;
    baseMeal = mealPrice;
    baseOil = oilPrice;
    basePremium = premium;
    baseFx = fxRate;
  }

  return data;
}
